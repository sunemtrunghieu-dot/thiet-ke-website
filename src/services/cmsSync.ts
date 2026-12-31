import {compressImageFileToDataUrl} from '../data/seedData';
import {auth} from '../firebase';
import type {NewsArticle, Product, SiteContent} from '../types';
import {getAdminSessionToken} from './adminSession';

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
  firestoreErrorCode?: string;
  firestoreErrorMessage?: string;
  serverStatus?: number;
  serverErrorCode?: string;
  serverError?: string;
  authMode?: 'firebase' | 'server-session' | 'both' | 'none';
  authEmail?: string;
  authEmailVerified?: boolean;
}

export interface ServerPersistResult {
  ok: boolean;
  status?: number;
  errorCode?: string;
  error?: string;
}

export interface CmsDraftState {
  draft: SiteContent | null;
  published: SiteContent | null;
  hasUndo: boolean;
  undoCount: number;
}

export interface CmsIntegrationStatus {
  database: 'supabase+disk' | 'disk';
  storage: 'supabase' | 'server-disk';
  resendConfigured: boolean;
  adminPasscodeConfigured: boolean;
}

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

let memoryOverrides: CmsOverridesState = createEmptyOverrides();

export function readLocalCmsOverrides(): CmsOverridesState {
  return memoryOverrides;
}

function writeLocalCmsOverrides(next: CmsOverridesState): void {
  memoryOverrides = next;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CMS_UPDATED_EVENT, {detail: next}));
  }
}

async function waitForFirebaseAuthReady(timeoutMs = 1500) {
  if (auth.currentUser) return auth.currentUser;
  if (typeof auth.authStateReady === 'function') {
    try {
      await Promise.race([
        auth.authStateReady(),
        new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
      ]);
    } catch {
      // Ignore authStateReady errors and fall back to currentUser
    }
  }
  return auth.currentUser;
}

async function getAuthBearerToken(forceRefresh = false): Promise<string | null> {
  const fbUser = await waitForFirebaseAuthReady();
  const serverToken = getAdminSessionToken();
  if (fbUser) {
    try {
      return await fbUser.getIdToken(forceRefresh);
    } catch {
      // Fall through to server session token if Firebase token lookup fails
    }
  }
  if (serverToken) return serverToken;
  return null;
}

interface AuthTokenCandidate {
  source: 'firebase' | 'server-session' | 'cookie';
  token: string | null;
}

async function getAuthCandidates(
  forceRefreshFirebase = false,
): Promise<AuthTokenCandidate[]> {
  const candidates: AuthTokenCandidate[] = [];
  const fbUser = await waitForFirebaseAuthReady();
  if (fbUser) {
    try {
      const fbToken = await fbUser.getIdToken(forceRefreshFirebase);
      if (fbToken) {
        candidates.push({source: 'firebase', token: fbToken});
      }
    } catch {
      // Continue to server session / cookie candidates
    }
  }
  const serverToken = getAdminSessionToken();
  if (serverToken) {
    candidates.push({source: 'server-session', token: serverToken});
  }
  if (candidates.length === 0) {
    // Still attempt once with same-origin cookies in case /api/auth/session cookie is active
    candidates.push({source: 'cookie', token: null});
  }
  return candidates;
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
      memoryOverrides = normalized;
      return normalized;
    }
    return local;
  } catch {
    return local;
  }
}

export async function fetchCmsIntegrationStatus(): Promise<CmsIntegrationStatus | null> {
  const token = await getAuthBearerToken();
  if (!token) return null;
  try {
    const resp = await fetch('/api/cms/status', {
      headers: {Authorization: `Bearer ${token}`},
      cache: 'no-store',
    });
    if (!resp.ok) return null;
    return (await resp.json()) as CmsIntegrationStatus;
  } catch {
    return null;
  }
}

