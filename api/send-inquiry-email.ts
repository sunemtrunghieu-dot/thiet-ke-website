import type {IncomingMessage, ServerResponse} from 'node:http';
import {sendInquiryNotificationEmail} from '../server/inquiryMailer';

type NodeReq = IncomingMessage & {
  body?: unknown;
};

const MAX_BODY_BYTES = 16 * 1024;

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: NodeReq): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  return await new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: NodeReq, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, {ok: false, error: 'Method Not Allowed'});
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const msg =
      err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE'
        ? 'Nội dung gửi lên vượt quá giới hạn cho phép.'
        : 'Định dạng JSON không hợp lệ.';
    sendJson(res, 400, {ok: false, error: msg});
    return;
  }

  const result = await sendInquiryNotificationEmail(body, getClientIp(req));
  sendJson(res, result.status, result.body);
}
