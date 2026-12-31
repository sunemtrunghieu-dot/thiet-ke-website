import {
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  compressImageFileToDataUrl,
  DEFAULT_SITE_CONTENT,
} from '../data/seedData';
import {useLanguage} from '../i18n';
import {
  saveNewsArticle,
  saveProductWithPrice,
  saveSiteContent,
} from '../services/firestoreStore';
import type {
  FlavorProfile,
  FruitCategory,
  NewsArticle,
  NewsCategoryId,
  Product,
  PublicUser,
  SiteContent,
  SiteFactoryPhoto,
} from '../types';
import {WatermarkedImage} from './WatermarkedImage';

export type InlineEditTarget =
  | {type: 'hero'}
  | {type: 'story'}
  | {type: 'product'; product: Product | null}
  | {type: 'news'; article: NewsArticle | null};

interface InlineQuickEditorModalProps {
  target: InlineEditTarget | null;
  onClose: () => void;
  siteContent: SiteContent;
  articles: NewsArticle[];
  currentUser: PublicUser;
  onSavedNotice: (msg: string) => void;
}

const CATEGORIES: FruitCategory[] = [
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
];

const FLAVORS: FlavorProfile[] = [
  'Nguyên bản',
  'Ít đường',
  'Muối ớt',
  'Mật ong & Thảo mộc',
];

const NEWS_CATEGORIES: Array<{id: NewsCategoryId; vi: string; en: string}> = [
  {id: 'events', vi: 'Sự kiện & Triển lãm', en: 'Events & Exhibitions'},
  {id: 'science', vi: 'Khoa học & Chất lượng', en: 'Food Science & QC'},
  {id: 'market', vi: 'Thị trường & Xuất khẩu', en: 'Market & Export'},
];

