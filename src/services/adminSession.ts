import type {PublicUser} from '../types';

export interface ServerAuthStatus {
  needsInitialSetup: boolean;
  hasEnvOverride: boolean;
  authenticated: boolean;
  user: {
    id: string;
    username: string;
    displayName: string;
    role: 'admin' | 'staff';
  } | null;
}

export interface ServerLoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    role: 'admin' | 'staff';
    createdAt: string;
  };
}

// Held strictly in JS memory (never written to localStorage or sessionStorage)
let sessionToken: string | null = null;

export function getAdminSessionToken(): string | null {
  return sessionToken;
}

export function setAdminSessionToken(token: string | null): void {
  sessionToken = token;
}

export function clearAdminSessionToken(): void {
  sessionToken = null;
}

export function serverUserToPublicUser(
  u: ServerLoginResponse['user'],
): PublicUser {
  return {
    uid: u.id,
    username: u.username,
    email: u.username.includes('@') ? u.username : `${u.username}@letrungthien.com`,
    displayName: u.displayName || u.username,
    role: u.role,
    allowedTabs:
      u.role === 'admin'
        ? [
            'products',
            'news',
            'suppliers',
            'procurement',
            'costing',
            'sales',
            'inquiries',
          ]
        : ['products', 'news', 'inquiries'],
    createdAt: u.createdAt || new Date().toISOString(),
  };
}

export async function fetchServerAuthStatus(): Promise<ServerAuthStatus> {
  const headers: Record<string, string> = {};
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }
  const resp = await fetch('/api/auth/status', {
    headers,
    cache: 'no-store',
  });
  if (!resp.ok) {
    return {
      needsInitialSetup: false,
      hasEnvOverride: false,
      authenticated: false,
      user: null,
    };
  }
  return (await resp.json()) as ServerAuthStatus;
}

export async function loginWithServerCredentials(
  username: string,
  password: string,
): Promise<PublicUser> {
  const resp = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username: username.trim(), password}),
  });
  const json = (await resp.json().catch(() => ({}))) as Partial<ServerLoginResponse> & {
    error?: string;
  };
  if (!resp.ok || !json.token || !json.user) {
    throw new Error(json.error || 'Tên đăng nhập hoặc mật khẩu không chính xác.');
  }
  setAdminSessionToken(json.token);
  return serverUserToPublicUser(json.user);
}

export async function setupInitialServerAdmin(input: {
  username: string;
  displayName: string;
  password: string;
}): Promise<PublicUser> {
  const resp = await fetch('/api/auth/setup-admin', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(input),
  });
  const json = (await resp.json().catch(() => ({}))) as Partial<ServerLoginResponse> & {
    error?: string;
  };
  if (!resp.ok || !json.token || !json.user) {
    throw new Error(
      json.error || 'Không thể khởi tạo tài khoản quản trị ban đầu.',
    );
  }
  setAdminSessionToken(json.token);
  return serverUserToPublicUser(json.user);
}
