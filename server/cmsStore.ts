import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CustomProductLine,
  FlavorProfile,
  FruitCategory,
  HomeSectionId,
  NewsArticle,
  NewsCategoryId,
  Product,
  SiteContent,
  SiteFactoryPhoto,
  SiteProductLineId,
} from '../src/types.ts';

export interface CmsOverridesSchema {
  siteContent: SiteContent | null;
  siteContentDraft: SiteContent | null;
  siteContentHistory: SiteContent[];
  news: NewsArticle[] | null;
  newsUpdatedAt?: string;
  products: Record<string, Product>;
  deletedProductIds: string[];
  updatedAt: string;
  updatedBy: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CMS_FILE = path.join(DATA_DIR, 'cms_overrides.json');
const FIREBASE_CONFIG_PATH = path.resolve(
  process.cwd(),
  'firebase-applet-config.json',
);

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'sunemtrunghieu@gmail.com',
  'dr.thien@letrungthien.com',
]);

const ALLOWED_CATEGORIES = new Set<FruitCategory>([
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

const ALLOWED_FLAVORS = new Set<FlavorProfile>([
  'Nguyên bản',
  'Ít đường',
  'Muối ớt',
  'Mật ong & Thảo mộc',
]);

const ALLOWED_NEWS_CATEGORIES = new Set<NewsCategoryId>([
  'events',
  'science',
  'market',
]);

let cmsWriteLock: Promise<void> = Promise.resolve();

const ALLOWED_HOME_SECTIONS: HomeSectionId[] = [
  'hero',
  'story',
  'certifications',
  'global-presence',
  'products',
  'news',
  'b2b',
];

const ALLOWED_PRODUCT_LINES: SiteProductLineId[] = [
  'low-sugar',
  'no-sugar',
  'chocolate',
  'crispy',
  'fruit-bar',
  'chili-salt',
  'other',
];

function getSupabaseRestConfig(): {
  url: string;
  serviceRoleKey: string;
} | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceRoleKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return {url: parsed.origin, serviceRoleKey};
  } catch {
    return null;
  }
}

export function isSupabaseDbConfigured(): boolean {
  return getSupabaseRestConfig() !== null;
}

async function syncCmsToSupabase(snapshot: CmsOverridesSchema): Promise<void> {
  const sb = getSupabaseRestConfig();
  if (!sb) return;
  try {
    await fetch(`${sb.url}/rest/v1/ltt_cms_state?on_conflict=id`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sb.serviceRoleKey}`,
        apikey: sb.serviceRoleKey,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: 'primary',
        payload: snapshot,
        updated_at: snapshot.updatedAt || new Date().toISOString(),
        updated_by: snapshot.updatedBy || 'Admin',
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Non-fatal: disk snapshot remains intact
  }
}

export async function hydrateCmsFromSupabase(): Promise<CmsOverridesSchema | null> {
  const sb = getSupabaseRestConfig();
  if (!sb) return null;
  try {
    const resp = await fetch(
      `${sb.url}/rest/v1/ltt_cms_state?id=eq.primary&select=payload`,
      {
        headers: {
          Authorization: `Bearer ${sb.serviceRoleKey}`,
          apikey: sb.serviceRoleKey,
        },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!resp.ok) return null;
    const rows = (await resp.json()) as Array<{payload?: Partial<CmsOverridesSchema>}>;
    const remote = rows[0]?.payload;
    if (!remote || typeof remote !== 'object') return null;
    const normalized = normalizeCmsSchema(remote);
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    const tmpFile = `${CMS_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(normalized, null, 2), 'utf-8');
    fs.renameSync(tmpFile, CMS_FILE);
    return normalized;
  } catch {
    return null;
  }
}

