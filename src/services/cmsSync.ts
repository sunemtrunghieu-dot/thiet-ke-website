import {auth} from '../firebase';
import type {NewsArticle, Product, SiteContent} from '../types';

export interface CmsOverridesState {
  siteContent: SiteContent | null;
  news: NewsArticle[] | null;
  newsUpdatedAt?: string;
  products: Record<string, Product>;
  deletedProductIds: string[];
  updatedAt: string;
  updatedBy: string;
}

export interface SaveSyncResult {
  savedToCloud: boolean;
  savedToServer: boolean;
}

const LOCAL_STORAGE_KEY = 'ltt_cms_overrides_v1';
export const CMS_UPDATED_EVENT = 'ltt-cms-updated';

function createEmptyOverrides(): CmsOverridesState {
  return {
    siteContent: null,
    news: null,
    products: {},
    deletedProductIds: [],
    updatedAt: '',
    updatedBy: '',
  };
}

export function readLocalCmsOverrides(): CmsOverridesState {
  if (typeof window === 'undefined') return createEmptyOverrides();
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createEmptyOverrides();
    const parsed = JSON.parse(raw) as Partial<CmsOverridesState>;
    return {
      siteContent: parsed.siteContent ?? null,
      news: Array.isArray(parsed.news) ? parsed.news : null,
      newsUpdatedAt:
        typeof parsed.newsUpdatedAt === 'string'
          ? parsed.newsUpdatedAt
          : undefined,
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
  } catch {
    return createEmptyOverrides();
  }
}

function writeLocalCmsOverrides(next: CmsOverridesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage quota errors
  }
  window.dispatchEvent(new CustomEvent(CMS_UPDATED_EVENT, {detail: next}));
}

async function getAuthBearerToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

export async function fetchServerCmsOverrides(): Promise<CmsOverridesState> {
  const local = readLocalCmsOverrides();
  try {
    const resp = await fetch('/api/cms/content', {cache: 'no-store'});
    if (!resp.ok) return local;
    const serverData = (await resp.json()) as Partial<CmsOverridesState>;
    const normalized: CmsOverridesState = {
      siteContent: serverData.siteContent ?? null,
      news: Array.isArray(serverData.news) ? serverData.news : null,
      newsUpdatedAt:
        typeof serverData.newsUpdatedAt === 'string'
          ? serverData.newsUpdatedAt
          : undefined,
      products:
        serverData.products && typeof serverData.products === 'object'
          ? serverData.products
          : {},
      deletedProductIds: Array.isArray(serverData.deletedProductIds)
        ? serverData.deletedProductIds.map(String)
        : [],
      updatedAt:
        typeof serverData.updatedAt === 'string' ? serverData.updatedAt : '',
      updatedBy:
        typeof serverData.updatedBy === 'string' ? serverData.updatedBy : '',
    };
    const serverHasData = Boolean(
      normalized.siteContent ||
        normalized.news ||
        Object.keys(normalized.products).length > 0 ||
        normalized.deletedProductIds.length > 0,
    );
    if (serverHasData) {
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            LOCAL_STORAGE_KEY,
            JSON.stringify(normalized),
          );
        } catch {
          // Ignore quota issues
        }
      }
      return normalized;
    }
    return local;
  } catch {
    return local;
  }
}

export async function persistSiteContentOverride(
  content: SiteContent,
): Promise<boolean> {
  const stamped: SiteContent = {
    ...content,
    updatedAt: content.updatedAt || new Date().toISOString(),
  };
  const current = readLocalCmsOverrides();
  const nextLocal: CmsOverridesState = {
    ...current,
    siteContent: stamped,
    updatedAt: stamped.updatedAt || new Date().toISOString(),
  };
  writeLocalCmsOverrides(nextLocal);

  const token = await getAuthBearerToken();
  if (!token) return false;
  try {
    const resp = await fetch('/api/cms/site-content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(stamped),
    });
    if (resp.ok) {
      const json = (await resp.json()) as {siteContent?: SiteContent};
      if (json.siteContent) {
        writeLocalCmsOverrides({
          ...nextLocal,
          siteContent: json.siteContent,
          updatedAt: json.siteContent.updatedAt || nextLocal.updatedAt,
        });
      }
      return true;
    }
  } catch {
    // Fallback already persisted in localStorage
  }
  return false;
}

export async function persistNewsOverrides(
  articles: NewsArticle[],
): Promise<boolean> {
  const now = new Date().toISOString();
  const current = readLocalCmsOverrides();
  const nextLocal: CmsOverridesState = {
    ...current,
    news: articles,
    newsUpdatedAt: now,
    updatedAt: now,
  };
  writeLocalCmsOverrides(nextLocal);

  const token = await getAuthBearerToken();
  if (!token) return false;
  try {
    const resp = await fetch('/api/cms/news', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({articles}),
    });
    if (resp.ok) {
      const json = (await resp.json()) as {
        news?: NewsArticle[];
        newsUpdatedAt?: string;
      };
      if (Array.isArray(json.news)) {
        writeLocalCmsOverrides({
          ...nextLocal,
          news: json.news,
          newsUpdatedAt: json.newsUpdatedAt || now,
        });
      }
      return true;
    }
  } catch {
    // Fallback already persisted in localStorage
  }
  return false;
}

