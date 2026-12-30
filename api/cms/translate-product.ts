import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingHttpHeaders, IncomingMessage, ServerResponse} from 'node:http';
import {translateProductViToEn} from '../../server/translateProduct';

type NodeReq = IncomingMessage & {body?: unknown};

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const MAX_BODY_BYTES = 64 * 1024;
const FIREBASE_CONFIG_PATH = path.resolve(
  process.cwd(),
  'firebase-applet-config.json',
);

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'sunemtrunghieu@gmail.com',
  'dr.thien@letrungthien.com',
]);

interface TokenPayload {
  sub: string;
  username: string;
  displayName: string;
  role: 'admin' | 'staff';
  exp: number;
}

function getSessionSecret(): string {
  const configured = (process.env.SESSION_SECRET || '').trim();
  return configured || FALLBACK_SESSION_SECRET;
}

function extractBearerToken(headers: IncomingHttpHeaders): string | null {
  const authHeader = headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token || null;
}

function verifyServerToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8'),
    ) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (
      (parsed.role !== 'admin' && parsed.role !== 'staff') ||
      !parsed.sub ||
      !parsed.username
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function emailToKey(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replaceAll('_', '_u')
    .replaceAll('-', '_m')
    .replaceAll('.', '_d')
    .replaceAll('@', '_a')
    .replaceAll('+', '_p');
}

function readFirebaseConfig(): {
  projectId?: string;
  apiKey?: string;
  firestoreDatabaseId?: string;
} {
  try {
    const raw = fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8');
    return JSON.parse(raw) as {
      projectId?: string;
      apiKey?: string;
      firestoreDatabaseId?: string;
    };
  } catch {
    return {};
  }
}

async function verifyFirebaseUser(
  idToken: string,
): Promise<{role: 'admin' | 'staff'; allowedTabs: string[]} | null> {
  const cfg = readFirebaseConfig();
  if (!cfg.apiKey || !cfg.projectId || !idToken) return null;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({idToken}),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };
    const fbUser = data.users?.[0];
    if (!fbUser || !fbUser.localId) return null;

    const uid = fbUser.localId;
    const email = (fbUser.email || '').trim().toLowerCase();
    const emailVerified = Boolean(fbUser.emailVerified);

    if (emailVerified && BOOTSTRAPPED_ADMIN_EMAILS.has(email)) {
      return {role: 'admin', allowedTabs: ['products', 'news', 'inquiries']};
    }

    const dbId = cfg.firestoreDatabaseId || '(default)';
    const baseFirestore = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents`;

    const checkDoc = async (docPath: string) => {
      const docResp = await fetch(`${baseFirestore}/${docPath}`, {
        headers: {Authorization: `Bearer ${idToken}`},
        signal: AbortSignal.timeout(6000),
      });
      if (!docResp.ok) return null;
      const docData = (await docResp.json()) as {
        fields?: Record<
          string,
          {
            stringValue?: string;
            arrayValue?: {values?: Array<{stringValue?: string}>};
          }
        >;
      };
      if (!docData.fields) return null;
      const role: 'admin' | 'staff' =
        docData.fields.role?.stringValue === 'admin' ? 'admin' : 'staff';
      const allowedTabs =
        docData.fields.allowedTabs?.arrayValue?.values
          ?.map((v) => v.stringValue || '')
          .filter(Boolean) || [];
      return {role, allowedTabs};
    };

    const userDoc = await checkDoc(`authorized_users/${encodeURIComponent(uid)}`);
    if (userDoc) return userDoc;

    if (emailVerified && email) {
      const emailDoc = await checkDoc(
        `authorized_emails/${encodeURIComponent(emailToKey(email))}`,
      );
      if (emailDoc) return emailDoc;
    }

    return null;
  } catch {
    return null;
  }
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: NodeReq): Promise<unknown> {
  if (req.body !== undefined) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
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

export default async function handler(req: NodeReq, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, {ok: false, error: 'Method Not Allowed'});
    return;
  }

  const token = extractBearerToken(req.headers);
  if (!token) {
    sendJson(res, 401, {
      ok: false,
      error: 'Vui lòng đăng nhập Quản trị viên để dịch sản phẩm.',
    });
    return;
  }

  const serverPayload = verifyServerToken(token);
  if (!serverPayload) {
    const fbUser = await verifyFirebaseUser(token);
    if (!fbUser) {
      sendJson(res, 401, {
        ok: false,
        error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
      });
      return;
    }
    if (
      fbUser.role !== 'admin' &&
      fbUser.allowedTabs.length > 0 &&
      !fbUser.allowedTabs.includes('products')
    ) {
      sendJson(res, 403, {
        ok: false,
        error: 'Tài khoản của bạn chưa được cấp quyền chỉnh sửa sản phẩm.',
      });
      return;
    }
  } else if (serverPayload.role !== 'admin') {
    sendJson(res, 403, {
      ok: false,
      error: 'Không có quyền thực hiện thao tác này.',
    });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, {ok: false, error: 'Dữ liệu gửi lên quá lớn.'});
      return;
    }
    sendJson(res, 400, {ok: false, error: 'Dữ liệu JSON không hợp lệ.'});
    return;
  }

  const fields =
    body && typeof body === 'object' && 'fields' in body
      ? (body as {fields?: unknown}).fields
      : body;
  const result = await translateProductViToEn(fields);
  sendJson(res, result.status, result.body);
}
