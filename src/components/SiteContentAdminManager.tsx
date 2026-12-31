import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FileEdit,
  Image as ImageIcon,
  LayoutList,
  Newspaper,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {DEFAULT_SITE_CONTENT, SEED_NEWS_ARTICLES} from '../data/seedData';
import {
  fetchCmsIntegrationStatus,
  fetchSiteContentDraft,
  persistSiteContentDraft,
  undoSiteContentPublish,
  uploadImageFile,
  type CmsIntegrationStatus,
} from '../services/cmsSync';
import {saveSiteContent} from '../services/firestoreStore';
import type {
  CustomProductLine,
  HomeSectionId,
  NewsArticle,
  Product,
  PublicUser,
  SiteContent,
  SiteFactoryPhoto,
  SiteProductLineId,
} from '../types';
import {
  getAllProductLineOrder,
  getProductLineLabel,
  getProductLineMeta,
  getProductLines,
  isBuiltinProductLineId,
  normalizeProductText,
  PRODUCT_LINE_ORDER,
  slugifyProductLineId,
} from '../utils/productGroups';
import {NEWS_CATEGORY_LABELS} from './NewsSection';
import {ProductVisual} from './ProductVisual';
import {WatermarkedImage} from './WatermarkedImage';

interface SiteContentAdminManagerProps {
  siteContent: SiteContent;
  products?: Product[];
  newsArticles?: NewsArticle[];
  currentUser: PublicUser;
  onOpenRulesModal?: () => void;
}

const DEFAULT_HOME_SECTION_ORDER: HomeSectionId[] = [
  'hero',
  'story',
  'certifications',
  'global-presence',
  'products',
  'news',
  'b2b',
];

const HOME_SECTION_LABELS: Record<HomeSectionId, {vi: string; en: string}> = {
  hero: {vi: '1. Banner mở đầu (Hero)', en: '1. Hero Banner'},
  story: {vi: '2. Câu chuyện & ảnh nhà máy', en: '2. Brand Story & Factory Photos'},
  certifications: {vi: '3. Chứng nhận quốc tế', en: '3. Certifications'},
  'global-presence': {vi: '4. Hiện diện toàn cầu', en: '4. Global Presence'},
  products: {vi: '5. Danh mục dòng sản phẩm', en: '5. Grouped Product Lines'},
  news: {vi: '6. Tin tức & sự kiện', en: '6. News & Events'},
  b2b: {vi: '7. Dải kêu gọi hợp tác B2B', en: '7. B2B Partnership Strip'},
};

function normalizeSectionOrder(order?: HomeSectionId[]): HomeSectionId[] {
  if (!order || order.length === 0) return DEFAULT_HOME_SECTION_ORDER;
  const result = Array.from(new Set(order));
  for (const id of DEFAULT_HOME_SECTION_ORDER) {
    if (!result.includes(id)) {
      if (id === 'global-presence') {
        const certIdx = result.indexOf('certifications');
        if (certIdx !== -1) {
          result.splice(certIdx + 1, 0, id);
          continue;
        }
      }
      result.push(id);
    }
  }
  return result;
}

function normalizeLineOrder(
  order?: SiteProductLineId[],
  customLines?: CustomProductLine[],
): SiteProductLineId[] {
  return getAllProductLineOrder(order, customLines);
}

