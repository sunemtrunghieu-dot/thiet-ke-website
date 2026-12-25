import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingMessage, ServerResponse} from 'node:http';

type NodeReq = IncomingMessage & {body?: unknown};

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MAX_BODY_BYTES = 8 * 1024;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'ltt_store.json');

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

function safeAuthStr(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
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

function isReadOnlyFsError(err: unknown): boolean {
  if (!err || typeof err !== 'object' || !('code' in err)) return false;
  const code = String((err as {code?: unknown}).code || '');
  return code === 'EROFS' || code === 'EACCES' || code === 'EPERM';
}

function readStoreJson(): Record<string, unknown> {
  if (!fs.existsSync(DB_FILE)) {
    return {
      products: [],
      suppliers: [],
      inquiries: [],
      users: [],
      costSheets: [],
    };
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === 'object'
    ? (parsed as Record<string, unknown>)
    : {users: []};
}

function writeStoreJson(data: Record<string, unknown>): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tmpFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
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
    sendJson(res, 405, {error: 'Method Not Allowed'});
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, {error: 'Dữ liệu gửi lên không hợp lệ.'});
    return;
  }

  if (getEnvAdminPasscode().length > 0) {
    sendJson(res, 403, {
      error:
        'Hệ thống đang sử dụng mật khẩu quản trị từ biến môi trường ADMIN_PASSCODE.',
    });
    return;
  }

  const obj = (body && typeof body === 'object' ? body : {}) as {
    username?: unknown;
    displayName?: unknown;
    password?: unknown;
  };
  const username = safeAuthStr(obj.username, 50).toLowerCase();
  const displayName = safeAuthStr(obj.displayName, 80) || 'Quản trị viên';
  const password = typeof obj.password === 'string' ? obj.password : '';

  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    sendJson(res, 400, {
      error:
        'Tên đăng nhập từ 3–40 ký tự, chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang.',
    });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    sendJson(res, 400, {error: 'Mật khẩu phải có từ 6 đến 128 ký tự.'});
    return;
  }

  try {
    const store = readStoreJson();
    const users = Array.isArray(store.users)
      ? (store.users as StoredUser[])
      : [];
    if (users.some((u) => u && u.role === 'admin')) {
      sendJson(res, 409, {
        error: 'Tài khoản quản trị viên ban đầu đã được thiết lập trước đó.',
      });
      return;
    }

    const newAdmin: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      username,
      displayName,
      role: 'admin',
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    store.users = [...users, newAdmin];
    writeStoreJson(store);

    const pubUser: ServerUser = {
      id: newAdmin.id,
      username: newAdmin.username,
      displayName: newAdmin.displayName,
      role: newAdmin.role,
      createdAt: newAdmin.createdAt,
    };
    const token = signToken(pubUser);
    sendJson(res, 201, {token, user: pubUser});
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      sendJson(res, 503, {
        error:
          'Môi trường serverless (Vercel) không cho phép ghi tệp dữ liệu cục bộ. Vui lòng thiết lập biến môi trường ADMIN_PASSCODE và SESSION_SECRET trên Vercel (Production) hoặc đăng nhập bằng Google (Gmail).',
      });
      return;
    }
    sendJson(res, 500, {error: 'Không thể khởi tạo tài khoản quản trị lúc này.'});
  }
}
