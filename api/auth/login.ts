import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingMessage, ServerResponse} from 'node:http';

type NodeReq = IncomingMessage & {body?: unknown};

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MAX_BODY_BYTES = 8 * 1024;
const DB_FILE = path.resolve(process.cwd(), 'data', 'ltt_store.json');

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 15;
const failedLoginBuckets = new Map<
  string,
  {count: number; resetAt: number}
>();

interface ServerUser {
  id: string;
  username: string;
  displayName: string;
  role: 'admin' | 'staff';
  createdAt: string;
}

interface StoredUser extends ServerUser {
  passwordHash: string;
}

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

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getEnvAdminUsername(): string {
  const configured = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  return /^[a-z0-9._@-]{3,60}$/.test(configured) ? configured : 'admin';
}

function getAllowedEnvAdminUsernames(): Set<string> {
  return new Set<string>(['admin', 'quantri', getEnvAdminUsername()]);
}

function safeAuthStr(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (keyBuf.length !== 64) return false;
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function signToken(user: ServerUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function readUsersSafe(): StoredUser[] {
  try {
    if (!fs.existsSync(DB_FILE)) return [];
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as {users?: unknown};
    return Array.isArray(parsed.users) ? (parsed.users as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const bucket = failedLoginBuckets.get(clientKey);
  if (!bucket) return false;
  if (bucket.resetAt <= now) {
    failedLoginBuckets.delete(clientKey);
    return false;
  }
  return bucket.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedLogin(clientKey: string): void {
  const now = Date.now();
  const bucket = failedLoginBuckets.get(clientKey);
  if (!bucket || bucket.resetAt <= now) {
    failedLoginBuckets.set(clientKey, {
      count: 1,
      resetAt: now + LOGIN_WINDOW_MS,
    });
    return;
  }
  bucket.count += 1;
}

function clearFailedLogin(clientKey: string): void {
  failedLoginBuckets.delete(clientKey);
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
    sendJson(res, 405, {error: 'Method Not Allowed'});
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, {error: 'Dữ liệu đăng nhập không hợp lệ.'});
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    sendJson(res, 429, {
      error:
        'Bạn đã thử đăng nhập sai quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.',
    });
    return;
  }

  const obj = (body && typeof body === 'object' ? body : {}) as {
    username?: unknown;
    password?: unknown;
  };
  const username = safeAuthStr(obj.username, 60).toLowerCase();
  const password = typeof obj.password === 'string' ? obj.password : '';

  if (!username || !password) {
    sendJson(res, 400, {
      error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.',
    });
    return;
  }

  const envPasscode = getEnvAdminPasscode();
  if (
    envPasscode.length > 0 &&
    getAllowedEnvAdminUsernames().has(username) &&
    timingSafeStringMatch(password, envPasscode)
  ) {
    clearFailedLogin(clientIp);
    const envAdmin: ServerUser = {
      id: 'usr-env-admin',
      username,
      displayName: 'Quản trị viên hệ thống',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    const token = signToken(envAdmin);
    sendJson(res, 200, {token, user: envAdmin});
    return;
  }

  const users = readUsersSafe();
  const matched = users.find((u) => u && u.username === username);
  if (!matched || !verifyPassword(password, matched.passwordHash)) {
    recordFailedLogin(clientIp);
    sendJson(res, 401, {error: 'Tên đăng nhập hoặc mật khẩu không chính xác.'});
    return;
  }

  clearFailedLogin(clientIp);
  const pubUser: ServerUser = {
    id: matched.id,
    username: matched.username,
    displayName: matched.displayName,
    role: matched.role,
    createdAt: matched.createdAt,
  };
  const token = signToken(pubUser);
  sendJson(res, 200, {token, user: pubUser});
}