function normalizeCmsSchema(parsed: Partial<CmsOverridesSchema>): CmsOverridesSchema {
  return {
    siteContent: parsed.siteContent ?? null,
    siteContentDraft: parsed.siteContentDraft ?? null,
    siteContentHistory: Array.isArray(parsed.siteContentHistory)
      ? parsed.siteContentHistory.slice(0, 10)
      : [],
    news: Array.isArray(parsed.news) ? parsed.news : null,
    newsUpdatedAt:
      typeof parsed.newsUpdatedAt === 'string' ? parsed.newsUpdatedAt : undefined,
    products:
      parsed.products && typeof parsed.products === 'object'
        ? parsed.products
        : {},
    deletedProductIds: Array.isArray(parsed.deletedProductIds)
      ? parsed.deletedProductIds.map(String)
      : [],
    updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    updatedBy: typeof parsed.updatedBy === 'string' ? parsed.updatedBy : '',
  };
}

function ensureCmsFile(): CmsOverridesSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  if (!fs.existsSync(CMS_FILE)) {
    const initial: CmsOverridesSchema = {
      siteContent: null,
      siteContentDraft: null,
      siteContentHistory: [],
      news: null,
      products: {},
      deletedProductIds: [],
      updatedAt: '',
      updatedBy: '',
    };
    fs.writeFileSync(CMS_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(CMS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CmsOverridesSchema>;
    return normalizeCmsSchema(parsed);
  } catch {
    return {
      siteContent: null,
      siteContentDraft: null,
      siteContentHistory: [],
      news: null,
      products: {},
      deletedProductIds: [],
      updatedAt: '',
      updatedBy: '',
    };
  }
}

export function readCmsOverrides(): CmsOverridesSchema {
  return ensureCmsFile();
}

export async function updateCmsOverrides<T>(
  mutator: (draft: CmsOverridesSchema) => T | Promise<T>,
): Promise<T> {
  let result!: T;
  let snapshot!: CmsOverridesSchema;
  const next = cmsWriteLock.then(async () => {
    const current = ensureCmsFile();
    result = await mutator(current);
    snapshot = current;
    const tmpFile = `${CMS_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(current, null, 2), 'utf-8');
    fs.renameSync(tmpFile, CMS_FILE);
  });
  cmsWriteLock = next.catch(() => {});
  await next;
  void syncCmsToSupabase(snapshot);
  return result;
}

function safeStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function sanitizeCmsImageUrl(
  input: unknown,
  fallback: string,
  maxLen = 350_000,
): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > maxLen) return fallback;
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

export function sanitizeSiteContentInput(
  raw: unknown,
  actorName: string,
): SiteContent {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const rawPhotos = Array.isArray(obj.factoryPhotos) ? obj.factoryPhotos : [];
  const factoryPhotos: SiteFactoryPhoto[] = rawPhotos
    .slice(0, 6)
    .map((item) => {
      const p = (item && typeof item === 'object' ? item : {}) as Record<
        string,
        unknown
      >;
      return {
        imageUrl: sanitizeCmsImageUrl(
          p.imageUrl,
          '/assets/aistudio/image_b9306f1c.png',
          220_000,
        ),
        captionVi: safeStr(p.captionVi, 200),
        captionEn: safeStr(p.captionEn, 200),
      };
    });

  const rawOrder = Array.isArray(obj.homeSectionOrder)
    ? obj.homeSectionOrder
        .map((s) => String(s))
        .filter((s): s is HomeSectionId =>
          ALLOWED_HOME_SECTIONS.includes(s as HomeSectionId),
        )
    : [];
  const homeSectionOrder: HomeSectionId[] = Array.from(
    new Set([...rawOrder, ...ALLOWED_HOME_SECTIONS]),
  );

  const rawCustomLines = Array.isArray(obj.customProductLines)
    ? obj.customProductLines
    : [];
  const customProductLines: CustomProductLine[] = [];
  const seenCustomIds = new Set<string>();
  const builtInSet = new Set<string>(ALLOWED_PRODUCT_LINES);
  for (const item of rawCustomLines) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const id = safeStr(rec.id, 48).toLowerCase();
    const titleVi = safeStr(rec.titleVi, 100);
    if (
      !id ||
      !/^[a-z0-9][a-z0-9-]{0,47}$/.test(id) ||
      builtInSet.has(id) ||
      seenCustomIds.has(id) ||
      !titleVi
    ) {
      continue;
    }
    seenCustomIds.add(id);
    const titleEn = safeStr(rec.titleEn, 100) || titleVi;
    const shortLabelVi = safeStr(rec.shortLabelVi, 48) || titleVi;
    const shortLabelEn = safeStr(rec.shortLabelEn, 48) || shortLabelVi;
    customProductLines.push({
      id,
      titleVi,
      titleEn,
      shortLabelVi,
      shortLabelEn,
      descriptionVi: safeStr(rec.descriptionVi, 300),
      descriptionEn: safeStr(rec.descriptionEn, 300),
    });
    if (customProductLines.length >= 30) break;
  }

  const allAllowedLineIds = [
    ...ALLOWED_PRODUCT_LINES,
    ...customProductLines.map((c) => c.id),
  ];
  const allAllowedLineSet = new Set<string>(allAllowedLineIds);

  const rawLineOrder = Array.isArray(obj.productLineOrder)
    ? obj.productLineOrder
        .map((s) => String(s).trim().toLowerCase())
        .filter((s): s is SiteProductLineId => allAllowedLineSet.has(s))
    : [];
  const productLineOrder: SiteProductLineId[] = Array.from(
    new Set([...rawLineOrder, ...allAllowedLineIds]),
  );

  const rawVis =
    obj.homeSectionVisibility &&
    typeof obj.homeSectionVisibility === 'object' &&
    !Array.isArray(obj.homeSectionVisibility)
      ? (obj.homeSectionVisibility as Record<string, unknown>)
      : {};
  const homeSectionVisibility: Partial<Record<HomeSectionId, boolean>> = {};
  for (const sec of ALLOWED_HOME_SECTIONS) {
    homeSectionVisibility[sec] = rawVis[sec] !== false;
  }

  const sanitizeIdList = (input: unknown, maxLen: number): string[] => {
    if (!Array.isArray(input)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of input) {
      const id = safeStr(item, 128);
      if (id && /^[a-zA-Z0-9_-]{1,128}$/.test(id) && !seen.has(id)) {
        seen.add(id);
        out.push(id);
        if (out.length >= maxLen) break;
      }
    }
    return out;
  };

  const featuredProductIds = sanitizeIdList(obj.featuredProductIds, 60);
  const featuredNewsIds = sanitizeIdList(obj.featuredNewsIds, 20);

  const sanitizeTextMap = (
    input: unknown,
    maxEntries: number,
    maxValueLen: number,
  ): Record<string, string> => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
    const out: Record<string, string> = {};
    let count = 0;
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (count >= maxEntries) break;
      if (typeof v !== 'string') continue;
      const key = k.trim().slice(0, 180);
      if (!/^(vi|en):(g|p:[a-z0-9/_-]+):h[0-9a-f]{8}_[0-9]+$/.test(key)) {
        continue;
      }
      const val = v.slice(0, maxValueLen);
      if (val.trim()) {
        out[key] = val;
        count += 1;
      }
    }
    return out;
  };

  const textOverrides = sanitizeTextMap(obj.textOverrides, 250, 2000);
  const textOverrideLabels = sanitizeTextMap(obj.textOverrideLabels, 250, 160);

  return {
    heroImageUrl: sanitizeCmsImageUrl(
      obj.heroImageUrl,
      '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
      250_000,
    ),
    heroTitleVi: safeStr(obj.heroTitleVi, 220),
    heroTitleEn: safeStr(obj.heroTitleEn, 220),
    heroSubtitleVi: safeStr(obj.heroSubtitleVi, 400),
    heroSubtitleEn: safeStr(obj.heroSubtitleEn, 400),
    ...(safeStr(obj.heroPrimaryCtaVi, 80)
      ? {heroPrimaryCtaVi: safeStr(obj.heroPrimaryCtaVi, 80)}
      : {}),
    ...(safeStr(obj.heroPrimaryCtaEn, 80)
      ? {heroPrimaryCtaEn: safeStr(obj.heroPrimaryCtaEn, 80)}
      : {}),
    ...(safeStr(obj.heroSecondaryCtaVi, 80)
      ? {heroSecondaryCtaVi: safeStr(obj.heroSecondaryCtaVi, 80)}
      : {}),
    ...(safeStr(obj.heroSecondaryCtaEn, 80)
      ? {heroSecondaryCtaEn: safeStr(obj.heroSecondaryCtaEn, 80)}
      : {}),
    homeSectionOrder,
    homeSectionVisibility,
    productLineOrder,
    customProductLines,
    featuredProductIds,
    featuredNewsIds,
    ...(Object.keys(textOverrides).length > 0 ? {textOverrides} : {}),
    ...(Object.keys(textOverrideLabels).length > 0 ? {textOverrideLabels} : {}),
    storyTitleVi: safeStr(obj.storyTitleVi, 300),
    storyTitleEn: safeStr(obj.storyTitleEn, 300),
    storyBodyVi: safeStr(obj.storyBodyVi, 4000),
    storyBodyEn: safeStr(obj.storyBodyEn, 4000),
    factoryPhotos,
    updatedBy: safeStr(actorName, 100) || 'Admin',
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeNewsArticleInput(
  raw: unknown,
  actorName: string,
): NewsArticle | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const idRaw = safeStr(obj.id, 128);
  const id = /^[a-zA-Z0-9_-]{1,128}$/.test(idRaw)
    ? idRaw
    : `news-${crypto.randomUUID().slice(0, 10)}`;
  const viTitle = safeStr(obj.viTitle, 240);
  const enTitle = safeStr(obj.enTitle, 240) || viTitle;
  if (!viTitle && !enTitle) return null;

  const categoryRaw = safeStr(obj.category, 20) as NewsCategoryId;
  const category: NewsCategoryId = ALLOWED_NEWS_CATEGORIES.has(categoryRaw)
    ? categoryRaw
    : 'events';

  const viBody = Array.isArray(obj.viBody)
    ? obj.viBody
        .map((p) => safeStr(p, 4000))
        .filter(Boolean)
        .slice(0, 30)
    : [];
  const enBodyRaw = Array.isArray(obj.enBody)
    ? obj.enBody
        .map((p) => safeStr(p, 4000))
        .filter(Boolean)
        .slice(0, 30)
    : [];

  const categories = Array.isArray(obj.categories)
    ? Array.from(
        new Set(
          obj.categories
            .map((c) => safeStr(c, 20) as NewsCategoryId)
            .filter((c) => ALLOWED_NEWS_CATEGORIES.has(c)),
        ),
      ).slice(0, 3)
    : [];
  const slug = safeStr(obj.slug, 200);
  const publishedAt = safeStr(obj.publishedAt, 40);
  const seoTitle = safeStr(obj.seoTitle, 120);
  const seoDescription = safeStr(obj.seoDescription, 240);
  const seoKeywords = safeStr(obj.seoKeywords, 300);

  return {
    id,
    ...(slug ? {slug} : {}),
    category,
    ...(categories.length > 0 ? {categories} : {}),
    date: safeStr(obj.date, 32) || '01/01/2026',
    ...(publishedAt ? {publishedAt} : {}),
    readTimeMinutes: Math.max(
      1,
      Math.min(120, Math.round(Number(obj.readTimeMinutes) || 4)),
    ),
    imageUrl: sanitizeCmsImageUrl(
      obj.imageUrl,
      '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
      350_000,
    ),
    viAlt: safeStr(obj.viAlt, 240) || viTitle || enTitle,
    enAlt: safeStr(obj.enAlt, 240) || enTitle || viTitle,
    viTitle: viTitle || enTitle,
    enTitle: enTitle || viTitle,
    viExcerpt: safeStr(obj.viExcerpt, 600),
    enExcerpt: safeStr(obj.enExcerpt, 600) || safeStr(obj.viExcerpt, 600),
    viBody: viBody.length > 0 ? viBody : enBodyRaw,
    enBody: enBodyRaw.length > 0 ? enBodyRaw : viBody,
    isPublished: obj.isPublished !== false,
    ...(typeof obj.showOnHome === 'boolean' ? {showOnHome: obj.showOnHome} : {}),
    ...(typeof obj.showSidebar === 'boolean'
      ? {showSidebar: obj.showSidebar}
      : {}),
    ...(seoTitle ? {seoTitle} : {}),
    ...(seoDescription ? {seoDescription} : {}),
    ...(seoKeywords ? {seoKeywords} : {}),
    updatedBy: safeStr(actorName, 100) || 'Admin',
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeProductInput(raw: unknown): Product | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const idRaw = safeStr(obj.id, 128);
  const id = /^[a-zA-Z0-9_-]{1,128}$/.test(idRaw)
    ? idRaw
    : `prod-${crypto.randomUUID().slice(0, 10)}`;
  const name = safeStr(obj.name, 140);
  const nameEn = safeStr(obj.nameEn, 140);
  if (!name && !nameEn) return null;

  const catRaw = safeStr(obj.fruitCategory, 40) as FruitCategory;
  const fruitCategory: FruitCategory = ALLOWED_CATEGORIES.has(catRaw)
    ? catRaw
    : 'Khác';

  const fruitCategories = Array.isArray(obj.fruitCategories)
    ? Array.from(
        new Set(
          obj.fruitCategories
            .map((c) => safeStr(c, 40) as FruitCategory)
            .filter((c) => ALLOWED_CATEGORIES.has(c)),
        ),
      ).slice(0, 11)
    : [];
  if (fruitCategories.length > 0 && !fruitCategories.includes(fruitCategory)) {
    fruitCategories.unshift(fruitCategory);
  }

  const productLines = Array.isArray(obj.productLines)
    ? Array.from(
        new Set(
          obj.productLines
            .map((l) => safeStr(l, 48).toLowerCase() as SiteProductLineId)
            .filter((l) => /^[a-z0-9][a-z0-9-]{0,47}$/.test(l)),
        ),
      ).slice(0, 20)
    : [];

  const flavorRaw = safeStr(obj.flavor, 40) as FlavorProfile;
  const flavor: FlavorProfile = ALLOWED_FLAVORS.has(flavorRaw)
    ? flavorRaw
    : 'Nguyên bản';

  const highlights = Array.isArray(obj.highlights)
    ? obj.highlights
        .map((h) => safeStr(h, 200))
        .filter(Boolean)
        .slice(0, 8)
    : [];
  const highlightsEn = Array.isArray(obj.highlightsEn)
    ? obj.highlightsEn
        .map((h) => safeStr(h, 200))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const galleryImages = Array.isArray(obj.galleryImages)
    ? Array.from(
        new Set(
          obj.galleryImages
            .map((img) => sanitizeCmsImageUrl(img, '', 220_000))
            .filter(Boolean),
        ),
      ).slice(0, 6)
    : [];

  return {
    id,
    slug: safeStr(obj.slug, 180) || id,
    name: name || nameEn,
    ...(nameEn ? {nameEn} : {}),
    fruitCategory,
    ...(fruitCategories.length > 0
      ? {fruitCategories: fruitCategories.slice(0, 11)}
      : {}),
    ...(productLines.length > 0 ? {productLines} : {}),
    flavor,
    shortDescription: safeStr(obj.shortDescription, 400),
    ...(safeStr(obj.shortDescriptionEn, 400)
      ? {shortDescriptionEn: safeStr(obj.shortDescriptionEn, 400)}
      : {}),
    fullDescription: safeStr(obj.fullDescription, 2000),
    ...(safeStr(obj.fullDescriptionEn, 2000)
      ? {fullDescriptionEn: safeStr(obj.fullDescriptionEn, 2000)}
      : {}),
    ingredients: safeStr(obj.ingredients, 400),
    ...(safeStr(obj.ingredientsEn, 400)
      ? {ingredientsEn: safeStr(obj.ingredientsEn, 400)}
      : {}),
    highlights,
    ...(highlightsEn.length > 0 ? {highlightsEn} : {}),
    packagingSpecs: safeStr(obj.packagingSpecs, 300),
    ...(safeStr(obj.packagingSpecsEn, 300)
      ? {packagingSpecsEn: safeStr(obj.packagingSpecsEn, 300)}
      : {}),
    storageInfo: safeStr(obj.storageInfo, 300),
    ...(safeStr(obj.storageInfoEn, 300)
      ? {storageInfoEn: safeStr(obj.storageInfoEn, 300)}
      : {}),
    ...(safeStr(obj.instructions, 2000)
      ? {instructions: safeStr(obj.instructions, 2000)}
      : {}),
    ...(safeStr(obj.instructionsEn, 2000)
      ? {instructionsEn: safeStr(obj.instructionsEn, 2000)}
      : {}),
    origin: safeStr(obj.origin, 200),
    ...(safeStr(obj.originEn, 200)
      ? {originEn: safeStr(obj.originEn, 200)}
      : {}),
    priceVnd: null, // Never expose or persist internal prices in public CMS overrides
    priceUnit: safeStr(obj.priceUnit, 80) || 'Túi 250g',
    ...(safeStr(obj.priceUnitEn, 80)
      ? {priceUnitEn: safeStr(obj.priceUnitEn, 80)}
      : {}),
    imageUrl: sanitizeCmsImageUrl(obj.imageUrl, 'botanical:default', 350_000),
    ...(safeStr(obj.imageAlt, 200)
      ? {imageAlt: safeStr(obj.imageAlt, 200)}
      : {}),
    ...(galleryImages.length > 0 ? {galleryImages} : {}),
    ...(safeStr(obj.publishedAt, 40)
      ? {publishedAt: safeStr(obj.publishedAt, 40)}
      : {}),
    ...(safeStr(obj.seoTitle, 120)
      ? {seoTitle: safeStr(obj.seoTitle, 120)}
      : {}),
    ...(safeStr(obj.seoDescription, 240)
      ? {seoDescription: safeStr(obj.seoDescription, 240)}
      : {}),
    ...(safeStr(obj.seoKeywords, 300)
      ? {seoKeywords: safeStr(obj.seoKeywords, 300)}
      : {}),
    ...(safeStr(obj.sku, 60) ? {sku: safeStr(obj.sku, 60)} : {}),
    ...(obj.stockQuantity !== undefined && obj.stockQuantity !== null && obj.stockQuantity !== ''
      ? {
          stockQuantity: Number.isFinite(Number(obj.stockQuantity))
            ? Math.max(0, Math.min(10_000_000, Math.round(Number(obj.stockQuantity))))
            : null,
        }
      : {stockQuantity: null}),
    isVisible: obj.isVisible !== false,
    isFeatured: Boolean(obj.isFeatured),
    updatedAt: new Date().toISOString(),
  };
}

interface FirebaseConfigFile {
  projectId?: string;
  apiKey?: string;
  firestoreDatabaseId?: string;
}

function readFirebaseConfig(): FirebaseConfigFile {
  try {
    const raw = fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8');
    return JSON.parse(raw) as FirebaseConfigFile;
  } catch {
    return {};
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

export interface VerifiedFirebasePortalUser {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'staff';
  allowedTabs: string[];
}

export type VerifyFirebaseTokenResult =
  | {ok: true; user: VerifiedFirebasePortalUser}
  | {ok: false; reason: 'invalid' | 'unavailable'; detail?: string};

export async function verifyFirebasePortalTokenDetailed(
  idToken: string,
): Promise<VerifyFirebaseTokenResult> {
  const cfg = readFirebaseConfig();
  if (!cfg.apiKey || !cfg.projectId) {
    return {
      ok: false,
      reason: 'unavailable',
      detail: 'Missing Firebase server configuration (apiKey/projectId).',
    };
  }
  if (!idToken) {
    return {ok: false, reason: 'invalid', detail: 'Empty ID token.'};
  }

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
    if (!resp.ok) {
      if (resp.status >= 500 || resp.status === 429) {
        return {
          ok: false,
          reason: 'unavailable',
          detail: `Firebase Auth lookup HTTP ${resp.status}`,
        };
      }
      return {
        ok: false,
        reason: 'invalid',
        detail: `Firebase Auth lookup HTTP ${resp.status}`,
      };
    }
    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
      }>;
    };
    const fbUser = data.users?.[0];
    if (!fbUser || !fbUser.localId) {
      return {ok: false, reason: 'invalid', detail: 'No Firebase user found for token.'};
    }

    const uid = fbUser.localId;
    const email = (fbUser.email || '').trim().toLowerCase();
    const emailVerified = Boolean(fbUser.emailVerified);
    const displayName = (fbUser.displayName || email || uid).trim();

    if (emailVerified && BOOTSTRAPPED_ADMIN_EMAILS.has(email)) {
      return {
        ok: true,
        user: {
          uid,
          email,
          displayName,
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
        },
      };
    }

    // Check Firestore authorized_users/{uid} or authorized_emails/{key} using caller's Bearer token
    const dbId = cfg.firestoreDatabaseId || '(default)';
    const baseFirestore = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents`;

    const checkDoc = async (docPath: string) => {
      const docResp = await fetch(`${baseFirestore}/${docPath}`, {
        headers: {Authorization: `Bearer ${idToken}`},
        signal: AbortSignal.timeout(6000),
      });
      if (!docResp.ok) return null;
      return (await docResp.json()) as {
        fields?: Record<
          string,
          {
            stringValue?: string;
            arrayValue?: {values?: Array<{stringValue?: string}>};
          }
        >;
      };
    };

    const userDoc = await checkDoc(`authorized_users/${encodeURIComponent(uid)}`);
    if (userDoc?.fields) {
      const role =
        userDoc.fields.role?.stringValue === 'admin' ? 'admin' : 'staff';
      const tabs =
        userDoc.fields.allowedTabs?.arrayValue?.values
          ?.map((v) => v.stringValue || '')
          .filter(Boolean) || [];
      return {
        ok: true,
        user: {
          uid,
          email,
          displayName: userDoc.fields.displayName?.stringValue || displayName,
          role,
          allowedTabs: tabs,
        },
      };
    }

    if (emailVerified && email) {
      const eKey = emailToKey(email);
      const emailDoc = await checkDoc(
        `authorized_emails/${encodeURIComponent(eKey)}`,
      );
      if (emailDoc?.fields) {
        const role =
          emailDoc.fields.role?.stringValue === 'admin' ? 'admin' : 'staff';
        const tabs =
          emailDoc.fields.allowedTabs?.arrayValue?.values
            ?.map((v) => v.stringValue || '')
            .filter(Boolean) || [];
        return {
          ok: true,
          user: {
            uid,
            email,
            displayName: emailDoc.fields.displayName?.stringValue || displayName,
            role,
            allowedTabs: tabs,
          },
        };
      }
    }

    return {
      ok: false,
      reason: 'invalid',
      detail: `Email ${email || uid} is not authorized (emailVerified=${emailVerified}).`,
    };
  } catch (err) {
    return {
      ok: false,
      reason: 'unavailable',
      detail: err instanceof Error ? err.message : 'Firebase verification request failed.',
    };
  }
}

export async function verifyFirebasePortalToken(
  idToken: string,
): Promise<VerifiedFirebasePortalUser | null> {
  const result = await verifyFirebasePortalTokenDetailed(idToken);
  return result.ok ? result.user : null;
}
