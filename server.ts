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
  verifyFirebasePortalToken,
  type VerifiedFirebasePortalUser,
} from './server/cmsStore.ts';
import {sendInquiryNotificationEmail} from './server/inquiryMailer.ts';
import {
  getSafeUploadFilePath,
  isSupabaseStorageConfigured,
  parseImageDataUrl,
  storeUploadedImage,
} from './server/mediaStore.ts';
import {
  hashPassword,
  isValidRole,
  readStore,
  sanitizeImageUrl,
  type ServerUser,
  timingSafeStringMatch,
  toPublicUser,
  updateStore,
  verifyPassword,
} from './server/store.ts';
import type {
  CompanyInfo,
  CostAdditiveItem,
  CostExtraItem,
  FruitCategory,
  FlavorProfile,
  InquiryStatus,
  InquiryType,
  Product,
  ProductCostSheet,
  Supplier,
  SupplierFruitType,
  SupplierType,
} from './src/types.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface TokenPayload {
  sub: string;
  username: string;
  displayName: string;
  role: 'admin' | 'staff';
  exp: number;
}

interface AuthedRequest extends Request {
  authUser?: ServerUser;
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
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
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

function getBearerUser(req: Request): ServerUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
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

function boundedNum(
  val: unknown,
  fallback: number,
  min = 0,
  max = 1_000_000_000,
): number {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitizeAdditives(raw: unknown): CostAdditiveItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 30)
    .map((item, index) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<
        string,
        unknown
      >;
      const name = safeStr(obj.name, 120);
      const costPerKgOutputVnd = boundedNum(obj.costPerKgOutputVnd, 0, 0, 100_000_000);
      if (!name && costPerKgOutputVnd === 0) return null;
      return {
        id: safeStr(obj.id, 60) || `add-${index + 1}-${crypto.randomUUID().slice(0, 6)}`,
        name: name || 'Phụ gia khác',
        costPerKgOutputVnd,
      };
    })
    .filter((x): x is CostAdditiveItem => x !== null);
}

function sanitizeExtraCosts(raw: unknown): CostExtraItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 30)
    .map((item, index) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<
        string,
        unknown
      >;
      const name = safeStr(obj.name, 120);
      const costPerUnitVnd = boundedNum(obj.costPerUnitVnd, 0, 0, 100_000_000);
      if (!name && costPerUnitVnd === 0) return null;
      return {
        id: safeStr(obj.id, 60) || `ext-${index + 1}-${crypto.randomUUID().slice(0, 6)}`,
        name: name || 'Chi phí khác',
        costPerUnitVnd,
      };
    })
    .filter((x): x is CostExtraItem => x !== null);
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

const SUPPLIER_TYPES: SupplierType[] = [
  'Nhà vườn',
  'Hợp tác xã',
  'Thương lái',
  'Trang trại VietGAP',
];