export async function uploadImageFile(
  file: File,
  preferredName?: string,
  maxInlineBytes = 150_000,
): Promise<{url: string; storage: 'supabase' | 'server-disk' | 'inline'}> {
  const allowedTypes = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ]);
  const hasAllowedExt = /\.(jpe?g|png|webp)$/i.test(file.name || '');
  if (!allowedTypes.has(file.type) && !(!file.type && hasAllowedExt)) {
    throw new Error('Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Dung lượng ảnh tối đa là 12 MB.');
  }
  const token = await getAuthBearerToken();
  if (!token) {
    throw new Error('Vui lòng đăng nhập Quản trị viên để tải ảnh lên.');
  }

  // Attempt server upload first when file stays safely under Vercel's 4.5 MB base64 JSON limit
  if (file.size <= Math.floor(2.8 * 1024 * 1024)) {
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Không thể đọc tệp ảnh.'));
          }
        };
        reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch('/api/uploads/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dataUrl,
          filename: preferredName || file.name,
        }),
      });
      const json = (await resp.json().catch(() => ({}))) as {
        url?: string;
        storage?: 'supabase' | 'server-disk';
        code?: string;
        error?: string;
      };
      if (resp.ok && json.url) {
        return {url: json.url, storage: json.storage || 'server-disk'};
      }
      // Do not silently swallow real auth or validation errors
      if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
        throw new Error(json.error || 'Không thể tải ảnh lên máy chủ.');
      }
    } catch (err) {
      // Rethrow explicit auth/validation errors so user sees why
      if (
        err instanceof Error &&
        /(đăng nhập|quyền|chỉ hỗ trợ|không hợp lệ|tệp ảnh trống|tối đa)/i.test(
          err.message,
        )
      ) {
        throw err;
      }
    }
  }

  // Graceful fallback (e.g., Vercel serverless without Supabase Storage configured)
  const compressed = await compressImageFileToDataUrl(file, maxInlineBytes);
  return {url: compressed, storage: 'inline'};
}

export async function fetchSiteContentDraft(): Promise<CmsDraftState | null> {
  const token = await getAuthBearerToken();
  if (!token) return null;
  try {
    const resp = await fetch('/api/cms/draft', {
      headers: {Authorization: `Bearer ${token}`},
      cache: 'no-store',
    });
    if (!resp.ok) return null;
    return (await resp.json()) as CmsDraftState;
  } catch {
    return null;
  }
}

export async function persistSiteContentDraft(
  content: SiteContent,
): Promise<SiteContent> {
  const token = await getAuthBearerToken();
  if (!token) {
    throw new Error('Vui lòng đăng nhập Quản trị viên để lưu nháp.');
  }
  const resp = await fetch('/api/cms/site-content/draft', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(content),
  });
  const json = (await resp.json().catch(() => ({}))) as {
    draft?: SiteContent;
    error?: string;
  };
  if (!resp.ok || !json.draft) {
    throw new Error(json.error || 'Không thể lưu bản nháp lên máy chủ.');
  }
  return json.draft;
}

export async function undoSiteContentPublish(): Promise<{
  siteContent: SiteContent;
  hasUndo: boolean;
  undoCount: number;
}> {
  const token = await getAuthBearerToken();
  if (!token) {
    throw new Error('Vui lòng đăng nhập Quản trị viên để hoàn tác.');
  }
  const resp = await fetch('/api/cms/site-content/undo', {
    method: 'POST',
    headers: {Authorization: `Bearer ${token}`},
  });
  const json = (await resp.json().catch(() => ({}))) as {
    siteContent?: SiteContent;
    hasUndo?: boolean;
    undoCount?: number;
    error?: string;
  };
  if (!resp.ok || !json.siteContent) {
    throw new Error(json.error || 'Không thể hoàn tác phiên bản trước.');
  }
  const current = readLocalCmsOverrides();
  writeLocalCmsOverrides({
    ...current,
    siteContent: json.siteContent,
    updatedAt: json.siteContent.updatedAt || new Date().toISOString(),
  });
  return {
    siteContent: json.siteContent,
    hasUndo: Boolean(json.hasUndo),
    undoCount: Number(json.undoCount || 0),
  };
}

