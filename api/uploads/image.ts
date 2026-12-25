import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {IncomingHttpHeaders, IncomingMessage, ServerResponse} from 'node:http';

type NodeReq = IncomingMessage & {body?: unknown};

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_BODY_BYTES = 6 * 1024 * 1024; // ~4 MB binary base64 + JSON overhead
const FIREBASE_CONFIG_PATH = path.resolve(
  process.cwd(),
  'firebase-applet-config.json',
);

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'sunemtrunghieu@gmail.com',
  'dr.thien@letrungthien.com',
]);

type AllowedImageExt = 'jpg' | 'png' | 'webp';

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
      return {
        role: 'admin',
        allowedTabs: [
          'products',
          'news',
          'suppliers',
          'procurement',
          'costing',
          'sales',
          'inquiries',
        ],
      };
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

function detectImageTypeFromBuffer(
  buf: Buffer,
): {ext: AllowedImageExt; mimeType: string} | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return {ext: 'jpg', mimeType: 'image/jpeg'};
  }
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return {ext: 'png', mimeType: 'image/png'};
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return {ext: 'webp', mimeType: 'image/webp'};
  }
  return null;
}

function parseImageDataUrl(
  dataUrl: unknown,
): {buffer: Buffer; ext: AllowedImageExt; mimeType: string} | {error: string} {
  if (typeof dataUrl !== 'string') {
    return {error: 'Dữ liệu ảnh không hợp lệ.'};
  }
  const match =
    /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
      dataUrl.trim(),
    );
  if (!match) {
    return {error: 'Chỉ hỗ trợ tải lên ảnh định dạng JPG, PNG hoặc WEBP.'};
  }
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (buffer.length === 0) return {error: 'Tệp ảnh trống.'};
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return {error: 'Dung lượng ảnh tối đa là 4 MB.'};
  }
  const detected = detectImageTypeFromBuffer(buffer);
  if (!detected) {
    return {error: 'Nội dung tệp không phải ảnh JPG, PNG hoặc WEBP hợp lệ.'};
  }
  return {buffer, ...detected};
}

function getSupabaseStorageConfig(): {
  origin: string;
  serviceRoleKey: string;
  bucket: string;
} | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'ltt-media').trim();
  if (!url || !serviceRoleKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return {origin: parsed.origin, serviceRoleKey, bucket};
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
    sendJson(res, 405, {error: 'Method Not Allowed'});
    return;
  }

  const token = extractBearerToken(req.headers);
  if (!token) {
    sendJson(res, 401, {error: 'Vui lòng đăng nhập Quản trị viên để tải ảnh lên.'});
    return;
  }

  const serverPayload = verifyServerToken(token);
  if (!serverPayload) {
    const fbUser = await verifyFirebaseUser(token);
    if (!fbUser) {
      sendJson(res, 401, {error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'});
      return;
    }
    if (
      fbUser.role !== 'admin' &&
      fbUser.allowedTabs.length > 0 &&
      !fbUser.allowedTabs.includes('products')
    ) {
      sendJson(res, 403, {
        error: 'Tài khoản của bạn chưa được cấp quyền tải ảnh sản phẩm.',
      });
      return;
    }
  } else if (serverPayload.role !== 'admin') {
    sendJson(res, 403, {error: 'Không có quyền tải ảnh lên.'});
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, {error: 'Dung lượng ảnh quá lớn (tối đa 4 MB).'});
      return;
    }
    sendJson(res, 400, {error: 'Dữ liệu tải ảnh không hợp lệ.'});
    return;
  }

  const obj = (body && typeof body === 'object' ? body : {}) as {
    dataUrl?: unknown;
    filename?: unknown;
  };
  const parsed = parseImageDataUrl(obj.dataUrl);
  if ('error' in parsed) {
    sendJson(res, 400, {error: parsed.error});
    return;
  }

  const sb = getSupabaseStorageConfig();
  if (!sb) {
    sendJson(res, 503, {
      ok: false,
      code: 'STORAGE_UNCONFIGURED',
      error:
        'Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY cho kho ảnh trên Vercel.',
    });
    return;
  }

  const preferredName =
    typeof obj.filename === 'string' ? obj.filename.trim().slice(0, 60) : '';
  const stem = preferredName
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const uniqueId = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}`;
  const filename = `${stem || 'ltt'}-${uniqueId}.${parsed.ext}`;

  try {
    const uploadEndpoint = `${sb.origin}/storage/v1/object/${encodeURIComponent(sb.bucket)}/${encodeURIComponent(filename)}`;
    const resp = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sb.serviceRoleKey}`,
        apikey: sb.serviceRoleKey,
        'Content-Type': parsed.mimeType,
        'x-upsert': 'false',
      },
      body: new Uint8Array(parsed.buffer),
      signal: AbortSignal.timeout(12_000),
    });
    if (!resp.ok) {
      sendJson(res, 503, {
        ok: false,
        code: 'STORAGE_UPLOAD_FAILED',
        error: `Supabase Storage từ chối tải lên (HTTP ${resp.status}).`,
      });
      return;
    }

    const publicUrl = `${sb.origin}/storage/v1/object/public/${encodeURIComponent(sb.bucket)}/${encodeURIComponent(filename)}`;
    sendJson(res, 201, {
      ok: true,
      url: publicUrl,
      filename,
      mimeType: parsed.mimeType,
      sizeBytes: parsed.buffer.length,
      storage: 'supabase',
    });
  } catch {
    sendJson(res, 503, {
      ok: false,
      code: 'STORAGE_UPLOAD_FAILED',
      error: 'Không thể kết nối kho ảnh Supabase Storage.',
    });
  }
}
