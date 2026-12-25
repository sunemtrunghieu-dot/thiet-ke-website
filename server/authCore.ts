import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingHttpHeaders} from 'node:http';
import {verifyFirebasePortalToken} from './cmsStore.ts';
import {
  hashPassword,
  isValidRole,
  type ServerUser,
  type StoreSchema,
  type StoredUser,
  timingSafeStringMatch,
  toPublicUser,
  updateStore,
  verifyPassword,
} from './store.ts';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const DB_FILE = path.resolve(process.cwd(), 'data', 'ltt_store.json');

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 15;
const failedLoginBuckets = new Map<
  string,
  {count: number; resetAt: number}
>();

interface TokenPayload {
  sub: string;
  username: string;
  displayName: string;
  role: 'admin' | 'staff';
  exp: number;
}

export interface AuthStatusPayload {
  needsInitialSetup: boolean;
  hasEnvOverride: boolean;
  sessionSecretConfigured: boolean;
  adminUsernameHint: string;
  authenticated: boolean;
  user: ServerUser | null;
}

export interface AuthRouteResult<T = unknown> {
  status: number;
  body: T;
}

function getSessionSecret(): string {
  const configured = (process.env.SESSION_SECRET || '').trim();
  return configured || FALLBACK_SESSION_SECRET;
}

export function isSessionSecretConfigured(): boolean {
  return (process.env.SESSION_SECRET || '').trim().length > 0;
}

export function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export function getEnvAdminUsername(): string {
  const configured = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  return /^[a-z0-9._@-]{3,60}$/.test(configured) ? configured : 'admin';
}

export function getAllowedEnvAdminUsernames(): Set<string> {
  const set = new Set<string>(['admin', 'quantri', getEnvAdminUsername()]);
  return set;
}

