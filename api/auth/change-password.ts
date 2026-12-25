import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingHttpHeaders, IncomingMessage, ServerResponse} from 'node:http';

type NodeReq = IncomingMessage & {body?: unknown};

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const MAX_BODY_BYTES = 8 * 1024;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'ltt_store.json');
const FIREBASE_CONFIG_PATH = path.resolve(
  process.cwd(),
  'firebase-applet-config.json',
);

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'sunemtrunghieu@gmail.com',
  'dr.thien@letrungthien.com',
]);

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

function isValidRole(val: unknown): val is 'admin' | 'staff' {
  return val === 'admin' || val === 'staff';
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function extractBearerToken(headers: IncomingHttpHeaders): string | null {
  const authHeader = headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token || null;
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

async function verifyFirebaseAdminToken(
  idToken: string,
): Promise<{role: 'admin' | 'staff'} | null> {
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
      return {role: 'admin'};
    }

    const dbId = cfg.firestoreDatabaseId || '(default)';
    const baseFirestore = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents`;

    const checkDocRole = async (
      docPath: string,
    ): Promise<'admin' | 'staff' | null> => {
      const docResp = await fetch(`${baseFirestore}/${docPath}`, {
        headers: {Authorization: `Bearer ${idToken}`},
        signal: AbortSignal.timeout(6000),
      });
      if (!docResp.ok) return null;
      const docData = (await docResp.json()) as {
        fields?: Record<string, {stringValue?: string}>;
      };
      if (!docData.fields) return null;
      return docData.fields.role?.stringValue === 'admin' ? 'admin' : 'staff';
    };

    const userRole = await checkDocRole(
      `authorized_users/${encodeURIComponent(uid)}`,
    );
    if (userRole) return {role: userRole};

    if (emailVerified && email) {
      const emailRole = await checkDocRole(
        `authorized_emails/${encodeURIComponent(emailToKey(email))}`,
      );
      if (emailRole) return {role: emailRole};
    }

    return null;
  } catch {
    return null;
  }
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

  const token = extractBearerToken(req.headers);
  if (!token) {
    sendJson(res, 401, {
      error: 'Vui lòng đăng nhập Quản trị viên để đổi mật khẩu.',
    });
    return;
  }

  let callerUsername = 'admin';
  const sessionPayload = verifyToken(token);
  if (sessionPayload) {
    if (sessionPayload.role !== 'admin') {
      sendJson(res, 403, {
        error: 'Chỉ Quản trị viên mới có quyền đặt lại mật khẩu quản trị.',
      });
      return;
    }
    callerUsername = sessionPayload.username;
  } else {
    const fbUser = await verifyFirebaseAdminToken(token);
    if (!fbUser) {
      sendJson(res, 401, {
        error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
      });
      return;
    }
    if (fbUser.role !== 'admin') {
      sendJson(res, 403, {
        error: 'Chỉ Quản trị viên mới có quyền đặt lại mật khẩu quản trị.',
      });
      return;
    }
  }

  if (getEnvAdminPasscode().length > 0) {
    sendJson(res, 409, {
      error:
        'Mật khẩu quản trị đang được quản lý trực tiếp bởi biến môi trường ADMIN_PASSCODE. Vui lòng cập nhật ADMIN_PASSCODE trên Vercel (Settings → Environment Variables → Production) rồi deploy lại để đổi mật khẩu.',
    });
    return;
  }

  const obj = (body && typeof body === 'object' ? body : {}) as {
    username?: unknown;
    newPassword?: unknown;
  };
  const username = safeAuthStr(obj.username || callerUsername, 50).toLowerCase();
  const newPassword =
    typeof obj.newPassword === 'string' ? obj.newPassword : '';

  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    sendJson(res, 400, {
      error:
        'Tên đăng nhập từ 3–40 ký tự, chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang.',
    });
    return;
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    sendJson(res, 400, {error: 'Mật khẩu mới phải có từ 6 đến 128 ký tự.'});
    return;
  }

  try {
    const store = readStoreJson();
    const users = Array.isArray(store.users)
      ? (store.users as StoredUser[])
      : [];
    const idx = users.findIndex((u) => u && u.username === username);
    let updated: StoredUser;
    if (idx >= 0) {
      updated = {
        ...users[idx],
        role: 'admin',
        passwordHash: hashPassword(newPassword),
      };
      users[idx] = updated;
    } else {
      updated = {
        id: `usr-${crypto.randomUUID()}`,
        username,
        displayName: 'Quản trị viên',
        role: 'admin',
        passwordHash: hashPassword(newPassword),
        createdAt: new Date().toISOString(),
      };
      users.push(updated);
    }
    store.users = users;
    writeStoreJson(store);

    const pubUser: ServerUser = {
      id: updated.id,
      username: updated.username,
      displayName: updated.displayName,
      role: updated.role,
      createdAt: updated.createdAt,
    };
    sendJson(res, 200, {
      ok: true,
      user: pubUser,
      message: `Đã cập nhật mật khẩu quản trị cho tài khoản "${pubUser.username}".`,
    });
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      sendJson(res, 503, {
        error:
          'Môi trường serverless (Vercel) không cho phép ghi tệp dữ liệu cục bộ. Vui lòng đặt biến môi trường ADMIN_PASSCODE và SESSION_SECRET trên Vercel (Production) để đổi/đồng bộ mật khẩu an toàn.',
      });
      return;
    }
    sendJson(res, 500, {error: 'Không thể cập nhật mật khẩu quản trị lúc này.'});
  }
}
