import {
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import {
  DEFAULT_COMPANY,
  DEFAULT_SITE_CONTENT,
  SEED_COST_SHEETS,
  SEED_NEWS_ARTICLES,
  SEED_PROCUREMENT_FRUITS,
  SEED_PRODUCTS,
  SEED_PRODUCTS_BY_ID,
  SEED_SUPPLIERS,
} from '../data/seedData';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  emailToKey,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  OperationType,
  secondaryAuth,
  toAccountAuthEmail,
} from '../firebase';
import {
  deleteProductOverride,
  persistNewsOverrides,
  persistProductOverride,
  persistSiteContentOverride,
  readLocalCmsOverrides,
  type SaveSyncResult,
} from './cmsSync';
import type {
  AuthorizedEmailEntry,
  CompanyInfo,
  ContactInquiry,
  FruitCategory,
  InquiryStatus,
  InquiryType,
  NewsArticle,
  NewsCategoryId,
  PortalModule,
  PrimaryAdminConfig,
  ProcurementFruit,
  ProcurementStatus,
  Product,
  ProductCostSheet,
  ProductLineId,
  PublicUser,
  SalesQuote,
  SalesQuoteItem,
  SalesQuoteStatus,
  SiteContent,
  SiteFactoryPhoto,
  Supplier,
  UserRole,
} from '../types';

const ALLOWED_FRUIT_CATEGORIES = new Set<FruitCategory>([
  'Xoài',
  'Thanh long',
  'Mít',
  'Chanh dây',
  'Vỏ bưởi',
  'Mãng cầu',
  'Thơm (Dứa)',
  'Ổi',
  'Cam',
  'Đu đủ',
  'Khác',
]);

const ALLOWED_PRODUCT_LINE_IDS = new Set<ProductLineId>([
  'low-sugar',
  'no-sugar',
  'chocolate',
  'crispy',
  'fruit-bar',
  'chili-salt',
  'other',
]);

export const ALL_PORTAL_MODULES: PortalModule[] = [
  'products',
  'news',
  'suppliers',
  'procurement',
  'costing',
  'sales',
  'inquiries',
];

export function normalizeAllowedTabs(
  raw: unknown,
  role: UserRole,
): PortalModule[] {
  if (role === 'admin') {
    return [...ALL_PORTAL_MODULES];
  }
  if (!Array.isArray(raw)) {
    return [...ALL_PORTAL_MODULES];
  }
  const filtered = raw.filter((item): item is PortalModule =>
    ALL_PORTAL_MODULES.includes(item as PortalModule),
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : ['suppliers'];
}

export function userCanAccessModule(
  user: PublicUser | null,
  mod: PortalModule,
): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  const tabs =
    user.allowedTabs && user.allowedTabs.length > 0
      ? user.allowedTabs
      : ALL_PORTAL_MODULES;
  return tabs.includes(mod);
}

export interface ProductPriceRecord {
  productId: string;
  priceVnd: number | null;
  priceUnit: string;
  updatedBy: string;
  updatedAt: string;
}

const WATERMARKED_IMAGE_REPLACEMENTS: Record<string, string> = {
  '/assets/aistudio/image_75c772dd.png':
    '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
  '/assets/aistudio/image_4abe4afc.png':
    '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
  '/assets/aistudio/image_633a53c1.png':
    '/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg',
  '/assets/aistudio/image_43659584.png':
    '/src/assets/images/soursop_bowl_clean_1797576570963.jpg',
  '/assets/aistudio/image_5c86157b.png':
    '/src/assets/images/mix_fruits_bowl_clean_1797576571330.jpg',
  '/assets/aistudio/image_93e970b7.png':
    '/src/assets/images/mix_fruits_bowl_clean_1797576571330.jpg',
  '/assets/aistudio/image_696fecb9.png':
    '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
  '/assets/aistudio/image_289d8fcb.png':
    '/src/assets/images/red_dragon_slices_clean_1797576572540.jpg',
  '/assets/aistudio/image_e1b3241a.png':
    '/src/assets/images/red_dragon_packs_clean_1797576573196.jpg',
  '/assets/aistudio/image_a26d8677.png':
    '/src/assets/images/white_guava_bowl_clean_1797578621000.jpg',
  '/assets/aistudio/image_9c829bac.png':
    '/src/assets/images/white_guava_orchard_clean_1797578620335.jpg',
  '/assets/aistudio/image_402ef141.png':
    '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
  '/assets/aistudio/image_34b90065.png':
    '/src/assets/images/banana_unsweetened_bowl_clean_1797845247963.jpg',
  '/assets/aistudio/image_b783f58b.png':
    '/src/assets/images/mango_bar_tray_clean_1797845248881.jpg',
  '/assets/aistudio/image_37ae56bb.png':
    '/src/assets/images/mango_bar_wrapped_clean_1797845248454.jpg',
  '/assets/aistudio/image_7eff1075.png':
    '/src/assets/images/mango_bar_nuts_wrapped_clean_1797845250516.jpg',
  '/assets/aistudio/image_dca2f6b1.png':
    '/src/assets/images/passion_fruit_bar_tray_clean_1797919478718.jpg',
  '/assets/aistudio/image_cf3f691e.png':
    '/src/assets/images/red_dragon_bar_tray_clean_1797920680895.jpg',
  '/assets/aistudio/image_402df185.png':
    '/src/assets/images/papaya_bar_tray_clean_1797921632405.jpg',
  '/assets/aistudio/image_7eca5e31.png':
    '/src/assets/images/pineapple_bar_tray_clean_1797923118706.jpg',
  '/assets/aistudio/image_2d7ab1d7.png':
    '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
  '/assets/aistudio/image_698c9fcc.png':
    '/src/assets/images/papaya_pile_clean_1797312265901.jpg',
  '/assets/aistudio/image_6655c920.png':
    '/src/assets/images/papaya_tray_clean_1797312263882.jpg',
};

function sanitizeCleanImageUrl(url: string): string {
  const trimmed = url.trim();
  return WATERMARKED_IMAGE_REPLACEMENTS[trimmed] || trimmed;
}

function toIsoString(val: unknown, fallback = ''): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return fallback || new Date().toISOString();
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

function generateDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${rand}`;
}

export function isPermissionDeniedError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code =
    'code' in error ? String((error as {code?: unknown}).code || '') : '';
  const msg =
    'message' in error
      ? String((error as {message?: unknown}).message || '')
      : '';
  return (
    code === 'permission-denied' ||
    code.endsWith('/permission-denied') ||
    msg.toLowerCase().includes('missing or insufficient permissions') ||
    msg.toLowerCase().includes('permission-denied')
  );
}

export function sanitizeImageForFirestore(
  input: string | undefined,
  fallback: string,
  maxLen = 345_000,
): string {
  if (!input) return fallback;
  const trimmed = input.trim();
  if (!trimmed) return fallback;
  if (trimmed.length > maxLen) return fallback;
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('botanical:') ||
    /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 1000);
    }
  } catch {
    return fallback;
  }
  return fallback;
}

// --- Auth & RBAC ---
export async function resolvePortalUser(
  fbUser: FirebaseUser | null,
): Promise<PublicUser | null> {
  if (!fbUser) {
    return null;
  }
  const email = (fbUser.email || '').trim().toLowerCase();
  if (fbUser.emailVerified && isBootstrappedAdminEmail(email)) {
    let primaryDisplayName =
      fbUser.displayName || 'Quản trị viên chính (Lê Trung Thiên)';
    let isRevoked = false;
    let primaryCreatedAt =
      fbUser.metadata.creationTime || new Date().toISOString();

    try {
      const primarySnap = await getDoc(doc(db, 'system_config', 'primary_admin'));
      if (primarySnap.exists()) {
        const cfg = primarySnap.data();
        const cfgEmail = String(cfg.email || '').trim().toLowerCase();
        if (cfgEmail === email) {
          primaryDisplayName =
            String(cfg.displayName || '') || primaryDisplayName;
          primaryCreatedAt = toIsoString(cfg.updatedAt, primaryCreatedAt);
        } else if (
          email === BOOTSTRAPPED_ADMIN_EMAIL &&
          cfg.revokeOriginalBootstrap === true
        ) {
          isRevoked = true;
        }
      }
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        if (!isBootstrappedAdminEmail(email)) {
          isRevoked = true;
        }
      } else {
        handleFirestoreError(
          error,
          OperationType.GET,
          'system_config/primary_admin',
        );
      }
    }

    if (!isRevoked) {
      return {
        uid: fbUser.uid,
        username: email,
        email,
        displayName: primaryDisplayName,
        role: 'admin',
        allowedTabs: [...ALL_PORTAL_MODULES],
        createdAt: primaryCreatedAt,
      };
    }
  }

  const path = `authorized_users/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'authorized_users', fbUser.uid));
    if (snap.exists()) {
      const data = snap.data();
      const role: UserRole = data.role === 'admin' ? 'admin' : 'staff';
      return {
        uid: fbUser.uid,
        username: String(data.username || email),
        email: String(data.email || email),
        displayName:
          String(data.displayName || '') || fbUser.displayName || email,
        role,
        allowedTabs: normalizeAllowedTabs(data.allowedTabs, role),
        createdAt: toIsoString(data.createdAt),
      };
    }

    if (fbUser.emailVerified && email) {
      const eKey = emailToKey(email);
      if (eKey && eKey.length <= 128 && /^[a-zA-Z0-9_\-]+$/.test(eKey)) {
        const emailSnap = await getDoc(doc(db, 'authorized_emails', eKey));
        if (emailSnap.exists()) {
          const data = emailSnap.data();
          const role: UserRole = data.role === 'admin' ? 'admin' : 'staff';
          return {
            uid: fbUser.uid,
            username: email,
            email,
            displayName:
              String(data.displayName || '') || fbUser.displayName || email,
            role,
            allowedTabs: normalizeAllowedTabs(data.allowedTabs, role),
            createdAt: toIsoString(data.createdAt),
          };
        }
      }
    }

    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- One-time Initial Seed into Firestore (runs only if collections are empty) ---
let seedPromise: Promise<void> | null = null;