export function safeAuthStr(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function signToken(user: ServerUser): string {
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

export function verifyToken(token: string): TokenPayload | null {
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

export function extractBearerToken(
  headers: IncomingHttpHeaders,
): string | null {
  const authHeader = headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token || null;
}

export function getBearerUserFromHeaders(
  headers: IncomingHttpHeaders,
): ServerUser | null {
  const token = extractBearerToken(headers);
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

/**
 * Read stored users without attempting to create directories or write files,
 * so serverless runtimes (e.g., Vercel read-only FS) never fail on GET/login.
 */
export function readUsersSafe(): StoredUser[] {
  try {
    if (!fs.existsSync(DB_FILE)) return [];
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    return Array.isArray(parsed.users) ? parsed.users : [];
  } catch {
    return [];
  }
}

function isReadOnlyFsError(err: unknown): boolean {
  if (!err || typeof err !== 'object' || !('code' in err)) return false;
  const code = String((err as {code?: unknown}).code || '');
  return code === 'EROFS' || code === 'EACCES' || code === 'EPERM';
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

export function getAuthStatusPayload(
  headers: IncomingHttpHeaders,
): AuthStatusPayload {
  const envPasscode = getEnvAdminPasscode();
  const hasEnvOverride = envPasscode.length > 0;
  const users = readUsersSafe();
  const hasAdmin = users.some((u) => u.role === 'admin');
  const needsInitialSetup = !hasEnvOverride && !hasAdmin;
  const user = getBearerUserFromHeaders(headers);

  return {
    needsInitialSetup,
    hasEnvOverride,
    sessionSecretConfigured: isSessionSecretConfigured(),
    adminUsernameHint: getEnvAdminUsername(),
    authenticated: Boolean(user),
    user,
  };
}

export function loginWithCredentials(
  body: unknown,
  clientIp = 'unknown',
): AuthRouteResult {
  if (isRateLimited(clientIp)) {
    return {
      status: 429,
      body: {
        error:
          'Bạn đã thử đăng nhập sai quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.',
      },
    };
  }

  const obj = (body && typeof body === 'object' ? body : {}) as {
    username?: unknown;
    password?: unknown;
  };
  const username = safeAuthStr(obj.username, 60).toLowerCase();
  const password = typeof obj.password === 'string' ? obj.password : '';

  if (!username || !password) {
    return {
      status: 400,
      body: {error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.'},
    };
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
    return {
      status: 200,
      body: {token, user: envAdmin},
    };
  }

  const users = readUsersSafe();
  const matched = users.find((u) => u.username === username);
  if (!matched || !verifyPassword(password, matched.passwordHash)) {
    recordFailedLogin(clientIp);
    return {
      status: 401,
      body: {error: 'Tên đăng nhập hoặc mật khẩu không chính xác.'},
    };
  }

  clearFailedLogin(clientIp);
  const pubUser = toPublicUser(matched);
  const token = signToken(pubUser);
  return {
    status: 200,
    body: {token, user: pubUser},
  };
}

export async function setupInitialAdmin(
  body: unknown,
): Promise<AuthRouteResult> {
  if (getEnvAdminPasscode().length > 0) {
    return {
      status: 403,
      body: {
        error:
          'Hệ thống đang sử dụng mật khẩu quản trị từ biến môi trường ADMIN_PASSCODE.',
      },
    };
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
    return {
      status: 400,
      body: {
        error:
          'Tên đăng nhập từ 3–40 ký tự, chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang.',
      },
    };
  }
  if (password.length < 6 || password.length > 128) {
    return {
      status: 400,
      body: {error: 'Mật khẩu phải có từ 6 đến 128 ký tự.'},
    };
  }

  try {
    const created = await updateStore((draft) => {
      if (draft.users.some((u) => u.role === 'admin')) {
        return null;
      }
      const newAdmin: StoredUser = {
        id: `usr-${crypto.randomUUID()}`,
        username,
        displayName,
        role: 'admin',
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      draft.users.push(newAdmin);
      return toPublicUser(newAdmin);
    });

    if (!created) {
      return {
        status: 409,
        body: {
          error: 'Tài khoản quản trị viên ban đầu đã được thiết lập trước đó.',
        },
      };
    }

    const token = signToken(created);
    return {
      status: 201,
      body: {token, user: created},
    };
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      return {
        status: 503,
        body: {
          error:
            'Môi trường serverless (Vercel) không cho phép ghi tệp dữ liệu cục bộ. Vui lòng thiết lập biến môi trường ADMIN_PASSCODE và SESSION_SECRET trên Vercel (Production) hoặc đăng nhập bằng Google (Gmail).',
        },
      };
    }
    return {
      status: 500,
      body: {error: 'Không thể khởi tạo tài khoản quản trị lúc này.'},
    };
  }
}

export async function changeAdminPassword(
  body: unknown,
  headers: IncomingHttpHeaders,
): Promise<AuthRouteResult> {
  const token = extractBearerToken(headers);
  if (!token) {
    return {
      status: 401,
      body: {error: 'Vui lòng đăng nhập Quản trị viên để đổi mật khẩu.'},
    };
  }

  // Accept either server-issued HMAC admin session token or verified Firebase admin token
  let isAdminCaller = false;
  let callerUsername = 'admin';
  const sessionUser = getBearerUserFromHeaders(headers);
  if (sessionUser) {
    if (sessionUser.role !== 'admin') {
      return {
        status: 403,
        body: {error: 'Chỉ Quản trị viên mới có quyền đặt lại mật khẩu quản trị.'},
      };
    }
    isAdminCaller = true;
    callerUsername = sessionUser.username;
  } else {
    const fbUser = await verifyFirebasePortalToken(token);
    if (!fbUser) {
      return {
        status: 401,
        body: {error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'},
      };
    }
    if (fbUser.role !== 'admin') {
      return {
        status: 403,
        body: {error: 'Chỉ Quản trị viên mới có quyền đặt lại mật khẩu quản trị.'},
      };
    }
    isAdminCaller = true;
    callerUsername = 'admin';
  }

  if (!isAdminCaller) {
    return {status: 403, body: {error: 'Không có quyền thực hiện thao tác.'}};
  }

  if (getEnvAdminPasscode().length > 0) {
    return {
      status: 409,
      body: {
        error:
          'Mật khẩu quản trị đang được quản lý trực tiếp bởi biến môi trường ADMIN_PASSCODE. Vui lòng cập nhật ADMIN_PASSCODE trên Vercel (Settings → Environment Variables → Production) rồi deploy lại để đổi mật khẩu.',
      },
    };
  }

  const obj = (body && typeof body === 'object' ? body : {}) as {
    username?: unknown;
    newPassword?: unknown;
  };
  const username = safeAuthStr(obj.username || callerUsername, 50).toLowerCase();
  const newPassword =
    typeof obj.newPassword === 'string' ? obj.newPassword : '';

  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    return {
      status: 400,
      body: {
        error:
          'Tên đăng nhập từ 3–40 ký tự, chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang.',
      },
    };
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return {
      status: 400,
      body: {error: 'Mật khẩu mới phải có từ 6 đến 128 ký tự.'},
    };
  }

  try {
    const updatedUser = await updateStore((draft) => {
      const idx = draft.users.findIndex((u) => u.username === username);
      if (idx >= 0) {
        draft.users[idx] = {
          ...draft.users[idx],
          role: 'admin',
          passwordHash: hashPassword(newPassword),
        };
        return toPublicUser(draft.users[idx]);
      }
      const created: StoredUser = {
        id: `usr-${crypto.randomUUID()}`,
        username,
        displayName: 'Quản trị viên',
        role: 'admin',
        passwordHash: hashPassword(newPassword),
        createdAt: new Date().toISOString(),
      };
      draft.users.push(created);
      return toPublicUser(created);
    });

    return {
      status: 200,
      body: {
        ok: true,
        user: updatedUser,
        message: `Đã cập nhật mật khẩu quản trị cho tài khoản "${updatedUser.username}".`,
      },
    };
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      return {
        status: 503,
        body: {
          error:
            'Môi trường serverless (Vercel) không cho phép ghi tệp dữ liệu cục bộ. Vui lòng đặt biến môi trường ADMIN_PASSCODE và SESSION_SECRET trên Vercel (Production) để đổi/đồng bộ mật khẩu an toàn.',
        },
      };
    }
    return {
      status: 500,
      body: {error: 'Không thể cập nhật mật khẩu quản trị lúc này.'},
    };
  }
}