function normalizeIdList(ids?: string[]): string[] {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    const id = String(raw || '').trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function SiteContentAdminManager({
  siteContent,
  products = [],
  newsArticles = [],
  currentUser,
  onOpenRulesModal,
}: SiteContentAdminManagerProps) {
  const [form, setForm] = useState<SiteContent>({
    ...siteContent,
    customProductLines: siteContent.customProductLines || [],
    homeSectionOrder: normalizeSectionOrder(siteContent.homeSectionOrder),
    productLineOrder: normalizeLineOrder(
      siteContent.productLineOrder,
      siteContent.customProductLines,
    ),
    featuredProductIds: normalizeIdList(siteContent.featuredProductIds),
    featuredNewsIds: normalizeIdList(siteContent.featuredNewsIds),
    homeSectionVisibility: {
      hero: true,
      story: true,
      certifications: true,
      'global-presence': true,
      products: true,
      news: true,
      b2b: true,
      ...(siteContent.homeSectionVisibility || {}),
    },
  });
  const [productQuery, setProductQuery] = useState('');
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupVi, setNewGroupVi] = useState('');
  const [newGroupEn, setNewGroupEn] = useState('');
  const [newGroupShortVi, setNewGroupShortVi] = useState('');
  const [newGroupDescVi, setNewGroupDescVi] = useState('');
  const [newGroupError, setNewGroupError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [hasUndo, setHasUndo] = useState(false);
  const [undoCount, setUndoCount] = useState(0);
  const [previewLang, setPreviewLang] = useState<'vi' | 'en'>('vi');
  const [showPreview, setShowPreview] = useState(true);
  const [storageStatus, setStorageStatus] =
    useState<CmsIntegrationStatus | null>(null);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setForm({
      ...siteContent,
      customProductLines: siteContent.customProductLines || [],
      homeSectionOrder: normalizeSectionOrder(siteContent.homeSectionOrder),
      productLineOrder: normalizeLineOrder(
        siteContent.productLineOrder,
        siteContent.customProductLines,
      ),
      featuredProductIds: normalizeIdList(siteContent.featuredProductIds),
      featuredNewsIds: normalizeIdList(siteContent.featuredNewsIds),
      homeSectionVisibility: {
        hero: true,
        story: true,
        certifications: true,
        'global-presence': true,
        products: true,
        news: true,
        b2b: true,
        ...(siteContent.homeSectionVisibility || {}),
      },
    });
  }, [siteContent]);

  useEffect(() => {
    let cancelled = false;
    fetchSiteContentDraft().then((res) => {
      if (cancelled || !res) return;
      setHasUndo(Boolean(res.hasUndo));
      setUndoCount(Number(res.undoCount || 0));
      if (res.draft) {
        setHasDraft(true);
        setForm({
          ...res.draft,
          customProductLines: res.draft.customProductLines || [],
          homeSectionOrder: normalizeSectionOrder(res.draft.homeSectionOrder),
          productLineOrder: normalizeLineOrder(
            res.draft.productLineOrder,
            res.draft.customProductLines,
          ),
          featuredProductIds: normalizeIdList(res.draft.featuredProductIds),
          featuredNewsIds: normalizeIdList(res.draft.featuredNewsIds),
          homeSectionVisibility: {
            hero: true,
            story: true,
            certifications: true,
            'global-presence': true,
            products: true,
            news: true,
            b2b: true,
            ...(res.draft.homeSectionVisibility || {}),
          },
        });
      }
    });
    fetchCmsIntegrationStatus().then((st) => {
      if (!cancelled && st) setStorageStatus(st);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleHeroFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const uploaded = await uploadImageFile(file, 'hero-banner', 160_000);
      setForm((prev) => ({...prev, heroImageUrl: uploaded.url}));
      setError('');
      setSavedMsg(
        `Đã thêm ảnh banner (${uploaded.storage === 'supabase' ? 'Supabase Storage' : uploaded.storage === 'inline' ? 'đã tối ưu lưu trực tiếp' : 'lưu trữ máy chủ'}). Nhấn Lưu nháp hoặc Xuất bản để áp dụng.`,
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể tải tệp ảnh banner đã chọn.',
      );
    }
  };

  const handleFactoryFile = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const uploaded = await uploadImageFile(
        file,
        `factory-${idx + 1}`,
        95_000,
      );
      setForm((prev) => ({
        ...prev,
        factoryPhotos: prev.factoryPhotos.map((item, i) =>
          i === idx ? {...item, imageUrl: uploaded.url} : item,
        ),
      }));
      setError('');
      setSavedMsg(
        `Đã thêm ảnh nhà máy (${uploaded.storage === 'supabase' ? 'Supabase Storage' : uploaded.storage === 'inline' ? 'đã tối ưu lưu trực tiếp' : 'lưu trữ máy chủ'}). Nhấn Lưu nháp hoặc Xuất bản để lưu lại.`,
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể tải ảnh nhà máy đã chọn.',
      );
    }
  };

  const updateFactoryPhoto = (
    idx: number,
    patch: Partial<SiteFactoryPhoto>,
  ) => {
    setForm((prev) => ({
      ...prev,
      factoryPhotos: prev.factoryPhotos.map((item, i) =>
        i === idx ? {...item, ...patch} : item,
      ),
    }));
    setSavedMsg('');
  };

  const addFactoryPhotoSlot = () => {
    if (form.factoryPhotos.length >= 6) return;
    setForm((prev) => ({
      ...prev,
      factoryPhotos: [
        ...prev.factoryPhotos,
        {
          imageUrl: '/assets/aistudio/image_b9306f1c.png',
          captionVi: 'Hình ảnh nhà máy Lê Trung Thiên',
          captionEn: 'Le Trung Thien factory photo',
        },
      ],
    }));
  };

  const removeFactoryPhoto = (idx: number) => {
    if (form.factoryPhotos.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      factoryPhotos: prev.factoryPhotos.filter((_, i) => i !== idx),
    }));
    setSavedMsg('');
  };

  const moveHomeSection = (idx: number, dir: -1 | 1) => {
    setForm((prev) => {
      const order = [...normalizeSectionOrder(prev.homeSectionOrder)];
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= order.length) return prev;
      [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
      return {...prev, homeSectionOrder: order};
    });
    setSavedMsg('');
  };

  const toggleHomeSection = (id: HomeSectionId) => {
    setForm((prev) => {
      const vis = {
        hero: true,
        story: true,
        certifications: true,
        'global-presence': true,
        products: true,
        news: true,
        b2b: true,
        ...(prev.homeSectionVisibility || {}),
      };
      vis[id] = vis[id] === false;
      return {...prev, homeSectionVisibility: vis};
    });
    setSavedMsg('');
  };

  const moveProductLine = (idx: number, dir: -1 | 1) => {
    setForm((prev) => {
      const order = [
        ...normalizeLineOrder(prev.productLineOrder, prev.customProductLines),
      ];
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= order.length) return prev;
      [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
      return {...prev, productLineOrder: order};
    });
    setSavedMsg('');
  };

  const handleAddCustomLine = () => {
    const titleVi = newGroupVi.trim();
    if (!titleVi) {
      setNewGroupError('Vui lòng nhập tên nhóm sản phẩm.');
      return;
    }
    setNewGroupError('');
    setForm((prev) => {
      const existingCustom = prev.customProductLines || [];
      const existingIds = new Set(
        normalizeLineOrder(prev.productLineOrder, existingCustom),
      );
      const baseSlug = slugifyProductLineId(titleVi);
      let slug = baseSlug;
      let suffix = 2;
      while (existingIds.has(slug)) {
        slug = `${baseSlug.slice(0, 44)}-${suffix}`;
        suffix += 1;
      }
      const shortLabelVi = newGroupShortVi.trim() || titleVi;
      const titleEn = newGroupEn.trim() || titleVi;
      const created: CustomProductLine = {
        id: slug,
        titleVi: titleVi.slice(0, 100),
        titleEn: titleEn.slice(0, 100),
        shortLabelVi: shortLabelVi.slice(0, 48),
        shortLabelEn: (newGroupEn.trim() || shortLabelVi).slice(0, 48),
        descriptionVi: newGroupDescVi.trim().slice(0, 300),
        descriptionEn: '',
      };
      const nextCustom = [...existingCustom, created].slice(0, 30);
      const nextOrder = [
        ...normalizeLineOrder(prev.productLineOrder, existingCustom),
        slug,
      ];
      return {
        ...prev,
        customProductLines: nextCustom,
        productLineOrder: nextOrder,
      };
    });
    setNewGroupVi('');
    setNewGroupEn('');
    setNewGroupShortVi('');
    setNewGroupDescVi('');
    setShowAddGroup(false);
    setSavedMsg(
      'Đã thêm nhóm sản phẩm mới vào danh sách. Nhấn "Xuất bản" (hoặc "Lưu nháp") để áp dụng toàn website.',
    );
  };

  const handleRemoveCustomLine = (id: string) => {
    if (isBuiltinProductLineId(id)) return;
    setForm((prev) => ({
      ...prev,
      customProductLines: (prev.customProductLines || []).filter(
        (c) => c.id !== id,
      ),
      productLineOrder: (prev.productLineOrder || []).filter(
        (item) => item !== id,
      ),
    }));
    setSavedMsg(
      'Đã gỡ nhóm tùy chỉnh khỏi biểu mẫu. Nhấn "Xuất bản" để áp dụng.',
    );
  };

  const toggleFeaturedProduct = (id: string) => {
    setForm((prev) => {
      const current = normalizeIdList(prev.featuredProductIds);
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id].slice(0, 60);
      return {...prev, featuredProductIds: next};
    });
    setSavedMsg('');
  };

  const moveFeaturedProduct = (id: string, dir: -1 | 1) => {
    setForm((prev) => {
      const current = [...normalizeIdList(prev.featuredProductIds)];
      const idx = current.indexOf(id);
      const nextIdx = idx + dir;
      if (idx === -1 || nextIdx < 0 || nextIdx >= current.length) return prev;
      [current[idx], current[nextIdx]] = [current[nextIdx], current[idx]];
      return {...prev, featuredProductIds: current};
    });
    setSavedMsg('');
  };

  const toggleFeaturedNews = (id: string) => {
    setForm((prev) => {
      const current = normalizeIdList(prev.featuredNewsIds);
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id].slice(0, 20);
      return {...prev, featuredNewsIds: next};
    });
    setSavedMsg('');
  };

  const moveFeaturedNews = (id: string, dir: -1 | 1) => {
    setForm((prev) => {
      const current = [...normalizeIdList(prev.featuredNewsIds)];
      const idx = current.indexOf(id);
      const nextIdx = idx + dir;
      if (idx === -1 || nextIdx < 0 || nextIdx >= current.length) return prev;
      [current[idx], current[nextIdx]] = [current[nextIdx], current[idx]];
      return {...prev, featuredNewsIds: current};
    });
    setSavedMsg('');
  };

  const handleSaveDraft = async () => {
    setError('');
    setSavedMsg('');
    setSavingDraft(true);
    try {
      await persistSiteContentDraft(form);
      setHasDraft(true);
      setSavedMsg(
        'Đã lưu bản nháp trên máy chủ (trang chủ công khai chưa bị thay đổi). Nhấn "Xuất bản" khi sẵn sàng.',
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể lưu bản nháp.',
      );
    } finally {
      setSavingDraft(false);
    }
  };

  const handleUndo = async () => {
    setError('');
    setSavedMsg('');
    setUndoing(true);
    try {
      const res = await undoSiteContentPublish();
      setForm({
        ...res.siteContent,
        customProductLines: res.siteContent.customProductLines || [],
        homeSectionOrder: normalizeSectionOrder(res.siteContent.homeSectionOrder),
        productLineOrder: normalizeLineOrder(
          res.siteContent.productLineOrder,
          res.siteContent.customProductLines,
        ),
        featuredProductIds: normalizeIdList(res.siteContent.featuredProductIds),
        featuredNewsIds: normalizeIdList(res.siteContent.featuredNewsIds),
        homeSectionVisibility: {
          hero: true,
          story: true,
          certifications: true,
          'global-presence': true,
          products: true,
          news: true,
          b2b: true,
          ...(res.siteContent.homeSectionVisibility || {}),
        },
      });
      setHasDraft(false);
      setHasUndo(res.hasUndo);
      setUndoCount(res.undoCount);
      setSavedMsg(
        'Đã hoàn tác về phiên bản xuất bản trước đó và đồng bộ ngay với trang chủ.',
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể hoàn tác phiên bản trước.',
      );
    } finally {
      setUndoing(false);
    }
  };

  const handleResetDefault = () => {
    setForm((prev) => ({
      ...DEFAULT_SITE_CONTENT,
      heroPrimaryCtaVi: 'Khám phá sản phẩm',
      heroPrimaryCtaEn: 'Explore Products',
      heroSecondaryCtaVi: 'Liên hệ hợp tác',
      heroSecondaryCtaEn: 'Partner With Us',
      customProductLines: prev.customProductLines || [],
      homeSectionOrder: DEFAULT_HOME_SECTION_ORDER,
      productLineOrder: normalizeLineOrder(
        PRODUCT_LINE_ORDER,
        prev.customProductLines,
      ),
      featuredProductIds: [],
      featuredNewsIds: [],
      homeSectionVisibility: {
        hero: true,
        story: true,
        certifications: true,
        'global-presence': true,
        products: true,
        news: true,
        b2b: true,
      },
    }));
    setError('');
    setSavedMsg(
      'Đã khôi phục bố cục mặc định vào biểu mẫu (vẫn giữ nguyên các nhóm tùy chỉnh đã tạo). Nhấn "Xuất bản" để áp dụng lên website.',
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    setSaving(true);
    try {
      const res = await saveSiteContent(
        form,
        currentUser.displayName || currentUser.email,
      );
      if (!res.savedToCloud && !res.savedToServer) {
        setError(
          'Chưa xuất bản được nội dung lên Firebase Cloud hoặc máy chủ website. Vui lòng đăng nhập bằng Google/Gmail Quản trị viên rồi thử lại.',
        );
        return;
      }
      setHasDraft(false);
      const draftState = await fetchSiteContentDraft();
      if (draftState) {
        setHasUndo(draftState.hasUndo);
        setUndoCount(draftState.undoCount);
      }
      setSavedMsg(
        res.savedToCloud
          ? 'Đã xuất bản giao diện & nội dung trang chủ lên máy chủ và đồng bộ Firebase Cloud. Trang chủ đã cập nhật ngay lập tức.'
          : 'Đã xuất bản giao diện & nội dung trang chủ trực tiếp lên máy chủ bền vững. Trang chủ công khai đã cập nhật ngay lập tức.',
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể xuất bản nội dung trang chủ. Vui lòng thử lại.',
      );
    } finally {
      setSaving(false);
    }
  };

  const sectionOrder = normalizeSectionOrder(form.homeSectionOrder);
  const customLines = form.customProductLines || [];
  const lineOrder = normalizeLineOrder(form.productLineOrder, customLines);
  const selectedProductIds = normalizeIdList(form.featuredProductIds);
  const selectedNewsIds = normalizeIdList(form.featuredNewsIds);
  const sectionVisibility = {
    hero: true,
    story: true,
    certifications: true,
    'global-presence': true,
    products: true,
    news: true,
    b2b: true,
    ...(form.homeSectionVisibility || {}),
  };

  const visibleCatalogProducts = useMemo(
    () => products.filter((p) => p.isVisible !== false),
    [products],
  );
  const hiddenSelectedProductCount = useMemo(() => {
    const visibleSet = new Set(visibleCatalogProducts.map((p) => p.id));
    return selectedProductIds.filter((id) => !visibleSet.has(id)).length;
  }, [selectedProductIds, visibleCatalogProducts]);

  const orderedSelectableProducts = useMemo(() => {
    const q = normalizeProductText(productQuery.trim());
    const selectedRank = new Map(selectedProductIds.map((id, i) => [id, i]));
    const visibleSet = new Set(visibleCatalogProducts.map((p) => p.id));
    const pool = products.filter(
      (p) => visibleSet.has(p.id) || selectedRank.has(p.id),
    );
    const filtered = q
      ? pool.filter((p) => {
          const lineText = getProductLines(p, customLines)
            .map(
              (l) =>
                `${getProductLineLabel(l, 'vi', false, customLines)} ${getProductLineLabel(l, 'en', false, customLines)}`,
            )
            .join(' ');
          const haystack = normalizeProductText(
            `${p.name} ${p.nameEn || ''} ${p.fruitCategory} ${p.sku || ''} ${lineText}`,
          );
          return haystack.includes(q);
        })
      : pool;
    return [...filtered].sort((a, b) => {
      const ra = selectedRank.has(a.id) ? selectedRank.get(a.id)! : Number.MAX_SAFE_INTEGER;
      const rb = selectedRank.has(b.id) ? selectedRank.get(b.id)! : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name, 'vi');
    });
  }, [products, visibleCatalogProducts, selectedProductIds, productQuery, customLines]);

  const availableNewsSource = useMemo(
    () => (newsArticles.length > 0 ? newsArticles : SEED_NEWS_ARTICLES),
    [newsArticles],
  );
  const publishedNewsArticles = useMemo(
    () => availableNewsSource.filter((a) => a.isPublished !== false),
    [availableNewsSource],
  );
  const hiddenSelectedNewsCount = useMemo(() => {
    const pubSet = new Set(publishedNewsArticles.map((a) => a.id));
    return selectedNewsIds.filter((id) => !pubSet.has(id)).length;
  }, [selectedNewsIds, publishedNewsArticles]);

  const orderedSelectableNews = useMemo(() => {
    const selectedRank = new Map(selectedNewsIds.map((id, i) => [id, i]));
    const pubSet = new Set(publishedNewsArticles.map((a) => a.id));
    const pool = availableNewsSource.filter(
      (a) => pubSet.has(a.id) || selectedRank.has(a.id),
    );
    return [...pool].sort((a, b) => {
      const ra = selectedRank.has(a.id) ? selectedRank.get(a.id)! : Number.MAX_SAFE_INTEGER;
      const rb = selectedRank.has(b.id) ? selectedRank.get(b.id)! : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return 0;
    });
  }, [availableNewsSource, publishedNewsArticles, selectedNewsIds]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header & Draft / Publish / Undo Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B] flex items-center gap-2">
            <FileEdit className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
            <span>Visual Editor — Thiết kế &amp; Nội dung Trang chủ</span>
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Sửa trực tiếp tiêu đề Hero, nút bấm EN/VI, thứ tự danh mục &amp; bật/tắt
            từng khối nội dung (Lưu nháp / Xuất bản / Hoàn tác bền vững trên máy chủ).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenRulesModal && (
            <button
              type="button"
              onClick={onOpenRulesModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#92400E] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-lg cursor-pointer"
            >
              <span>Quy tắc Firestore</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mặc định</span>
          </button>
          <button
            type="button"
            disabled={!hasUndo || undoing}
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#315C32] bg-white hover:bg-[#F2F7EA] border border-[#CFE0B8] disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {undoing
                ? 'Đang hoàn tác...'
                : undoCount > 0
                  ? `Hoàn tác (${undoCount})`
                  : 'Hoàn tác'}
            </span>
          </button>
          <button
            type="button"
            disabled={savingDraft}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A261B] bg-[#E8F1DA] hover:bg-[#D8E8C2] border border-[#BDD49D] rounded-lg cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{savingDraft ? 'Đang lưu...' : 'Lưu nháp'}</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Đang xuất bản...' : 'Xuất bản'}</span>
          </button>
        </div>
      </div>

      {/* Subtle status indicators */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {hasDraft && (
          <span className="px-2.5 py-1 rounded-md bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] font-medium">
            Đang có bản nháp chưa xuất bản
          </span>
        )}
        {storageStatus && (
          <span className="px-2.5 py-1 rounded-md bg-[#F2F7EA] text-[#315C32] border border-[#CFE0B8] font-medium">
            Lưu trữ: {storageStatus.database === 'supabase+disk' ? 'Supabase + Máy chủ' : 'CSDL Máy chủ'} · Ảnh:{' '}
            {storageStatus.storage === 'supabase' ? 'Supabase Storage' : 'Ổ lưu trữ /uploads'}
          </span>
        )}
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#315C32] hover:underline cursor-pointer"
        >
          {showPreview ? (
            <>
              <EyeOff className="w-3.5 h-3.5" /> <span>Ẩn xem trước</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" /> <span>Hiện xem trước</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] text-sm font-medium text-[#315C32]">
          {savedMsg}
        </div>
      )}

      {/* Live Preview Banner */}
      {showPreview && (
        <div className="bg-white border border-[#CFE0B8] rounded-xl overflow-hidden">
          <div className="px-4 py-2 bg-[#F2F7EA] border-b border-[#CFE0B8] flex items-center justify-between text-xs font-semibold text-[#315C32]">
            <span>Xem trước trực tiếp Hero Banner</span>
            <div className="inline-flex rounded-md border border-[#CFE0B8] overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setPreviewLang('vi')}
                className={`px-2 py-0.5 cursor-pointer ${previewLang === 'vi' ? 'bg-[#315C32] text-white' : 'text-[#475548]'}`}
              >
                VI
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang('en')}
                className={`px-2 py-0.5 cursor-pointer ${previewLang === 'en' ? 'bg-[#315C32] text-white' : 'text-[#475548]'}`}
              >
                EN
              </button>
            </div>
          </div>
          <div className="relative bg-[#172C18] min-h-[220px] flex items-center overflow-hidden">
            <img
              src={form.heroImageUrl}
              alt="Hero live preview"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#132414]/92 via-[#183019]/80 to-[#183019]/35" />
            <div className="relative p-6 sm:p-8 max-w-xl space-y-3">
              <div className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                {previewLang === 'en' ? form.heroTitleEn : form.heroTitleVi}
              </div>
              <p className="text-sm text-[#EEF4E8] leading-relaxed">
                {previewLang === 'en' ? form.heroSubtitleEn : form.heroSubtitleVi}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="px-4 py-2 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] rounded-lg">
                  {previewLang === 'en'
                    ? form.heroPrimaryCtaEn || 'Explore Products'
                    : form.heroPrimaryCtaVi || 'Khám phá sản phẩm'}
                </span>
                <span className="px-4 py-2 text-xs font-semibold text-white bg-white/15 border border-white/35 rounded-lg">
                  {previewLang === 'en'
                    ? form.heroSecondaryCtaEn || 'Partner With Us'
                    : form.heroSecondaryCtaVi || 'Liên hệ hợp tác'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Hero Banner Section */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#EEF0EA] pb-3">
          <ImageIcon className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[#1A261B]">
            1. Banner mở đầu, tiêu đề &amp; nhãn nút bấm (EN / VI)
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#172C18]">
              <img
                src={form.heroImageUrl}
                alt="Hero preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tải ảnh banner mới (JPG / PNG / WEBP)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                  onChange={handleHeroFile}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={
                  form.heroImageUrl.startsWith('data:')
                    ? ''
                    : form.heroImageUrl
                }
                onChange={(e) =>
                  setForm({...form, heroImageUrl: e.target.value})
                }
                placeholder="Hoặc dán URL hình ảnh banner"
                className="w-full px-3 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Tiêu đề lớn (Tiếng Việt)
              </label>
              <input
                type="text"
                value={form.heroTitleVi}
                onChange={(e) =>
                  setForm({...form, heroTitleVi: e.target.value})
                }
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Tiêu đề lớn (English)
              </label>
              <input
                type="text"
                value={form.heroTitleEn}
                onChange={(e) =>
                  setForm({...form, heroTitleEn: e.target.value})
                }
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Đoạn giới thiệu (Tiếng Việt)
              </label>
              <textarea
                rows={3}
                value={form.heroSubtitleVi}
                onChange={(e) =>
                  setForm({...form, heroSubtitleVi: e.target.value})
                }
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Đoạn giới thiệu (English)
              </label>
              <textarea
                rows={3}
                value={form.heroSubtitleEn}
                onChange={(e) =>
                  setForm({...form, heroSubtitleEn: e.target.value})
                }
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Nhãn nút chính (VI)
              </label>
              <input
                type="text"
                value={form.heroPrimaryCtaVi || ''}
                onChange={(e) =>
                  setForm({...form, heroPrimaryCtaVi: e.target.value})
                }
                placeholder="Khám phá sản phẩm"
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Primary Button Label (EN)
              </label>
              <input
                type="text"
                value={form.heroPrimaryCtaEn || ''}
                onChange={(e) =>
                  setForm({...form, heroPrimaryCtaEn: e.target.value})
                }
                placeholder="Explore Products"
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Nhãn nút phụ (VI)
              </label>
              <input
                type="text"
                value={form.heroSecondaryCtaVi || ''}
                onChange={(e) =>
                  setForm({...form, heroSecondaryCtaVi: e.target.value})
                }
                placeholder="Liên hệ hợp tác"
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Secondary Button Label (EN)
              </label>
              <input
                type="text"
                value={form.heroSecondaryCtaEn || ''}
                onChange={(e) =>
                  setForm({...form, heroSecondaryCtaEn: e.target.value})
                }
                placeholder="Partner With Us"
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Section & Category Order Visual Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#EEF0EA] pb-3">
            <LayoutList className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
            <div>
              <h3 className="font-display text-lg font-bold text-[#1A261B]">
                2. Thứ tự &amp; Bật/Tắt các khối trang chủ
              </h3>
              <p className="text-xs text-[#647366]">
                Di chuyển lên/xuống hoặc ẩn/hiện từng khu vực hiển thị trên trang chủ.
              </p>
            </div>
          </div>
          <ul className="space-y-2">
            {sectionOrder.map((secId, idx) => {
              const isVisible = sectionVisibility[secId] !== false;
              const label = HOME_SECTION_LABELS[secId];
              return (
                <li
                  key={secId}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border ${
                    isVisible
                      ? 'bg-[#FAFBF7] border-[#E2E8DA]'
                      : 'bg-[#F3F4F6] border-[#E5E7EB] opacity-70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1A261B] truncate">
                      {label.vi}
                    </div>
                    <div className="text-[11px] text-[#647366]">{label.en}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveHomeSection(idx, -1)}
                      aria-label="Di chuyển lên"
                      className="p-1.5 rounded-md border border-[#DCE4D0] bg-white hover:bg-[#F2F7EA] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sectionOrder.length - 1}
                      onClick={() => moveHomeSection(idx, 1)}
                      aria-label="Di chuyển xuống"
                      className="p-1.5 rounded-md border border-[#DCE4D0] bg-white hover:bg-[#F2F7EA] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHomeSection(secId)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                        isVisible
                          ? 'bg-[#F2F7EA] text-[#315C32] border border-[#CFE0B8]'
                          : 'bg-white text-[#6B7280] border border-[#D1D5DB]'
                      }`}
                    >
                      {isVisible ? (
                        <>
                          <Eye className="w-3.5 h-3.5" /> <span>Hiện</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> <span>Ẩn</span>
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EEF0EA] pb-3">
            <div className="flex items-center gap-2">
              <LayoutList className="w-5 h-5 text-[#315C32] shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A261B]">
                  3. Thứ tự &amp; Nhóm dòng sản phẩm
                </h3>
                <p className="text-xs text-[#647366]">
                  Tự thêm nhóm mới, sắp xếp thứ tự cho cả trang chủ và danh mục sản phẩm.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowAddGroup((v) => !v);
                setNewGroupError('');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer shrink-0"
            >
              {showAddGroup ? (
                <>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đóng</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thêm nhóm</span>
                </>
              )}
            </button>
          </div>

          {showAddGroup && (
            <div className="p-3 rounded-lg bg-[#F7F9F3] border border-[#CFE0B8] space-y-2.5">
              {newGroupError && (
                <div className="px-2.5 py-1.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {newGroupError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newGroupVi}
                  onChange={(e) => setNewGroupVi(e.target.value)}
                  placeholder="Tên nhóm tiếng Việt *"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                />
                <input
                  type="text"
                  value={newGroupShortVi}
                  onChange={(e) => setNewGroupShortVi(e.target.value)}
                  placeholder="Nhãn ngắn (tùy chọn)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                />
                <input
                  type="text"
                  value={newGroupEn}
                  onChange={(e) => setNewGroupEn(e.target.value)}
                  placeholder="English name (tùy chọn)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                />
                <input
                  type="text"
                  value={newGroupDescVi}
                  onChange={(e) => setNewGroupDescVi(e.target.value)}
                  placeholder="Mô tả ngắn (tùy chọn)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#647366]">
                  Slug:{' '}
                  <code className="font-mono text-[#315C32]">
                    {newGroupVi.trim()
                      ? slugifyProductLineId(newGroupVi)
                      : '...'}
                  </code>
                </span>
                <button
                  type="button"
                  onClick={handleAddCustomLine}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  Thêm vào danh sách
                </button>
              </div>
            </div>
          )}

          <ul className="space-y-2">
            {lineOrder.map((lineId, idx) => {
              const meta = getProductLineMeta(lineId, customLines);
              const isCustom = !isBuiltinProductLineId(lineId);
              if (!meta) return null;
              return (
                <li
                  key={lineId}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border ${
                    isCustom
                      ? 'bg-[#F2F7EA] border-[#CFE0B8]'
                      : 'bg-[#FAFBF7] border-[#E2E8DA]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1A261B] truncate">
                      {idx + 1}. {meta.titleVi}
                      {isCustom ? ' · Tùy chỉnh' : ''}
                    </div>
                    <div className="text-[11px] text-[#647366] truncate">
                      {meta.titleEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveProductLine(idx, -1)}
                      aria-label="Di chuyển lên"
                      className="p-1.5 rounded-md border border-[#DCE4D0] bg-white hover:bg-[#F2F7EA] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === lineOrder.length - 1}
                      onClick={() => moveProductLine(idx, 1)}
                      aria-label="Di chuyển xuống"
                      className="p-1.5 rounded-md border border-[#DCE4D0] bg-white hover:bg-[#F2F7EA] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomLine(lineId)}
                        aria-label="Xóa nhóm tùy chỉnh"
                        className="p-1.5 rounded-md border border-[#FECACA] bg-white text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* 4. Featured Products on Homepage */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#EEF0EA] pb-3">
          <div className="flex items-start gap-2">
            <Package className="w-5 h-5 text-[#315C32] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-lg font-bold text-[#1A261B]">
                4. Chọn sản phẩm hiển thị ở trang chủ
              </h3>
              <p className="text-xs text-[#647366] mt-0.5">
                {selectedProductIds.length === 0
                  ? `Đang ở chế độ mặc định: hiển thị tất cả ${visibleCatalogProducts.length} sản phẩm đang bật trên trang chủ.`
                  : `Đang chọn ${selectedProductIds.length} / ${visibleCatalogProducts.length} sản phẩm để hiển thị trên trang chủ. Trang Danh mục sản phẩm (/products) vẫn hiển thị đầy đủ tất cả.`}
              </p>
              {hiddenSelectedProductCount > 0 && (
                <p className="text-xs text-[#92400E] mt-1">
                  Có {hiddenSelectedProductCount} sản phẩm đã chọn hiện đang bị ẩn hoặc đã xóa — sẽ tự động bỏ qua trên trang chủ.
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setForm((prev) => ({
                  ...prev,
                  featuredProductIds: visibleCatalogProducts
                    .map((p) => p.id)
                    .slice(0, 60),
                }));
                setSavedMsg('');
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer"
            >
              Chọn tất cả
            </button>
            <button
              type="button"
              onClick={() => {
                setForm((prev) => ({...prev, featuredProductIds: []}));
                setSavedMsg('');
              }}
              disabled={selectedProductIds.length === 0}
              className="px-3 py-1.5 text-xs font-semibold text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-not-allowed"
            >
              Mặc định (hiện tất cả)
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#647366] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={productQuery}
            onChange={(e) => setProductQuery(e.target.value)}
            placeholder="Tìm sản phẩm theo tên, dòng sản phẩm, loại trái cây..."
            className="w-full pl-9 pr-9 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-[#FAFBF7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#315C32]/25"
          />
          {productQuery && (
            <button
              type="button"
              onClick={() => setProductQuery('')}
              aria-label="Xóa tìm kiếm"
              className="p-1 text-[#647366] hover:text-[#1A261B] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {orderedSelectableProducts.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#647366] bg-[#FAFBF7] rounded-lg border border-dashed border-[#D8DFCE]">
            {products.length === 0
              ? 'Chưa có danh sách sản phẩm để lựa chọn.'
              : 'Không tìm thấy sản phẩm phù hợp với từ khóa.'}
          </div>
        ) : (
          <ul className="max-h-96 overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {orderedSelectableProducts.map((product) => {
              const selIdx = selectedProductIds.indexOf(product.id);
              const isSelected = selIdx !== -1;
              const isHidden = product.isVisible === false;
              const linesLabel = getProductLines(product, customLines)
                .map((l) => getProductLineLabel(l, 'vi', false, customLines))
                .join(', ');
              return (
                <li
                  key={product.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-[#F2F7EA] border-[#9EC374]'
                      : 'bg-[#FAFBF7] border-[#E2E8DA] hover:border-[#C5D5B0]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFeaturedProduct(product.id)}
                    aria-pressed={isSelected}
                    className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border cursor-pointer ${
                      isSelected
                        ? 'bg-[#315C32] border-[#315C32] text-white'
                        : 'bg-white border-[#B9C5AC]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </button>
                  <div className="w-12 h-12 rounded-md overflow-hidden border border-[#E2E8DA] bg-white shrink-0">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      alt={product.name}
                    />
                  </div>
                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => toggleFeaturedProduct(product.id)}
                  >
                    <div className="text-sm font-semibold text-[#1A261B] truncate">
                      {isSelected ? `${selIdx + 1}. ` : ''}
                      {product.name}
                    </div>
                    <div className="text-[11px] text-[#5E6E60] truncate">
                      {product.fruitCategory}
                      {linesLabel ? ` · ${linesLabel}` : ''}
                      {isHidden ? ' · Đang ẩn' : ''}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={selIdx === 0}
                        onClick={() => moveFeaturedProduct(product.id, -1)}
                        aria-label="Đưa sản phẩm lên"
                        className="p-1 rounded border border-[#CFE0B8] bg-white hover:bg-[#E8F1DA] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={selIdx === selectedProductIds.length - 1}
                        onClick={() => moveFeaturedProduct(product.id, 1)}
                        aria-label="Đưa sản phẩm xuống"
                        className="p-1 rounded border border-[#CFE0B8] bg-white hover:bg-[#E8F1DA] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 5. Featured News on Homepage */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#EEF0EA] pb-3">
          <div className="flex items-start gap-2">
            <Newspaper className="w-5 h-5 text-[#315C32] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-lg font-bold text-[#1A261B]">
                5. Chọn tin tức hiển thị ở trang chủ
              </h3>
              <p className="text-xs text-[#647366] mt-0.5">
                {selectedNewsIds.length === 0
                  ? `Đang ở chế độ mặc định: hiển thị tất cả ${publishedNewsArticles.length} bài viết đã xuất bản.`
                  : `Đang chọn ${selectedNewsIds.length} / ${publishedNewsArticles.length} bài viết. Bài vị trí #1 sẽ hiển thị làm tin nổi bật lớn nhất.`}
              </p>
              {hiddenSelectedNewsCount > 0 && (
                <p className="text-xs text-[#92400E] mt-1">
                  Có {hiddenSelectedNewsCount} bài viết đã chọn hiện đang ở chế độ nháp/ẩn — sẽ tự động bỏ qua trên trang chủ.
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setForm((prev) => ({
                  ...prev,
                  featuredNewsIds: publishedNewsArticles
                    .map((a) => a.id)
                    .slice(0, 20),
                }));
                setSavedMsg('');
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer"
            >
              Chọn tất cả
            </button>
            <button
              type="button"
              onClick={() => {
                setForm((prev) => ({...prev, featuredNewsIds: []}));
                setSavedMsg('');
              }}
              disabled={selectedNewsIds.length === 0}
              className="px-3 py-1.5 text-xs font-semibold text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-not-allowed"
            >
              Mặc định (hiện tất cả)
            </button>
          </div>
        </div>

        <ul className="max-h-96 overflow-y-auto pr-1 space-y-2.5">
          {orderedSelectableNews.map((article) => {
            const selIdx = selectedNewsIds.indexOf(article.id);
            const isSelected = selIdx !== -1;
            const isUnpublished = article.isPublished === false;
            const catLabel =
              NEWS_CATEGORY_LABELS[article.category]?.vi || 'Tin tức';
            return (
              <li
                key={article.id}
                className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-[#F2F7EA] border-[#9EC374]'
                    : 'bg-[#FAFBF7] border-[#E2E8DA] hover:border-[#C5D5B0]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFeaturedNews(article.id)}
                  aria-pressed={isSelected}
                  className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border cursor-pointer ${
                    isSelected
                      ? 'bg-[#315C32] border-[#315C32] text-white'
                      : 'bg-white border-[#B9C5AC]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </button>
                <div className="w-16 h-11 rounded-md overflow-hidden border border-[#E2E8DA] bg-white shrink-0">
                  <WatermarkedImage
                    src={article.imageUrl}
                    alt={article.viAlt || article.viTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => toggleFeaturedNews(article.id)}
                >
                  <div className="text-sm font-semibold text-[#1A261B] line-clamp-1">
                    {isSelected ? `#${selIdx + 1} · ` : ''}
                    {article.viTitle}
                  </div>
                  <div className="text-[11px] text-[#5E6E60] truncate">
                    {article.date} · {catLabel}
                    {isSelected && selIdx === 0 ? ' · Tin nổi bật chính' : ''}
                    {isUnpublished ? ' · Đang ẩn/nháp' : ''}
                  </div>
                </div>
                {isSelected && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={selIdx === 0}
                      onClick={() => moveFeaturedNews(article.id, -1)}
                      aria-label="Đưa tin tức lên"
                      className="p-1 rounded border border-[#CFE0B8] bg-white hover:bg-[#E8F1DA] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={selIdx === selectedNewsIds.length - 1}
                      onClick={() => moveFeaturedNews(article.id, 1)}
                      aria-label="Đưa tin tức xuống"
                      className="p-1 rounded border border-[#CFE0B8] bg-white hover:bg-[#E8F1DA] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* 6. Story Section */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
        <div className="border-b border-[#EEF0EA] pb-3">
          <h3 className="font-display text-lg font-bold text-[#1A261B]">
            6. Nội dung giới thiệu nhà sản xuất
          </h3>
          <p className="text-xs text-[#647366] mt-0.5">
            Ngắt đoạn bằng 1 dòng trống (Enter 2 lần) để chia đoạn hiển thị đẹp
            trên website.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#334134] mb-1">
              Dòng mở đầu in đậm (Tiếng Việt)
            </label>
            <input
              type="text"
              value={form.storyTitleVi}
              onChange={(e) => setForm({...form, storyTitleVi: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334134] mb-1">
              Dòng mở đầu in đậm (English)
            </label>
            <input
              type="text"
              value={form.storyTitleEn}
              onChange={(e) => setForm({...form, storyTitleEn: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334134] mb-1">
              Nội dung câu chuyện thương hiệu (Tiếng Việt)
            </label>
            <textarea
              rows={7}
              value={form.storyBodyVi}
              onChange={(e) => setForm({...form, storyBodyVi: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg leading-relaxed"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334134] mb-1">
              Nội dung câu chuyện thương hiệu (English)
            </label>
            <textarea
              rows={7}
              value={form.storyBodyEn}
              onChange={(e) => setForm({...form, storyBodyEn: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* 7. Factory Photos Section */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0EA] pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              7. Bộ ảnh nhà máy &amp; quy trình sản xuất (tối đa 6 ảnh)
            </h3>
            <p className="text-xs text-[#647366] mt-0.5">
              Hiển thị bên cạnh phần giới thiệu nhà sản xuất trên trang chủ.
            </p>
          </div>
          {form.factoryPhotos.length < 6 && (
            <button
              type="button"
              onClick={addFactoryPhotoSlot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thêm ô ảnh</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {form.factoryPhotos.map((photo, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-[#E5E8E0] bg-[#FAFBF7] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#315C32]">
                  Ảnh #{idx + 1}
                </span>
                {form.factoryPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFactoryPhoto(idx)}
                    className="inline-flex items-center gap-1 text-xs text-[#DC2626] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Xóa</span>
                  </button>
                )}
              </div>

              <div className="flex items-start gap-3">
                <div className="w-28 aspect-[4/3] rounded-lg overflow-hidden border border-[#E5E8E0] bg-white shrink-0">
                  <WatermarkedImage
                    src={photo.imageUrl}
                    alt={photo.captionVi || `Ảnh nhà máy ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#315C32] bg-white border border-[#CFE0B8] hover:bg-[#F2F7EA] rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tải ảnh mới</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => handleFactoryFile(idx, e)}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={
                      photo.imageUrl.startsWith('data:') ? '' : photo.imageUrl
                    }
                    onChange={(e) =>
                      updateFactoryPhoto(idx, {imageUrl: e.target.value})
                    }
                    placeholder="Hoặc dán URL hình ảnh"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={photo.captionVi}
                  onChange={(e) =>
                    updateFactoryPhoto(idx, {captionVi: e.target.value})
                  }
                  placeholder="Mô tả ảnh (Tiếng Việt)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                />
                <input
                  type="text"
                  value={photo.captionEn}
                  onChange={(e) =>
                    updateFactoryPhoto(idx, {captionEn: e.target.value})
                  }
                  placeholder="Photo description (English)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          disabled={!hasUndo || undoing}
          onClick={handleUndo}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#315C32] bg-white hover:bg-[#F2F7EA] border border-[#CFE0B8] disabled:opacity-45 rounded-xl cursor-pointer"
        >
          <Undo2 className="w-4 h-4" aria-hidden="true" />
          <span>Hoàn tác</span>
        </button>
        <button
          type="button"
          disabled={savingDraft}
          onClick={handleSaveDraft}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-[#1A261B] bg-[#E8F1DA] hover:bg-[#D8E8C2] border border-[#BDD49D] rounded-xl cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{savingDraft ? 'Đang lưu nháp...' : 'Lưu nháp'}</span>
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Đang xuất bản...' : 'Xuất bản lên trang chủ'}</span>
        </button>
      </div>
    </form>
  );
}