export async function ensureInitialFirestoreSeed(
  user: PublicUser,
): Promise<void> {
  if (user.role !== 'admin') return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const [
        companySnap,
        productsSnap,
        newsSnap,
        suppliersSnap,
        costSnap,
        procurementSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'company', 'main')),
        getDocs(collection(db, 'products')),
        getDocs(query(collection(db, 'news'), limit(1))).catch(() => null),
        getDocs(collection(db, 'suppliers')),
        getDocs(collection(db, 'cost_sheets')),
        getDocs(collection(db, 'procurement_fruits')),
      ]);

      const batch = writeBatch(db);
      let hasWrites = false;

      if (!companySnap.exists() && user.role === 'admin') {
        batch.set(doc(db, 'company', 'main'), {
          ...DEFAULT_COMPANY,
          updatedAt: serverTimestamp(),
        });
        hasWrites = true;
      } else if (
        companySnap.exists() &&
        (companySnap.data()?.slogan ===
          'Tinh hoa trái cây Việt – Giữ trọn vị ngon tự nhiên' ||
          companySnap.data()?.email === 'sunemtrunghieu@gmail.com')
      ) {
        batch.update(doc(db, 'company', 'main'), {
          slogan: DEFAULT_COMPANY.slogan,
          email: DEFAULT_COMPANY.email,
          updatedAt: serverTimestamp(),
        });
        hasWrites = true;
      }

      if (productsSnap.empty) {
        for (const p of SEED_PRODUCTS) {
          const {priceVnd, updatedAt: _u, ...publicFields} = p;
          batch.set(doc(db, 'products', p.id), {
            ...publicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', p.id), {
            productId: p.id,
            priceVnd: priceVnd ?? null,
            priceUnit: p.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
        }
        hasWrites = true;
      } else {
        const legacyIngredients = new Set([
          '97% Xoài tươi tuyển chọn Việt Nam, 3% đường mía tinh luyện tự nhiên.',
          '94% Xoài tươi, đường mía, muối ớt rang tự nhiên.',
          '98% Thanh long ruột đỏ tươi, 2% đường mía tinh khiết.',
          '100% Mít nghệ / Mít Thái chín tự nhiên bỏ hạt.',
          '96% Thơm (dứa) tươi chín vàng, 4% đường mía.',
          '88% Vỏ và dịch chanh dây tươi, 12% đường mía ít ngọt.',
          '85% Vỏ bưởi da xanh tươi, đường phèn / đường mía tinh luyện.',
          '90% Thịt mãng cầu xiêm tươi bỏ hạt, 10% đường mía.',
          'Xoài, Thanh long đỏ, Mít, Thơm, Vỏ bưởi sấy dẻo, mật ong hoa rừng nhẹ.',
          '100% trái cây tươi tự nhiên tuyển chọn.',
        ]);
        const legacyOrigins = new Set([
          'Cao Lãnh (Đồng Tháp) & Cái Bè (Tiền Giang), Việt Nam',
          'Đồng bằng Sông Cửu Long, Việt Nam',
          'Hàm Thuận Nam (Bình Thuận) & Châu Thành (Long An)',
          'Tiền Giang & Vĩnh Long, Việt Nam',
          'Hậu Giang & Long An, Việt Nam',
          'Lâm Đồng & Gia Lai, Việt Nam',
          'Châu Thành, Bến Tre, Việt Nam',
          'Tiền Giang & Sóc Trăng, Việt Nam',
          'Việt Nam (Sản xuất tại Nhà máy Lê Trung Thiên)',
          'Việt Nam',
        ]);
        const pineappleSeed = SEED_PRODUCTS_BY_ID['prod-thom-say-deo'];
        const mangoSeed = SEED_PRODUCTS_BY_ID['prod-xoai-nguyen-ban'];
        const jackfruitSeed = SEED_PRODUCTS_BY_ID['prod-mit-say-deo'];
        const passionSeed = SEED_PRODUCTS_BY_ID['prod-chanh-day'];
        const pomeloSeed = SEED_PRODUCTS_BY_ID['prod-vo-buoi'];
        const mixSeed = SEED_PRODUCTS_BY_ID['prod-mix-nhiet-doi'];
        const soursopSeed = SEED_PRODUCTS_BY_ID['prod-mang-cau'];
        const redDragonSeed = SEED_PRODUCTS_BY_ID['prod-thanh-long'];
        const incompleteSeedIds = new Set(['prod-xoai-muoi-ot']);
        for (const d of productsSnap.docs) {
          if (incompleteSeedIds.has(d.id)) {
            batch.delete(d.ref);
            batch.delete(doc(db, 'product_prices', d.id));
            hasWrites = true;
            continue;
          }
          const raw = d.data();
          const curIng = String(raw.ingredients || '');
          const curOri = String(raw.origin || '');
          const curName = String(raw.name || '');
          const curCat = String(raw.fruitCategory || '');
          const curImg = String(raw.imageUrl || '');
          const updates: Record<string, unknown> = {};
          if (legacyIngredients.has(curIng)) {
            updates.ingredients = '';
          }
          if (legacyOrigins.has(curOri)) {
            updates.origin = '';
          }
          const rawGallery = Array.isArray(raw.galleryImages)
            ? raw.galleryImages.map(String)
            : [];
          const hasLegacyMangoGallery =
            d.id === 'prod-xoai-nguyen-ban' &&
            rawGallery.some((u) => u.includes('image_75c772dd'));
          const isLegacyMangoDoc =
            d.id === 'prod-xoai-nguyen-ban' &&
            (curName.trim().toLowerCase() === 'xoài sấy dẻo nguyên bản' ||
              curImg.includes('product_xoai_say_deo_1796193455999'));
          if ((isLegacyMangoDoc || hasLegacyMangoGallery) && mangoSeed) {
            updates.slug = mangoSeed.slug;
            updates.name = mangoSeed.name;
            updates.flavor = mangoSeed.flavor;
            updates.shortDescription = mangoSeed.shortDescription;
            updates.fullDescription = mangoSeed.fullDescription;
            updates.ingredients = mangoSeed.ingredients;
            updates.highlights = mangoSeed.highlights;
            updates.packagingSpecs = mangoSeed.packagingSpecs;
            updates.storageInfo = mangoSeed.storageInfo;
            updates.origin = mangoSeed.origin;
            updates.imageUrl = mangoSeed.imageUrl;
            updates.galleryImages = mangoSeed.galleryImages;
          }
          const isLegacyPineappleDoc =
            (d.id === 'prod-thom-say-deo' || curCat === 'Thơm (Dứa)') &&
            (curName.toLowerCase().includes('khoanh') ||
              curImg.includes('product_thom_say_deo_1796193457481') ||
              curImg.includes('pineapple_rings_clean') ||
              curImg.includes('pineapple_bowl_clean_1797301186691'));
          if (isLegacyPineappleDoc && pineappleSeed) {
            updates.slug = pineappleSeed.slug;
            updates.name = pineappleSeed.name;
            updates.flavor = pineappleSeed.flavor;
            updates.shortDescription = pineappleSeed.shortDescription;
            updates.fullDescription = pineappleSeed.fullDescription;
            updates.ingredients = pineappleSeed.ingredients;
            updates.highlights = pineappleSeed.highlights;
            updates.packagingSpecs = pineappleSeed.packagingSpecs;
            updates.storageInfo = pineappleSeed.storageInfo;
            updates.origin = pineappleSeed.origin;
            updates.imageUrl = pineappleSeed.imageUrl;
          }
          const isLegacyJackfruitDoc =
            (d.id === 'prod-mit-say-deo' || curCat === 'Mít') &&
            (curName.trim().toLowerCase() === 'mít nghệ sấy dẻo tự nhiên' ||
              curImg.includes('product_mit_say_deo_1796193457306'));
          if (isLegacyJackfruitDoc && jackfruitSeed) {
            updates.slug = jackfruitSeed.slug;
            updates.name = jackfruitSeed.name;
            updates.flavor = jackfruitSeed.flavor;
            updates.shortDescription = jackfruitSeed.shortDescription;
            updates.fullDescription = jackfruitSeed.fullDescription;
            updates.ingredients = jackfruitSeed.ingredients;
            updates.highlights = jackfruitSeed.highlights;
            updates.packagingSpecs = jackfruitSeed.packagingSpecs;
            updates.storageInfo = jackfruitSeed.storageInfo;
            updates.origin = jackfruitSeed.origin;
            updates.imageUrl = jackfruitSeed.imageUrl;
          }
          const isLegacyPassionDoc =
            (d.id === 'prod-chanh-day' || curCat === 'Chanh dây') &&
            (curName.trim().toLowerCase() === 'chanh dây sấy dẻo tự nhiên' ||
              curImg === 'botanical:chanh-day' ||
              curImg.includes('image_4abe4afc') ||
              rawGallery.some((u) => u.includes('image_4abe4afc')));
          if (isLegacyPassionDoc && passionSeed) {
            updates.slug = passionSeed.slug;
            updates.name = passionSeed.name;
            updates.flavor = passionSeed.flavor;
            updates.shortDescription = passionSeed.shortDescription;
            updates.fullDescription = passionSeed.fullDescription;
            updates.ingredients = passionSeed.ingredients;
            updates.highlights = passionSeed.highlights;
            updates.packagingSpecs = passionSeed.packagingSpecs;
            updates.storageInfo = passionSeed.storageInfo;
            updates.origin = passionSeed.origin;
            updates.imageUrl = passionSeed.imageUrl;
            updates.galleryImages = passionSeed.galleryImages;
          }
          const isLegacyPomeloDoc =
            (d.id === 'prod-vo-buoi' || curCat === 'Vỏ bưởi') &&
            (curName.trim().toLowerCase() === 'vỏ bưởi sấy dẻo hương tinh dầu' ||
              curImg === 'botanical:vo-buoi' ||
              curImg.includes('image_633a53c1') ||
              rawGallery.some((u) => u.includes('image_633a53c1')));
          if (isLegacyPomeloDoc && pomeloSeed) {
            updates.slug = pomeloSeed.slug;
            updates.name = pomeloSeed.name;
            updates.flavor = pomeloSeed.flavor;
            updates.shortDescription = pomeloSeed.shortDescription;
            updates.fullDescription = pomeloSeed.fullDescription;
            updates.ingredients = pomeloSeed.ingredients;
            updates.highlights = pomeloSeed.highlights;
            updates.packagingSpecs = pomeloSeed.packagingSpecs;
            updates.storageInfo = pomeloSeed.storageInfo;
            updates.origin = pomeloSeed.origin;
            updates.imageUrl = pomeloSeed.imageUrl;
            updates.galleryImages = pomeloSeed.galleryImages;
          }
          const isLegacyMixDoc =
            d.id === 'prod-mix-nhiet-doi' &&
            (curName.trim().toLowerCase() ===
              'hỗn hợp trái cây nhiệt đới sấy dẻo' ||
              curImg.includes('hero_le_trung_thien_1796193456495') ||
              curImg.includes('image_5c86157b') ||
              curImg.includes('image_93e970b7') ||
              rawGallery.some(
                (u) =>
                  u.includes('image_5c86157b') || u.includes('image_93e970b7'),
              ));
          if (isLegacyMixDoc && mixSeed) {
            updates.slug = mixSeed.slug;
            updates.name = mixSeed.name;
            updates.flavor = mixSeed.flavor;
            updates.shortDescription = mixSeed.shortDescription;
            updates.fullDescription = mixSeed.fullDescription;
            updates.ingredients = mixSeed.ingredients;
            updates.highlights = mixSeed.highlights;
            updates.packagingSpecs = mixSeed.packagingSpecs;
            updates.storageInfo = mixSeed.storageInfo;
            updates.origin = mixSeed.origin;
            updates.priceUnit = mixSeed.priceUnit;
            updates.imageUrl = mixSeed.imageUrl;
            updates.galleryImages = mixSeed.galleryImages;
            updates.isFeatured = mixSeed.isFeatured;
          }
          const isLegacySoursopDoc =
            (d.id === 'prod-mang-cau' || curCat === 'Mãng cầu') &&
            (curImg === 'botanical:mang-cau' ||
              String(raw.flavor || '') === 'Nguyên bản' ||
              curImg.includes('image_43659584') ||
              rawGallery.some((u) => u.includes('image_43659584')));
          if (isLegacySoursopDoc && soursopSeed) {
            updates.slug = soursopSeed.slug;
            updates.name = soursopSeed.name;
            updates.flavor = soursopSeed.flavor;
            updates.shortDescription = soursopSeed.shortDescription;
            updates.fullDescription = soursopSeed.fullDescription;
            updates.ingredients = soursopSeed.ingredients;
            updates.highlights = soursopSeed.highlights;
            updates.packagingSpecs = soursopSeed.packagingSpecs;
            updates.storageInfo = soursopSeed.storageInfo;
            updates.origin = soursopSeed.origin;
            updates.imageUrl = soursopSeed.imageUrl;
            updates.galleryImages = soursopSeed.galleryImages;
            updates.isFeatured = soursopSeed.isFeatured;
          }
          if (
            (d.id === 'prod-mix-nhiet-doi' ||
              d.id === 'prod-mang-cau' ||
              curCat === 'Mãng cầu') &&
            String(raw.flavor || '') !== 'Ít đường'
          ) {
            updates.flavor = 'Ít đường';
          }
          const isLegacyRedDragonDoc =
            d.id === 'prod-thanh-long' &&
            (curImg.includes('product_thanh_long_say_deo_1796193456071') ||
              String(raw.flavor || '') === 'Ít đường' ||
              curName.trim().toLowerCase() === 'thanh long ruột đỏ sấy dẻo' ||
              curImg.includes('image_696fecb9') ||
              rawGallery.some(
                (u) =>
                  u.includes('image_696fecb9') ||
                  u.includes('image_289d8fcb') ||
                  u.includes('image_e1b3241a'),
              ));
          if (isLegacyRedDragonDoc && redDragonSeed) {
            updates.slug = redDragonSeed.slug;
            updates.name = redDragonSeed.name;
            updates.flavor = redDragonSeed.flavor;
            updates.shortDescription = redDragonSeed.shortDescription;
            updates.fullDescription = redDragonSeed.fullDescription;
            updates.ingredients = redDragonSeed.ingredients;
            updates.highlights = redDragonSeed.highlights;
            updates.packagingSpecs = redDragonSeed.packagingSpecs;
            updates.storageInfo = redDragonSeed.storageInfo;
            updates.origin = redDragonSeed.origin;
            updates.imageUrl = redDragonSeed.imageUrl;
            updates.galleryImages = redDragonSeed.galleryImages;
            updates.isFeatured = redDragonSeed.isFeatured;
          }
          if (
            d.id === 'prod-thanh-long' &&
            redDragonSeed &&
            !updates.name &&
            (!curName.toLowerCase().includes('không đường') ||
              !String(raw.slug || '').includes('khong-duong') ||
              String(raw.flavor || '') === 'Ít đường')
          ) {
            updates.slug = redDragonSeed.slug;
            updates.name = redDragonSeed.name;
            updates.flavor = redDragonSeed.flavor;
          }
          if (Object.keys(updates).length > 0) {
            updates.updatedAt = serverTimestamp();
            batch.update(d.ref, updates);
            hasWrites = true;
          }
        }
        const whiteDragonSeed = SEED_PRODUCTS_BY_ID['prod-thanh-long-trang'];
        const existingProductIds = new Set(productsSnap.docs.map((docSnap) => docSnap.id));
        const whiteDragonAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_thanh_long_trang') === '1';
        const whiteDragonAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_white_dragon_v1') === '1';
        if (
          whiteDragonSeed &&
          !existingProductIds.has(whiteDragonSeed.id) &&
          !whiteDragonAlreadyDeleted &&
          !whiteDragonAlreadySeeded
        ) {
          const {
            priceVnd: wdPrice,
            updatedAt: _wdUpdated,
            ...wdPublicFields
          } = whiteDragonSeed;
          batch.set(doc(db, 'products', whiteDragonSeed.id), {
            ...wdPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', whiteDragonSeed.id), {
            productId: whiteDragonSeed.id,
            priceVnd: wdPrice ?? null,
            priceUnit: whiteDragonSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const coconutSeed = SEED_PRODUCTS_BY_ID['prod-dua-say-gion'];
        const coconutAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_dua_say_gion') === '1';
        const coconutAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_coconut_chips_v1') === '1';
        if (
          coconutSeed &&
          !existingProductIds.has(coconutSeed.id) &&
          !coconutAlreadyDeleted &&
          !coconutAlreadySeeded
        ) {
          const {
            priceVnd: ccPrice,
            updatedAt: _ccUpdated,
            ...ccPublicFields
          } = coconutSeed;
          batch.set(doc(db, 'products', coconutSeed.id), {
            ...ccPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', coconutSeed.id), {
            productId: coconutSeed.id,
            priceVnd: ccPrice ?? null,
            priceUnit: coconutSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const whiteGuavaSeed = SEED_PRODUCTS_BY_ID['prod-oi-trang-say-deo'];
        const whiteGuavaAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_oi_trang_say_deo') === '1';
        const whiteGuavaAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_white_guava_v1') === '1';
        if (
          whiteGuavaSeed &&
          !existingProductIds.has(whiteGuavaSeed.id) &&
          !whiteGuavaAlreadyDeleted &&
          !whiteGuavaAlreadySeeded
        ) {
          const {
            priceVnd: wgPrice,
            updatedAt: _wgUpdated,
            ...wgPublicFields
          } = whiteGuavaSeed;
          batch.set(doc(db, 'products', whiteGuavaSeed.id), {
            ...wgPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', whiteGuavaSeed.id), {
            productId: whiteGuavaSeed.id,
            priceVnd: wgPrice ?? null,
            priceUnit: whiteGuavaSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoBananaSeed = SEED_PRODUCTS_BY_ID['prod-chuoi-socola'];
        const chocoBananaAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_chuoi_socola') === '1';
        const chocoBananaAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_banana_v1') === '1';
        if (
          chocoBananaSeed &&
          !existingProductIds.has(chocoBananaSeed.id) &&
          !chocoBananaAlreadyDeleted &&
          !chocoBananaAlreadySeeded
        ) {
          const {
            priceVnd: cbPrice,
            updatedAt: _cbUpdated,
            ...cbPublicFields
          } = chocoBananaSeed;
          batch.set(doc(db, 'products', chocoBananaSeed.id), {
            ...cbPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoBananaSeed.id), {
            productId: chocoBananaSeed.id,
            priceVnd: cbPrice ?? null,
            priceUnit: chocoBananaSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoMangoSeed = SEED_PRODUCTS_BY_ID['prod-xoai-socola'];
        const chocoMangoAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_xoai_socola') === '1';
        const chocoMangoAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_mango_v1') === '1';
        if (
          chocoMangoSeed &&
          !existingProductIds.has(chocoMangoSeed.id) &&
          !chocoMangoAlreadyDeleted &&
          !chocoMangoAlreadySeeded
        ) {
          const {
            priceVnd: cmPrice,
            updatedAt: _cmUpdated,
            ...cmPublicFields
          } = chocoMangoSeed;
          batch.set(doc(db, 'products', chocoMangoSeed.id), {
            ...cmPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoMangoSeed.id), {
            productId: chocoMangoSeed.id,
            priceVnd: cmPrice ?? null,
            priceUnit: chocoMangoSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoCutMangoSeed = SEED_PRODUCTS_BY_ID['prod-xoai-cat-socola'];
        const chocoCutMangoAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_xoai_cat_socola') ===
            '1';
        const chocoCutMangoAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_cut_mango_v1') === '1';
        if (
          chocoCutMangoSeed &&
          !existingProductIds.has(chocoCutMangoSeed.id) &&
          !chocoCutMangoAlreadyDeleted &&
          !chocoCutMangoAlreadySeeded
        ) {
          const {
            priceVnd: ccmPrice,
            updatedAt: _ccmUpdated,
            ...ccmPublicFields
          } = chocoCutMangoSeed;
          batch.set(doc(db, 'products', chocoCutMangoSeed.id), {
            ...ccmPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoCutMangoSeed.id), {
            productId: chocoCutMangoSeed.id,
            priceVnd: ccmPrice ?? null,
            priceUnit: chocoCutMangoSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoOrangeSeed = SEED_PRODUCTS_BY_ID['prod-cam-socola'];
        const chocoOrangeAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_cam_socola') === '1';
        const chocoOrangeAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_orange_v1') === '1';
        if (
          chocoOrangeSeed &&
          !existingProductIds.has(chocoOrangeSeed.id) &&
          !chocoOrangeAlreadyDeleted &&
          !chocoOrangeAlreadySeeded
        ) {
          const {
            priceVnd: coPrice,
            updatedAt: _coUpdated,
            ...coPublicFields
          } = chocoOrangeSeed;
          batch.set(doc(db, 'products', chocoOrangeSeed.id), {
            ...coPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoOrangeSeed.id), {
            productId: chocoOrangeSeed.id,
            priceVnd: coPrice ?? null,
            priceUnit: chocoOrangeSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoCutOrangeSeed = SEED_PRODUCTS_BY_ID['prod-cam-cat-socola'];
        const chocoCutOrangeAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_cam_cat_socola') ===
            '1';
        const chocoCutOrangeAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_cut_orange_v1') === '1';
        if (
          chocoCutOrangeSeed &&
          !existingProductIds.has(chocoCutOrangeSeed.id) &&
          !chocoCutOrangeAlreadyDeleted &&
          !chocoCutOrangeAlreadySeeded
        ) {
          const {
            priceVnd: ccoPrice,
            updatedAt: _ccoUpdated,
            ...ccoPublicFields
          } = chocoCutOrangeSeed;
          batch.set(doc(db, 'products', chocoCutOrangeSeed.id), {
            ...ccoPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoCutOrangeSeed.id), {
            productId: chocoCutOrangeSeed.id,
            priceVnd: ccoPrice ?? null,
            priceUnit: chocoCutOrangeSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoPineappleSeed = SEED_PRODUCTS_BY_ID['prod-thom-socola'];
        const chocoPineappleAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_thom_socola') === '1';
        const chocoPineappleAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_pineapple_v1') === '1';
        if (
          chocoPineappleSeed &&
          !existingProductIds.has(chocoPineappleSeed.id) &&
          !chocoPineappleAlreadyDeleted &&
          !chocoPineappleAlreadySeeded
        ) {
          const {
            priceVnd: cpPrice,
            updatedAt: _cpUpdated,
            ...cpPublicFields
          } = chocoPineappleSeed;
          batch.set(doc(db, 'products', chocoPineappleSeed.id), {
            ...cpPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoPineappleSeed.id), {
            productId: chocoPineappleSeed.id,
            priceVnd: cpPrice ?? null,
            priceUnit: chocoPineappleSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const chocoCutPineappleSeed =
          SEED_PRODUCTS_BY_ID['prod-thom-cat-socola'];
        const chocoCutPineappleAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_thom_cat_socola') ===
            '1';
        const chocoCutPineappleAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_choco_cut_pineapple_v1') ===
            '1';
        if (
          chocoCutPineappleSeed &&
          !existingProductIds.has(chocoCutPineappleSeed.id) &&
          !chocoCutPineappleAlreadyDeleted &&
          !chocoCutPineappleAlreadySeeded
        ) {
          const {
            priceVnd: ccpPrice,
            updatedAt: _ccpUpdated,
            ...ccpPublicFields
          } = chocoCutPineappleSeed;
          batch.set(doc(db, 'products', chocoCutPineappleSeed.id), {
            ...ccpPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', chocoCutPineappleSeed.id), {
            productId: chocoCutPineappleSeed.id,
            priceVnd: ccpPrice ?? null,
            priceUnit: chocoCutPineappleSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const mixAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_mix_nhiet_doi') === '1';
        const mixAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_mix_fruits_v1') === '1';
        if (
          mixSeed &&
          !existingProductIds.has(mixSeed.id) &&
          !mixAlreadyDeleted &&
          !mixAlreadySeeded
        ) {
          const {
            priceVnd: mixPrice,
            updatedAt: _mixUpdated,
            ...mixPublicFields
          } = mixSeed;
          batch.set(doc(db, 'products', mixSeed.id), {
            ...mixPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', mixSeed.id), {
            productId: mixSeed.id,
            priceVnd: mixPrice ?? null,
            priceUnit: mixSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const unsweetenedMangoSeed =
          SEED_PRODUCTS_BY_ID['prod-xoai-khong-duong'];
        const unsweetenedMangoAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_xoai_khong_duong') ===
            '1';
        const unsweetenedMangoAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_unsweetened_mango_v1') ===
            '1';
        if (
          unsweetenedMangoSeed &&
          !existingProductIds.has(unsweetenedMangoSeed.id) &&
          !unsweetenedMangoAlreadyDeleted &&
          !unsweetenedMangoAlreadySeeded
        ) {
          const {
            priceVnd: umPrice,
            updatedAt: _umUpdated,
            ...umPublicFields
          } = unsweetenedMangoSeed;
          batch.set(doc(db, 'products', unsweetenedMangoSeed.id), {
            ...umPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', unsweetenedMangoSeed.id), {
            productId: unsweetenedMangoSeed.id,
            priceVnd: umPrice ?? null,
            priceUnit: unsweetenedMangoSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const unsweetenedBananaSeed =
          SEED_PRODUCTS_BY_ID['prod-chuoi-khong-duong'];
        const unsweetenedBananaAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_chuoi_khong_duong') ===
            '1';
        const unsweetenedBananaAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_unsweetened_banana_v1') ===
            '1';
        if (
          unsweetenedBananaSeed &&
          !existingProductIds.has(unsweetenedBananaSeed.id) &&
          !unsweetenedBananaAlreadyDeleted &&
          !unsweetenedBananaAlreadySeeded
        ) {
          const {
            priceVnd: ubPrice,
            updatedAt: _ubUpdated,
            ...ubPublicFields
          } = unsweetenedBananaSeed;
          batch.set(doc(db, 'products', unsweetenedBananaSeed.id), {
            ...ubPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', unsweetenedBananaSeed.id), {
            productId: unsweetenedBananaSeed.id,
            priceVnd: ubPrice ?? null,
            priceUnit: unsweetenedBananaSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const mangoBarSeed = SEED_PRODUCTS_BY_ID['prod-mango-bar'];
        const mangoBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_mango_bar') === '1';
        const mangoBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_mango_bar_v1') === '1';
        if (
          mangoBarSeed &&
          !existingProductIds.has(mangoBarSeed.id) &&
          !mangoBarAlreadyDeleted &&
          !mangoBarAlreadySeeded
        ) {
          const {
            priceVnd: mbPrice,
            updatedAt: _mbUpdated,
            ...mbPublicFields
          } = mangoBarSeed;
          batch.set(doc(db, 'products', mangoBarSeed.id), {
            ...mbPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', mangoBarSeed.id), {
            productId: mangoBarSeed.id,
            priceVnd: mbPrice ?? null,
            priceUnit: mangoBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const passionBarSeed = SEED_PRODUCTS_BY_ID['prod-passion-fruit-bar'];
        const passionBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_passion_fruit_bar') ===
            '1';
        const passionBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_passion_bar_v1') === '1';
        if (
          passionBarSeed &&
          !existingProductIds.has(passionBarSeed.id) &&
          !passionBarAlreadyDeleted &&
          !passionBarAlreadySeeded
        ) {
          const {
            priceVnd: pbPrice,
            updatedAt: _pbUpdated,
            ...pbPublicFields
          } = passionBarSeed;
          batch.set(doc(db, 'products', passionBarSeed.id), {
            ...pbPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', passionBarSeed.id), {
            productId: passionBarSeed.id,
            priceVnd: pbPrice ?? null,
            priceUnit: passionBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const guavaBarSeed = SEED_PRODUCTS_BY_ID['prod-guava-bar'];
        const guavaBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_guava_bar') === '1';
        const guavaBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_guava_bar_v1') === '1';
        if (
          guavaBarSeed &&
          !existingProductIds.has(guavaBarSeed.id) &&
          !guavaBarAlreadyDeleted &&
          !guavaBarAlreadySeeded
        ) {
          const {
            priceVnd: gbPrice,
            updatedAt: _gbUpdated,
            ...gbPublicFields
          } = guavaBarSeed;
          batch.set(doc(db, 'products', guavaBarSeed.id), {
            ...gbPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', guavaBarSeed.id), {
            productId: guavaBarSeed.id,
            priceVnd: gbPrice ?? null,
            priceUnit: guavaBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const redDragonBarSeed =
          SEED_PRODUCTS_BY_ID['prod-red-dragon-fruit-bar'];
        const redDragonBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem(
            'ltt_deleted_prod_red_dragon_fruit_bar',
          ) === '1';
        const redDragonBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_red_dragon_bar_v1') === '1';
        if (
          redDragonBarSeed &&
          !existingProductIds.has(redDragonBarSeed.id) &&
          !redDragonBarAlreadyDeleted &&
          !redDragonBarAlreadySeeded
        ) {
          const {
            priceVnd: rdbPrice,
            updatedAt: _rdbUpdated,
            ...rdbPublicFields
          } = redDragonBarSeed;
          batch.set(doc(db, 'products', redDragonBarSeed.id), {
            ...rdbPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', redDragonBarSeed.id), {
            productId: redDragonBarSeed.id,
            priceVnd: rdbPrice ?? null,
            priceUnit: redDragonBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const papayaBarSeed = SEED_PRODUCTS_BY_ID['prod-papaya-bar'];
        const papayaBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_papaya_bar') === '1';
        const papayaBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_papaya_bar_v1') === '1';
        if (
          papayaBarSeed &&
          !existingProductIds.has(papayaBarSeed.id) &&
          !papayaBarAlreadyDeleted &&
          !papayaBarAlreadySeeded
        ) {
          const {
            priceVnd: ppPrice,
            updatedAt: _ppUpdated,
            ...ppPublicFields
          } = papayaBarSeed;
          batch.set(doc(db, 'products', papayaBarSeed.id), {
            ...ppPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', papayaBarSeed.id), {
            productId: papayaBarSeed.id,
            priceVnd: ppPrice ?? null,
            priceUnit: papayaBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const jackfruitBarSeed = SEED_PRODUCTS_BY_ID['prod-jackfruit-bar'];
        const jackfruitBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_jackfruit_bar') === '1';
        const jackfruitBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_jackfruit_bar_v1') === '1';
        if (
          jackfruitBarSeed &&
          !existingProductIds.has(jackfruitBarSeed.id) &&
          !jackfruitBarAlreadyDeleted &&
          !jackfruitBarAlreadySeeded
        ) {
          const {
            priceVnd: jbPrice,
            updatedAt: _jbUpdated,
            ...jbPublicFields
          } = jackfruitBarSeed;
          batch.set(doc(db, 'products', jackfruitBarSeed.id), {
            ...jbPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', jackfruitBarSeed.id), {
            productId: jackfruitBarSeed.id,
            priceVnd: jbPrice ?? null,
            priceUnit: jackfruitBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const pineappleBarSeed = SEED_PRODUCTS_BY_ID['prod-pineapple-bar'];
        const pineappleBarAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_pineapple_bar') === '1';
        const pineappleBarAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_pineapple_bar_v1') === '1';
        if (
          pineappleBarSeed &&
          !existingProductIds.has(pineappleBarSeed.id) &&
          !pineappleBarAlreadyDeleted &&
          !pineappleBarAlreadySeeded
        ) {
          const {
            priceVnd: pbPrice2,
            updatedAt: _pbUpdated2,
            ...pbPublicFields2
          } = pineappleBarSeed;
          batch.set(doc(db, 'products', pineappleBarSeed.id), {
            ...pbPublicFields2,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', pineappleBarSeed.id), {
            productId: pineappleBarSeed.id,
            priceVnd: pbPrice2 ?? null,
            priceUnit: pineappleBarSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const orangeSlicesSeed = SEED_PRODUCTS_BY_ID['prod-cam-say-deo'];
        const orangeSlicesAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_cam_say_deo') === '1';
        const orangeSlicesAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_orange_slices_v1') === '1';
        if (
          orangeSlicesSeed &&
          !existingProductIds.has(orangeSlicesSeed.id) &&
          !orangeSlicesAlreadyDeleted &&
          !orangeSlicesAlreadySeeded
        ) {
          const {
            priceVnd: osPrice,
            updatedAt: _osUpdated,
            ...osPublicFields
          } = orangeSlicesSeed;
          batch.set(doc(db, 'products', orangeSlicesSeed.id), {
            ...osPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', orangeSlicesSeed.id), {
            productId: orangeSlicesSeed.id,
            priceVnd: osPrice ?? null,
            priceUnit: orangeSlicesSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const pomeloPassionSeed = SEED_PRODUCTS_BY_ID['prod-vo-buoi-chanh-day'];
        const pomeloPassionAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_vo_buoi_chanh_day') ===
            '1';
        const pomeloPassionAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_pomelo_passion_v1') === '1';
        if (
          pomeloPassionSeed &&
          !existingProductIds.has(pomeloPassionSeed.id) &&
          !pomeloPassionAlreadyDeleted &&
          !pomeloPassionAlreadySeeded
        ) {
          const {
            priceVnd: ppPrice,
            updatedAt: _ppUpdated,
            ...ppPublicFields
          } = pomeloPassionSeed;
          batch.set(doc(db, 'products', pomeloPassionSeed.id), {
            ...ppPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', pomeloPassionSeed.id), {
            productId: pomeloPassionSeed.id,
            priceVnd: ppPrice ?? null,
            priceUnit: pomeloPassionSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
        const papayaSeed = SEED_PRODUCTS_BY_ID['prod-du-du-say-deo'];
        const papayaAlreadyDeleted =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_deleted_prod_du_du_say_deo') === '1';
        const papayaAlreadySeeded =
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ltt_seeded_papaya_v1') === '1';
        if (
          papayaSeed &&
          !existingProductIds.has(papayaSeed.id) &&
          !papayaAlreadyDeleted &&
          !papayaAlreadySeeded
        ) {
          const {
            priceVnd: pyPrice,
            updatedAt: _pyUpdated,
            ...pyPublicFields
          } = papayaSeed;
          batch.set(doc(db, 'products', papayaSeed.id), {
            ...pyPublicFields,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'product_prices', papayaSeed.id), {
            productId: papayaSeed.id,
            priceVnd: pyPrice ?? null,
            priceUnit: papayaSeed.priceUnit,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
          hasWrites = true;
        }
      }

      if (newsSnap && newsSnap.empty) {
        for (const art of SEED_NEWS_ARTICLES) {
          const {updatedAt: _u, ...rest} = art;
          batch.set(doc(db, 'news', art.id), {
            ...rest,
            updatedBy: 'Hệ thống',
            updatedAt: serverTimestamp(),
          });
        }
        hasWrites = true;
      }

      if (suppliersSnap.empty) {
        for (const s of SEED_SUPPLIERS) {
          const {updatedAt: _u, ...rest} = s;
          batch.set(doc(db, 'suppliers', s.id), {
            ...rest,
            createdByUid: user.uid,
            updatedAt: serverTimestamp(),
          });
        }
        hasWrites = true;
      }

      if (costSnap.empty) {
        for (const cs of SEED_COST_SHEETS) {
          const {updatedAt: _u, ...rest} = cs;
          batch.set(doc(db, 'cost_sheets', cs.id), {
            ...rest,
            createdByUid: user.uid,
            updatedAt: serverTimestamp(),
          });
        }
        hasWrites = true;
      }

      if (procurementSnap.empty) {
        for (const pf of SEED_PROCUREMENT_FRUITS) {
          const {updatedAt: _u, ...rest} = pf;
          batch.set(doc(db, 'procurement_fruits', pf.id), {
            ...rest,
            createdByUid: user.uid,
            updatedAt: serverTimestamp(),
          });
        }
        hasWrites = true;
      }

      if (hasWrites) {
        await batch.commit();
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('ltt_seeded_white_dragon_v1', '1');
          window.localStorage.setItem('ltt_seeded_coconut_chips_v1', '1');
          window.localStorage.setItem('ltt_seeded_white_guava_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_banana_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_mango_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_cut_mango_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_orange_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_cut_orange_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_pineapple_v1', '1');
          window.localStorage.setItem('ltt_seeded_choco_cut_pineapple_v1', '1');
          window.localStorage.setItem('ltt_seeded_mix_fruits_v1', '1');
          window.localStorage.setItem('ltt_seeded_unsweetened_mango_v1', '1');
          window.localStorage.setItem('ltt_seeded_unsweetened_banana_v1', '1');
          window.localStorage.setItem('ltt_seeded_mango_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_passion_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_guava_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_red_dragon_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_papaya_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_jackfruit_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_pineapple_bar_v1', '1');
          window.localStorage.setItem('ltt_seeded_orange_slices_v1', '1');
          window.localStorage.setItem('ltt_seeded_pomelo_passion_v1', '1');
          window.localStorage.setItem('ltt_seeded_papaya_v1', '1');
        }
      }
    } catch (error) {
      seedPromise = null;
      if (!isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.WRITE, 'initial_seed');
      }
    }
  })();

  return seedPromise;
}

// --- Public Listeners (Unauthenticated Safe) ---
export function subscribePublicCompany(
  onData: (company: CompanyInfo) => void,
): () => void {
  const path = 'company/main';
  return onSnapshot(
    doc(db, 'company', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_COMPANY);
        return;
      }
      const d = snap.data();
      const rawSlogan = String(d.slogan || '').trim();
      const rawEmail = String(d.email || '').trim();
      onData({
        companyName: String(d.companyName || DEFAULT_COMPANY.companyName),
        slogan:
          !rawSlogan ||
          rawSlogan === 'Tinh hoa trái cây Việt – Giữ trọn vị ngon tự nhiên'
            ? DEFAULT_COMPANY.slogan
            : rawSlogan,
        address: String(d.address || DEFAULT_COMPANY.address),
        phone: String(d.phone || DEFAULT_COMPANY.phone),
        email:
          !rawEmail || rawEmail === 'sunemtrunghieu@gmail.com'
            ? DEFAULT_COMPANY.email
            : rawEmail,
        zalo: String(d.zalo || DEFAULT_COMPANY.zalo),
        facebook: String(d.facebook || DEFAULT_COMPANY.facebook),
        businessHours: String(d.businessHours || DEFAULT_COMPANY.businessHours),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribePublicSiteContent(
  onData: (content: SiteContent, isLiveFromFirestore?: boolean) => void,
): () => void {
  const path = 'site_content/main';
  return onSnapshot(
    doc(db, 'site_content', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SITE_CONTENT, false);
        return;
      }
      const d = snap.data();
      const rawPhotos = Array.isArray(d.factoryPhotos) ? d.factoryPhotos : null;
      const filteredRawPhotos = rawPhotos
        ? rawPhotos.filter(
            (item) => !String(item?.imageUrl || '').includes('image_3123b564.png'),
          )
        : null;
      const factoryPhotos: SiteFactoryPhoto[] =
        filteredRawPhotos && filteredRawPhotos.length > 0
          ? filteredRawPhotos.slice(0, 6).map((item, idx) => {
              const fallback =
                DEFAULT_SITE_CONTENT.factoryPhotos[idx] ||
                DEFAULT_SITE_CONTENT.factoryPhotos[0];
              return {
                imageUrl: String(item?.imageUrl || fallback.imageUrl),
                captionVi: String(item?.captionVi || fallback.captionVi),
                captionEn: String(item?.captionEn || fallback.captionEn),
              };
            })
          : DEFAULT_SITE_CONTENT.factoryPhotos;

      onData(
        {
          heroImageUrl: String(
            d.heroImageUrl || DEFAULT_SITE_CONTENT.heroImageUrl,
          ),
          heroTitleVi:
            typeof d.heroTitleVi === 'string' && d.heroTitleVi.trim()
              ? d.heroTitleVi
              : DEFAULT_SITE_CONTENT.heroTitleVi,
          heroTitleEn:
            typeof d.heroTitleEn === 'string' && d.heroTitleEn.trim()
              ? d.heroTitleEn
              : DEFAULT_SITE_CONTENT.heroTitleEn,
          heroSubtitleVi:
            typeof d.heroSubtitleVi === 'string'
              ? d.heroSubtitleVi
              : DEFAULT_SITE_CONTENT.heroSubtitleVi,
          heroSubtitleEn:
            typeof d.heroSubtitleEn === 'string'
              ? d.heroSubtitleEn
              : DEFAULT_SITE_CONTENT.heroSubtitleEn,
          ...(typeof d.heroPrimaryCtaVi === 'string' && d.heroPrimaryCtaVi.trim()
            ? {heroPrimaryCtaVi: d.heroPrimaryCtaVi}
            : {}),
          ...(typeof d.heroPrimaryCtaEn === 'string' && d.heroPrimaryCtaEn.trim()
            ? {heroPrimaryCtaEn: d.heroPrimaryCtaEn}
            : {}),
          ...(typeof d.heroSecondaryCtaVi === 'string' && d.heroSecondaryCtaVi.trim()
            ? {heroSecondaryCtaVi: d.heroSecondaryCtaVi}
            : {}),
          ...(typeof d.heroSecondaryCtaEn === 'string' && d.heroSecondaryCtaEn.trim()
            ? {heroSecondaryCtaEn: d.heroSecondaryCtaEn}
            : {}),
          ...(Array.isArray(d.homeSectionOrder)
            ? {homeSectionOrder: d.homeSectionOrder}
            : {}),
          ...(d.homeSectionVisibility &&
          typeof d.homeSectionVisibility === 'object'
            ? {homeSectionVisibility: d.homeSectionVisibility}
            : {}),
          ...(Array.isArray(d.productLineOrder)
            ? {productLineOrder: d.productLineOrder}
            : {}),
          storyTitleVi:
            typeof d.storyTitleVi === 'string'
              ? d.storyTitleVi
              : DEFAULT_SITE_CONTENT.storyTitleVi,
          storyTitleEn:
            typeof d.storyTitleEn === 'string' && d.storyTitleEn.trim()
              ? d.storyTitleEn.replace(
                  /Le Trung Thien Co\., Ltd\.?/g,
                  'Le Trung Thien Ltd., Co.',
                )
              : DEFAULT_SITE_CONTENT.storyTitleEn,
          storyBodyVi:
            typeof d.storyBodyVi === 'string'
              ? d.storyBodyVi
              : DEFAULT_SITE_CONTENT.storyBodyVi,
          storyBodyEn:
            typeof d.storyBodyEn === 'string'
              ? d.storyBodyEn
              : DEFAULT_SITE_CONTENT.storyBodyEn,
          factoryPhotos,
          updatedBy: typeof d.updatedBy === 'string' ? d.updatedBy : undefined,
          updatedAt: d.updatedAt ? toIsoString(d.updatedAt) : undefined,
        },
        true,
      );
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        console.warn(
          'Firestore rules for site_content/main are not yet deployed; falling back to saved/default homepage content.',
        );
        onData(DEFAULT_SITE_CONTENT, false);
        return;
      }
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribePublicProducts(
  onData: (products: Product[], isEmptyCollection: boolean) => void,
): () => void {
  const path = 'products';
  return onSnapshot(
    collection(db, 'products'),
    (snap) => {
      if (snap.empty) {
        onData(
          SEED_PRODUCTS.map((p) => ({...p, priceVnd: null})),
          true,
        );
        return;
      }
      const items: Product[] = snap.docs
        .map((d) => {
          const raw = d.data();
          const gallery = Array.isArray(raw.galleryImages)
            ? raw.galleryImages
                .map((u) => sanitizeCleanImageUrl(String(u)))
                .filter(Boolean)
                .slice(0, 6)
            : undefined;
          const highlightsEn = Array.isArray(raw.highlightsEn)
            ? raw.highlightsEn.map(String).filter(Boolean)
            : undefined;
          return {
            id: String(raw.id || d.id),
            slug: String(raw.slug || d.id),
            name: String(raw.name || ''),
            nameEn:
              typeof raw.nameEn === 'string' && raw.nameEn.trim()
                ? raw.nameEn
                : undefined,
            fruitCategory: raw.fruitCategory || 'Khác',
            fruitCategories: Array.isArray(raw.fruitCategories)
              ? Array.from(
                  new Set(
                    raw.fruitCategories.filter((c): c is FruitCategory =>
                      typeof c === 'string' && ALLOWED_FRUIT_CATEGORIES.has(c as FruitCategory),
                    ),
                  ),
                ).slice(0, 11)
              : undefined,
            productLines: Array.isArray(raw.productLines)
              ? Array.from(
                  new Set(
                    raw.productLines.filter((l): l is ProductLineId =>
                      typeof l === 'string' && ALLOWED_PRODUCT_LINE_IDS.has(l as ProductLineId),
                    ),
                  ),
                ).slice(0, 7)
              : undefined,
            flavor: raw.flavor || 'Nguyên bản',
            shortDescription: String(raw.shortDescription || ''),
            shortDescriptionEn:
              typeof raw.shortDescriptionEn === 'string' &&
              raw.shortDescriptionEn.trim()
                ? raw.shortDescriptionEn
                : undefined,
            fullDescription: String(raw.fullDescription || ''),
            fullDescriptionEn:
              typeof raw.fullDescriptionEn === 'string' &&
              raw.fullDescriptionEn.trim()
                ? raw.fullDescriptionEn
                : undefined,
            ingredients: String(raw.ingredients || ''),
            ingredientsEn:
              typeof raw.ingredientsEn === 'string' && raw.ingredientsEn.trim()
                ? raw.ingredientsEn
                : undefined,
            highlights: Array.isArray(raw.highlights)
              ? raw.highlights.map(String)
              : [],
            highlightsEn:
              highlightsEn && highlightsEn.length > 0 ? highlightsEn : undefined,
            packagingSpecs: String(raw.packagingSpecs || ''),
            packagingSpecsEn:
              typeof raw.packagingSpecsEn === 'string' &&
              raw.packagingSpecsEn.trim()
                ? raw.packagingSpecsEn
                : undefined,
            storageInfo: String(raw.storageInfo || ''),
            storageInfoEn:
              typeof raw.storageInfoEn === 'string' && raw.storageInfoEn.trim()
                ? raw.storageInfoEn
                : undefined,
            origin: String(raw.origin || ''),
            originEn:
              typeof raw.originEn === 'string' && raw.originEn.trim()
                ? raw.originEn
                : undefined,
            priceVnd: null,
            priceUnit: String(raw.priceUnit || 'Túi 250g'),
            priceUnitEn:
              typeof raw.priceUnitEn === 'string' && raw.priceUnitEn.trim()
                ? raw.priceUnitEn
                : undefined,
            imageUrl: sanitizeCleanImageUrl(
              String(raw.imageUrl || 'botanical:default'),
            ),
            galleryImages: gallery && gallery.length > 0 ? gallery : undefined,
            sku:
              typeof raw.sku === 'string' && raw.sku.trim()
                ? raw.sku.trim()
                : undefined,
            stockQuantity:
              typeof raw.stockQuantity === 'number' &&
              Number.isFinite(raw.stockQuantity)
                ? raw.stockQuantity
                : null,
            isVisible: raw.isVisible !== false,
            isFeatured: Boolean(raw.isFeatured),
            updatedAt: toIsoString(raw.updatedAt),
          };
        })
        .filter((p) => p.id !== 'prod-xoai-muoi-ot')
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
      const whiteDragonSeed = SEED_PRODUCTS_BY_ID['prod-thanh-long-trang'];
      const whiteDragonDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_thanh_long_trang') === '1';
      if (
        whiteDragonSeed &&
        !whiteDragonDeleted &&
        !items.some((p) => p.id === whiteDragonSeed.id)
      ) {
        items.push({...whiteDragonSeed, priceVnd: null});
      }
      const coconutSeed = SEED_PRODUCTS_BY_ID['prod-dua-say-gion'];
      const coconutDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_dua_say_gion') === '1';
      if (
        coconutSeed &&
        !coconutDeleted &&
        !items.some((p) => p.id === coconutSeed.id)
      ) {
        items.push({...coconutSeed, priceVnd: null});
      }
      const whiteGuavaSeed = SEED_PRODUCTS_BY_ID['prod-oi-trang-say-deo'];
      const whiteGuavaDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_oi_trang_say_deo') === '1';
      if (
        whiteGuavaSeed &&
        !whiteGuavaDeleted &&
        !items.some((p) => p.id === whiteGuavaSeed.id)
      ) {
        items.push({...whiteGuavaSeed, priceVnd: null});
      }
      const chocoBananaSeed = SEED_PRODUCTS_BY_ID['prod-chuoi-socola'];
      const chocoBananaDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_chuoi_socola') === '1';
      if (
        chocoBananaSeed &&
        !chocoBananaDeleted &&
        !items.some((p) => p.id === chocoBananaSeed.id)
      ) {
        items.push({...chocoBananaSeed, priceVnd: null});
      }
      const chocoMangoSeed = SEED_PRODUCTS_BY_ID['prod-xoai-socola'];
      const chocoMangoDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_xoai_socola') === '1';
      if (
        chocoMangoSeed &&
        !chocoMangoDeleted &&
        !items.some((p) => p.id === chocoMangoSeed.id)
      ) {
        items.push({...chocoMangoSeed, priceVnd: null});
      }
      const chocoCutMangoSeed = SEED_PRODUCTS_BY_ID['prod-xoai-cat-socola'];
      const chocoCutMangoDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_xoai_cat_socola') === '1';
      if (
        chocoCutMangoSeed &&
        !chocoCutMangoDeleted &&
        !items.some((p) => p.id === chocoCutMangoSeed.id)
      ) {
        items.push({...chocoCutMangoSeed, priceVnd: null});
      }
      const chocoOrangeSeed = SEED_PRODUCTS_BY_ID['prod-cam-socola'];
      const chocoOrangeDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_cam_socola') === '1';
      if (
        chocoOrangeSeed &&
        !chocoOrangeDeleted &&
        !items.some((p) => p.id === chocoOrangeSeed.id)
      ) {
        items.push({...chocoOrangeSeed, priceVnd: null});
      }
      const chocoCutOrangeSeed = SEED_PRODUCTS_BY_ID['prod-cam-cat-socola'];
      const chocoCutOrangeDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_cam_cat_socola') === '1';
      if (
        chocoCutOrangeSeed &&
        !chocoCutOrangeDeleted &&
        !items.some((p) => p.id === chocoCutOrangeSeed.id)
      ) {
        items.push({...chocoCutOrangeSeed, priceVnd: null});
      }
      const chocoPineappleSeed = SEED_PRODUCTS_BY_ID['prod-thom-socola'];
      const chocoPineappleDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_thom_socola') === '1';
      if (
        chocoPineappleSeed &&
        !chocoPineappleDeleted &&
        !items.some((p) => p.id === chocoPineappleSeed.id)
      ) {
        items.push({...chocoPineappleSeed, priceVnd: null});
      }
      const chocoCutPineappleSeed =
        SEED_PRODUCTS_BY_ID['prod-thom-cat-socola'];
      const chocoCutPineappleDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_thom_cat_socola') === '1';
      if (
        chocoCutPineappleSeed &&
        !chocoCutPineappleDeleted &&
        !items.some((p) => p.id === chocoCutPineappleSeed.id)
      ) {
        items.push({...chocoCutPineappleSeed, priceVnd: null});
      }
      const mixSeed = SEED_PRODUCTS_BY_ID['prod-mix-nhiet-doi'];
      const mixDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_mix_nhiet_doi') === '1';
      if (
        mixSeed &&
        !mixDeleted &&
        !items.some((p) => p.id === mixSeed.id)
      ) {
        items.push({...mixSeed, priceVnd: null});
      }
      const unsweetenedMangoSeed =
        SEED_PRODUCTS_BY_ID['prod-xoai-khong-duong'];
      const unsweetenedMangoDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_xoai_khong_duong') ===
          '1';
      if (
        unsweetenedMangoSeed &&
        !unsweetenedMangoDeleted &&
        !items.some((p) => p.id === unsweetenedMangoSeed.id)
      ) {
        items.push({...unsweetenedMangoSeed, priceVnd: null});
      }
      const unsweetenedBananaSeed =
        SEED_PRODUCTS_BY_ID['prod-chuoi-khong-duong'];
      const unsweetenedBananaDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_chuoi_khong_duong') ===
          '1';
      if (
        unsweetenedBananaSeed &&
        !unsweetenedBananaDeleted &&
        !items.some((p) => p.id === unsweetenedBananaSeed.id)
      ) {
        items.push({...unsweetenedBananaSeed, priceVnd: null});
      }
      const mangoBarSeed = SEED_PRODUCTS_BY_ID['prod-mango-bar'];
      const mangoBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_mango_bar') === '1';
      if (
        mangoBarSeed &&
        !mangoBarDeleted &&
        !items.some((p) => p.id === mangoBarSeed.id)
      ) {
        items.push({...mangoBarSeed, priceVnd: null});
      }
      const passionBarSeed = SEED_PRODUCTS_BY_ID['prod-passion-fruit-bar'];
      const passionBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_passion_fruit_bar') ===
          '1';
      if (
        passionBarSeed &&
        !passionBarDeleted &&
        !items.some((p) => p.id === passionBarSeed.id)
      ) {
        items.push({...passionBarSeed, priceVnd: null});
      }
      const guavaBarSeed = SEED_PRODUCTS_BY_ID['prod-guava-bar'];
      const guavaBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_guava_bar') === '1';
      if (
        guavaBarSeed &&
        !guavaBarDeleted &&
        !items.some((p) => p.id === guavaBarSeed.id)
      ) {
        items.push({...guavaBarSeed, priceVnd: null});
      }
      const redDragonBarSeed =
        SEED_PRODUCTS_BY_ID['prod-red-dragon-fruit-bar'];
      const redDragonBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_red_dragon_fruit_bar') ===
          '1';
      if (
        redDragonBarSeed &&
        !redDragonBarDeleted &&
        !items.some((p) => p.id === redDragonBarSeed.id)
      ) {
        items.push({...redDragonBarSeed, priceVnd: null});
      }
      const papayaBarSeed = SEED_PRODUCTS_BY_ID['prod-papaya-bar'];
      const papayaBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_papaya_bar') === '1';
      if (
        papayaBarSeed &&
        !papayaBarDeleted &&
        !items.some((p) => p.id === papayaBarSeed.id)
      ) {
        items.push({...papayaBarSeed, priceVnd: null});
      }
      const jackfruitBarSeed = SEED_PRODUCTS_BY_ID['prod-jackfruit-bar'];
      const jackfruitBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_jackfruit_bar') === '1';
      if (
        jackfruitBarSeed &&
        !jackfruitBarDeleted &&
        !items.some((p) => p.id === jackfruitBarSeed.id)
      ) {
        items.push({...jackfruitBarSeed, priceVnd: null});
      }
      const pineappleBarSeed = SEED_PRODUCTS_BY_ID['prod-pineapple-bar'];
      const pineappleBarDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_pineapple_bar') === '1';
      if (
        pineappleBarSeed &&
        !pineappleBarDeleted &&
        !items.some((p) => p.id === pineappleBarSeed.id)
      ) {
        items.push({...pineappleBarSeed, priceVnd: null});
      }
      const orangeSlicesSeed = SEED_PRODUCTS_BY_ID['prod-cam-say-deo'];
      const orangeSlicesDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_cam_say_deo') === '1';
      if (
        orangeSlicesSeed &&
        !orangeSlicesDeleted &&
        !items.some((p) => p.id === orangeSlicesSeed.id)
      ) {
        items.push({...orangeSlicesSeed, priceVnd: null});
      }
      const pomeloPassionSeed = SEED_PRODUCTS_BY_ID['prod-vo-buoi-chanh-day'];
      const pomeloPassionDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_vo_buoi_chanh_day') ===
          '1';
      if (
        pomeloPassionSeed &&
        !pomeloPassionDeleted &&
        !items.some((p) => p.id === pomeloPassionSeed.id)
      ) {
        items.push({...pomeloPassionSeed, priceVnd: null});
      }
      const papayaSeed = SEED_PRODUCTS_BY_ID['prod-du-du-say-deo'];
      const papayaDeleted =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ltt_deleted_prod_du_du_say_deo') === '1';
      if (
        papayaSeed &&
        !papayaDeleted &&
        !items.some((p) => p.id === papayaSeed.id)
      ) {
        items.push({...papayaSeed, priceVnd: null});
      }
      onData(items, false);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

function parseNewsDoc(d: QueryDocumentSnapshot): NewsArticle {
  const raw = d.data();
  const catRaw = String(raw.category || 'events');
  const category: NewsCategoryId =
    catRaw === 'science' || catRaw === 'market' ? catRaw : 'events';
  return {
    id: String(raw.id || d.id),
    category,
    date: String(raw.date || ''),
    readTimeMinutes: Math.max(
      1,
      Math.min(120, Number(raw.readTimeMinutes) || 4),
    ),
    imageUrl: String(
      raw.imageUrl || '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
    ),
    viAlt: String(raw.viAlt || raw.viTitle || ''),
    enAlt: String(raw.enAlt || raw.enTitle || ''),
    viTitle: String(raw.viTitle || ''),
    enTitle: String(raw.enTitle || ''),
    viExcerpt: String(raw.viExcerpt || ''),
    enExcerpt: String(raw.enExcerpt || ''),
    viBody: Array.isArray(raw.viBody) ? raw.viBody.map(String) : [],
    enBody: Array.isArray(raw.enBody) ? raw.enBody.map(String) : [],
    isPublished: raw.isPublished !== false,
    updatedBy: typeof raw.updatedBy === 'string' ? raw.updatedBy : undefined,
    updatedAt: raw.updatedAt ? toIsoString(raw.updatedAt) : undefined,
  };
}

function parseArticleSortKey(article: NewsArticle): number {
  const parts = article.date.split('/');
  if (parts.length === 3) {
    const day = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const year = Number(parts[2]);
    const dt = new Date(year, month, day).getTime();
    if (!Number.isNaN(dt)) return dt;
  }
  if (article.updatedAt) {
    const ts = Date.parse(article.updatedAt);
    if (!Number.isNaN(ts)) return ts;
  }
  return 0;
}

export function subscribePublicNews(
  onData: (articles: NewsArticle[], isLiveFromFirestore?: boolean) => void,
): () => void {
  const path = 'news';
  const q = query(
    collection(db, 'news'),
    where('isPublished', '==', true),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(SEED_NEWS_ARTICLES, false);
        return;
      }
      const list = snap.docs
        .map(parseNewsDoc)
        .sort((a, b) => parseArticleSortKey(b) - parseArticleSortKey(a));
      onData(list, true);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        console.warn(
          'Firestore rules for news are not yet deployed; falling back to saved/bundled news articles.',
        );
        onData(SEED_NEWS_ARTICLES, false);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAdminNews(
  onData: (articles: NewsArticle[], rulesPending?: boolean) => void,
): () => void {
  const path = 'news';
  return onSnapshot(
    query(collection(db, 'news'), limit(100)),
    (snap) => {
      if (snap.empty) {
        const localOv = readLocalCmsOverrides().news;
        onData(localOv || SEED_NEWS_ARTICLES, false);
        return;
      }
      const list = snap.docs
        .map(parseNewsDoc)
        .sort((a, b) => parseArticleSortKey(b) - parseArticleSortKey(a));
      onData(list, false);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        console.warn(
          'Firestore rules for news are not yet deployed; displaying saved/seed articles in admin.',
        );
        const localOv = readLocalCmsOverrides().news;
        onData(localOv || SEED_NEWS_ARTICLES, true);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function saveNewsArticle(
  input: Omit<NewsArticle, 'id' | 'updatedBy' | 'updatedAt'>,
  editingId: string | null,
  actorName: string,
  currentArticles?: NewsArticle[],
): Promise<SaveSyncResult> {
  const id = editingId || generateDocId('news');
  const path = `news/${id}`;
  const cleanViTitle = input.viTitle.trim().slice(0, 240);
  const cleanEnTitle = (input.enTitle.trim() || cleanViTitle).slice(0, 240);
  const imageUrl = sanitizeImageForFirestore(
    input.imageUrl,
    '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
    345_000,
  );
  const viBody = input.viBody
    .map((p) => p.trim().slice(0, 4000))
    .filter(Boolean)
    .slice(0, 30);
  const enBodyRaw = input.enBody
    .map((p) => p.trim().slice(0, 4000))
    .filter(Boolean)
    .slice(0, 30);
  const enBody = enBodyRaw.length > 0 ? enBodyRaw : viBody;

  const baseArticle: Omit<NewsArticle, 'updatedAt'> = {
    id,
    category: input.category,
    date: input.date.trim().slice(0, 32) || '01/01/2026',
    readTimeMinutes: Math.max(
      1,
      Math.min(120, Math.round(Number(input.readTimeMinutes) || 4)),
    ),
    imageUrl,
    viAlt: (input.viAlt.trim() || cleanViTitle).slice(0, 240),
    enAlt: (input.enAlt.trim() || cleanEnTitle).slice(0, 240),
    viTitle: cleanViTitle,
    enTitle: cleanEnTitle,
    viExcerpt: input.viExcerpt.trim().slice(0, 600),
    enExcerpt: (input.enExcerpt.trim() || input.viExcerpt.trim()).slice(0, 600),
    viBody,
    enBody,
    isPublished: Boolean(input.isPublished),
    updatedBy: actorName.trim().slice(0, 100) || 'Admin',
  };

  const stampedArticle: NewsArticle = {
    ...baseArticle,
    updatedAt: new Date().toISOString(),
  };

  const existingList =
    currentArticles && currentArticles.length > 0
      ? currentArticles
      : readLocalCmsOverrides().news || SEED_NEWS_ARTICLES;
  const nextList = existingList.some((a) => a.id === id)
    ? existingList.map((a) => (a.id === id ? stampedArticle : a))
    : [stampedArticle, ...existingList];

  const savedToServer = await persistNewsOverrides(nextList);

  const payload = {
    ...baseArticle,
    updatedAt: serverTimestamp(),
  };

  try {
    if (editingId) {
      const existingSnap = await getDoc(doc(db, 'news', id));
      if (existingSnap.exists()) {
        const {id: _keepId, ...updateFields} = payload;
        await updateDoc(doc(db, 'news', id), updateFields);
      } else {
        await setDoc(doc(db, 'news', id), payload);
      }
    } else {
      await setDoc(doc(db, 'news', id), payload);
    }
    return {savedToCloud: true, savedToServer};
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      return {savedToCloud: false, savedToServer};
    }
    handleFirestoreError(
      error,
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteNewsArticle(
  articleId: string,
  currentArticles?: NewsArticle[],
): Promise<SaveSyncResult> {
  const existingList =
    currentArticles && currentArticles.length > 0
      ? currentArticles
      : readLocalCmsOverrides().news || SEED_NEWS_ARTICLES;
  const nextList = existingList.filter((a) => a.id !== articleId);
  const savedToServer = await persistNewsOverrides(nextList);

  try {
    await deleteDoc(doc(db, 'news', articleId));
    return {savedToCloud: true, savedToServer};
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      return {savedToCloud: false, savedToServer};
    }
    handleFirestoreError(error, OperationType.DELETE, `news/${articleId}`);
  }
}

export async function submitPublicInquiry(input: {
  customerName: string;
  phone: string;
  email: string;
  interestedProduct: string;
  inquiryType: InquiryType;
  message: string;
}): Promise<ContactInquiry> {
  const id = generateDocId('inq');
  const path = `inquiries/${id}`;
  const docData = {
    id,
    customerName: input.customerName.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 40),
    email: input.email.trim().slice(0, 140),
    interestedProduct:
      input.interestedProduct.trim().slice(0, 160) || 'Tư vấn chung',
    inquiryType: input.inquiryType,
    message: input.message.trim().slice(0, 1500),
    status: 'Mới tiếp nhận' as InquiryStatus,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', id), docData);
    return {
      ...docData,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Authenticated Internal Listeners ---
export function subscribeInternalProductPrices(
  onData: (priceMap: Record<string, ProductPriceRecord>) => void,
): () => void {
  const path = 'product_prices';
  return onSnapshot(
    collection(db, 'product_prices'),
    (snap) => {
      const map: Record<string, ProductPriceRecord> = {};
      snap.docs.forEach((d) => {
        const raw = d.data();
        const pid = String(raw.productId || d.id);
        map[pid] = {
          productId: pid,
          priceVnd:
            typeof raw.priceVnd === 'number' ? raw.priceVnd : null,
          priceUnit: String(raw.priceUnit || ''),
          updatedBy: String(raw.updatedBy || ''),
          updatedAt: toIsoString(raw.updatedAt),
        };
      });
      onData(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeSuppliers(
  onData: (suppliers: Supplier[]) => void,
): () => void {
  const path = 'suppliers';
  return onSnapshot(
    collection(db, 'suppliers'),
    (snap) => {
      const list: Supplier[] = snap.docs
        .map((d) => {
          const raw = d.data();
          return {
            id: String(raw.id || d.id),
            supplierName: String(raw.supplierName || ''),
            supplierType: raw.supplierType || 'Nhà vườn',
            contactName: String(raw.contactName || ''),
            phone: String(raw.phone || ''),
            address: String(raw.address || ''),
            province: String(raw.province || ''),
            growingRegion: String(raw.growingRegion || ''),
            fruitType: raw.fruitType || 'Khác',
            supplyVolume: String(raw.supplyVolume || ''),
            expectedPriceVnd: Number(raw.expectedPriceVnd || 0),
            harvestSeason: String(raw.harvestSeason || ''),
            qualityGrade: String(raw.qualityGrade || ''),
            imageUrl: sanitizeCleanImageUrl(
              String(raw.imageUrl || 'botanical:default'),
            ),
            notes: String(raw.notes || ''),
            createdBy: String(raw.createdBy || ''),
            updatedAt: toIsoString(raw.updatedAt),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeCostSheets(
  onData: (sheets: ProductCostSheet[]) => void,
): () => void {
  const path = 'cost_sheets';
  return onSnapshot(
    collection(db, 'cost_sheets'),
    (snap) => {
      const list: ProductCostSheet[] = snap.docs
        .map((d) => {
          const raw = d.data();
          return {
            id: String(raw.id || d.id),
            title: String(raw.title || ''),
            linkedProductId:
              typeof raw.linkedProductId === 'string' && raw.linkedProductId
                ? raw.linkedProductId
                : null,
            unitLabel: String(raw.unitLabel || 'Túi 250g'),
            packageWeightGrams: Number(raw.packageWeightGrams || 250),
            freshFruitName: String(raw.freshFruitName || ''),
            freshFruitPricePerKg: Number(raw.freshFruitPricePerKg || 0),
            conversionRateKg: Number(raw.conversionRateKg || 1),
            additives: Array.isArray(raw.additives) ? raw.additives : [],
            packagingCostPerUnitVnd: Number(raw.packagingCostPerUnitVnd || 0),
            laborCostPerKgOutputVnd: Number(raw.laborCostPerKgOutputVnd || 0),
            energyAndOverheadPerKgOutputVnd: Number(
              raw.energyAndOverheadPerKgOutputVnd || 0,
            ),
            otherCosts: Array.isArray(raw.otherCosts) ? raw.otherCosts : [],
            taxVatPercent: Number(raw.taxVatPercent || 0),
            taxCorporatePercent: Number(raw.taxCorporatePercent || 0),
            taxOtherPercent: Number(raw.taxOtherPercent || 0),
            targetMarginPercent: Number(raw.targetMarginPercent || 20),
            manualSellingPriceVnd:
              typeof raw.manualSellingPriceVnd === 'number'
                ? raw.manualSellingPriceVnd
                : null,
            notes: String(raw.notes || ''),
            updatedBy: String(raw.updatedBy || ''),
            createdByUid:
              typeof raw.createdByUid === 'string'
                ? raw.createdByUid
                : undefined,
            updatedAt: toIsoString(raw.updatedAt),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeSalesQuotes(
  onData: (quotes: SalesQuote[]) => void,
): () => void {
  const path = 'sales_quotes';
  return onSnapshot(
    collection(db, 'sales_quotes'),
    (snap) => {
      const list: SalesQuote[] = snap.docs
        .map((d) => {
          const raw = d.data();
          const itemsRaw = Array.isArray(raw.items) ? raw.items : [];
          const items: SalesQuoteItem[] = itemsRaw.map((item) => ({
            costSheetId: String(item.costSheetId || ''),
            productTitle: String(item.productTitle || ''),
            unitLabel: String(item.unitLabel || ''),
            quantity: Number(item.quantity || 1),
            costPerUnitVnd: Number(item.costPerUnitVnd || 0),
            breakevenPriceVnd: Number(item.breakevenPriceVnd || 0),
            quotedPriceVnd: Number(item.quotedPriceVnd || 0),
            netProfitPerUnitVnd: Number(item.netProfitPerUnitVnd || 0),
            netMarginPercent: Number(item.netMarginPercent || 0),
          }));
          return {
            id: String(raw.id || d.id),
            quoteCode: String(raw.quoteCode || ''),
            customerName: String(raw.customerName || ''),
            customerPhone: String(raw.customerPhone || ''),
            customerEmail: String(raw.customerEmail || ''),
            status: (raw.status as SalesQuoteStatus) || 'Nháp',
            items,
            totalRevenueVnd: Number(raw.totalRevenueVnd || 0),
            totalCostVnd: Number(raw.totalCostVnd || 0),
            totalNetProfitVnd: Number(raw.totalNetProfitVnd || 0),
            overallMarginPercent: Number(raw.overallMarginPercent || 0),
            notes: String(raw.notes || ''),
            createdBy: String(raw.createdBy || ''),
            createdByUid:
              typeof raw.createdByUid === 'string'
                ? raw.createdByUid
                : undefined,
            updatedAt: toIsoString(raw.updatedAt),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeProcurementFruits(
  onData: (items: ProcurementFruit[]) => void,
): () => void {
  const path = 'procurement_fruits';
  return onSnapshot(
    collection(db, 'procurement_fruits'),
    (snap) => {
      const list: ProcurementFruit[] = snap.docs
        .map((d) => {
          const raw = d.data();
          return {
            id: String(raw.id || d.id),
            fruitGroup: String(raw.fruitGroup || 'Khác'),
            varietyName: String(raw.varietyName || ''),
            purchasePriceVnd: Number(raw.purchasePriceVnd || 0),
            unit: String(raw.unit || 'kg'),
            qualityGrade: String(raw.qualityGrade || ''),
            region: String(raw.region || ''),
            status: (raw.status as ProcurementStatus) || 'Đang thu mua',
            notes: String(raw.notes || ''),
            updatedBy: String(raw.updatedBy || ''),
            createdByUid:
              typeof raw.createdByUid === 'string'
                ? raw.createdByUid
                : undefined,
            updatedAt: toIsoString(raw.updatedAt),
          };
        })
        .sort((a, b) => {
          const groupCmp = a.fruitGroup.localeCompare(b.fruitGroup, 'vi');
          if (groupCmp !== 0) return groupCmp;
          return a.varietyName.localeCompare(b.varietyName, 'vi');
        });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeInquiries(
  onData: (inquiries: ContactInquiry[]) => void,
): () => void {
  const path = 'inquiries';
  return onSnapshot(
    collection(db, 'inquiries'),
    (snap) => {
      const list: ContactInquiry[] = snap.docs
        .map((d) => {
          const raw = d.data();
          return {
            id: String(raw.id || d.id),
            customerName: String(raw.customerName || ''),
            phone: String(raw.phone || ''),
            email: String(raw.email || ''),
            interestedProduct: String(raw.interestedProduct || ''),
            inquiryType: raw.inquiryType || 'Tư vấn sản phẩm',
            message: String(raw.message || ''),
            status: raw.status || 'Mới tiếp nhận',
            createdAt: toIsoString(raw.createdAt),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAuthorizedUsers(
  onData: (users: PublicUser[]) => void,
): () => void {
  const path = 'authorized_users';
  return onSnapshot(
    collection(db, 'authorized_users'),
    (snap) => {
      const list: PublicUser[] = snap.docs.map((d) => {
        const raw = d.data();
        const role: UserRole = raw.role === 'admin' ? 'admin' : 'staff';
        return {
          uid: String(raw.uid || d.id),
          username: String(raw.username || raw.email || d.id),
          email: String(raw.email || ''),
          displayName: String(raw.displayName || raw.username || d.id),
          role,
          allowedTabs: normalizeAllowedTabs(raw.allowedTabs, role),
          createdAt: toIsoString(raw.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAuthorizedEmails(
  onData: (entries: AuthorizedEmailEntry[]) => void,
): () => void {
  const path = 'authorized_emails';
  return onSnapshot(
    collection(db, 'authorized_emails'),
    (snap) => {
      const list: AuthorizedEmailEntry[] = snap.docs
        .map((d) => {
          const raw = d.data();
          const role: UserRole = raw.role === 'admin' ? 'admin' : 'staff';
          return {
            emailKey: String(raw.emailKey || d.id),
            email: String(raw.email || ''),
            displayName: String(raw.displayName || raw.email || d.id),
            role,
            allowedTabs: normalizeAllowedTabs(raw.allowedTabs, role),
            createdAt: toIsoString(raw.createdAt),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribePrimaryAdminConfig(
  onData: (config: PrimaryAdminConfig | null) => void,
): () => void {
  const path = 'system_config/primary_admin';
  return onSnapshot(
    doc(db, 'system_config', 'primary_admin'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const raw = snap.data();
      onData({
        email: String(raw.email || BOOTSTRAPPED_ADMIN_EMAIL)
          .trim()
          .toLowerCase(),
        displayName: String(
          raw.displayName || 'Quản trị viên chính (Lê Trung Thiên)',
        ),
        revokeOriginalBootstrap: Boolean(raw.revokeOriginalBootstrap),
        updatedBy: String(raw.updatedBy || ''),
        updatedAt: toIsoString(raw.updatedAt),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export async function savePrimaryAdminConfig(
  input: {
    email: string;
    displayName: string;
    revokeOriginalBootstrap: boolean;
  },
  actor: PublicUser,
): Promise<{email: string; revokedCurrentUser: boolean}> {
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Vui lòng nhập đúng định dạng địa chỉ email Google.');
  }
  const eKey = emailToKey(cleanEmail);
  if (!eKey || eKey.length > 128 || !/^[a-zA-Z0-9_\-]+$/.test(eKey)) {
    throw new Error('Địa chỉ email không hợp lệ hoặc quá dài.');
  }
  const cleanDisplayName = input.displayName.trim().slice(0, 100) || cleanEmail;
  const shouldRevokeOriginal =
    cleanEmail !== BOOTSTRAPPED_ADMIN_EMAIL &&
    Boolean(input.revokeOriginalBootstrap);

  const path = 'system_config/primary_admin';
  try {
    const batch = writeBatch(db);
    const existingPrimary = await getDoc(doc(db, 'system_config', 'primary_admin'));
    const primaryPayload = {
      email: cleanEmail,
      displayName: cleanDisplayName,
      revokeOriginalBootstrap: shouldRevokeOriginal,
      updatedBy: (actor.displayName || actor.email).slice(0, 100),
      updatedAt: serverTimestamp(),
    };
    if (existingPrimary.exists()) {
      batch.update(doc(db, 'system_config', 'primary_admin'), primaryPayload);
    } else {
      batch.set(doc(db, 'system_config', 'primary_admin'), primaryPayload);
    }

    if (cleanEmail !== BOOTSTRAPPED_ADMIN_EMAIL) {
      const emailSnap = await getDoc(doc(db, 'authorized_emails', eKey));
      if (emailSnap.exists()) {
        batch.update(doc(db, 'authorized_emails', eKey), {
          displayName: cleanDisplayName,
          role: 'admin',
          allowedTabs: ALL_PORTAL_MODULES,
        });
      } else {
        batch.set(doc(db, 'authorized_emails', eKey), {
          emailKey: eKey,
          email: cleanEmail,
          displayName: cleanDisplayName,
          role: 'admin',
          allowedTabs: ALL_PORTAL_MODULES,
          createdAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();

    const revokedCurrentUser =
      shouldRevokeOriginal &&
      actor.email.trim().toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

    return {email: cleanEmail, revokedCurrentUser};
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Internal Mutations ---
export async function saveProductWithPrice(
  input: Omit<Product, 'id' | 'slug' | 'updatedAt'> & {slug?: string},
  editingId: string | null,
  actorName: string,
): Promise<SaveSyncResult> {
  const id = editingId || generateDocId('prod');
  const slug =
    input.slug || `${makeSlug(input.name)}-${Date.now().toString().slice(-4)}`;
  const primaryImage = sanitizeImageForFirestore(
    input.imageUrl,
    'botanical:default',
    345_000,
  );
  const rawGallery = Array.isArray(input.galleryImages)
    ? input.galleryImages
        .map((img) => sanitizeImageForFirestore(img, '', 195_000))
        .filter(Boolean)
    : [];
  const dedupedGallery = Array.from(new Set(rawGallery)).slice(0, 6);
  const totalImageBytes =
    primaryImage.length +
    dedupedGallery.reduce((sum, item) => sum + item.length, 0);
  if (totalImageBytes > 720_000) {
    throw new Error(
      'Tổng dung lượng ảnh sản phẩm quá lớn (>720KB). Vui lòng giảm số lượng ảnh tải lên hoặc dùng ảnh nhẹ hơn.',
    );
  }

  const cleanNameEn = (input.nameEn || '').trim().slice(0, 140);
  const cleanShortEn = (input.shortDescriptionEn || '').trim().slice(0, 400);
  const cleanFullEn = (input.fullDescriptionEn || '').trim().slice(0, 2000);
  const cleanIngEn = (input.ingredientsEn || '').trim().slice(0, 400);
  const cleanHighlightsEn = (input.highlightsEn || [])
    .map((h) => h.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, 8);
  const cleanPkgEn = (input.packagingSpecsEn || '').trim().slice(0, 300);
  const cleanStorageEn = (input.storageInfoEn || '').trim().slice(0, 300);
  const cleanOriginEn = (input.originEn || '').trim().slice(0, 200);
  const cleanPriceUnitEn = (input.priceUnitEn || '').trim().slice(0, 80);

  const publicFieldsBase = {
    id,
    slug: slug.slice(0, 180),
    name: input.name.trim().slice(0, 140),
    fruitCategory: input.fruitCategory,
    flavor: input.flavor,
    shortDescription:
      input.shortDescription.trim().slice(0, 400) ||
      `${input.name.trim()} được sản xuất từ nguồn trái cây tươi tuyển chọn Việt Nam.`,
    fullDescription:
      input.fullDescription.trim().slice(0, 2000) ||
      input.shortDescription.trim().slice(0, 400) ||
      `${input.name.trim()} giữ trọn hương vị và kết cấu dẻo tự nhiên.`,
    ingredients: input.ingredients.trim().slice(0, 400),
    highlights: input.highlights
      .map((h) => h.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 8),
    packagingSpecs:
      input.packagingSpecs.trim().slice(0, 300) ||
      'Túi zip 250g, 500g · Thùng sỉ 5kg',
    storageInfo:
      input.storageInfo.trim().slice(0, 300) ||
      'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: input.origin.trim().slice(0, 200),
    priceUnit: input.priceUnit.trim().slice(0, 80) || 'Túi 250g',
    imageUrl: primaryImage,
    isFeatured: Boolean(input.isFeatured),
  };

  const cleanFruitCategories = Array.isArray(input.fruitCategories)
    ? Array.from(
        new Set<FruitCategory>(
          input.fruitCategories.filter((c): c is FruitCategory =>
            ALLOWED_FRUIT_CATEGORIES.has(c),
          ),
        ),
      ).slice(0, 11)
    : [];
  if (
    cleanFruitCategories.length > 0 &&
    !cleanFruitCategories.includes(input.fruitCategory)
  ) {
    cleanFruitCategories.unshift(input.fruitCategory);
  }
  const cleanProductLines = Array.isArray(input.productLines)
    ? Array.from(
        new Set<ProductLineId>(
          input.productLines.filter((l): l is ProductLineId =>
            ALLOWED_PRODUCT_LINE_IDS.has(l),
          ),
        ),
      ).slice(0, 7)
    : [];

  const cleanSku = (input.sku || '').trim().slice(0, 60);
  const cleanStock =
    input.stockQuantity !== undefined &&
    input.stockQuantity !== null &&
    Number.isFinite(Number(input.stockQuantity))
      ? Math.max(0, Math.min(10_000_000, Math.round(Number(input.stockQuantity))))
      : null;
  const cleanIsVisible = input.isVisible !== false;

  const overrideProduct: Product = {
    ...publicFieldsBase,
    ...(cleanFruitCategories.length > 0
      ? {fruitCategories: cleanFruitCategories.slice(0, 11)}
      : {}),
    ...(cleanProductLines.length > 0
      ? {productLines: cleanProductLines}
      : {}),
    ...(cleanNameEn ? {nameEn: cleanNameEn} : {}),
    ...(cleanShortEn ? {shortDescriptionEn: cleanShortEn} : {}),
    ...(cleanFullEn ? {fullDescriptionEn: cleanFullEn} : {}),
    ...(cleanIngEn ? {ingredientsEn: cleanIngEn} : {}),
    ...(cleanHighlightsEn.length > 0 ? {highlightsEn: cleanHighlightsEn} : {}),
    ...(cleanPkgEn ? {packagingSpecsEn: cleanPkgEn} : {}),
    ...(cleanStorageEn ? {storageInfoEn: cleanStorageEn} : {}),
    ...(cleanOriginEn ? {originEn: cleanOriginEn} : {}),
    ...(cleanPriceUnitEn ? {priceUnitEn: cleanPriceUnitEn} : {}),
    ...(dedupedGallery.length > 0 ? {galleryImages: dedupedGallery} : {}),
    ...(cleanSku ? {sku: cleanSku} : {}),
    stockQuantity: cleanStock,
    isVisible: cleanIsVisible,
    priceVnd: null,
    updatedAt: new Date().toISOString(),
  };

  if (!auth.currentUser) {
    const savedToServer = await persistProductOverride(overrideProduct);
    return {savedToCloud: false, savedToServer};
  }

  const publicDoc: Record<string, unknown> = {
    ...publicFieldsBase,
    ...(cleanFruitCategories.length > 0
      ? {fruitCategories: cleanFruitCategories.slice(0, 11)}
      : {}),
    ...(cleanProductLines.length > 0
      ? {productLines: cleanProductLines}
      : {}),
    ...(cleanNameEn ? {nameEn: cleanNameEn} : {}),
    ...(cleanShortEn ? {shortDescriptionEn: cleanShortEn} : {}),
    ...(cleanFullEn ? {fullDescriptionEn: cleanFullEn} : {}),
    ...(cleanIngEn ? {ingredientsEn: cleanIngEn} : {}),
    ...(cleanHighlightsEn.length > 0 ? {highlightsEn: cleanHighlightsEn} : {}),
    ...(cleanPkgEn ? {packagingSpecsEn: cleanPkgEn} : {}),
    ...(cleanStorageEn ? {storageInfoEn: cleanStorageEn} : {}),
    ...(cleanOriginEn ? {originEn: cleanOriginEn} : {}),
    ...(cleanPriceUnitEn ? {priceUnitEn: cleanPriceUnitEn} : {}),
    ...(dedupedGallery.length > 0 ? {galleryImages: dedupedGallery} : {}),
    ...(cleanSku ? {sku: cleanSku} : {}),
    stockQuantity: cleanStock,
    isVisible: cleanIsVisible,
    updatedAt: serverTimestamp(),
  };

  const priceDoc = {
    productId: id,
    priceVnd:
      input.priceVnd !== null && Number.isFinite(input.priceVnd)
        ? Math.max(0, Math.min(1_000_000_000, Math.round(input.priceVnd)))
        : null,
    priceUnit: String(publicDoc.priceUnit),
    updatedBy: actorName.slice(0, 100),
    updatedAt: serverTimestamp(),
  };

  const legacyPublicDoc: Record<string, unknown> = {...publicDoc};
  delete legacyPublicDoc.sku;
  delete legacyPublicDoc.stockQuantity;
  delete legacyPublicDoc.isVisible;
  delete legacyPublicDoc.fruitCategories;
  delete legacyPublicDoc.productLines;

  const commitProductBatch = async (docPayload: Record<string, unknown>) => {
    const batch = writeBatch(db);
    if (editingId) {
      const existingProdSnap = await getDoc(doc(db, 'products', id));
      if (existingProdSnap.exists()) {
        const {id: _keepId, ...updateFields} = docPayload;
        batch.update(doc(db, 'products', id), updateFields);
      } else {
        batch.set(doc(db, 'products', id), docPayload);
      }
      const priceSnap = await getDoc(doc(db, 'product_prices', id));
      if (priceSnap.exists()) {
        batch.update(doc(db, 'product_prices', id), {
          priceVnd: priceDoc.priceVnd,
          priceUnit: priceDoc.priceUnit,
          updatedBy: priceDoc.updatedBy,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(doc(db, 'product_prices', id), priceDoc);
      }
    } else {
      batch.set(doc(db, 'products', id), docPayload);
      batch.set(doc(db, 'product_prices', id), priceDoc);
    }
    await batch.commit();
  };

  try {
    await commitProductBatch(publicDoc);
    const savedToServer = await persistProductOverride(overrideProduct, true);
    return {savedToCloud: true, savedToServer};
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      // Live Firestore rules may not yet include sku / stockQuantity / isVisible.
      // Retry with the core fields so the product still saves and shows live on the website.
      try {
        await commitProductBatch(legacyPublicDoc);
        const savedToServer = await persistProductOverride(overrideProduct, true);
        return {savedToCloud: true, savedToServer};
      } catch (retryError) {
        if (isPermissionDeniedError(retryError)) {
          const savedToServer = await persistProductOverride(overrideProduct, false);
          return {savedToCloud: false, savedToServer};
        }
        handleFirestoreError(
          retryError,
          editingId ? OperationType.UPDATE : OperationType.CREATE,
          `products/${id}`,
        );
      }
    }
    handleFirestoreError(
      error,
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      `products/${id}`,
    );
  }
}

export async function updateProductPriceOnly(
  productId: string,
  priceVnd: number | null,
  priceUnit: string,
  actorName: string,
): Promise<void> {
  const cleanUnit = priceUnit.trim().slice(0, 80) || 'Túi 250g';
  const cleanPrice =
    priceVnd !== null && Number.isFinite(priceVnd)
      ? Math.max(0, Math.min(1_000_000_000, Math.round(priceVnd)))
      : null;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'products', productId), {
      priceUnit: cleanUnit,
      updatedAt: serverTimestamp(),
    });
    const priceSnap = await getDoc(doc(db, 'product_prices', productId));
    if (priceSnap.exists()) {
      batch.update(doc(db, 'product_prices', productId), {
        priceVnd: cleanPrice,
        priceUnit: cleanUnit,
        updatedBy: actorName.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'product_prices', productId), {
        productId,
        priceVnd: cleanPrice,
        priceUnit: cleanUnit,
        updatedBy: actorName.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `product_prices/${productId}`,
    );
  }
}

export async function deleteProductAndPrice(
  productId: string,
): Promise<SaveSyncResult> {
  if (typeof window !== 'undefined' && productId === 'prod-thanh-long-trang') {
    window.localStorage.setItem('ltt_deleted_prod_thanh_long_trang', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-dua-say-gion') {
    window.localStorage.setItem('ltt_deleted_prod_dua_say_gion', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-oi-trang-say-deo') {
    window.localStorage.setItem('ltt_deleted_prod_oi_trang_say_deo', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-chuoi-socola') {
    window.localStorage.setItem('ltt_deleted_prod_chuoi_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-xoai-socola') {
    window.localStorage.setItem('ltt_deleted_prod_xoai_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-xoai-cat-socola') {
    window.localStorage.setItem('ltt_deleted_prod_xoai_cat_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-cam-say-deo') {
    window.localStorage.setItem('ltt_deleted_prod_cam_say_deo', '1');
  }
  if (
    typeof window !== 'undefined' &&
    productId === 'prod-vo-buoi-chanh-day'
  ) {
    window.localStorage.setItem('ltt_deleted_prod_vo_buoi_chanh_day', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-du-du-say-deo') {
    window.localStorage.setItem('ltt_deleted_prod_du_du_say_deo', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-cam-socola') {
    window.localStorage.setItem('ltt_deleted_prod_cam_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-cam-cat-socola') {
    window.localStorage.setItem('ltt_deleted_prod_cam_cat_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-thom-socola') {
    window.localStorage.setItem('ltt_deleted_prod_thom_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-thom-cat-socola') {
    window.localStorage.setItem('ltt_deleted_prod_thom_cat_socola', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-mix-nhiet-doi') {
    window.localStorage.setItem('ltt_deleted_prod_mix_nhiet_doi', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-xoai-khong-duong') {
    window.localStorage.setItem('ltt_deleted_prod_xoai_khong_duong', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-chuoi-khong-duong') {
    window.localStorage.setItem('ltt_deleted_prod_chuoi_khong_duong', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-mango-bar') {
    window.localStorage.setItem('ltt_deleted_prod_mango_bar', '1');
  }
  if (
    typeof window !== 'undefined' &&
    productId === 'prod-passion-fruit-bar'
  ) {
    window.localStorage.setItem('ltt_deleted_prod_passion_fruit_bar', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-guava-bar') {
    window.localStorage.setItem('ltt_deleted_prod_guava_bar', '1');
  }
  if (
    typeof window !== 'undefined' &&
    productId === 'prod-red-dragon-fruit-bar'
  ) {
    window.localStorage.setItem('ltt_deleted_prod_red_dragon_fruit_bar', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-papaya-bar') {
    window.localStorage.setItem('ltt_deleted_prod_papaya_bar', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-jackfruit-bar') {
    window.localStorage.setItem('ltt_deleted_prod_jackfruit_bar', '1');
  }
  if (typeof window !== 'undefined' && productId === 'prod-pineapple-bar') {
    window.localStorage.setItem('ltt_deleted_prod_pineapple_bar', '1');
  }
  if (!auth.currentUser) {
    const savedToServer = await deleteProductOverride(productId, false);
    return {savedToCloud: false, savedToServer};
  }
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'products', productId));
    batch.delete(doc(db, 'product_prices', productId));
    await batch.commit();
    const savedToServer = await deleteProductOverride(productId, true);
    return {savedToCloud: true, savedToServer};
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      const savedToServer = await deleteProductOverride(productId, false);
      return {savedToCloud: false, savedToServer};
    }
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `products/${productId}`,
    );
  }
}

export async function saveSupplier(
  input: Omit<Supplier, 'id' | 'createdBy' | 'updatedAt'>,
  editingId: string | null,
  user: PublicUser,
): Promise<void> {
  const id = editingId || generateDocId('sup');
  const path = `suppliers/${id}`;
  const cleanFields = {
    supplierName: input.supplierName.trim().slice(0, 160),
    supplierType: input.supplierType,
    contactName: input.contactName.trim().slice(0, 100),
    phone: input.phone.trim().slice(0, 40),
    address:
      input.address.trim().slice(0, 240) || input.province.trim().slice(0, 80),
    province: input.province.trim().slice(0, 80),
    growingRegion:
      input.growingRegion.trim().slice(0, 160) ||
      input.province.trim().slice(0, 80),
    fruitType: input.fruitType,
    supplyVolume: input.supplyVolume.trim().slice(0, 100) || 'Thỏa thuận',
    expectedPriceVnd: Math.max(
      0,
      Math.min(100_000_000, Number(input.expectedPriceVnd) || 0),
    ),
    harvestSeason: input.harvestSeason.trim().slice(0, 160) || 'Quanh năm',
    qualityGrade:
      input.qualityGrade.trim().slice(0, 240) ||
      'Hàng tuyển loại 1, tươi sạch',
    imageUrl: sanitizeImageForFirestore(input.imageUrl, 'botanical:default'),
    notes: input.notes.trim().slice(0, 500),
    updatedAt: serverTimestamp(),
  };

  try {
    if (editingId) {
      await updateDoc(doc(db, 'suppliers', id), cleanFields);
    } else {
      await setDoc(doc(db, 'suppliers', id), {
        id,
        ...cleanFields,
        createdBy: user.displayName.slice(0, 100),
        createdByUid: user.uid,
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteSupplierById(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'suppliers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `suppliers/${id}`);
  }
}

export async function saveCostSheet(
  input: Omit<ProductCostSheet, 'id' | 'updatedBy' | 'updatedAt' | 'createdByUid'>,
  editingId: string | null,
  user: PublicUser,
): Promise<ProductCostSheet> {
  const id = editingId || generateDocId('cost');
  const path = `cost_sheets/${id}`;
  const cleanAdditives = input.additives
    .slice(0, 30)
    .filter((a) => a.name.trim() || a.costPerKgOutputVnd > 0)
    .map((a, idx) => ({
      id: a.id || `add-${idx + 1}`,
      name: a.name.trim().slice(0, 120) || 'Phụ gia khác',
      costPerKgOutputVnd: Math.max(
        0,
        Math.min(100_000_000, Number(a.costPerKgOutputVnd) || 0),
      ),
    }));
  const cleanExtraCosts = input.otherCosts
    .slice(0, 30)
    .filter((o) => o.name.trim() || o.costPerUnitVnd > 0)
    .map((o, idx) => ({
      id: o.id || `ext-${idx + 1}`,
      name: o.name.trim().slice(0, 120) || 'Chi phí khác',
      costPerUnitVnd: Math.max(
        0,
        Math.min(100_000_000, Number(o.costPerUnitVnd) || 0),
      ),
    }));

  const cleanFields = {
    title: input.title.trim().slice(0, 180),
    linkedProductId: input.linkedProductId ? input.linkedProductId : null,
    unitLabel:
      input.unitLabel.trim().slice(0, 80) ||
      `Túi ${input.packageWeightGrams}g`,
    packageWeightGrams: Math.max(
      1,
      Math.min(100_000, Number(input.packageWeightGrams) || 250),
    ),
    freshFruitName: input.freshFruitName.trim().slice(0, 140) || 'Trái cây tươi',
    freshFruitPricePerKg: Math.max(
      0,
      Math.min(100_000_000, Number(input.freshFruitPricePerKg) || 0),
    ),
    conversionRateKg: Math.max(
      0.1,
      Math.min(100, Number(input.conversionRateKg) || 1),
    ),
    additives: cleanAdditives,
    packagingCostPerUnitVnd: Math.max(
      0,
      Math.min(100_000_000, Number(input.packagingCostPerUnitVnd) || 0),
    ),
    laborCostPerKgOutputVnd: Math.max(
      0,
      Math.min(100_000_000, Number(input.laborCostPerKgOutputVnd) || 0),
    ),
    energyAndOverheadPerKgOutputVnd: Math.max(
      0,
      Math.min(100_000_000, Number(input.energyAndOverheadPerKgOutputVnd) || 0),
    ),
    otherCosts: cleanExtraCosts,
    taxVatPercent: Math.max(0, Math.min(100, Number(input.taxVatPercent) || 0)),
    taxCorporatePercent: Math.max(
      0,
      Math.min(99, Number(input.taxCorporatePercent) || 0),
    ),
    taxOtherPercent: Math.max(
      0,
      Math.min(99, Number(input.taxOtherPercent) || 0),
    ),
    targetMarginPercent: Math.max(
      0,
      Math.min(95, Number(input.targetMarginPercent) || 0),
    ),
    manualSellingPriceVnd:
      input.manualSellingPriceVnd !== null &&
      Number.isFinite(input.manualSellingPriceVnd)
        ? Math.max(
            0,
            Math.min(1_000_000_000, Math.round(input.manualSellingPriceVnd)),
          )
        : null,
    notes: input.notes.trim().slice(0, 800),
    updatedBy: user.displayName.slice(0, 100),
    updatedAt: serverTimestamp(),
  };

  try {
    if (editingId) {
      await updateDoc(doc(db, 'cost_sheets', id), cleanFields);
    } else {
      await setDoc(doc(db, 'cost_sheets', id), {
        id,
        ...cleanFields,
        createdByUid: user.uid,
      });
    }
    return {
      id,
      ...cleanFields,
      createdByUid: user.uid,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(
      error,
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteCostSheetById(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cost_sheets', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cost_sheets/${id}`);
  }
}

export async function saveSalesQuote(
  input: Omit<SalesQuote, 'id' | 'createdBy' | 'createdByUid' | 'updatedAt'>,
  editingId: string | null,
  user: PublicUser,
): Promise<SalesQuote> {
  const id = editingId || generateDocId('quote');
  const path = `sales_quotes/${id}`;
  const cleanItems = input.items.slice(0, 30).map((it) => ({
    costSheetId: String(it.costSheetId || '').slice(0, 128),
    productTitle: String(it.productTitle || '').trim().slice(0, 180),
    unitLabel: String(it.unitLabel || '').trim().slice(0, 80),
    quantity: Math.max(1, Math.min(1_000_000, Math.round(Number(it.quantity) || 1))),
    costPerUnitVnd: Math.max(0, Math.round(Number(it.costPerUnitVnd) || 0)),
    breakevenPriceVnd: Math.max(
      0,
      Math.round(Number(it.breakevenPriceVnd) || 0),
    ),
    quotedPriceVnd: Math.max(0, Math.round(Number(it.quotedPriceVnd) || 0)),
    netProfitPerUnitVnd: Math.round(Number(it.netProfitPerUnitVnd) || 0),
    netMarginPercent: Number(
      Math.max(-1000, Math.min(100, Number(it.netMarginPercent) || 0)).toFixed(2),
    ),
  }));

  const mutableFields = {
    quoteCode:
      input.quoteCode.trim().slice(0, 40) ||
      `BG-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`,
    customerName: input.customerName.trim().slice(0, 140),
    customerPhone: input.customerPhone.trim().slice(0, 40),
    customerEmail: input.customerEmail.trim().slice(0, 140),
    status: input.status,
    items: cleanItems,
    totalRevenueVnd: Math.max(
      0,
      Math.min(100_000_000_000, Math.round(Number(input.totalRevenueVnd) || 0)),
    ),
    totalCostVnd: Math.max(
      0,
      Math.min(100_000_000_000, Math.round(Number(input.totalCostVnd) || 0)),
    ),
    totalNetProfitVnd: Math.max(
      -100_000_000_000,
      Math.min(
        100_000_000_000,
        Math.round(Number(input.totalNetProfitVnd) || 0),
      ),
    ),
    overallMarginPercent: Number(
      Math.max(
        -1000,
        Math.min(100, Number(input.overallMarginPercent) || 0),
      ).toFixed(2),
    ),
    notes: input.notes.trim().slice(0, 1000),
    updatedAt: serverTimestamp(),
  };

  try {
    if (editingId) {
      await updateDoc(doc(db, 'sales_quotes', id), mutableFields);
    } else {
      await setDoc(doc(db, 'sales_quotes', id), {
        id,
        ...mutableFields,
        createdBy: user.displayName.slice(0, 100),
        createdByUid: user.uid,
      });
    }
    return {
      id,
      ...mutableFields,
      createdBy: user.displayName.slice(0, 100),
      createdByUid: user.uid,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(
      error,
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteSalesQuoteById(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'sales_quotes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sales_quotes/${id}`);
  }
}

export async function saveProcurementFruit(
  input: Omit<ProcurementFruit, 'id' | 'updatedBy' | 'createdByUid' | 'updatedAt'>,
  editingId: string | null,
  user: PublicUser,
): Promise<ProcurementFruit> {
  const id = editingId || generateDocId('proc');
  const path = `procurement_fruits/${id}`;
  const mutableFields = {
    fruitGroup: input.fruitGroup.trim().slice(0, 80) || 'Khác',
    varietyName: input.varietyName.trim().slice(0, 140),
    purchasePriceVnd: Math.max(
      0,
      Math.min(100_000_000, Math.round(Number(input.purchasePriceVnd) || 0)),
    ),
    unit: input.unit.trim().slice(0, 40) || 'kg',
    qualityGrade: input.qualityGrade.trim().slice(0, 200),
    region: input.region.trim().slice(0, 160),
    status: input.status,
    notes: input.notes.trim().slice(0, 600),
    updatedBy: user.displayName.slice(0, 100),
    updatedAt: serverTimestamp(),
  };

  try {
    if (editingId) {
      await updateDoc(doc(db, 'procurement_fruits', id), mutableFields);
    } else {
      await setDoc(doc(db, 'procurement_fruits', id), {
        id,
        ...mutableFields,
        createdByUid: user.uid,
      });
    }
    return {
      id,
      ...mutableFields,
      createdByUid: user.uid,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(
      error,
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function updateProcurementFruitPriceOnly(
  id: string,
  purchasePriceVnd: number,
  user: PublicUser,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'procurement_fruits', id), {
      purchasePriceVnd: Math.max(
        0,
        Math.min(100_000_000, Math.round(Number(purchasePriceVnd) || 0)),
      ),
      updatedBy: user.displayName.slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `procurement_fruits/${id}`,
    );
  }
}

export async function deleteProcurementFruitById(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'procurement_fruits', id));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `procurement_fruits/${id}`,
    );
  }
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), {status});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function deleteInquiryById(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
  }
}

export async function saveSiteContent(
  input: SiteContent,
  actorName: string,
): Promise<SaveSyncResult> {
  const heroImageUrl = sanitizeImageForFirestore(
    input.heroImageUrl,
    DEFAULT_SITE_CONTENT.heroImageUrl,
    215_000,
  );
  const factoryPhotos = input.factoryPhotos.slice(0, 6).map((photo, idx) => {
    const fallback =
      DEFAULT_SITE_CONTENT.factoryPhotos[idx] ||
      DEFAULT_SITE_CONTENT.factoryPhotos[0];
    return {
      imageUrl: sanitizeImageForFirestore(
        photo.imageUrl,
        fallback.imageUrl,
        195_000,
      ),
      captionVi: photo.captionVi.trim().slice(0, 200),
      captionEn: photo.captionEn.trim().slice(0, 200),
    };
  });

  const totalBytes =
    heroImageUrl.length +
    factoryPhotos.reduce((sum, p) => sum + p.imageUrl.length, 0);
  if (totalBytes > 750_000) {
    throw new Error(
      'Tổng dung lượng ảnh giao diện quá lớn (>750KB). Vui lòng dùng ảnh nhẹ hơn hoặc URL ảnh.',
    );
  }

  const baseFields = {
    heroImageUrl,
    heroTitleVi: input.heroTitleVi.trim().slice(0, 220),
    heroTitleEn: input.heroTitleEn.trim().slice(0, 220),
    heroSubtitleVi: input.heroSubtitleVi.trim().slice(0, 400),
    heroSubtitleEn: input.heroSubtitleEn.trim().slice(0, 400),
    ...(input.heroPrimaryCtaVi?.trim()
      ? {heroPrimaryCtaVi: input.heroPrimaryCtaVi.trim().slice(0, 80)}
      : {}),
    ...(input.heroPrimaryCtaEn?.trim()
      ? {heroPrimaryCtaEn: input.heroPrimaryCtaEn.trim().slice(0, 80)}
      : {}),
    ...(input.heroSecondaryCtaVi?.trim()
      ? {heroSecondaryCtaVi: input.heroSecondaryCtaVi.trim().slice(0, 80)}
      : {}),
    ...(input.heroSecondaryCtaEn?.trim()
      ? {heroSecondaryCtaEn: input.heroSecondaryCtaEn.trim().slice(0, 80)}
      : {}),
    ...(input.homeSectionOrder ? {homeSectionOrder: input.homeSectionOrder} : {}),
    ...(input.homeSectionVisibility
      ? {homeSectionVisibility: input.homeSectionVisibility}
      : {}),
    ...(input.productLineOrder ? {productLineOrder: input.productLineOrder} : {}),
    storyTitleVi: input.storyTitleVi.trim().slice(0, 300),
    storyTitleEn: input.storyTitleEn.trim().slice(0, 300),
    storyBodyVi: input.storyBodyVi.trim().slice(0, 4000),
    storyBodyEn: input.storyBodyEn.trim().slice(0, 4000),
    factoryPhotos,
    updatedBy: actorName.trim().slice(0, 100) || 'Admin',
  };

  const overridePayload = {
    ...baseFields,
    updatedAt: new Date().toISOString(),
  };

  if (!auth.currentUser) {
    const savedToServer = await persistSiteContentOverride(overridePayload, false);
    return {savedToCloud: false, savedToServer};
  }

  const payload = {
    ...baseFields,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'site_content', 'main'), payload);
    const savedToServer = await persistSiteContentOverride(overridePayload, true);
    return {savedToCloud: true, savedToServer};
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      const savedToServer = await persistSiteContentOverride(overridePayload, false);
      return {savedToCloud: false, savedToServer};
    }
    handleFirestoreError(error, OperationType.WRITE, 'site_content/main');
  }
}

export async function testFirestorePublishStatus(): Promise<{
  siteContentReady: boolean;
  newsReady: boolean;
}> {
  const [scRes, newsRes] = await Promise.allSettled([
    getDoc(doc(db, 'site_content', 'main')),
    getDocs(query(collection(db, 'news'), limit(1))),
  ]);
  return {
    siteContentReady: scRes.status === 'fulfilled',
    newsReady: newsRes.status === 'fulfilled',
  };
}

export async function syncAllOverridesToFirestore(
  actorName: string,
): Promise<{
  siteContentSynced: boolean;
  newsSyncedCount: number;
  productsSyncedCount: number;
}> {
  const ov = readLocalCmsOverrides();
  let siteContentSynced = false;
  let newsSyncedCount = 0;
  let productsSyncedCount = 0;

  if (ov.siteContent) {
    const res = await saveSiteContent(ov.siteContent, actorName);
    if (res.savedToCloud) {
      siteContentSynced = true;
    }
  }

  if (ov.news && ov.news.length > 0) {
    for (const art of ov.news) {
      const {id: _id, updatedAt: _u, updatedBy: _by, ...rest} = art;
      const res = await saveNewsArticle(rest, art.id, actorName, ov.news);
      if (res.savedToCloud) {
        newsSyncedCount += 1;
      } else {
        break;
      }
    }
  }

  const ovProducts = Object.values(ov.products || {});
  for (const prod of ovProducts) {
    const res = await saveProductWithPrice(prod, prod.id, actorName);
    if (res.savedToCloud) {
      productsSyncedCount += 1;
    } else {
      break;
    }
  }

  for (const delId of ov.deletedProductIds || []) {
    await deleteProductAndPrice(delId);
  }

  return {siteContentSynced, newsSyncedCount, productsSyncedCount};
}

export async function saveCompanyInfo(info: CompanyInfo): Promise<void> {
  try {
    await setDoc(doc(db, 'company', 'main'), {
      companyName: info.companyName.trim().slice(0, 160),
      slogan: info.slogan.trim().slice(0, 200),
      address: info.address.trim().slice(0, 300),
      phone: info.phone.trim().slice(0, 120),
      email: info.email.trim().slice(0, 160),
      zalo: info.zalo.trim().slice(0, 160),
      facebook: info.facebook.trim().slice(0, 220),
      businessHours: info.businessHours.trim().slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'company/main');
  }
}

export async function createInternalAccount(
  usernameInput: string,
  password: string,
  displayName: string,
  role: UserRole,
  allowedTabs: PortalModule[] = ALL_PORTAL_MODULES,
): Promise<{username: string}> {
  const username = usernameInput.trim().toLowerCase();
  const authEmail = toAccountAuthEmail(username);
  const cleanDisplayName = displayName.trim().slice(0, 100);
  const normalizedTabs = normalizeAllowedTabs(allowedTabs, role);

  const cred = await createUserWithEmailAndPassword(
    secondaryAuth,
    authEmail,
    password,
  );
  const uid = cred.user.uid;
  try {
    await updateProfile(cred.user, {displayName: cleanDisplayName});
  } finally {
    await signOut(secondaryAuth);
  }

  try {
    await setDoc(doc(db, 'authorized_users', uid), {
      uid,
      username: username.slice(0, 80),
      email: authEmail.slice(0, 160),
      displayName: cleanDisplayName,
      role,
      allowedTabs: normalizedTabs,
      createdAt: serverTimestamp(),
    });
    return {username};
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `authorized_users/${uid}`);
  }
}

export async function updateAuthorizedUserPermissions(
  uid: string,
  displayName: string,
  role: UserRole,
  allowedTabs: PortalModule[],
): Promise<void> {
  const normalizedTabs = normalizeAllowedTabs(allowedTabs, role);
  try {
    await updateDoc(doc(db, 'authorized_users', uid), {
      displayName: displayName.trim().slice(0, 100),
      role,
      allowedTabs: normalizedTabs,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `authorized_users/${uid}`,
    );
  }
}

export async function removeAuthorizedUser(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'authorized_users', uid));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `authorized_users/${uid}`,
    );
  }
}

export async function grantAuthorizedEmail(
  emailInput: string,
  displayName: string,
  role: UserRole,
  allowedTabs: PortalModule[] = ALL_PORTAL_MODULES,
): Promise<{email: string}> {
  const cleanEmail = emailInput.trim().toLowerCase().slice(0, 160);
  const eKey = emailToKey(cleanEmail);
  if (!eKey || eKey.length > 128 || !/^[a-zA-Z0-9_\-]+$/.test(eKey)) {
    throw new Error('Địa chỉ email không hợp lệ hoặc quá dài.');
  }
  const cleanDisplayName = displayName.trim().slice(0, 100) || cleanEmail;
  const normalizedTabs = normalizeAllowedTabs(allowedTabs, role);
  const path = `authorized_emails/${eKey}`;

  try {
    const existingSnap = await getDoc(doc(db, 'authorized_emails', eKey));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'authorized_emails', eKey), {
        displayName: cleanDisplayName,
        role,
        allowedTabs: normalizedTabs,
      });
    } else {
      await setDoc(doc(db, 'authorized_emails', eKey), {
        emailKey: eKey,
        email: cleanEmail,
        displayName: cleanDisplayName,
        role,
        allowedTabs: normalizedTabs,
        createdAt: serverTimestamp(),
      });
    }
    return {email: cleanEmail};
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateAuthorizedEmailPermissions(
  emailKey: string,
  displayName: string,
  role: UserRole,
  allowedTabs: PortalModule[],
  newEmailInput?: string,
): Promise<void> {
  const normalizedTabs = normalizeAllowedTabs(allowedTabs, role);
  const cleanDisplayName = displayName.trim().slice(0, 100);
  const cleanNewEmail = newEmailInput
    ? newEmailInput.trim().toLowerCase().slice(0, 160)
    : '';
  const newKey = cleanNewEmail ? emailToKey(cleanNewEmail) : emailKey;

  if (cleanNewEmail && newKey !== emailKey) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanNewEmail)) {
      throw new Error('Vui lòng nhập đúng định dạng địa chỉ email.');
    }
    if (!newKey || newKey.length > 128 || !/^[a-zA-Z0-9_\-]+$/.test(newKey)) {
      throw new Error('Địa chỉ email mới không hợp lệ hoặc quá dài.');
    }
    try {
      const batch = writeBatch(db);
      const targetSnap = await getDoc(doc(db, 'authorized_emails', newKey));
      if (targetSnap.exists()) {
        batch.update(doc(db, 'authorized_emails', newKey), {
          displayName: cleanDisplayName,
          role,
          allowedTabs: normalizedTabs,
        });
      } else {
        batch.set(doc(db, 'authorized_emails', newKey), {
          emailKey: newKey,
          email: cleanNewEmail,
          displayName: cleanDisplayName,
          role,
          allowedTabs: normalizedTabs,
          createdAt: serverTimestamp(),
        });
      }
      batch.delete(doc(db, 'authorized_emails', emailKey));
      await batch.commit();
      return;
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `authorized_emails/${newKey}`,
      );
    }
  }

  try {
    await updateDoc(doc(db, 'authorized_emails', emailKey), {
      displayName: cleanDisplayName,
      role,
      allowedTabs: normalizedTabs,
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `authorized_emails/${emailKey}`,
    );
  }
}

export async function removeAuthorizedEmail(emailKey: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'authorized_emails', emailKey));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `authorized_emails/${emailKey}`,
    );
  }
}