export function InlineQuickEditorModal({
  target,
  onClose,
  siteContent,
  articles,
  currentUser,
  onSavedNotice,
}: InlineQuickEditorModalProps) {
  const {lang} = useLanguage();
  const [formTab, setFormTab] = useState<'vi' | 'en'>(lang === 'en' ? 'en' : 'vi');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Site Content state (for 'hero' & 'story')
  const [scForm, setScForm] = useState<SiteContent>(siteContent);

  // Product state (for 'product')
  const [prodName, setProdName] = useState('');
  const [prodNameEn, setProdNameEn] = useState('');
  const [prodCategory, setProdCategory] = useState<FruitCategory>('Xoài');
  const [prodFlavor, setProdFlavor] = useState<FlavorProfile>('Ít đường');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodShortVi, setProdShortVi] = useState('');
  const [prodShortEn, setProdShortEn] = useState('');
  const [prodFullVi, setProdFullVi] = useState('');
  const [prodFullEn, setProdFullEn] = useState('');
  const [prodPkgVi, setProdPkgVi] = useState('');
  const [prodPkgEn, setProdPkgEn] = useState('');

  // News state (for 'news')
  const [newsCategory, setNewsCategory] = useState<NewsCategoryId>('events');
  const [newsDate, setNewsDate] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');
  const [newsTitleVi, setNewsTitleVi] = useState('');
  const [newsTitleEn, setNewsTitleEn] = useState('');
  const [newsExcerptVi, setNewsExcerptVi] = useState('');
  const [newsExcerptEn, setNewsExcerptEn] = useState('');
  const [newsBodyVi, setNewsBodyVi] = useState('');
  const [newsBodyEn, setNewsBodyEn] = useState('');

  useEffect(() => {
    if (!target) return;
    setError('');
    setFormTab(lang === 'en' ? 'en' : 'vi');
    if (target.type === 'hero' || target.type === 'story') {
      setScForm(siteContent);
    } else if (target.type === 'product') {
      const p = target.product;
      setProdName(p?.name || '');
      setProdNameEn(p?.nameEn || '');
      setProdCategory(p?.fruitCategory || 'Xoài');
      setProdFlavor(p?.flavor || 'Ít đường');
      setProdImageUrl(
        p?.imageUrl || '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
      );
      setProdShortVi(p?.shortDescription || '');
      setProdShortEn(p?.shortDescriptionEn || '');
      setProdFullVi(p?.fullDescription || '');
      setProdFullEn(p?.fullDescriptionEn || '');
      setProdPkgVi(p?.packagingSpecs || '');
      setProdPkgEn(p?.packagingSpecsEn || '');
    } else if (target.type === 'news') {
      const a = target.article;
      const now = new Date();
      const today = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
      setNewsCategory(a?.category || 'events');
      setNewsDate(a?.date || today);
      setNewsImageUrl(
        a?.imageUrl ||
          '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
      );
      setNewsTitleVi(a?.viTitle || '');
      setNewsTitleEn(a?.enTitle || '');
      setNewsExcerptVi(a?.viExcerpt || '');
      setNewsExcerptEn(a?.enExcerpt || '');
      setNewsBodyVi(a?.viBody?.join('\n\n') || '');
      setNewsBodyEn(a?.enBody?.join('\n\n') || '');
    }
  }, [target, siteContent, lang]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const actor = currentUser.displayName || currentUser.email;

  const handleUploadImage = async (
    file: File | undefined,
    maxBytes: number,
    onDone: (dataUrl: string) => void,
  ) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, maxBytes);
      onDone(compressed);
      setError('');
    } catch {
      setError('Không thể xử lý tệp ảnh đã chọn.');
    }
  };

  const updateFactoryPhoto = (idx: number, patch: Partial<SiteFactoryPhoto>) => {
    setScForm((prev) => ({
      ...prev,
      factoryPhotos: prev.factoryPhotos.map((item, i) =>
        i === idx ? {...item, ...patch} : item,
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      let result: {savedToCloud: boolean; savedToServer: boolean};
      if (target.type === 'hero' || target.type === 'story') {
        result = await saveSiteContent(scForm, actor);
      } else if (target.type === 'product') {
        if (!prodName.trim() && !prodNameEn.trim()) {
          setError('Tên sản phẩm không được để trống.');
          setSaving(false);
          return;
        }
        const prev = target.product;
        result = await saveProductWithPrice(
          {
            slug: prev?.slug,
            name: prodName.trim() || prodNameEn.trim(),
            nameEn: prodNameEn.trim() || undefined,
            fruitCategory: prodCategory,
            fruitCategories: prev?.fruitCategories
              ? Array.from(new Set([prodCategory, ...prev.fruitCategories]))
              : undefined,
            productLines: prev?.productLines,
            flavor: prodFlavor,
            shortDescription: prodShortVi.trim(),
            shortDescriptionEn: prodShortEn.trim() || undefined,
            fullDescription: prodFullVi.trim() || prodShortVi.trim(),
            fullDescriptionEn: prodFullEn.trim() || undefined,
            ingredients: prev?.ingredients || '',
            ingredientsEn: prev?.ingredientsEn,
            highlights: prev?.highlights || [
              'Giữ trọn vị ngon tự nhiên',
              'Đạt chuẩn an toàn thực phẩm quốc tế',
            ],
            highlightsEn: prev?.highlightsEn,
            packagingSpecs:
              prodPkgVi.trim() ||
              prev?.packagingSpecs ||
              'Túi zip 250g, 500g · Thùng sỉ 5kg',
            packagingSpecsEn: prodPkgEn.trim() || prev?.packagingSpecsEn,
            storageInfo:
              prev?.storageInfo ||
              'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
            storageInfoEn: prev?.storageInfoEn,
            origin: prev?.origin || 'Việt Nam',
            originEn: prev?.originEn,
            priceVnd: prev?.priceVnd ?? null,
            priceUnit: prev?.priceUnit || 'Túi 250g',
            priceUnitEn: prev?.priceUnitEn,
            imageUrl: prodImageUrl.trim() || prev?.imageUrl || 'botanical:default',
            galleryImages: prev?.galleryImages,
            sku: prev?.sku,
            stockQuantity: prev?.stockQuantity ?? null,
            isVisible: prev?.isVisible !== false,
            isFeatured: prev?.isFeatured ?? false,
          },
          prev?.id || null,
          actor,
        );
      } else {
        if (!newsTitleVi.trim() && !newsTitleEn.trim()) {
          setError('Tiêu đề bài viết không được để trống.');
          setSaving(false);
          return;
        }
        const prev = target.article;
        const viTitle = newsTitleVi.trim() || newsTitleEn.trim();
        const enTitle = newsTitleEn.trim() || newsTitleVi.trim();
        const viBody = newsBodyVi
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);
        const enBody = newsBodyEn
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);
        result = await saveNewsArticle(
          {
            category: newsCategory,
            date: newsDate.trim() || '01/01/2026',
            readTimeMinutes: prev?.readTimeMinutes || 4,
            imageUrl:
              newsImageUrl.trim() ||
              '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
            viTitle,
            enTitle,
            viExcerpt: newsExcerptVi.trim() || newsExcerptEn.trim(),
            enExcerpt: newsExcerptEn.trim() || newsExcerptVi.trim(),
            viBody: viBody.length > 0 ? viBody : enBody,
            enBody: enBody.length > 0 ? enBody : viBody,
            viAlt: viTitle,
            enAlt: enTitle,
            isPublished: prev?.isPublished !== false,
          },
          prev?.id || null,
          actor,
          articles,
        );
      }

      if (!result.savedToCloud && !result.savedToServer) {
        setError(
          'Chưa lưu được thay đổi lên Firebase Cloud hoặc máy chủ website. Vui lòng đăng nhập bằng Google/Gmail Quản trị viên rồi nhấn lưu lại.',
        );
        return;
      }

      onSavedNotice(
        result.savedToCloud
          ? 'Đã lưu & cập nhật đồng bộ ngay lên website và Firebase Cloud.'
          : 'Đã lưu trực tiếp vào hệ thống website và hiển thị ngay.',
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể lưu thay đổi lúc này.',
      );
    } finally {
      setSaving(false);
    }
  };

  const modalTitle =
    target.type === 'hero'
      ? 'Chỉnh sửa trực tiếp Banner & Tiêu đề Trang chủ'
      : target.type === 'story'
        ? 'Chỉnh sửa trực tiếp Giới thiệu & Ảnh Nhà máy'
        : target.type === 'product'
          ? target.product
            ? `Sửa nhanh sản phẩm: ${target.product.name}`
            : 'Thêm sản phẩm mới'
          : target.article
            ? `Sửa nhanh bài viết: ${target.article.viTitle}`
            : 'Thêm bài viết tin tức mới';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        data-direct-edit-ui="true"
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EEF0EA] pb-3.5">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#1A261B]">
            {modalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Tab Switcher */}
        <div className="flex items-center gap-2 p-1 bg-[#F4F6F0] rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setFormTab('vi')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              formTab === 'vi'
                ? 'bg-white text-[#315C32] shadow-xs'
                : 'text-[#556457]'
            }`}
          >
            Tiếng Việt
          </button>
          <button
            type="button"
            onClick={() => setFormTab('en')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              formTab === 'en'
                ? 'bg-white text-[#315C32] shadow-xs'
                : 'text-[#556457]'
            }`}
          >
            English
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {target.type === 'hero' && (
            <>
              <div className="space-y-2">
                <div className="aspect-[16/9] max-h-48 w-full rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#172C18]">
                  <img
                    src={scForm.heroImageUrl || DEFAULT_SITE_CONTENT.heroImageUrl}
                    alt="Hero preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tải ảnh banner mới</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        void handleUploadImage(e.target.files?.[0], 150_000, (url) =>
                          setScForm((p) => ({...p, heroImageUrl: url})),
                        )
                      }
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={
                      scForm.heroImageUrl.startsWith('data:')
                        ? ''
                        : scForm.heroImageUrl
                    }
                    onChange={(e) =>
                      setScForm((p) => ({...p, heroImageUrl: e.target.value}))
                    }
                    placeholder="Hoặc dán URL hình ảnh banner"
                    className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              {formTab === 'vi' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tiêu đề lớn (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={scForm.heroTitleVi}
                      onChange={(e) =>
                        setScForm((p) => ({...p, heroTitleVi: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Mô tả ngắn dưới tiêu đề (Tiếng Việt)
                    </label>
                    <textarea
                      rows={3}
                      value={scForm.heroSubtitleVi}
                      onChange={(e) =>
                        setScForm((p) => ({...p, heroSubtitleVi: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Hero Headline (English)
                    </label>
                    <input
                      type="text"
                      value={scForm.heroTitleEn}
                      onChange={(e) =>
                        setScForm((p) => ({...p, heroTitleEn: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Hero Subtitle (English)
                    </label>
                    <textarea
                      rows={3}
                      value={scForm.heroSubtitleEn}
                      onChange={(e) =>
                        setScForm((p) => ({...p, heroSubtitleEn: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </>
              )}
            </>
          )}

          {target.type === 'story' && (
            <>
              {formTab === 'vi' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Dòng mở đầu in đậm (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={scForm.storyTitleVi}
                      onChange={(e) =>
                        setScForm((p) => ({...p, storyTitleVi: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Nội dung câu chuyện (Tiếng Việt)
                    </label>
                    <textarea
                      rows={6}
                      value={scForm.storyBodyVi}
                      onChange={(e) =>
                        setScForm((p) => ({...p, storyBodyVi: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg leading-relaxed"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Story Opening Line (English)
                    </label>
                    <input
                      type="text"
                      value={scForm.storyTitleEn}
                      onChange={(e) =>
                        setScForm((p) => ({...p, storyTitleEn: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Brand Story Body (English)
                    </label>
                    <textarea
                      rows={6}
                      value={scForm.storyBodyEn}
                      onChange={(e) =>
                        setScForm((p) => ({...p, storyBodyEn: e.target.value}))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg leading-relaxed"
                    />
                  </div>
                </>
              )}

              <div className="space-y-3 pt-2 border-t border-[#EEF0EA]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#334134]">
                    Ảnh nhà máy ({scForm.factoryPhotos.length}/6)
                  </span>
                  {scForm.factoryPhotos.length < 6 && (
                    <button
                      type="button"
                      onClick={() =>
                        setScForm((p) => ({
                          ...p,
                          factoryPhotos: [
                            ...p.factoryPhotos,
                            {
                              imageUrl: '/assets/aistudio/image_b9306f1c.png',
                              captionVi: 'Hình ảnh nhà máy Lê Trung Thiên',
                              captionEn: 'Le Trung Thien factory photo',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Thêm ảnh</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scForm.factoryPhotos.map((photo, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-[#E5E8E0] bg-[#FAFBF7] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#315C32]">
                          Ảnh #{idx + 1}
                        </span>
                        {scForm.factoryPhotos.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setScForm((p) => ({
                                ...p,
                                factoryPhotos: p.factoryPhotos.filter(
                                  (_, i) => i !== idx,
                                ),
                              }))
                            }
                            className="text-[#DC2626] hover:underline cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            <span>Xóa</span>
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="w-16 aspect-[4/3] rounded overflow-hidden border border-[#E5E8E0] shrink-0">
                          <WatermarkedImage
                            src={photo.imageUrl}
                            alt={photo.captionVi}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 space-y-1.5 min-w-0">
                          <label className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#315C32] bg-white border border-[#CFE0B8] rounded cursor-pointer">
                            <Upload className="w-3 h-3" aria-hidden="true" />
                            <span>Tải ảnh</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={(e) =>
                                void handleUploadImage(
                                  e.target.files?.[0],
                                  120_000,
                                  (url) =>
                                    updateFactoryPhoto(idx, {imageUrl: url}),
                                )
                              }
                              className="sr-only"
                            />
                          </label>
                          <input
                            type="text"
                            value={
                              photo.imageUrl.startsWith('data:')
                                ? ''
                                : photo.imageUrl
                            }
                            onChange={(e) =>
                              updateFactoryPhoto(idx, {
                                imageUrl: e.target.value,
                              })
                            }
                            placeholder="Hoặc dán URL"
                            className="w-full px-2 py-1 text-[11px] bg-white border border-[#D8DFCE] rounded"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {target.type === 'product' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Nhóm trái cây
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as FruitCategory)
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Hương vị
                  </label>
                  <select
                    value={prodFlavor}
                    onChange={(e) =>
                      setProdFlavor(e.target.value as FlavorProfile)
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {FLAVORS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0]">
                <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden border border-[#E5E8E0] bg-white shrink-0">
                  <WatermarkedImage
                    src={prodImageUrl}
                    alt={prodName || 'Product'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#315C32] bg-white border border-[#CFE0B8] rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tải ảnh sản phẩm</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        void handleUploadImage(
                          e.target.files?.[0],
                          140_000,
                          setProdImageUrl,
                        )
                      }
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={prodImageUrl.startsWith('data:') ? '' : prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                    placeholder="Hoặc dán URL hình ảnh sản phẩm"
                    className="w-full px-2.5 py-1 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              {formTab === 'vi' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tên sản phẩm (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Mô tả ngắn (Tiếng Việt)
                    </label>
                    <textarea
                      rows={2}
                      value={prodShortVi}
                      onChange={(e) => setProdShortVi(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Mô tả chi tiết (Tiếng Việt)
                    </label>
                    <textarea
                      rows={3}
                      value={prodFullVi}
                      onChange={(e) => setProdFullVi(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Quy cách đóng gói (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={prodPkgVi}
                      onChange={(e) => setProdPkgVi(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Product Name (English)
                    </label>
                    <input
                      type="text"
                      value={prodNameEn}
                      onChange={(e) => setProdNameEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Short Description (English)
                    </label>
                    <textarea
                      rows={2}
                      value={prodShortEn}
                      onChange={(e) => setProdShortEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Full Description (English)
                    </label>
                    <textarea
                      rows={3}
                      value={prodFullEn}
                      onChange={(e) => setProdFullEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Packaging Specs (English)
                    </label>
                    <input
                      type="text"
                      value={prodPkgEn}
                      onChange={(e) => setProdPkgEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </>
              )}
            </>
          )}

          {target.type === 'news' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Chuyên mục
                  </label>
                  <select
                    value={newsCategory}
                    onChange={(e) =>
                      setNewsCategory(e.target.value as NewsCategoryId)
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'en' ? c.en : c.vi}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Ngày đăng (DD/MM/YYYY)
                  </label>
                  <input
                    type="text"
                    value={newsDate}
                    onChange={(e) => setNewsDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0]">
                <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden border border-[#E5E8E0] bg-white shrink-0">
                  <WatermarkedImage
                    src={newsImageUrl}
                    alt={newsTitleVi || 'News'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#315C32] bg-white border border-[#CFE0B8] rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tải ảnh bài viết</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        void handleUploadImage(
                          e.target.files?.[0],
                          150_000,
                          setNewsImageUrl,
                        )
                      }
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={newsImageUrl.startsWith('data:') ? '' : newsImageUrl}
                    onChange={(e) => setNewsImageUrl(e.target.value)}
                    placeholder="Hoặc dán URL hình ảnh bài viết"
                    className="w-full px-2.5 py-1 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              {formTab === 'vi' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tiêu đề bài viết (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={newsTitleVi}
                      onChange={(e) => setNewsTitleVi(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tóm tắt ngắn (Tiếng Việt)
                    </label>
                    <textarea
                      rows={2}
                      value={newsExcerptVi}
                      onChange={(e) => setNewsExcerptVi(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Nội dung chi tiết (Tiếng Việt)
                    </label>
                    <textarea
                      rows={4}
                      value={newsBodyVi}
                      onChange={(e) => setNewsBodyVi(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Article Title (English)
                    </label>
                    <input
                      type="text"
                      value={newsTitleEn}
                      onChange={(e) => setNewsTitleEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Summary Excerpt (English)
                    </label>
                    <textarea
                      rows={2}
                      value={newsExcerptEn}
                      onChange={(e) => setNewsExcerptEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Full Article Body (English)
                    </label>
                    <textarea
                      rows={4}
                      value={newsBodyEn}
                      onChange={(e) => setNewsBodyEn(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </>
              )}
            </>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EEF0EA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{saving ? 'Đang lưu...' : 'Lưu & Cập nhật ngay'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
