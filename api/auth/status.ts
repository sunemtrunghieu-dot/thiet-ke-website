import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingHttpHeaders, IncomingMessage, ServerResponse} from 'node:http';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const DB_FILE = path.resolve(process.cwd(), 'data', 'ltt_store.json');

interface TokenPayload {
  sub: string;
  username: string;
  displayName: string;
  role: 'admin' | 'staff';
  exp: number;
}

interface StoredUser {
  id: string;
  username: string;
  displayName: string;
  role: 'admin' | 'staff';
  createdAt: string;
}

function getSessionSecret(): string {
  const configured = (process.env.SESSION_SECRET || '').trim();
  return configured || FALLBACK_SESSION_SECRET;
}

function isSessionSecretConfigured(): boolean {
  return (process.env.SESSION_SECRET || '').trim().length > 0;
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getEnvAdminUsername(): string {
  const configured = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  return /^[a-z0-9._@-]{3,60}$/.test(configured) ? configured : 'admin';
}

function isValidRole(val: unknown): val is 'admin' | 'staff' {
  return val === 'admin' || val === 'staff';
}

function verifyToken(token: string): TokenPayload | null {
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
    if (!isValidRole(parsed.role) || !parsed.sub || !parsed.username) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getBearerUser(headers: IncomingHttpHeaders): StoredUser | null {
  const authHeader = headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  return {
    id: payload.sub,
    username: payload.username,
    displayName: payload.displayName,
    role: payload.role,
    createdAt: '',
  };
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

  const hasEnvOverride = getEnvAdminPasscode().length > 0;
  const users = readUsersSafe();
  const hasAdmin = users.some((u) => u && u.role === 'admin');
  const needsInitialSetup = !hasEnvOverride && !hasAdmin;
  const user = getBearerUser(req.headers);

  sendJson(res, 200, {
    needsInitialSetup,
    hasEnvOverride,
    sessionSecretConfigured: isSessionSecretConfigured(),
    adminUsernameHint: getEnvAdminUsername(),
    authenticated: Boolean(user),
    user,
  });
}
