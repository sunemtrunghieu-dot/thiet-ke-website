import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Home,
  LogOut,
  Newspaper,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {compressImageFileToDataUrl} from '../data/seedData';
import {useLanguage} from '../i18n';
import {deleteNewsArticle, saveNewsArticle} from '../services/firestoreStore';
import type {NewsArticle, NewsCategoryId, PublicUser} from '../types';
import {NEWS_CATEGORY_LABELS} from './NewsSection';
import {RichTextToolbarEditor} from './RichTextToolbarEditor';
import {WatermarkedImage} from './WatermarkedImage';

interface NewsAdminManagerProps {
  articles: NewsArticle[];
  currentUser: PublicUser;
  rulesPending?: boolean;
  onOpenRulesModal?: () => void;
}

interface NewsFormState {
  category: NewsCategoryId;
  categories: NewsCategoryId[];
  slug: string;
  date: string;
  publishedAt: string;
  readTimeMinutes: string;
  imageUrl: string;
  viTitle: string;
  enTitle: string;
  viExcerpt: string;
  enExcerpt: string;
  viBodyText: string;
  enBodyText: string;
  viAlt: string;
  enAlt: string;
  isPublished: boolean;
  showOnHome: boolean;
  showSidebar: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

const NEWS_CATEGORY_ORDER: NewsCategoryId[] = ['events', 'science', 'market'];

const DEFAULT_NEWS_IMAGE =
  '/src/assets/images/news_trade_exhibition_1796783275008.jpg';

function getTodayDdMmYyyy(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatDdMmYyyyFromDatetimeLocal(value: string): string {
  if (!value) return getTodayDdMmYyyy();
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return getTodayDdMmYyyy();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function toDatetimeLocalValue(
  publishedAt?: string,
  fallbackDate?: string,
): string {
  if (publishedAt) {
    const parsed = new Date(publishedAt);
    if (!Number.isNaN(parsed.getTime())) {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
    }
  }
  if (fallbackDate) {
    const parts = fallbackDate.split('/');
    if (parts.length === 3) {
      const day = Number(parts[0]);
      const month = Number(parts[1]) - 1;
      const year = Number(parts[2]);
      const parsed = new Date(year, month, day, 9, 0);
      if (!Number.isNaN(parsed.getTime())) {
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
      }
    }
  }
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function slugifyUrl(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 180);
}

function stripFormattingPreview(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/<\/?(?:sub|sup)>/gi, '')
    .replace(/^\s*(#{1,3}|>|[-*•]|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function HelpNote({text}: {text: string}) {
  return (
    <p className="text-[11px] text-[#00A65A] flex items-center gap-1 mt-1 leading-snug">
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-3 h-3 rounded-full bg-[#00A65A] text-white text-[9px] font-bold shrink-0"
      >
        ?
      </span>
      <span>{text}</span>
    </p>
  );
}

function createEmptyForm(): NewsFormState {
  return {
    category: 'events',
    categories: ['events'],
    slug: '',
    date: getTodayDdMmYyyy(),
    publishedAt: toDatetimeLocalValue(),
    readTimeMinutes: '4',
    imageUrl: DEFAULT_NEWS_IMAGE,
    viTitle: '',
    enTitle: '',
    viExcerpt: '',
    enExcerpt: '',
    viBodyText: '',
    enBodyText: '',
    viAlt: '',
    enAlt: '',
    isPublished: true,
    showOnHome: true,
    showSidebar: false,
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
  };
}

export function NewsAdminManager({
  articles,
  currentUser,
  rulesPending = false,
  onOpenRulesModal,
}: NewsAdminManagerProps) {
  const {lang} = useLanguage();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [formTab, setFormTab] = useState<'vi' | 'en'>('vi');
  const [form, setForm] = useState<NewsFormState>(createEmptyForm);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!showPreviewModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPreviewModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPreviewModal]);

  const openCreate = () => {
    setEditingId(null);
    setSlugManuallyEdited(false);
    setForm(createEmptyForm());
    setFormTab('vi');
    setError('');
    setSuccessMsg('');
    setEditorOpen(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const openEdit = (article: NewsArticle) => {
    const existingCats =
      Array.isArray(article.categories) && article.categories.length > 0
        ? Array.from(new Set<NewsCategoryId>([article.category, ...article.categories]))
        : [article.category];
    setEditingId(article.id);
    setSlugManuallyEdited(Boolean(article.slug));
    setForm({
      category: article.category,
      categories: existingCats,
      slug: article.slug || slugifyUrl(article.viTitle || article.enTitle),
      date: article.date,
      publishedAt: toDatetimeLocalValue(article.publishedAt, article.date),
      readTimeMinutes: String(article.readTimeMinutes || 4),
      imageUrl: article.imageUrl,
      viTitle: article.viTitle,
      enTitle: article.enTitle,
      viExcerpt: article.viExcerpt,
      enExcerpt: article.enExcerpt,
      viBodyText: article.viBody.join('\n\n'),
      enBodyText: article.enBody.join('\n\n'),
      viAlt: article.viAlt,
      enAlt: article.enAlt,
      isPublished: article.isPublished !== false,
      showOnHome: article.showOnHome !== false,
      showSidebar: Boolean(article.showSidebar),
      seoTitle: article.seoTitle || '',
      seoDescription: article.seoDescription || '',
      seoKeywords: article.seoKeywords || '',
    });
    setFormTab('vi');
    setError('');
    setSuccessMsg('');
    setEditorOpen(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleGenerateSeo = () => {
    const activeTitle = (
      formTab === 'en'
        ? form.enTitle || form.viTitle
        : form.viTitle || form.enTitle
    ).trim();
    const activeExcerpt = stripFormattingPreview(
      formTab === 'en'
        ? form.enExcerpt || form.viExcerpt || form.enBodyText || form.viBodyText
        : form.viExcerpt || form.enExcerpt || form.viBodyText || form.enBodyText,
    );
    const title = activeTitle.slice(0, 70);
    const description = activeExcerpt.slice(0, 160);
    const keywords = Array.from(
      new Set(
        [
          activeTitle,
          activeTitle.toLowerCase(),
          'Lê Trung Thiên',
          'tin tức trái cây sấy dẻo',
        ].filter(Boolean),
      ),
    )
      .join(', ')
      .slice(0, 300);

    setForm((prev) => ({
      ...prev,
      seoTitle: title,
      seoDescription: description,
      seoKeywords: keywords,
    }));
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(
        lang === 'en'
          ? 'Only JPG, PNG, or WebP images are supported.'
          : 'Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP.',
      );
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, 150_000);
      setForm((prev) => ({...prev, imageUrl: compressed}));
      setError('');
    } catch {
      setError(
        lang === 'en'
          ? 'Could not process the selected image file.'
          : 'Không thể xử lý tệp ảnh đã chọn.',
      );
    }
  };

  const handleSave = async (exitAfterSave: boolean) => {
    setError('');
    setSuccessMsg('');
    if (!form.viTitle.trim() && !form.enTitle.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter at least a Vietnamese or English article title.'
          : 'Vui lòng nhập tựa đề bài viết (Tiếng Việt hoặc Tiếng Anh).',
      );
      return;
    }

    const viTitle = form.viTitle.trim() || form.enTitle.trim();
    const enTitle = form.enTitle.trim() || form.viTitle.trim();
    const normalizedSlug = slugifyUrl(form.slug.trim() || viTitle);
    const normalizedCategories =
      form.categories.length > 0
        ? Array.from(new Set<NewsCategoryId>(form.categories)).slice(0, 3)
        : [form.category];
    const primaryCategory = normalizedCategories[0] || form.category;

    const viBody = form.viBodyText
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const enBody = form.enBodyText
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const publishedIso = (() => {
      if (!form.publishedAt.trim()) return undefined;
      const parsed = new Date(form.publishedAt);
      return Number.isNaN(parsed.getTime())
        ? undefined
        : parsed.toISOString();
    })();
    const displayDate =
      formatDdMmYyyyFromDatetimeLocal(form.publishedAt) ||
      form.date.trim() ||
      getTodayDdMmYyyy();

    setSaving(true);
    try {
      const res = await saveNewsArticle(
        {
          ...(normalizedSlug ? {slug: normalizedSlug} : {}),
          category: primaryCategory,
          categories: normalizedCategories,
          date: displayDate,
          ...(publishedIso ? {publishedAt: publishedIso} : {}),
          readTimeMinutes: Math.max(1, Number(form.readTimeMinutes) || 4),
          imageUrl: form.imageUrl.trim() || DEFAULT_NEWS_IMAGE,
          viTitle,
          enTitle,
          viExcerpt: form.viExcerpt.trim() || form.enExcerpt.trim(),
          enExcerpt: form.enExcerpt.trim() || form.viExcerpt.trim(),
          viBody: viBody.length > 0 ? viBody : enBody,
          enBody: enBody.length > 0 ? enBody : viBody,
          viAlt: form.viAlt.trim() || viTitle,
          enAlt: form.enAlt.trim() || enTitle,
          isPublished: form.isPublished,
          showOnHome: form.showOnHome,
          showSidebar: form.showSidebar,
          ...(form.seoTitle.trim() ? {seoTitle: form.seoTitle.trim()} : {}),
          ...(form.seoDescription.trim()
            ? {seoDescription: form.seoDescription.trim()}
            : {}),
          ...(form.seoKeywords.trim()
            ? {seoKeywords: form.seoKeywords.trim()}
            : {}),
        },
        editingId,
        currentUser.displayName || currentUser.email,
        articles,
      );

      setForm((prev) => ({
        ...prev,
        slug: normalizedSlug || prev.slug,
        date: displayDate,
        category: primaryCategory,
        categories: normalizedCategories,
      }));

      setSuccessMsg(
        res.savedToCloud
          ? lang === 'en'
            ? 'Article saved and synced live to the main website and Firebase Cloud.'
            : 'Đã lưu bài viết và cập nhật ngay lên website chính & Firebase Cloud.'
          : lang === 'en'
            ? 'Article saved directly to the website server and updated live on the homepage.'
            : 'Đã lưu trực tiếp bài viết lên máy chủ website và hiển thị ngay trên trang chủ.',
      );

      if (exitAfterSave) {
        setEditorOpen(false);
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : lang === 'en'
            ? 'Failed to save news article.'
            : 'Không thể lưu tin tức lên cơ sở dữ liệu.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSuccessMsg('');
    setError('');
    try {
      const res = await deleteNewsArticle(id, articles);
      setConfirmDeleteId(null);
      setSuccessMsg(
        res.savedToCloud
          ? lang === 'en'
            ? 'Article deleted from the website.'
            : 'Đã xóa bài viết khỏi website.'
          : lang === 'en'
            ? 'Article removed directly on the website server.'
            : 'Đã xóa bài viết trực tiếp trên máy chủ website.',
      );
    } catch (err) {
      setConfirmDeleteId(null);
      setError(
        err instanceof Error && err.message
          ? err.message
          : lang === 'en'
            ? 'Failed to delete news article.'
            : 'Không thể xóa bài viết lúc này.',
      );
    }
  };

  // --- Full-page Two-Column CMS Editor View ---
  if (editorOpen) {
    const activeTitleVal = formTab === 'vi' ? form.viTitle : form.enTitle;
    const activeExcerptVal = formTab === 'vi' ? form.viExcerpt : form.enExcerpt;
    const activeBodyVal = formTab === 'vi' ? form.viBodyText : form.enBodyText;
    const activeAltVal = formTab === 'vi' ? form.viAlt : form.enAlt;
    const primaryCatId = form.categories[0] || form.category;
    const allCatsSelected = NEWS_CATEGORY_ORDER.every((id) =>
      form.categories.includes(id),
    );

    return (
      <div className="space-y-4" data-direct-edit-ui="true">
        {/* Top Header & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-[22px] font-normal text-[#222222] leading-tight">
              {lang === 'en' ? 'News Pages' : 'Trang tin'}
            </h2>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Add New' : 'Thêm mới'}</span>
            </button>
          </div>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#6B7280]"
          >
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="inline-flex items-center gap-1 hover:text-[#1F2937] cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Dashboard' : 'Bảng điều khiển'}</span>
            </button>
            <ChevronRight
              className="w-3.5 h-3.5 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="hover:text-[#1F2937] cursor-pointer"
            >
              {lang === 'en' ? 'News Pages' : 'Trang tin'}
            </button>
            <ChevronRight
              className="w-3.5 h-3.5 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <span className="text-[#374151] font-medium">
              {editingId
                ? lang === 'en'
                  ? 'Edit'
                  : 'Chỉnh sửa'
                : lang === 'en'
                  ? 'Add New'
                  : 'Thêm mới'}
            </span>
          </nav>
        </div>

        {error && (
          <div className="px-4 py-2.5 rounded-[3px] bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-between gap-3 text-xs text-[#991B1B]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="p-0.5 text-[#991B1B] hover:opacity-75 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="px-4 py-2.5 rounded-[3px] bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between gap-3 text-xs font-medium text-[#065F46]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMsg('')}
              className="p-0.5 text-[#065F46] hover:opacity-75 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave(false);
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* LEFT COLUMN: Nội dung */}
          <div className="lg:col-span-8 bg-white border border-[#D2D6DE] rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
            <div className="px-4 py-2.5 border-b border-[#E5E9ED] flex items-center justify-between gap-3">
              <h3 className="text-[16px] font-normal text-[#333333]">
                {lang === 'en' ? 'Content' : 'Nội dung'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#F39C12] hover:bg-[#E08E0B] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3 h-3" aria-hidden="true" />
                <span>{lang === 'en' ? 'Preview' : 'Xem'}</span>
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Bilingual tab switcher */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF0F3]">
                <div className="inline-flex p-0.5 rounded-[3px] bg-[#F3F4F6] border border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => setFormTab('vi')}
                    className={`px-3 py-1 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors ${
                      formTab === 'vi'
                        ? 'bg-white text-[#1A261B] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormTab('en')}
                    className={`px-3 py-1 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors ${
                      formTab === 'en'
                        ? 'bg-white text-[#1A261B] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    English
                  </button>
                </div>
                <span className="text-[11px] text-[#6B7280] tabular-nums">
                  {activeTitleVal.length}/240
                </span>
              </div>

              {/* Tựa đề (Bắt buộc) */}
              <div>
                <label
                  htmlFor="news-title-input"
                  className="flex items-center gap-2 text-[13px] font-semibold text-[#333333] mb-1"
                >
                  <span>
                    {formTab === 'vi' ? 'Tựa đề' : 'Article Title (EN)'}
                  </span>
                  {formTab === 'vi' && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold text-white bg-[#DD4B39] rounded-[2px]">
                      (Bắt buộc)
                    </span>
                  )}
                </label>
                <input
                  id="news-title-input"
                  type="text"
                  maxLength={240}
                  value={activeTitleVal}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (formTab === 'vi') {
                      setForm((prev) => ({
                        ...prev,
                        viTitle: next,
                        slug:
                          !editingId && !slugManuallyEdited
                            ? slugifyUrl(next)
                            : prev.slug,
                      }));
                    } else {
                      setForm((prev) => ({
                        ...prev,
                        enTitle: next,
                        slug:
                          !editingId && !slugManuallyEdited && !prev.viTitle.trim()
                            ? slugifyUrl(next)
                            : prev.slug,
                      }));
                    }
                  }}
                  placeholder={
                    formTab === 'vi'
                      ? 'VD: Cách nhận biết xoài sấy dẻo chất lượng trước khi sử dụng'
                      : 'e.g. How to Tell if Dried Mango is Bad Before Eating?'
                  }
                  className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                />
                <HelpNote
                  text={
                    lang === 'en'
                      ? `Enter title. Minimum recommended length is 60 chars (${activeTitleVal.length}/240)`
                      : `Nhập tên. Tối thiểu là 60 ký tự (${activeTitleVal.length}/240 ký tự)`
                  }
                />
              </div>

              {/* URL */}
              <div>
                <label
                  htmlFor="news-slug-input"
                  className="block text-[13px] font-semibold text-[#333333] mb-1"
                >
                  URL
                </label>
                <input
                  id="news-slug-input"
                  type="text"
                  maxLength={200}
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setForm((prev) => ({...prev, slug: e.target.value}));
                  }}
                  onBlur={() => {
                    if (form.slug.trim()) {
                      setForm((prev) => ({
                        ...prev,
                        slug: slugifyUrl(prev.slug),
                      }));
                    }
                  }}
                  placeholder="how-to-tell-if-dried-mango-is-bad-before-eating"
                  className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                />
                <HelpNote
                  text={
                    lang === 'en'
                      ? 'Display slug. No accents or special chars, replace spaces with hyphens (-).'
                      : 'Link hiển thị. Không dấu và ký tự đặc biệt, khoảng trắng thay thế bằng dấu gạch ngang (-)'
                  }
                />
              </div>

              {/* Mô tả ngắn */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="news-excerpt-input"
                    className="block text-[13px] font-semibold text-[#333333]"
                  >
                    {formTab === 'vi'
                      ? 'Mô tả ngắn'
                      : 'Short Excerpt (EN)'}
                  </label>
                  <span className="text-[11px] text-[#6B7280] tabular-nums">
                    {activeExcerptVal.length}/600
                  </span>
                </div>
                <textarea
                  id="news-excerpt-input"
                  rows={3}
                  maxLength={600}
                  value={activeExcerptVal}
                  onChange={(e) =>
                    setForm((prev) =>
                      formTab === 'vi'
                        ? {...prev, viExcerpt: e.target.value}
                        : {...prev, enExcerpt: e.target.value},
                    )
                  }
                  placeholder={
                    formTab === 'vi'
                      ? 'Đoạn mô tả ngắn hiển thị ngoài trang chủ và thẻ bài viết...'
                      : 'Short summary displayed on the homepage news card...'
                  }
                  className="w-full px-3 py-2 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC] leading-relaxed"
                />
                <HelpNote
                  text={
                    lang === 'en'
                      ? 'Enter short description'
                      : 'Nhập mô tả ngắn'
                  }
                />
              </div>

              {/* Nội dung (Rich-text toolbar editor matching screenshot) */}
              <RichTextToolbarEditor
                id="news-body-editor"
                label={formTab === 'vi' ? 'Nội dung' : 'Content (EN)'}
                value={activeBodyVal}
                onChange={(next) =>
                  setForm((prev) =>
                    formTab === 'vi'
                      ? {...prev, viBodyText: next}
                      : {...prev, enBodyText: next},
                  )
                }
                rows={14}
                maxLength={12000}
                lang={lang}
                placeholder={
                  formTab === 'vi'
                    ? 'Nhập nội dung đầy đủ của bài viết tin tức (mỗi đoạn cách nhau bằng Enter)...'
                    : 'Enter full article body (separate paragraphs with Enter)...'
                }
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Thông tin thêm + SEO + Actions */}
          <div className="lg:col-span-4 space-y-5">
            {/* Thông tin thêm Card */}
            <div className="bg-white border border-[#D2D6DE] rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
              <div className="px-4 py-2.5 border-b border-[#E5E9ED]">
                <h3 className="text-[16px] font-normal text-[#333333]">
                  {lang === 'en' ? 'Additional Information' : 'Thông tin thêm'}
                </h3>
              </div>

              <div className="p-4 space-y-4">
                {/* Danh mục */}
                <div>
                  <label className="flex items-center gap-2 text-[13px] font-semibold text-[#333333] mb-1.5">
                    <span>{lang === 'en' ? 'Categories' : 'Danh mục'}</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-bold text-white bg-[#DD4B39] rounded-[2px]">
                      (Bắt buộc)
                    </span>
                  </label>

                  <div className="border border-[#CFD6DF] rounded-[2px] bg-[#F3F4F6] overflow-hidden">
                    <label className="flex items-center gap-2 px-2.5 py-1.5 border-b border-[#E5E7EB] text-xs font-semibold text-[#1F2937] bg-[#E5E7EB]/60 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allCatsSelected}
                        onChange={() => {
                          setForm((prev) => ({
                            ...prev,
                            categories: allCatsSelected
                              ? [prev.category]
                              : [...NEWS_CATEGORY_ORDER],
                          }));
                        }}
                        className="rounded-[2px] border-[#9CA3AF] text-[#3C8DBC]"
                      />
                      <span>NEWS</span>
                    </label>
                    <div className="divide-y divide-[#E5E7EB]">
                      {NEWS_CATEGORY_ORDER.map((catId) => {
                        const checked = form.categories.includes(catId);
                        const isPrimary = checked && primaryCatId === catId;
                        const labelInfo = NEWS_CATEGORY_LABELS[catId];
                        return (
                          <label
                            key={catId}
                            className={`flex items-center gap-2 pl-5 pr-2.5 py-2 text-xs cursor-pointer ${
                              checked
                                ? 'bg-[#E9EEF5] text-[#111827]'
                                : 'bg-white text-[#4B5563] hover:bg-[#F9FAFB]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setForm((prev) => {
                                  const exists = prev.categories.includes(catId);
                                  if (exists && prev.categories.length === 1) {
                                    return prev;
                                  }
                                  const nextCats = exists
                                    ? prev.categories.filter((c) => c !== catId)
                                    : [...prev.categories, catId];
                                  return {
                                    ...prev,
                                    category: nextCats[0] || catId,
                                    categories: nextCats,
                                  };
                                });
                              }}
                              className="rounded-[2px] border-[#9CA3AF] text-[#3C8DBC] shrink-0"
                            />
                            <span className="truncate font-medium">
                              {lang === 'en' ? labelInfo.en : labelInfo.vi}
                            </span>
                            {isPrimary && (
                              <span className="ml-auto px-1.5 py-0.5 text-[10px] font-semibold text-[#1E3A8A] bg-[#DBEAFE] rounded-[2px] whitespace-nowrap shrink-0">
                                {lang === 'en' ? 'Primary' : 'Danh mục chính'}
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Click to select categories from the list above'
                        : 'Click chọn danh mục trong danh sách trên'
                    }
                  />
                </div>

                {/* Ngày đăng */}
                <div>
                  <label
                    htmlFor="news-published-at"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Publish Date:' : 'Ngày đăng:'}
                  </label>
                  <div className="flex items-stretch border border-[#D2D6DE] rounded-[2px] overflow-hidden bg-white">
                    <span className="inline-flex items-center justify-center px-2.5 bg-[#F4F4F4] border-r border-[#D2D6DE] text-[#555555]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <input
                      id="news-published-at"
                      type="datetime-local"
                      value={form.publishedAt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          publishedAt: val,
                          date: formatDdMmYyyyFromDatetimeLocal(val),
                        }));
                      }}
                      className="flex-1 px-2.5 py-1.5 text-xs text-[#1F2937] focus:outline-none tabular-nums"
                    />
                  </div>
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Choose publish date'
                        : 'Chọn ngày xuất bản'
                    }
                  />
                </div>

                {/* Trạng thái / Trang chủ / Sidebar (matching screenshot grid) */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="news-status-select"
                      className="block text-[13px] font-semibold text-[#333333] mb-1"
                    >
                      {lang === 'en' ? 'Status' : 'Trạng thái'}
                    </label>
                    <select
                      id="news-status-select"
                      value={form.isPublished ? 'visible' : 'hidden'}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isPublished: e.target.value === 'visible',
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                    >
                      <option value="visible">
                        {lang === 'en' ? 'Visible' : 'Hiển thị'}
                      </option>
                      <option value="hidden">
                        {lang === 'en' ? 'Hidden' : 'Đang ẩn'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="news-home-select"
                      className="block text-[13px] font-semibold text-[#333333] mb-1"
                    >
                      {lang === 'en' ? 'Homepage' : 'Trang chủ'}
                    </label>
                    <select
                      id="news-home-select"
                      value={form.showOnHome ? 'yes' : 'no'}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          showOnHome: e.target.value === 'yes',
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                    >
                      <option value="yes">{lang === 'en' ? 'Yes' : 'Có'}</option>
                      <option value="no">
                        {lang === 'en' ? 'No' : 'Không'}
                      </option>
                    </select>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label
                      htmlFor="news-sidebar-select"
                      className="block text-[13px] font-semibold text-[#333333] mb-1"
                    >
                      Sidebar
                    </label>
                    <select
                      id="news-sidebar-select"
                      value={form.showSidebar ? 'yes' : 'no'}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          showSidebar: e.target.value === 'yes',
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                    >
                      <option value="no">
                        {lang === 'en' ? 'No' : 'Không'}
                      </option>
                      <option value="yes">{lang === 'en' ? 'Yes' : 'Có'}</option>
                    </select>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label
                      htmlFor="news-readtime-input"
                      className="block text-[13px] font-semibold text-[#333333] mb-1"
                    >
                      {lang === 'en' ? 'Read Time (min)' : 'Thời gian đọc'}
                    </label>
                    <input
                      id="news-readtime-input"
                      type="number"
                      min={1}
                      max={120}
                      value={form.readTimeMinutes}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          readTimeMinutes: e.target.value,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] tabular-nums"
                    />
                  </div>
                </div>

                {/* Hình đại diện */}
                <div>
                  <div className="relative w-full aspect-[16/7] bg-[#EDEDED] border border-[#E5E7EB] flex items-center justify-center overflow-hidden">
                    {form.imageUrl ? (
                      <div className="h-full aspect-[4/3] bg-white flex items-center justify-center overflow-hidden">
                        <WatermarkedImage
                          src={form.imageUrl}
                          alt={activeAltVal || activeTitleVal || 'News'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <label className="text-xs text-[#6B7280] flex flex-col items-center gap-1 cursor-pointer p-4">
                        <Upload className="w-5 h-5" aria-hidden="true" />
                        <span>
                          {lang === 'en'
                            ? 'Click to upload photo'
                            : 'Bấm để tải ảnh đại diện'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp"
                          onChange={handleImageFile}
                          className="sr-only"
                        />
                      </label>
                    )}
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({...prev, imageUrl: ''}))
                        }
                        title={lang === 'en' ? 'Remove image' : 'Xóa ảnh đại diện'}
                        className="absolute top-1 right-1 w-5 h-5 bg-[#DD4B39] hover:bg-[#C9302C] text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#333333] bg-[#F4F4F4] hover:bg-[#E7E7E7] border border-[#D2D6DE] rounded-[2px] whitespace-nowrap shrink-0 cursor-pointer">
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Upload' : 'Tải ảnh'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleImageFile}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={
                        form.imageUrl.startsWith('data:') ? '' : form.imageUrl
                      }
                      onChange={(e) =>
                        setForm((prev) => ({...prev, imageUrl: e.target.value}))
                      }
                      placeholder={
                        lang === 'en'
                          ? 'Or paste image URL...'
                          : 'Hoặc dán URL ảnh...'
                      }
                      className="flex-1 min-w-0 px-2 py-1 text-[11px] bg-white border border-[#D2D6DE] rounded-[2px]"
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={240}
                    value={activeAltVal}
                    onChange={(e) =>
                      setForm((prev) =>
                        formTab === 'vi'
                          ? {...prev, viAlt: e.target.value}
                          : {...prev, enAlt: e.target.value},
                      )
                    }
                    placeholder={
                      formTab === 'vi'
                        ? 'Chú thích ảnh (Alt text)...'
                        : 'Image alt text...'
                    }
                    className="mt-2 w-full px-2 py-1 text-[11px] bg-white border border-[#D2D6DE] rounded-[2px]"
                  />
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Main thumbnail. Recommended size: 600 x 400px'
                        : 'Hình đại diện. Kích thước: 600 x 400px'
                    }
                  />
                </div>
              </div>
            </div>

            {/* SEO Card */}
            <div className="bg-white border border-[#D2D6DE] rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
              <div className="px-4 py-2.5 border-b border-[#E5E9ED] flex items-center justify-between gap-3">
                <h3 className="text-[16px] font-normal text-[#333333]">SEO</h3>
                <button
                  type="button"
                  onClick={handleGenerateSeo}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#F39C12] hover:bg-[#E08E0B] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{lang === 'en' ? 'Generate SEO' : 'Tạo Seo'}</span>
                </button>
              </div>

              <div className="p-4 space-y-3.5">
                <div className="relative w-full aspect-[16/7] bg-[#EDEDED] border border-[#E5E7EB] flex items-center justify-center overflow-hidden">
                  {form.imageUrl ? (
                    <div className="h-full aspect-[4/3] bg-white flex items-center justify-center overflow-hidden">
                      <WatermarkedImage
                        src={form.imageUrl}
                        alt={form.seoTitle || activeTitleVal || 'SEO'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-[#6B7280]">
                      {lang === 'en'
                        ? 'No preview image'
                        : 'Chưa có hình xem trước'}
                    </span>
                  )}
                  {form.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({...prev, imageUrl: ''}))
                      }
                      title={lang === 'en' ? 'Remove image' : 'Xóa ảnh'}
                      className="absolute top-1 right-1 w-5 h-5 bg-[#DD4B39] hover:bg-[#C9302C] text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="news-seo-title"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Title' : 'Tiêu đề'}
                  </label>
                  <input
                    id="news-seo-title"
                    type="text"
                    maxLength={120}
                    value={form.seoTitle}
                    onChange={(e) =>
                      setForm((prev) => ({...prev, seoTitle: e.target.value}))
                    }
                    className="w-full px-3 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={`Nội dung thẻ meta Title (${form.seoTitle.length}/70 ký tự)`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="news-seo-desc"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Description' : 'Mô tả'}
                  </label>
                  <textarea
                    id="news-seo-desc"
                    rows={3}
                    maxLength={240}
                    value={form.seoDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        seoDescription: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={`Nội dung thẻ meta Description (${form.seoDescription.length}/160 ký tự)`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="news-seo-keywords"
                    className="block text-[13px] font-semibold text-[#333333] mb-1"
                  >
                    {lang === 'en' ? 'Keywords' : 'Từ khóa'}
                  </label>
                  <textarea
                    id="news-seo-keywords"
                    rows={2}
                    maxLength={300}
                    value={form.seoKeywords}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        seoKeywords: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-[13px] text-[#1F2937] bg-white border border-[#D2D6DE] rounded-[2px] focus:outline-none focus:border-[#3C8DBC]"
                  />
                  <HelpNote
                    text={
                      lang === 'en'
                        ? 'Meta keyword tag content'
                        : 'Nội dung thẻ meta Keyword'
                    }
                  />
                </div>
              </div>
            </div>

            {/* Bottom Save Buttons */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#DD4B39] hover:bg-[#C9302C] disabled:opacity-60 rounded-[3px] whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {saving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : lang === 'en'
                      ? 'Save & Exit'
                      : 'Lưu & thoát'}
                </span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] disabled:opacity-60 rounded-[3px] whitespace-nowrap cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {saving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : lang === 'en'
                      ? 'Save'
                      : 'Lưu lại'}
                </span>
              </button>
            </div>
          </div>
        </form>

        {/* Preview Modal ("Xem") */}
        {showPreviewModal && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowPreviewModal(false);
            }}
          >
            <div className="bg-white rounded-lg border border-[#D2D6DE] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
              <div className="sticky top-0 bg-white border-b border-[#E5E9ED] px-5 py-3 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#1F2937]">
                  {lang === 'en' ? 'Article Preview' : 'Xem trước bài viết'}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="p-1 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="aspect-[16/9] bg-[#F7F8F4] border border-[#E5E7EB] overflow-hidden rounded">
                  <WatermarkedImage
                    src={form.imageUrl || DEFAULT_NEWS_IMAGE}
                    alt={activeAltVal || activeTitleVal || 'Preview'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                  <span className="font-semibold text-[#315C32]">
                    {lang === 'en'
                      ? NEWS_CATEGORY_LABELS[primaryCatId].en
                      : NEWS_CATEGORY_LABELS[primaryCatId].vi}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{form.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {form.readTimeMinutes} {lang === 'en' ? 'min read' : 'phút đọc'}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-[#1A261B] leading-snug">
                  {activeTitleVal ||
                    (lang === 'en' ? '(No title)' : '(Chưa nhập tựa đề)')}
                </h3>
                {activeExcerptVal.trim() && (
                  <p className="text-sm font-medium text-[#465548] leading-relaxed">
                    {activeExcerptVal}
                  </p>
                )}
                {activeBodyVal.trim() && (
                  <div className="pt-3 border-t border-[#E5E9ED] space-y-2.5 text-sm text-[#374151] leading-relaxed">
                    {activeBodyVal
                      .split(/\n+/)
                      .filter((p) => p.trim())
                      .map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                  </div>
                )}

                <div className="pt-4 border-t border-[#E5E9ED]">
                  <h5 className="text-xs font-semibold text-[#6B7280] mb-1.5">
                    {lang === 'en' ? 'Google SEO Preview' : 'Xem trước thẻ SEO'}
                  </h5>
                  <div className="p-3 rounded bg-[#F9FAFB] border border-[#E5E7EB] space-y-0.5">
                    <div className="text-sm font-medium text-[#1A0DAB] truncate">
                      {form.seoTitle || activeTitleVal || 'Lê Trung Thiên'}
                    </div>
                    <div className="text-xs text-[#006621] truncate">
                      letrungthien.com/tin-tuc/{form.slug || slugifyUrl(activeTitleVal || 'tin-tuc')}
                    </div>
                    <div className="text-xs text-[#545454] line-clamp-2">
                      {form.seoDescription ||
                        stripFormattingPreview(activeExcerptVal) ||
                        'Tin tức & sự kiện từ Công ty TNHH Lê Trung Thiên.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- News Articles Table View ---
  return (
    <div className="space-y-6" data-direct-edit-ui="true">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            {lang === 'en'
              ? 'News & Events Management (VI / EN)'
              : 'Quản lý Tin tức & Sự kiện (Tiếng Việt & Tiếng Anh)'}
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            {lang === 'en'
              ? 'Add, edit, or delete bilingual news articles with uploaded or linked photos. Changes appear immediately on the main website.'
              : 'Thêm, sửa, xóa bài viết tin tức song ngữ Việt – Anh, tải ảnh hoặc dán đường dẫn ảnh và cập nhật ngay lên trang chủ.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#00A65A] hover:bg-[#008D4C] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>
            {lang === 'en' ? 'Add News Article' : 'Thêm tin tức mới'}
          </span>
        </button>
      </div>

      {rulesPending && (
        <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#92400E] leading-relaxed">
          <span>
            {lang === 'en'
              ? 'Local Server Mode: Changes save directly to the website server and display immediately. Publish firestore.rules in Firebase Console whenever you want two-way cloud sync.'
              : 'Chế độ lưu trực tiếp máy chủ: Các thay đổi tin tức vẫn lưu an toàn và hiển thị ngay trên website. Nhấn nút bên cạnh để xuất bản Quy tắc Firestore lên Firebase Console khi cần đồng bộ đám mây.'}
          </span>
          {onOpenRulesModal && (
            <button
              type="button"
              onClick={onOpenRulesModal}
              className="px-3 py-1.5 text-xs font-semibold text-[#92400E] bg-white hover:bg-[#FEF3C7] border border-[#F59E0B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'en'
                ? 'Publish Firestore Rules'
                : 'Xuất bản Quy tắc Firestore'}
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] flex items-center justify-between gap-3 text-sm font-medium text-[#315C32]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            className="p-1 text-[#475548] hover:text-[#1A261B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        {articles.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Newspaper
              className="w-8 h-8 text-[#647366] mx-auto"
              aria-hidden="true"
            />
            <p className="text-sm text-[#5E6E60]">
              {lang === 'en'
                ? 'No articles in database yet. Click "Add News Article" to publish your first story.'
                : 'Chưa có bài viết nào trong hệ thống. Bấm "Thêm tin tức mới" để đăng bài đầu tiên.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                  <th className="py-3 px-4">
                    {lang === 'en' ? 'Article' : 'Bài viết'}
                  </th>
                  <th className="py-3 px-3">
                    {lang === 'en' ? 'Topic' : 'Chuyên mục'}
                  </th>
                  <th className="py-3 px-3">
                    {lang === 'en' ? 'Date' : 'Ngày đăng'}
                  </th>
                  <th className="py-3 px-3">
                    {lang === 'en' ? 'Visibility' : 'Trạng thái'}
                  </th>
                  <th className="py-3 px-4 text-right">
                    {lang === 'en' ? 'Actions' : 'Thao tác'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0EA] text-sm">
                {articles.map((article) => {
                  const catInfo =
                    NEWS_CATEGORY_LABELS[article.category] ||
                    NEWS_CATEGORY_LABELS.events;
                  return (
                    <tr key={article.id} className="hover:bg-[#FAFBF7]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-11 rounded-lg overflow-hidden border border-[#E5E8E0] bg-[#F3F5EE] shrink-0">
                            <WatermarkedImage
                              src={article.imageUrl}
                              alt={article.viTitle}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 max-w-md">
                            <button
                              type="button"
                              onClick={() => openEdit(article)}
                              className="font-semibold text-[#1A261B] hover:text-[#008D4C] truncate block text-left max-w-md cursor-pointer"
                            >
                              {article.viTitle}
                            </button>
                            <div className="text-xs text-[#647366] truncate">
                              EN: {article.enTitle || '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-xs font-medium text-[#315C32]">
                        {lang === 'en' ? catInfo.en : catInfo.vi}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-xs text-[#475548] tabular-nums">
                        {article.date}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-xs">
                        {article.isPublished ? (
                          <span className="inline-flex items-center gap-1 text-[#315C32] font-semibold">
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'en' ? 'Published' : 'Đang hiển thị'}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#647366]">
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{lang === 'en' ? 'Hidden' : 'Đang ẩn'}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        {confirmDeleteId === article.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(article.id)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded cursor-pointer"
                            >
                              {lang === 'en' ? 'Confirm' : 'Xác nhận xóa'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs font-medium text-[#475548] bg-[#F1F3ED] rounded cursor-pointer"
                            >
                              {lang === 'en' ? 'Cancel' : 'Hủy'}
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(article)}
                              title={
                                lang === 'en'
                                  ? 'Edit article'
                                  : 'Chỉnh sửa bài viết'
                              }
                              className="p-2 text-[#475548] hover:text-[#008D4C] hover:bg-[#ECFDF5] rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(article.id)}
                              title={
                                lang === 'en'
                                  ? 'Delete article'
                                  : 'Xóa bài viết'
                              }
                              className="p-2 text-[#475548] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