export async function persistSiteContentOverrideDetailed(
  content: SiteContent,
  confirmLocalCache = false,
): Promise<ServerPersistResult> {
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

  if (confirmLocalCache) {
    writeLocalCmsOverrides(nextLocal);
  }

  const candidates = await getAuthCandidates(false);
  let lastResult: ServerPersistResult = {
    ok: false,
    errorCode: 'UNAUTHENTICATED',
    error: 'Chưa tìm thấy phiên xác thực hợp lệ.',
  };
  let refreshedFirebaseTried = false;

  const sendPut = async (token: string | null): Promise<ServerPersistResult> => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const resp = await fetch('/api/cms/site-content', {
        method: 'PUT',
        headers,
        credentials: 'same-origin',
        body: JSON.stringify(stamped),
      });
      if (resp.ok) {
        const json = (await resp.json().catch(() => ({}))) as {
          siteContent?: SiteContent;
        };
        writeLocalCmsOverrides({
          ...nextLocal,
          siteContent: json.siteContent || stamped,
          updatedAt: json.siteContent?.updatedAt || nextLocal.updatedAt,
        });
        return {ok: true, status: resp.status};
      }
      const json = (await resp.json().catch(() => ({}))) as {
        code?: string;
        error?: string;
      };
      return {
        ok: false,
        status: resp.status,
        errorCode: json.code || `HTTP_${resp.status}`,
        error: json.error || `HTTP ${resp.status} ${resp.statusText || ''}`.trim(),
      };
    } catch (err) {
      return {
        ok: false,
        errorCode: 'NETWORK_ERROR',
        error:
          err instanceof Error && err.message
            ? err.message
            : 'Không thể kết nối máy chủ API.',
      };
    }
  };

  for (const cand of candidates) {
    const attempt = await sendPut(cand.token);
    if (attempt.ok) return attempt;
    lastResult = attempt;

    // On 401 from a Firebase ID token, force-refresh once and retry
    if (
      attempt.status === 401 &&
      cand.source === 'firebase' &&
      auth.currentUser &&
      !refreshedFirebaseTried
    ) {
      refreshedFirebaseTried = true;
      try {
        const freshToken = await auth.currentUser.getIdToken(true);
        if (freshToken && freshToken !== cand.token) {
          const retry = await sendPut(freshToken);
          if (retry.ok) return retry;
          lastResult = retry;
        }
      } catch {
        // Keep previous diagnostic result
      }
    }

    // Stop retrying alternate auth headers if the endpoint itself is missing or payload invalid
    if (
      attempt.status === 400 ||
      attempt.status === 404 ||
      attempt.status === 405 ||
      attempt.status === 413 ||
      attempt.status === 500 ||
      attempt.errorCode === 'NETWORK_ERROR'
    ) {
      break;
    }
  }

  return lastResult;
}

export async function persistSiteContentOverride(
  content: SiteContent,
  confirmLocalCache = false,
): Promise<boolean> {
  const result = await persistSiteContentOverrideDetailed(
    content,
    confirmLocalCache,
  );
  return result.ok;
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

export async function persistProductOverride(
  product: Product,
  confirmLocalCache = false,
): Promise<boolean> {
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
  if (confirmLocalCache) {
    writeLocalCmsOverrides(nextLocal);
  }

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
    if (resp.ok) {
      writeLocalCmsOverrides(nextLocal);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function deleteProductOverride(
  productId: string,
  confirmLocalCache = false,
): Promise<boolean> {
  const current = readLocalCmsOverrides();
  const nextProducts = {...current.products};
  delete nextProducts[productId];
  const nextDeleted = current.deletedProductIds.includes(productId)
    ? current.deletedProductIds
    : [...current.deletedProductIds, productId];
  const nextLocal: CmsOverridesState = {
    ...current,
    products: nextProducts,
    deletedProductIds: nextDeleted,
    updatedAt: new Date().toISOString(),
  };
  if (confirmLocalCache) {
    writeLocalCmsOverrides(nextLocal);
  }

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
    if (resp.ok) {
      writeLocalCmsOverrides(nextLocal);
      return true;
    }
    return false;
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

export interface ProductTranslationFields {
  name?: string;
  shortDescription?: string;
  fullDescription?: string;
  ingredients?: string;
  highlights?: string[];
  packagingSpecs?: string;
  storageInfo?: string;
  origin?: string;
  priceUnit?: string;
}

export type TranslateProductResponse =
  | {ok: true; translations: ProductTranslationFields}
  | {ok: false; code?: string; error: string};

export async function translateProductFieldsViToEn(
  fields: ProductTranslationFields,
): Promise<TranslateProductResponse> {
  const token = await getAuthBearerToken();
  if (!token) {
    return {
      ok: false,
      code: 'UNAUTHENTICATED',
      error: 'Vui lòng đăng nhập Quản trị viên để tự động dịch sang tiếng Anh.',
    };
  }
  try {
    const resp = await fetch('/api/cms/translate-product', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({fields}),
      signal: AbortSignal.timeout(25_000),
    });
    const json = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      translations?: ProductTranslationFields;
      code?: string;
      error?: string;
    };
    if (resp.ok && json.ok && json.translations) {
      return {ok: true, translations: json.translations};
    }
    return {
      ok: false,
      code: json.code,
      error:
        json.error ||
        'Không thể tự động dịch sản phẩm sang tiếng Anh lúc này.',
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Kết nối dịch tự động bị gián đoạn. Vui lòng thử lại sau.',
    };
  }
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
        fruitCategories: p.fruitCategories?.length
          ? p.fruitCategories
          : ov.fruitCategories,
        productLines: p.productLines?.length
          ? p.productLines
          : ov.productLines,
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