const SUPPLIER_FRUITS: SupplierFruitType[] = [
  'Xoài',
  'Thanh long',
  'Mít',
  'Thơm (Dứa)',
  'Bưởi',
  'Mãng cầu',
  'Chanh dây',
  'Khác',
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
      p.startsWith('/api/cms/firestore-rules')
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
    const store = readStore();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const hasEnvOverride = envPasscode.length > 0;
    const hasAdmin = store.users.some((u) => u.role === 'admin');
    const needsInitialSetup = !hasEnvOverride && !hasAdmin;
    const user = getBearerUser(req);
    res.json({
      needsInitialSetup,
      hasEnvOverride,
      authenticated: Boolean(user),
      user,
    });
  });

  // One-time Initial Admin Bootstrap (locks once an admin exists or ADMIN_PASSCODE is set)
  app.post('/api/auth/setup-admin', async (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({
        error: 'Hệ thống đang sử dụng mật khẩu quản trị từ biến môi trường.',
      });
      return;
    }

    const username = safeStr(req.body?.username, 50).toLowerCase();
    const displayName = safeStr(req.body?.displayName, 80) || 'Quản trị viên';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      res.status(400).json({
        error:
          'Tên đăng nhập từ 3–40 ký tự, chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang.',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({error: 'Mật khẩu phải có từ 6 đến 128 ký tự.'});
      return;
    }

    const created = await updateStore((draft) => {
      if (draft.users.some((u) => u.role === 'admin')) {
        return null;
      }
      const newAdmin = {
        id: `usr-${crypto.randomUUID()}`,
        username,
        displayName,
        role: 'admin' as const,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      draft.users.push(newAdmin);
      return toPublicUser(newAdmin);
    });

    if (!created) {
      res.status(409).json({
        error: 'Tài khoản quản trị viên ban đầu đã được thiết lập trước đó.',
      });
      return;
    }

    const token = signToken(created);
    res.status(201).json({token, user: created});
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const username = safeStr(req.body?.username, 60).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      res.status(400).json({error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.'});
      return;
    }

    const store = readStore();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (
      envPasscode.length > 0 &&
      (username === 'admin' || username === 'quantri') &&
      timingSafeStringMatch(password, envPasscode)
    ) {
      const envAdmin: ServerUser = {
        id: 'usr-env-admin',
        username,
        displayName: 'Quản trị viên hệ thống',
        role: 'admin',
        createdAt: new Date().toISOString(),
      };
      const token = signToken(envAdmin);
      res.json({token, user: envAdmin});
      return;
    }

    const matched = store.users.find((u) => u.username === username);
    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({error: 'Tên đăng nhập hoặc mật khẩu không chính xác.'});
      return;
    }

    const pubUser = toPublicUser(matched);
    const token = signToken(pubUser);
    res.json({token, user: pubUser});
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

  // Protected (Internal Only): List & Search Fresh Fruit Suppliers
  app.get('/api/suppliers', requireAuth, (req, res) => {
    const store = readStore();
    const q = safeStr(req.query.q, 140).toLowerCase();
    const fruitType = safeStr(req.query.fruitType, 60);
    const province = safeStr(req.query.province, 80);
    const supplierType = safeStr(req.query.supplierType, 60);
    const sortBy = safeStr(req.query.sortBy, 40);

    const list = store.suppliers.filter((s) => {
      if (fruitType && fruitType !== 'Tất cả' && s.fruitType !== fruitType) {
        return false;
      }
      if (province && province !== 'Tất cả' && s.province !== province) {
        return false;
      }
      if (
        supplierType &&
        supplierType !== 'Tất cả' &&
        s.supplierType !== supplierType
      ) {
        return false;
      }
      if (q) {
        const hay = [
          s.supplierName,
          s.fruitType,
          s.province,
          s.growingRegion,
          s.phone,
          s.supplierType,
          s.contactName,
          s.address,
          s.qualityGrade,
        ]
          .join(' ')
          .toLowerCase();
        const normHay = makeSlug(hay).replace(/-/g, ' ');
        const normQ = makeSlug(q).replace(/-/g, ' ');
        if (!hay.includes(q) && !normHay.includes(normQ)) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.expectedPriceVnd - b.expectedPriceVnd);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.expectedPriceVnd - a.expectedPriceVnd);
    } else {
      list.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    }

    res.json(list);
  });

  // Protected: Create Supplier
  app.post('/api/suppliers', requireAuth, async (req: AuthedRequest, res) => {
    const body = req.body as Partial<Supplier>;
    const supplierName = safeStr(body.supplierName, 160);
    const contactName = safeStr(body.contactName, 100);
    const phone = safeStr(body.phone, 40);
    const province = safeStr(body.province, 80);

    if (!supplierName || !contactName || !phone || !province) {
      res.status(400).json({
        error:
          'Vui lòng nhập đầy đủ Tên nhà cung cấp, Người liên hệ, Số điện thoại và Tỉnh/thành phố.',
      });
      return;
    }

    const expectedPrice = Number(body.expectedPriceVnd ?? 0);
    if (Number.isNaN(expectedPrice) || expectedPrice < 0) {
      res.status(400).json({error: 'Giá bán dự kiến không hợp lệ.'});
      return;
    }

    const fruitType = SUPPLIER_FRUITS.includes(
      body.fruitType as SupplierFruitType,
    )
      ? (body.fruitType as SupplierFruitType)
      : 'Khác';

    const supplierType = SUPPLIER_TYPES.includes(
      body.supplierType as SupplierType,
    )
      ? (body.supplierType as SupplierType)
      : 'Nhà vườn';

    const created = await updateStore((draft) => {
      const sup: Supplier = {
        id: `sup-${crypto.randomUUID().slice(0, 8)}`,
        supplierName,
        supplierType,
        contactName,
        phone,
        address: safeStr(body.address, 240) || province,
        province,
        growingRegion: safeStr(body.growingRegion, 160) || province,
        fruitType,
        supplyVolume: safeStr(body.supplyVolume, 100) || 'Thỏa thuận',
        expectedPriceVnd: expectedPrice,
        harvestSeason: safeStr(body.harvestSeason, 160) || 'Quanh năm',
        qualityGrade:
          safeStr(body.qualityGrade, 240) || 'Hàng tuyển loại 1, tươi sạch',
        imageUrl: sanitizeImageUrl(body.imageUrl, 'botanical:default'),
        notes: safeStr(body.notes, 500),
        createdBy: req.authUser?.displayName || 'Nhân sự thu mua',
        updatedAt: new Date().toISOString(),
      };
      draft.suppliers.unshift(sup);
      return sup;
    });

    res.status(201).json(created);
  });

  // Protected: Update Supplier
  app.put('/api/suppliers/:id', requireAuth, async (req, res) => {
    const id = req.params.id;
    const body = req.body as Partial<Supplier>;
    const updated = await updateStore((draft) => {
      const idx = draft.suppliers.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      const prev = draft.suppliers[idx];
      const expectedPrice =
        body.expectedPriceVnd !== undefined
          ? Number(body.expectedPriceVnd)
          : prev.expectedPriceVnd;

      const next: Supplier = {
        ...prev,
        supplierName: safeStr(body.supplierName, 160) || prev.supplierName,
        supplierType: SUPPLIER_TYPES.includes(body.supplierType as SupplierType)
          ? (body.supplierType as SupplierType)
          : prev.supplierType,
        contactName: safeStr(body.contactName, 100) || prev.contactName,
        phone: safeStr(body.phone, 40) || prev.phone,
        address: safeStr(body.address, 240) || prev.address,
        province: safeStr(body.province, 80) || prev.province,
        growingRegion: safeStr(body.growingRegion, 160) || prev.growingRegion,
        fruitType: SUPPLIER_FRUITS.includes(
          body.fruitType as SupplierFruitType,
        )
          ? (body.fruitType as SupplierFruitType)
          : prev.fruitType,
        supplyVolume: safeStr(body.supplyVolume, 100) || prev.supplyVolume,
        expectedPriceVnd:
          Number.isNaN(expectedPrice) || expectedPrice < 0
            ? prev.expectedPriceVnd
            : expectedPrice,
        harvestSeason: safeStr(body.harvestSeason, 160) || prev.harvestSeason,
        qualityGrade: safeStr(body.qualityGrade, 240) || prev.qualityGrade,
        imageUrl:
          body.imageUrl !== undefined
            ? sanitizeImageUrl(body.imageUrl, prev.imageUrl)
            : prev.imageUrl,
        notes: body.notes !== undefined ? safeStr(body.notes, 500) : prev.notes,
        updatedAt: new Date().toISOString(),
      };
      draft.suppliers[idx] = next;
      return next;
    });

    if (!updated) {
      res.status(404).json({error: 'Không tìm thấy nhà cung cấp.'});
      return;
    }
    res.json(updated);
  });

  // Protected: Delete Supplier
  app.delete('/api/suppliers/:id', requireAuth, async (req, res) => {
    const id = req.params.id;
    const removed = await updateStore((draft) => {
      const idx = draft.suppliers.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      draft.suppliers.splice(idx, 1);
      return true;
    });
    if (!removed) {
      res.status(404).json({error: 'Không tìm thấy nhà cung cấp.'});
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

  // Protected (Internal Only): List Saved Product Cost & Pricing Sheets
  app.get('/api/cost-sheets', requireAuth, (_req, res) => {
    const store = readStore();
    const sorted = [...store.costSheets].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
    res.json(sorted);
  });

  // Protected (Internal Only): Create Cost Sheet
  app.post('/api/cost-sheets', requireAuth, async (req: AuthedRequest, res) => {
    const body = (req.body || {}) as Partial<ProductCostSheet>;
    const title = safeStr(body.title, 180);
    if (!title) {
      res.status(400).json({error: 'Vui lòng nhập Tên bảng tính / sản phẩm.'});
      return;
    }

    const packageWeightGrams = boundedNum(body.packageWeightGrams, 250, 1, 100_000);
    const conversionRateKg = boundedNum(body.conversionRateKg, 1, 0.1, 100);
    const manualRaw = body.manualSellingPriceVnd;
    const manualSellingPriceVnd =
      manualRaw === null || manualRaw === undefined || manualRaw === ('' as unknown)
        ? null
        : boundedNum(manualRaw, 0, 0, 1_000_000_000);

    const created = await updateStore((draft) => {
      const linkedProductId =
        typeof body.linkedProductId === 'string' &&
        draft.products.some((p) => p.id === body.linkedProductId)
          ? body.linkedProductId
          : null;

      const sheet: ProductCostSheet = {
        id: `cost-${crypto.randomUUID().slice(0, 8)}`,
        title,
        linkedProductId,
        unitLabel: safeStr(body.unitLabel, 80) || `Túi ${packageWeightGrams}g`,
        packageWeightGrams,
        freshFruitName: safeStr(body.freshFruitName, 140) || 'Trái cây tươi',
        freshFruitPricePerKg: boundedNum(body.freshFruitPricePerKg, 0, 0, 100_000_000),
        conversionRateKg,
        additives: sanitizeAdditives(body.additives),
        packagingCostPerUnitVnd: boundedNum(
          body.packagingCostPerUnitVnd,
          0,
          0,
          100_000_000,
        ),
        laborCostPerKgOutputVnd: boundedNum(
          body.laborCostPerKgOutputVnd,
          0,
          0,
          100_000_000,
        ),
        energyAndOverheadPerKgOutputVnd: boundedNum(
          body.energyAndOverheadPerKgOutputVnd,
          0,
          0,
          100_000_000,
        ),
        otherCosts: sanitizeExtraCosts(body.otherCosts),
        taxVatPercent: boundedNum(body.taxVatPercent, 0, 0, 100),
        taxCorporatePercent: boundedNum(body.taxCorporatePercent, 0, 0, 99),
        taxOtherPercent: boundedNum(body.taxOtherPercent, 0, 0, 99),
        targetMarginPercent: boundedNum(body.targetMarginPercent, 20, 0, 95),
        manualSellingPriceVnd,
        notes: safeStr(body.notes, 800),
        updatedBy: req.authUser?.displayName || 'Nhân sự nội bộ',
        updatedAt: new Date().toISOString(),
      };
      draft.costSheets.unshift(sheet);
      return sheet;
    });

    res.status(201).json(created);
  });

  // Protected (Internal Only): Update Cost Sheet
  app.put('/api/cost-sheets/:id', requireAuth, async (req: AuthedRequest, res) => {
    const id = req.params.id;
    const body = (req.body || {}) as Partial<ProductCostSheet>;
    const title = safeStr(body.title, 180);
    if (!title) {
      res.status(400).json({error: 'Tên bảng tính không được để trống.'});
      return;
    }

    const updated = await updateStore((draft) => {
      const idx = draft.costSheets.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const prev = draft.costSheets[idx];
      const packageWeightGrams = boundedNum(
        body.packageWeightGrams,
        prev.packageWeightGrams,
        1,
        100_000,
      );
      const manualRaw = body.manualSellingPriceVnd;
      const manualSellingPriceVnd =
        manualRaw === null || manualRaw === ('' as unknown)
          ? null
          : manualRaw !== undefined
            ? boundedNum(manualRaw, 0, 0, 1_000_000_000)
            : prev.manualSellingPriceVnd;

      const linkedProductId =
        body.linkedProductId === null
          ? null
          : typeof body.linkedProductId === 'string' &&
              draft.products.some((p) => p.id === body.linkedProductId)
            ? body.linkedProductId
            : prev.linkedProductId;

      const next: ProductCostSheet = {
        ...prev,
        title,
        linkedProductId,
        unitLabel: safeStr(body.unitLabel, 80) || prev.unitLabel,
        packageWeightGrams,
        freshFruitName: safeStr(body.freshFruitName, 140) || prev.freshFruitName,
        freshFruitPricePerKg: boundedNum(
          body.freshFruitPricePerKg,
          prev.freshFruitPricePerKg,
          0,
          100_000_000,
        ),
        conversionRateKg: boundedNum(
          body.conversionRateKg,
          prev.conversionRateKg,
          0.1,
          100,
        ),
        additives:
          body.additives !== undefined
            ? sanitizeAdditives(body.additives)
            : prev.additives,
        packagingCostPerUnitVnd: boundedNum(
          body.packagingCostPerUnitVnd,
          prev.packagingCostPerUnitVnd,
          0,
          100_000_000,
        ),
        laborCostPerKgOutputVnd: boundedNum(
          body.laborCostPerKgOutputVnd,
          prev.laborCostPerKgOutputVnd,
          0,
          100_000_000,
        ),
        energyAndOverheadPerKgOutputVnd: boundedNum(
          body.energyAndOverheadPerKgOutputVnd,
          prev.energyAndOverheadPerKgOutputVnd,
          0,
          100_000_000,
        ),
        otherCosts:
          body.otherCosts !== undefined
            ? sanitizeExtraCosts(body.otherCosts)
            : prev.otherCosts,
        taxVatPercent: boundedNum(body.taxVatPercent, prev.taxVatPercent, 0, 100),
        taxCorporatePercent: boundedNum(
          body.taxCorporatePercent,
          prev.taxCorporatePercent,
          0,
          99,
        ),
        taxOtherPercent: boundedNum(
          body.taxOtherPercent,
          prev.taxOtherPercent,
          0,
          99,
        ),
        targetMarginPercent: boundedNum(
          body.targetMarginPercent,
          prev.targetMarginPercent,
          0,
          95,
        ),
        manualSellingPriceVnd,
        notes: body.notes !== undefined ? safeStr(body.notes, 800) : prev.notes,
        updatedBy: req.authUser?.displayName || prev.updatedBy,
        updatedAt: new Date().toISOString(),
      };
      draft.costSheets[idx] = next;
      return next;
    });

    if (!updated) {
      res.status(404).json({error: 'Không tìm thấy bảng tính chi phí.'});
      return;
    }
    res.json(updated);
  });

  // Protected (Internal Only): Delete Cost Sheet
  app.delete('/api/cost-sheets/:id', requireAuth, async (req, res) => {
    const id = req.params.id;
    const removed = await updateStore((draft) => {
      const idx = draft.costSheets.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      draft.costSheets.splice(idx, 1);
      return true;
    });
    if (!removed) {
      res.status(404).json({error: 'Không tìm thấy bảng tính chi phí.'});
      return;
    }
    res.json({ok: true});
  });

  // --- Public & Authenticated CMS Override Routes (zero-loss live persistence) ---
  async function requireFirebasePortalModule(
    req: Request,
    res: Response,
    requiredModule: 'admin' | 'news' | 'products',
  ): Promise<VerifiedFirebasePortalUser | null> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({error: 'Vui lòng đăng nhập tài khoản Quản trị viên.'});
      return null;
    }
    const token = authHeader.slice(7).trim();

    // 1. Accept server-issued HMAC SESSION_SECRET token
    const sessionUser = getBearerUser(req);
    if (sessionUser) {
      if (requiredModule === 'admin' && sessionUser.role !== 'admin') {
        res.status(403).json({
          error: 'Chỉ Quản trị viên mới có quyền thực hiện thao tác này.',
        });
        return null;
      }
      return {
        uid: sessionUser.id,
        email: sessionUser.username,
        displayName: sessionUser.displayName,
        role: sessionUser.role,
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
    const user = await verifyFirebasePortalToken(token);
    if (!user) {
      res.status(401).json({error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'});
      return null;
    }
    if (requiredModule === 'admin' && user.role !== 'admin') {
      res.status(403).json({error: 'Chỉ Quản trị viên mới có quyền thực hiện thao tác này.'});
      return null;
    }
    if (
      requiredModule !== 'admin' &&
      user.role !== 'admin' &&
      user.allowedTabs.length > 0 &&
      !user.allowedTabs.includes(requiredModule)
    ) {
      res.status(403).json({error: 'Tài khoản của bạn chưa được cấp quyền cho mục này.'});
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
