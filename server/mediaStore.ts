import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type AllowedImageExt = 'jpg' | 'png' | 'webp';

export interface StoredImageResult {
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  storage: 'supabase' | 'server-disk';
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]{4,80}\.(jpg|png|webp)$/;

function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, {recursive: true});
  }
}

export function detectImageTypeFromBuffer(
  buf: Buffer,
): {ext: AllowedImageExt; mimeType: string} | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return {ext: 'jpg', mimeType: 'image/jpeg'};
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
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
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return {ext: 'webp', mimeType: 'image/webp'};
  }
  return null;
}

export function parseImageDataUrl(
  dataUrl: unknown,
): {buffer: Buffer; ext: AllowedImageExt; mimeType: string} | {error: string} {
  if (typeof dataUrl !== 'string') {
    return {error: 'Dữ liệu ảnh không hợp lệ.'};
  }
  const trimmed = dataUrl.trim();
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
    trimmed,
  );
  if (!match) {
    return {error: 'Chỉ hỗ trợ tải lên ảnh định dạng JPG, PNG hoặc WEBP.'};
  }
  const base64Clean = match[2].replace(/\s+/g, '');
  let buffer: Buffer;
  try {
    buffer = Buffer.from(base64Clean, 'base64');
  } catch {
    return {error: 'Không thể giải mã tệp ảnh.'};
  }
  if (buffer.length === 0) {
    return {error: 'Tệp ảnh trống.'};
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return {error: 'Dung lượng ảnh tối đa là 4 MB.'};
  }
  const detected = detectImageTypeFromBuffer(buffer);
  if (!detected) {
    return {
      error: 'Nội dung tệp không phải ảnh JPG, PNG hoặc WEBP hợp lệ.',
    };
  }
  return {buffer, ...detected};
}

function getSupabaseStorageConfig(): {
  url: string;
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
    return {url: parsed.origin, serviceRoleKey, bucket};
  } catch {
    return null;
  }
}

export function isSupabaseStorageConfigured(): boolean {
  return getSupabaseStorageConfig() !== null;
}

export function getSafeUploadFilePath(rawFilename: string): {
  fullPath: string;
  mimeType: string;
} | null {
  const filename = path.basename(String(rawFilename || '').trim());
  if (!SAFE_FILENAME_RE.test(filename)) return null;
  ensureUploadsDir();
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  const ext = path.extname(filename).toLowerCase();
  const mimeType =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : 'image/jpeg';
  return {fullPath: resolved, mimeType};
}

export async function storeUploadedImage(
  buffer: Buffer,
  ext: AllowedImageExt,
  mimeType: string,
  preferredName?: string,
): Promise<StoredImageResult> {
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Dung lượng ảnh tối đa là 4 MB.');
  }
  const stem = String(preferredName || '')
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const uniqueId = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}`;
  const filename = `${stem || 'ltt'}-${uniqueId}.${ext}`;

  const sb = getSupabaseStorageConfig();
  if (sb) {
    const uploadEndpoint = `${sb.url}/storage/v1/object/${encodeURIComponent(sb.bucket)}/${encodeURIComponent(filename)}`;
    const resp = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sb.serviceRoleKey}`,
        apikey: sb.serviceRoleKey,
        'Content-Type': mimeType,
        'x-upsert': 'false',
      },
      body: new Uint8Array(buffer),
      signal: AbortSignal.timeout(12_000),
    });
    if (resp.ok) {
      const publicUrl = `${sb.url}/storage/v1/object/public/${encodeURIComponent(sb.bucket)}/${encodeURIComponent(filename)}`;
      return {
        url: publicUrl,
        filename,
        mimeType,
        sizeBytes: buffer.length,
        storage: 'supabase',
      };
    }
    console.warn(
      `Supabase storage upload returned HTTP ${resp.status}; falling back to persistent server disk.`,
    );
  }

  ensureUploadsDir();
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Đường dẫn tệp tải lên không hợp lệ.');
  }
  fs.writeFileSync(resolved, buffer);
  return {
    url: `/uploads/${filename}`,
    filename,
    mimeType,
    sizeBytes: buffer.length,
    storage: 'server-disk',
  };
}