export async function persistProductOverride(product: Product): Promise<boolean> {
  const cleanProduct: Product = {
    ...product,
    priceVnd: null,
    updatedAt: product.updatedAt || new Date().toISOString(),
  };
  const current = readLocalCmsOverrides();
  const nextLocal: CmsOverridesState = {
    ...current,
    products: {
      ...current.products,
      [cleanProduct.id]: cleanProduct,
    },
    deletedProductIds: current.deletedProductIds.filter(
      (id) => id !== cleanProduct.id,
    ),
    updatedAt: cleanProduct.updatedAt,
  };
  writeLocalCmsOverrides(nextLocal);

  const token = await getAuthBearerToken();
  if (!token) return false;
  try {
    const resp = await fetch(
      `/api/cms/products/${encodeURIComponent(cleanProduct.id)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(cleanProduct),
      },
    );
    return resp.ok;
  } catch {
    return false;
  }
}

export async function deleteProductOverride(productId: string): Promise<boolean> {
  const current = readLocalCmsOverrides();
  const nextProducts = {...current.products};
  delete nextProducts[productId];
  const nextDeleted = current.deletedProductIds.includes(productId)
    ? current.deletedProductIds
    : [...current.deletedProductIds, productId];
  writeLocalCmsOverrides({
    ...current,
    products: nextProducts,
    deletedProductIds: nextDeleted,
    updatedAt: new Date().toISOString(),
  });

  const token = await getAuthBearerToken();
  if (!token) return false;
  try {
    const resp = await fetch(
      `/api/cms/products/${encodeURIComponent(productId)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return resp.ok;
  } catch {
    return false;
  }
}

export async function fetchFirestoreRulesText(): Promise<string> {
  const token = await getAuthBearerToken();
  if (!token) {
    throw new Error('Vui lòng đăng nhập Quản trị viên để tải quy tắc.');
  }
  const resp = await fetch('/api/cms/firestore-rules', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  if (!resp.ok) {
    throw new Error('Không thể đọc tệp firestore.rules từ máy chủ.');
  }
  const json = (await resp.json()) as {rules?: string};
  if (!json.rules) {
    throw new Error('Nội dung firestore.rules trống.');
  }
  return json.rules;
}

function parseTs(ts?: string): number {
  if (!ts) return 0;
  const ms = Date.parse(ts);
  return Number.isNaN(ms) ? 0 : ms;
}

export function mergeSiteContentWithOverrides(
  firestoreContent: SiteContent,
  firestoreIsLive: boolean,
  overrides: CmsOverridesState,
): SiteContent {
  const ov = overrides.siteContent;
  const chosen = !ov
    ? firestoreContent
    : !firestoreIsLive
      ? ov
      : parseTs(ov.updatedAt) > parseTs(firestoreContent.updatedAt)
        ? ov
        : firestoreContent;
  const cleanedPhotos = chosen.factoryPhotos.filter(
    (p) => !String(p.imageUrl || '').includes('image_3123b564.png'),
  );
  const normalizedStoryTitleEn = chosen.storyTitleEn.replace(
    /Le Trung Thien Co\., Ltd\.?/g,
    'Le Trung Thien Ltd., Co.',
  );
  if (
    cleanedPhotos.length !== chosen.factoryPhotos.length ||
    normalizedStoryTitleEn !== chosen.storyTitleEn
  ) {
    return {
      ...chosen,
      storyTitleEn: normalizedStoryTitleEn,
      factoryPhotos:
        cleanedPhotos.length > 0
          ? cleanedPhotos
          : firestoreContent.factoryPhotos,
    };
  }
  return chosen;
}

export function mergeNewsWithOverrides(
  firestoreArticles: NewsArticle[],
  firestoreIsLive: boolean,
  overrides: CmsOverridesState,
): NewsArticle[] {
  const ovList = overrides.news;
  if (!ovList) return firestoreArticles;
  if (!firestoreIsLive) return ovList;
  const maxFsTs = firestoreArticles.reduce(
    (max, item) => Math.max(max, parseTs(item.updatedAt)),
    0,
  );
  const ovTs = Math.max(
    parseTs(overrides.newsUpdatedAt),
    ovList.reduce((max, item) => Math.max(max, parseTs(item.updatedAt)), 0),
  );
  return ovTs > maxFsTs ? ovList : firestoreArticles;
}

export function mergeProductsWithOverrides(
  firestoreProducts: Product[],
  overrides: CmsOverridesState,
): Product[] {
  const deleted = new Set(overrides.deletedProductIds);
  const ovMap = overrides.products || {};
  const merged = firestoreProducts
    .filter((p) => !deleted.has(p.id))
    .map((p) => {
      const ov = ovMap[p.id];
      if (!ov) return p;
      const ovNewer = parseTs(ov.updatedAt) > parseTs(p.updatedAt);
      if (ovNewer) {
        return {
          ...p,
          ...ov,
          priceVnd: p.priceVnd,
        };
      }
      // Always backfill missing bilingual EN fields or galleryImages from overrides if Firestore lacks them
      return {
        ...p,
        nameEn: p.nameEn || ov.nameEn,
        shortDescriptionEn: p.shortDescriptionEn || ov.shortDescriptionEn,
        fullDescriptionEn: p.fullDescriptionEn || ov.fullDescriptionEn,
        ingredientsEn: p.ingredientsEn || ov.ingredientsEn,
        highlightsEn: p.highlightsEn?.length ? p.highlightsEn : ov.highlightsEn,
        packagingSpecsEn: p.packagingSpecsEn || ov.packagingSpecsEn,
        storageInfoEn: p.storageInfoEn || ov.storageInfoEn,
        originEn: p.originEn || ov.originEn,
        priceUnitEn: p.priceUnitEn || ov.priceUnitEn,
        galleryImages: p.galleryImages?.length
          ? p.galleryImages
          : ov.galleryImages,
      };
    });

  const existingIds = new Set(merged.map((p) => p.id));
  for (const ov of Object.values(ovMap)) {
    if (!existingIds.has(ov.id) && !deleted.has(ov.id)) {
      merged.unshift(ov);
    }
  }
  return merged;
}
