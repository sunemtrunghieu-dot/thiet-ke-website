import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import {createServer as createViteServer} from 'vite';
import {
  hydrateCmsFromSupabase,
  isSupabaseDbConfigured,
  readCmsOverrides,
  sanitizeNewsArticleInput,
  sanitizeProductInput,
  sanitizeSiteContentInput,
  updateCmsOverrides,
  verifyFirebasePortalTokenDetailed,
  type VerifiedFirebasePortalUser,
} from './server/cmsStore.ts';
import {sendInquiryNotificationEmail} from './server/inquiryMailer.ts';
import {translateProductViToEn} from './server/translateProduct.ts';
import {
  getSafeUploadFilePath,
  isSupabaseStorageConfigured,
  parseImageDataUrl,
  storeUploadedImage,
} from './server/mediaStore.ts';
import {
  changeAdminPassword,
  getAuthStatusPayload,
  getBearerUserFromHeaders,
  loginWithCredentials,
  setupInitialAdmin,
  verifyToken,
} from './server/authCore.ts';
import {
  hashPassword,
  isValidRole,
  readStore,
  sanitizeImageUrl,
  type ServerUser,
  toPublicUser,
  updateStore,
} from './server/store.ts';
import type {
  CompanyInfo,
  FruitCategory,
  FlavorProfile,
  InquiryStatus,
  InquiryType,
  Product,
} from './src/types.ts';

dotenv.config();

const PORT = 3000;
interface AuthedRequest extends Request {
  authUser?: ServerUser;
}

function getBearerUser(req: Request): ServerUser | null {
  return getBearerUserFromHeaders(req.headers);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = getBearerUser(req);
  if (!user) {
    res.status(401).json({error: 'Vui lòng đăng nhập để truy cập khu vực nội bộ.'});
    return;
  }
  req.authUser = user;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = getBearerUser(req);
  if (!user) {
    res.status(401).json({error: 'Vui lòng đăng nhập để thực hiện thao tác này.'});
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({error: 'Chỉ Quản trị viên (Admin) mới có quyền thực hiện thao tác này.'});
    return;
  }
  req.authUser = user;
  next();
}

function makeSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function safeStr(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

const FRUIT_CATEGORIES: FruitCategory[] = [
  'Xoài',
  'Thanh long',
  'Mít',
  'Chanh dây',
  'Vỏ bưởi',
  'Mãng cầu',
  'Thơm (Dứa)',
  'Khác',
];

const FLAVORS: FlavorProfile[] = [
  'Nguyên bản',
  'Ít đường',
  'Muối ớt',
  'Mật ong & Thảo mộc',
];

const INQUIRY_TYPES: InquiryType[] = [
  'Báo giá sỉ / Đại lý',
  'Tư vấn sản phẩm',
  'Hợp tác nguồn cung',
  'Gia công OEM / Xuất khẩu',
];

const INQUIRY_STATUSES: InquiryStatus[] = [
  'Mới tiếp nhận',
  'Đang tư vấn',
  'Đã phản hồi',
];

async function startServer() {
  await hydrateCmsFromSupabase();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '6mb'}));

  // Prevent search engine indexing of /admin and private API routes
  app.use((req, res, next) => {
    const p = req.path.toLowerCase();
    if (
      p === '/admin' ||
      p.startsWith('/admin/') ||
      p.startsWith('/api/auth') ||
      p.startsWith('/api/users') ||
      p.startsWith('/api/uploads') ||
      p.startsWith('/api/cms/draft') ||
      p.startsWith('/api/cms/site-content') ||
      p.startsWith('/api/cms/firestore-rules') ||
      p.startsWith('/api/cms/translate-product')
    ) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  // Serve persisted uploaded images safely (disk fallback when Supabase Storage isn't configured)
  app.get('/uploads/:filename', (req, res) => {
    const safe = getSafeUploadFilePath(req.params.filename);
    if (!safe || !fs.existsSync(safe.fullPath)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', safe.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(safe.fullPath);
  });

  // Public: Company Info
  app.get('/api/company', (_req, res) => {
    const store = readStore();
    res.json(store.company);
  });

  // Protected (Admin only): Update Company Info
  app.put('/api/company', requireAdmin, async (req: AuthedRequest, res) => {
    const body = req.body as Partial<CompanyInfo>;
    const updated = await updateStore((draft) => {
      draft.company = {
        companyName: safeStr(body.companyName, 160) || draft.company.companyName,
        slogan: safeStr(body.slogan, 200) || draft.company.slogan,
        address: safeStr(body.address, 300) || draft.company.address,
        phone: safeStr(body.phone, 120) || draft.company.phone,
        email: safeStr(body.email, 160) || draft.company.email,
        zalo: safeStr(body.zalo, 160) || draft.company.zalo,
        facebook: safeStr(body.facebook, 220) || draft.company.facebook,
        businessHours:
          safeStr(body.businessHours, 160) || draft.company.businessHours,
      };
      return draft.company;
    });
    res.json(updated);
  });

  // Auth Status
  app.get('/api/auth/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.json(getAuthStatusPayload(req.headers));
  });

  // One-time Initial Admin Bootstrap (locks once an admin exists or ADMIN_PASSCODE is set)
  app.post('/api/auth/setup-admin', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const result = await setupInitialAdmin(req.body);
    res.status(result.status).json(result.body);
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const fwd = req.headers['x-forwarded-for'];
    const clientIp =
      typeof fwd === 'string' && fwd.trim()
        ? fwd.split(',')[0].trim()
        : req.socket?.remoteAddress || 'unknown';
    const result = loginWithCredentials(req.body, clientIp);
    res.status(result.status).json(result.body);
  });

  // Authenticated Admin Password Reset / Sync (server token or verified Firebase admin token)
  app.post('/api/auth/change-password', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const result = await changeAdminPassword(req.body, req.headers);
    res.status(result.status).json(result.body);
  });

  // Admin Only: List / Create / Delete staff & admin accounts
  app.get('/api/users', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json(store.users.map(toPublicUser));
  });

  app.post('/api/users', requireAdmin, async (req, res) => {
    const username = safeStr(req.body?.username, 50).toLowerCase();
    const displayName = safeStr(req.body?.displayName, 80);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const role = isValidRole(req.body?.role) ? req.body.role : 'staff';

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      res.status(400).json({
        error: 'Tên đăng nhập từ 3–40 ký tự, không dấu và không có khoảng trắng.',
      });
      return;
    }
    if (!displayName) {
      res.status(400).json({error: 'Vui lòng nhập họ tên hiển thị.'});
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({error: 'Mật khẩu phải từ 6 ký tự trở lên.'});
      return;
    }

    const outcome = await updateStore((draft) => {
      if (draft.users.some((u) => u.username === username)) {
        return {error: 'Tên đăng nhập này đã tồn tại.'};
      }
      const user = {
        id: `usr-${crypto.randomUUID()}`,
        username,
        displayName,
        role,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      draft.users.push(user);
      return {user: toPublicUser(user)};
    });

    if ('error' in outcome) {
      res.status(409).json({error: outcome.error});
      return;
    }
    res.status(201).json(outcome.user);
  });

  app.delete('/api/users/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const id = req.params.id;
    const outcome = await updateStore((draft) => {
      const idx = draft.users.findIndex((u) => u.id === id);
      if (idx === -1) return {status: 404, error: 'Không tìm thấy tài khoản.'};
      const target = draft.users[idx];
      if (req.authUser?.id === target.id) {
        return {status: 400, error: 'Không thể tự xóa tài khoản đang đăng nhập.'};
      }
      if (
        target.role === 'admin' &&
        draft.users.filter((u) => u.role === 'admin').length <= 1
      ) {
        return {status: 400, error: 'Phải giữ lại ít nhất 1 tài khoản Quản trị viên.'};
      }
      draft.users.splice(idx, 1);
      return {status: 200};
    });

    if (outcome.status !== 200) {
      res.status(outcome.status).json({error: outcome.error});
      return;
    }
    res.json({ok: true});
  });

  // Public: List & Search Products
  app.get('/api/products', (req, res) => {
    const store = readStore();
    const q = safeStr(req.query.q, 120).toLowerCase();
    const category = safeStr(req.query.category, 60);
    const flavor = safeStr(req.query.flavor, 60);

    const list = store.products.filter((p) => {
      if (category && category !== 'Tất cả' && p.fruitCategory !== category) {
        return false;
      }
      if (flavor && flavor !== 'Tất cả vị' && p.flavor !== flavor) {
        return false;
      }
      if (q) {
        const hay = [
          p.name,
          p.fruitCategory,
          p.flavor,
          p.shortDescription,
          p.ingredients,
          p.origin,
        ]
          .join(' ')
          .toLowerCase();
        const normalizedHay = makeSlug(hay).replace(/-/g, ' ');
        const normalizedQ = makeSlug(q).replace(/-/g, ' ');
        if (!hay.includes(q) && !normalizedHay.includes(normalizedQ)) {
          return false;
        }
      }
      return true;
    });

    const authUser = getBearerUser(req);
    const responseList = authUser
      ? list
      : list.map((p) => ({...p, priceVnd: null}));

    res.json(responseList);
  });

  // Protected: Create Product
  app.post('/api/products', requireAuth, async (req, res) => {
    const body = req.body as Partial<Product>;
    const name = safeStr(body.name, 140);
    if (!name) {
      res.status(400).json({error: 'Tên sản phẩm không được để trống.'});
      return;
    }
    const fruitCategory = FRUIT_CATEGORIES.includes(
      body.fruitCategory as FruitCategory,
    )
      ? (body.fruitCategory as FruitCategory)
      : 'Khác';
    const flavor = FLAVORS.includes(body.flavor as FlavorProfile)
      ? (body.flavor as FlavorProfile)
      : 'Nguyên bản';

    const priceNum =
      body.priceVnd === null || body.priceVnd === undefined || body.priceVnd === ('' as unknown)
        ? null
        : Number(body.priceVnd);
    if (priceNum !== null && (Number.isNaN(priceNum) || priceNum < 0)) {
      res.status(400).json({error: 'Giá sản phẩm không hợp lệ.'});
      return;
    }

    const created = await updateStore((draft) => {
      const prod: Product = {
        id: `prod-${crypto.randomUUID().slice(0, 8)}`,
        slug: `${makeSlug(name)}-${Date.now().toString().slice(-4)}`,
        name,
        fruitCategory,
        flavor,
        shortDescription:
          safeStr(body.shortDescription, 400) ||
          `${name} được sản xuất từ nguồn trái cây tươi tuyển chọn Việt Nam.`,
        fullDescription:
          safeStr(body.fullDescription, 2000) ||
          safeStr(body.shortDescription, 400) ||
          `${name} giữ trọn hương vị và kết cấu dẻo tự nhiên.`,
        ingredients:
          safeStr(body.ingredients, 400) || '100% trái cây tươi tự nhiên tuyển chọn.',
        highlights: Array.isArray(body.highlights)
          ? body.highlights
              .map((h) => safeStr(h, 200))
              .filter(Boolean)
              .slice(0, 8)
          : ['Giữ trọn vị ngon tự nhiên', 'Không phẩm màu tổng hợp'],
        packagingSpecs:
          safeStr(body.packagingSpecs, 300) || 'Túi zip 250g, 500g · Thùng sỉ 5kg',
        storageInfo:
          safeStr(body.storageInfo, 300) ||
          'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
        origin: safeStr(body.origin, 200) || 'Việt Nam',
        priceVnd: priceNum,
        priceUnit: safeStr(body.priceUnit, 80) || 'Túi 250g',
        imageUrl: sanitizeImageUrl(body.imageUrl, 'botanical:default'),
        isFeatured: Boolean(body.isFeatured),
        updatedAt: new Date().toISOString(),
      };
      draft.products.unshift(prod);
      return prod;
    });

    res.status(201).json(created);
  });

  // Protected: Update Product
  app.put('/api/products/:id', requireAuth, async (req, res) => {
    const id = req.params.id;
    const body = req.body as Partial<Product>;
    const updated = await updateStore((draft) => {
      const idx = draft.products.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const prev = draft.products[idx];
      const priceNum =
        body.priceVnd === null
          ? null
          : body.priceVnd !== undefined
            ? Number(body.priceVnd)
            : prev.priceVnd;
      const next: Product = {
        ...prev,
        name: safeStr(body.name, 140) || prev.name,
        fruitCategory: FRUIT_CATEGORIES.includes(
          body.fruitCategory as FruitCategory,
        )
          ? (body.fruitCategory as FruitCategory)
          : prev.fruitCategory,
        flavor: FLAVORS.includes(body.flavor as FlavorProfile)
          ? (body.flavor as FlavorProfile)
          : prev.flavor,
        shortDescription:
          safeStr(body.shortDescription, 400) || prev.shortDescription,
        fullDescription:
          safeStr(body.fullDescription, 2000) || prev.fullDescription,
        ingredients: safeStr(body.ingredients, 400) || prev.ingredients,
        highlights: Array.isArray(body.highlights)
          ? body.highlights
              .map((h) => safeStr(h, 200))
              .filter(Boolean)
              .slice(0, 8)
          : prev.highlights,
        packagingSpecs: safeStr(body.packagingSpecs, 300) || prev.packagingSpecs,
        storageInfo: safeStr(body.storageInfo, 300) || prev.storageInfo,
        origin: safeStr(body.origin, 200) || prev.origin,
        priceVnd:
          priceNum !== null && (Number.isNaN(priceNum) || priceNum < 0)
            ? prev.priceVnd
            : priceNum,
        priceUnit: safeStr(body.priceUnit, 80) || prev.priceUnit,
        imageUrl:
          body.imageUrl !== undefined
            ? sanitizeImageUrl(body.imageUrl, prev.imageUrl)
            : prev.imageUrl,
        isFeatured:
          body.isFeatured !== undefined
            ? Boolean(body.isFeatured)
            : prev.isFeatured,
        updatedAt: new Date().toISOString(),
      };
      draft.products[idx] = next;
      return next;
    });

    if (!updated) {
      res.status(404).json({error: 'Không tìm thấy sản phẩm.'});
      return;
    }
    res.json(updated);
  });

  // Protected: Delete Product
  app.delete('/api/products/:id', requireAuth, async (req, res) => {
    const id = req.params.id;
    const removed = await updateStore((draft) => {
      const idx = draft.products.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      draft.products.splice(idx, 1);
      return true;
    });
    if (!removed) {
      res.status(404).json({error: 'Không tìm thấy sản phẩm.'});
      return;
    }
    res.json({ok: true});
  });

  // Public: Submit Contact / Quote Inquiry
  app.post('/api/inquiries', async (req, res) => {
    const customerName = safeStr(req.body?.customerName, 120);
    const phone = safeStr(req.body?.phone, 40);
    const email = safeStr(req.body?.email, 140);
    const interestedProduct =
      safeStr(req.body?.interestedProduct, 160) || 'Tư vấn chung';
    const message = safeStr(req.body?.message, 1500);
    const inquiryType = INQUIRY_TYPES.includes(
      req.body?.inquiryType as InquiryType,
    )
      ? (req.body.inquiryType as InquiryType)
      : 'Tư vấn sản phẩm';

    if (!customerName || !phone || !message) {
      res.status(400).json({
        error: 'Vui lòng điền Họ tên, Số điện thoại và Nội dung yêu cầu.',
      });
      return;
    }

    const created = await updateStore((draft) => {
      const entry = {
        id: `inq-${crypto.randomUUID().slice(0, 8)}`,
        customerName,
        phone,
        email,
        interestedProduct,
        inquiryType,
        message,
        status: 'Mới tiếp nhận' as const,
        createdAt: new Date().toISOString(),
      };
      draft.inquiries.unshift(entry);
      return entry;
    });

    res.status(201).json(created);
  });

  // Public: Forward Contact Inquiry Notification Email to Company Recipients
  app.post('/api/send-inquiry-email', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await sendInquiryNotificationEmail(req.body, clientIp);
    res.status(result.status).json(result.body);
  });

  // Protected: View & Update Inquiries
  app.get('/api/inquiries', requireAuth, (_req, res) => {
    const store = readStore();
    res.json(store.inquiries);
  });

  app.patch('/api/inquiries/:id', requireAuth, async (req, res) => {
    const id = req.params.id;
    const status = req.body?.status as InquiryStatus;
    if (!INQUIRY_STATUSES.includes(status)) {
      res.status(400).json({error: 'Trạng thái không hợp lệ.'});
      return;
    }
    const updated = await updateStore((draft) => {
      const item = draft.inquiries.find((i) => i.id === id);
      if (!item) return null;
      item.status = status;
      return item;
    });
    if (!updated) {
      res.status(404).json({error: 'Không tìm thấy yêu cầu.'});
      return;
    }
    res.json(updated);
  });

  function readSessionCookieToken(req: Request): string | null {
    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) return null;
    const pairs = cookieHeader.split(';');
    for (const part of pairs) {
      const eq = part.indexOf('=');
      if (eq === -1) continue;
      const key = part.slice(0, eq).trim();
      if (key === 'ltt_session' || key === 'session') {
        const val = decodeURIComponent(part.slice(eq + 1).trim());
        if (val) return val;
      }
    }
    return null;
  }

  function hasValidSameOriginCsrfGuard(req: Request): boolean {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      return true;
    }
    if (req.headers['x-requested-with']) return true;
    const origin = req.headers.origin;
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '')
      .toString()
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (!origin || !host) return false;
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  // --- Public & Authenticated CMS Override Routes (zero-loss live persistence) ---
  async function requireFirebasePortalModule(
    req: Request,
    res: Response,
    requiredModule: 'admin' | 'news' | 'products',
  ): Promise<VerifiedFirebasePortalUser | null> {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';
    const cookieToken = !bearerToken ? readSessionCookieToken(req) : null;

    if (cookieToken && !hasValidSameOriginCsrfGuard(req)) {
      res.status(403).json({
        code: 'CSRF_ORIGIN_MISMATCH',
        error: 'Yêu cầu cookie không hợp lệ (Origin/Header không khớp).',
      });
      return null;
    }

    const token = bearerToken || cookieToken || '';
    if (!token) {
      res.status(401).json({
        code: 'UNAUTHENTICATED',
        error: 'Vui lòng đăng nhập tài khoản Quản trị viên.',
      });
      return null;
    }

    // 1. Accept server-issued HMAC SESSION_SECRET token (Bearer or session cookie)
    const hmacPayload = verifyToken(token);
    if (hmacPayload) {
      if (requiredModule === 'admin' && hmacPayload.role !== 'admin') {
        res.status(403).json({
          code: 'FORBIDDEN',
          error: 'Chỉ Quản trị viên mới có quyền thực hiện thao tác này.',
        });
        return null;
      }
      return {
        uid: hmacPayload.sub,
        email: hmacPayload.username,
        displayName: hmacPayload.displayName,
        role: hmacPayload.role,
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

    // 2. Accept verified Firebase ID token
    const verification = await verifyFirebasePortalTokenDetailed(token);
    if (!verification.ok) {
      if (verification.reason === 'unavailable') {
        res.status(503).json({
          code: 'AUTH_VERIFY_UNAVAILABLE',
          error:
            verification.detail ||
            'Máy chủ tạm thời không kết nối được dịch vụ xác thực Firebase.',
        });
        return null;
      }
      res.status(401).json({
        code: 'TOKEN_INVALID_OR_EXPIRED',
        error:
          verification.detail ||
          'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
      });
      return null;
    }
    const user = verification.user;
    if (requiredModule === 'admin' && user.role !== 'admin') {
      res.status(403).json({
        code: 'FORBIDDEN',
        error: 'Chỉ Quản trị viên mới có quyền thực hiện thao tác này.',
      });
      return null;
    }
    if (
      requiredModule !== 'admin' &&
      user.role !== 'admin' &&
      user.allowedTabs.length > 0 &&
      !user.allowedTabs.includes(requiredModule)
    ) {
      res.status(403).json({
        code: 'FORBIDDEN',
        error: 'Tài khoản của bạn chưa được cấp quyền cho mục này.',
      });
      return null;
    }
    return user;
  }

  // Admin-only: storage & email integration status (boolean flags only, never secrets)
  app.get('/api/cms/status', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'admin');
    if (!user) return;
    res.json({
      database: isSupabaseDbConfigured() ? 'supabase+disk' : 'disk',
      storage: isSupabaseStorageConfigured() ? 'supabase' : 'server-disk',
      resendConfigured: Boolean((process.env.RESEND_API_KEY || '').trim()),
      adminPasscodeConfigured: Boolean((process.env.ADMIN_PASSCODE || '').trim()),
    });
  });

  // Protected: Upload JPG / PNG / WEBP image to Supabase Storage or persistent disk (/uploads/*)
  app.post('/api/uploads/image', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'products');
    if (!user) return;
    const parsed = parseImageDataUrl(req.body?.dataUrl);
    if ('error' in parsed) {
      res.status(400).json({error: parsed.error});
      return;
    }
    try {
      const preferredName = safeStr(req.body?.filename, 60);
      const stored = await storeUploadedImage(
        parsed.buffer,
        parsed.ext,
        parsed.mimeType,
        preferredName,
      );
      res.status(201).json({ok: true, ...stored});
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({error: 'Không thể lưu tệp ảnh lên máy chủ.'});
    }
  });

  // Public: ONLY published content (never expose draft or history)
  app.get('/api/cms/content', (_req, res) => {
    const data = readCmsOverrides();
    res.json({
      siteContent: data.siteContent,
      news: data.news,
      newsUpdatedAt: data.newsUpdatedAt,
      products: data.products,
      deletedProductIds: data.deletedProductIds,
      updatedAt: data.updatedAt,
      updatedBy: data.updatedBy,
    });
  });

  // Admin-only: Read draft, published siteContent & undo availability
  app.get('/api/cms/draft', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'admin');
    if (!user) return;
    const data = readCmsOverrides();
    res.json({
      draft: data.siteContentDraft,
      published: data.siteContent,
      hasUndo: data.siteContentHistory.length > 0,
      undoCount: data.siteContentHistory.length,
    });
  });

  // Admin-only: Save Visual Editor draft persistently (does NOT alter live homepage)
  app.put('/api/cms/site-content/draft', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'admin');
    if (!user) return;
    const sanitized = sanitizeSiteContentInput(
      req.body,
      user.displayName || user.email,
    );
    const totalBytes =
      sanitized.heroImageUrl.length +
      sanitized.factoryPhotos.reduce((sum, p) => sum + p.imageUrl.length, 0);
    if (totalBytes > 750_000) {
      res.status(400).json({
        error:
          'Tổng dung lượng ảnh giao diện quá lớn (>750KB). Vui lòng tải ảnh qua nút Upload ảnh.',
      });
      return;
    }
    const saved = await updateCmsOverrides((draft) => {
      draft.siteContentDraft = sanitized;
      return sanitized;
    });
    res.json({ok: true, draft: saved});
  });

  // Admin-only: Publish Visual Editor changes live & record undo snapshot
  app.put('/api/cms/site-content', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'admin');
    if (!user) return;
    const sanitized = sanitizeSiteContentInput(
      req.body,
      user.displayName || user.email,
    );
    const totalBytes =
      sanitized.heroImageUrl.length +
      sanitized.factoryPhotos.reduce((sum, p) => sum + p.imageUrl.length, 0);
    if (totalBytes > 750_000) {
      res.status(400).json({
        error:
          'Tổng dung lượng ảnh giao diện quá lớn (>750KB). Vui lòng dùng ảnh nhẹ hơn hoặc tải qua nút Upload ảnh.',
      });
      return;
    }
    const result = await updateCmsOverrides((draft) => {
      if (draft.siteContent) {
        draft.siteContentHistory = [
          draft.siteContent,
          ...draft.siteContentHistory,
        ].slice(0, 10);
      }
      draft.siteContent = sanitized;
      draft.siteContentDraft = null;
      draft.updatedAt = sanitized.updatedAt || new Date().toISOString();
      draft.updatedBy = user.displayName || user.email;
      return {
        siteContent: draft.siteContent,
        hasUndo: draft.siteContentHistory.length > 0,
        undoCount: draft.siteContentHistory.length,
      };
    });
    res.json({ok: true, ...result});
  });

  // Admin-only: Undo last published site content change
  app.post('/api/cms/site-content/undo', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'admin');
    if (!user) return;
    const result = await updateCmsOverrides((draft) => {
      if (draft.siteContentHistory.length === 0) {
        return null;
      }
      const [previous, ...rest] = draft.siteContentHistory;
      draft.siteContent = {
        ...previous,
        updatedAt: new Date().toISOString(),
        updatedBy: user.displayName || user.email,
      };
      draft.siteContentHistory = rest;
      draft.siteContentDraft = null;
      draft.updatedAt = draft.siteContent.updatedAt || new Date().toISOString();
      draft.updatedBy = user.displayName || user.email;
      return {
        siteContent: draft.siteContent,
        hasUndo: rest.length > 0,
        undoCount: rest.length,
      };
    });
    if (!result) {
      res.status(400).json({error: 'Chưa có phiên bản trước đó để hoàn tác.'});
      return;
    }
    res.json({ok: true, ...result});
  });

  app.put('/api/cms/news', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'news');
    if (!user) return;
    const rawArticles: unknown[] | null = Array.isArray(req.body?.articles)
      ? (req.body.articles as unknown[])
      : null;
    if (!rawArticles) {
      res.status(400).json({error: 'Danh sách bài viết không hợp lệ.'});
      return;
    }
    const sanitized = rawArticles
      .slice(0, 100)
      .map((item) =>
        sanitizeNewsArticleInput(item, user.displayName || user.email),
      )
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const now = new Date().toISOString();
    const saved = await updateCmsOverrides((draft) => {
      draft.news = sanitized;
      draft.newsUpdatedAt = now;
      draft.updatedAt = now;
      draft.updatedBy = user.displayName || user.email;
      return draft.news;
    });
    res.json({ok: true, news: saved, newsUpdatedAt: now});
  });

  app.put('/api/cms/products/:id', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'products');
    if (!user) return;
    const id = safeStr(req.params.id, 128);
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
      res.status(400).json({error: 'Mã sản phẩm không hợp lệ.'});
      return;
    }
    const sanitized = sanitizeProductInput({...(req.body || {}), id});
    if (!sanitized) {
      res.status(400).json({error: 'Thông tin sản phẩm không hợp lệ.'});
      return;
    }
    const saved = await updateCmsOverrides((draft) => {
      draft.products[id] = sanitized;
      draft.deletedProductIds = draft.deletedProductIds.filter((x) => x !== id);
      draft.updatedAt = sanitized.updatedAt;
      draft.updatedBy = user.displayName || user.email;
      return sanitized;
    });
    res.json({ok: true, product: saved});
  });

  app.delete('/api/cms/products/:id', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'products');
    if (!user) return;
    const id = safeStr(req.params.id, 128);
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
      res.status(400).json({error: 'Mã sản phẩm không hợp lệ.'});
      return;
    }
    await updateCmsOverrides((draft) => {
      delete draft.products[id];
      if (!draft.deletedProductIds.includes(id)) {
        draft.deletedProductIds.push(id);
      }
      draft.updatedAt = new Date().toISOString();
      draft.updatedBy = user.displayName || user.email;
    });
    res.json({ok: true});
  });

  app.post('/api/cms/translate-product', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'products');
    if (!user) return;
    const fields =
      req.body && typeof req.body === 'object' && 'fields' in req.body
        ? (req.body as {fields?: unknown}).fields
        : req.body;
    const result = await translateProductViToEn(fields);
    res.status(result.status).json(result.body);
  });

  app.get('/api/cms/firestore-rules', async (req, res) => {
    const user = await requireFirebasePortalModule(req, res, 'admin');
    if (!user) return;
    try {
      const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
      const rulesText = fs.readFileSync(rulesPath, 'utf-8');
      res.json({ok: true, rules: rulesText});
    } catch {
      res.status(404).json({error: 'Không tìm thấy tệp firestore.rules.'});
    }
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  let viteServer: Awaited<ReturnType<typeof createViteServer>> | null = null;
  if (!isProd) {
    viteServer = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });

  let retries = 0;
  const maxRetries = 8;
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < maxRetries) {
      retries += 1;
      console.warn(
        `Port ${PORT} in use, retrying (${retries}/${maxRetries})...`,
      );
      setTimeout(() => {
        server.close();
        server.listen(PORT, '0.0.0.0');
      }, 500);
      return;
    }
    console.error('Server listen error:', err);
    process.exit(1);
  });

  const shutdown = async () => {
    server.close(() => {
      process.exit(0);
    });
    if (viteServer) {
      await viteServer.close().catch(() => {});
    }
    setTimeout(() => process.exit(0), 1500).unref();
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
