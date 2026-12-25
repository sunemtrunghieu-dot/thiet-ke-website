import type {IncomingMessage, ServerResponse} from 'node:http';
import {getAuthStatusPayload} from '../../server/authCore';

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(JSON.stringify(payload));
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, {error: 'Method Not Allowed'});
    return;
  }

  sendJson(res, 200, getAuthStatusPayload(req.headers));
}
