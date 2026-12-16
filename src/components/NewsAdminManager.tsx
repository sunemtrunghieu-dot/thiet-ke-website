import {
  CheckCircle2,
  Eye,
  EyeOff,
  Newspaper,
  Pencil,
  Plus,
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
import {WatermarkedImage} from './WatermarkedImage';

interface NewsAdminManagerProps {
  articles: NewsArticle[];
  currentUser: PublicUser;
  rulesPending?: boolean;
  onOpenRulesModal?: () => void;
}

interface NewsFormState {
  category: NewsCategoryId;
  date: string;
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
}

function getTodayDdMmYyyy(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

const DEFAULT_NEWS_IMAGE =
  '/src/assets/images/news_trade_exhibition_1796783275008.jpg';

function createEmptyForm(): NewsFormState {
  return {
    category: 'events',
    date: getTodayDdMmYyyy(),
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
  };
}

export function NewsAdminManager({
  articles,
  currentUser,
  rulesPending = false,
  onOpenRulesModal,
}: NewsAdminManagerProps) {
  const {lang} = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTab, setFormTab] = useState<'vi' | 'en'>('vi');
  const [form, setForm] = useState<NewsFormState>(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setFormTab('vi');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (article: NewsArticle) => {
    setEditingId(article.id);
    setForm({
      category: article.category,
      date: article.date,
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
    });
    setFormTab('vi');
    setError('');
    setModalOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!form.viTitle.trim() && !form.enTitle.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter at least a Vietnamese or English article title.'
          : 'Vui lòng nhập tiêu đề bài viết (Tiếng Việt hoặc Tiếng Anh).',
      );
      return;
    }

    const viTitle = form.viTitle.trim() || form.enTitle.trim();
    const enTitle = form.enTitle.trim() || form.viTitle.trim();
    const viBody = form.viBodyText
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const enBody = form.enBodyText
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const res = await saveNewsArticle(
        {
          category: form.category,
          date: form.date.trim() || getTodayDdMmYyyy(),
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
        },
        editingId,
        currentUser.displayName || currentUser.email,
        articles,
      );
      setModalOpen(false);
      setSuccessMsg(
        res.savedToCloud
          ? lang === 'en'
            ? 'Article saved and synced live to the main website and Firebase Cloud.'
            : 'Đã lưu bài viết và cập nhật ngay lên website chính & Firebase Cloud.'
          : lang === 'en'
            ? 'Article saved directly to the website server and updated live on the homepage (publish firestore.rules when ready for Firebase Cloud sync).'
            : 'Đã lưu trực tiếp bài viết lên máy chủ website và hiển thị ngay trên trang chủ (không mất dữ liệu; bấm "Xuất bản Quy tắc Firestore" khi muốn đồng bộ lên Firebase).',
      );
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

  return (
    <div className="space-y-6">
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
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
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
              {lang === 'en' ? 'Publish Firestore Rules' : 'Xuất bản Quy tắc Firestore'}
            </button>
          )}
        </div>
      )}

      {error && !modalOpen && (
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
                            <div className="font-semibold text-[#1A261B] truncate">
                              {article.viTitle}
                            </div>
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
                              className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(article.id)}
                              title={
                                lang === 'en' ? 'Delete article' : 'Xóa bài viết'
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {editingId
                  ? lang === 'en'
                    ? 'Edit News Article'
                    : 'Cập nhật bài viết tin tức'
                  : lang === 'en'
                    ? 'Add News Article'
                    : 'Thêm bài viết tin tức mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {error}
                </div>
              )}

              {/* Common metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'Topic' : 'Chuyên mục'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as NewsCategoryId,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {(['events', 'science', 'market'] as NewsCategoryId[]).map(
                      (id) => (
                        <option key={id} value={id}>
                          {lang === 'en'
                            ? NEWS_CATEGORY_LABELS[id].en
                            : NEWS_CATEGORY_LABELS[id].vi}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'Date (DD/MM/YYYY)' : 'Ngày đăng (DD/MM/YYYY)'}
                  </label>
                  <input
                    type="text"
                    value={form.date}
                    onChange={(e) => setForm({...form, date: e.target.value})}
                    placeholder="18/05/2025"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'Read Time (mins)' : 'Thời gian đọc (phút)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={form.readTimeMinutes}
                    onChange={(e) =>
                      setForm({...form, readTimeMinutes: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              {/* Cover Image Upload OR URL */}
              <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] space-y-2.5">
                <label className="block text-xs font-semibold text-[#334134]">
                  {lang === 'en'
                    ? 'Article Cover Image (Upload or Paste URL)'
                    : 'Hình ảnh đại diện bài viết (Tải ảnh lên hoặc dán đường dẫn URL)'}
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-32 aspect-[16/10] rounded-lg overflow-hidden border border-[#E5E8E0] bg-white shrink-0">
                    <WatermarkedImage
                      src={form.imageUrl || DEFAULT_NEWS_IMAGE}
                      alt={form.viTitle || 'News preview'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-[220px] space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] border border-[#CFE0B8] rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {lang === 'en'
                            ? 'Upload Photo'
                            : 'Tải ảnh từ máy lên'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleImageFile}
                          className="sr-only"
                        />
                      </label>
                      {form.imageUrl.startsWith('data:') && (
                        <span className="text-[11px] font-medium text-[#315C32]">
                          {lang === 'en'
                            ? 'Uploaded photo ready'
                            : 'Đã tải ảnh lên sẵn sàng'}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                      onChange={(e) =>
                        setForm({...form, imageUrl: e.target.value})
                      }
                      placeholder={
                        lang === 'en'
                          ? 'Or paste image URL (https://...)'
                          : 'Hoặc dán đường dẫn ảnh (https://...)'
                      }
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Language Switcher for Bilingual Content */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E8E0] pb-3">
                <div className="inline-flex p-1 rounded-lg bg-[#F4F6F0] border border-[#E2E6DC]">
                  <button
                    type="button"
                    onClick={() => setFormTab('vi')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                      formTab === 'vi'
                        ? 'bg-white text-[#315C32] shadow-xs'
                        : 'text-[#556457] hover:text-[#1A261B]'
                    }`}
                  >
                    Nội dung Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormTab('en')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                      formTab === 'en'
                        ? 'bg-white text-[#315C32] shadow-xs'
                        : 'text-[#556457] hover:text-[#1A261B]'
                    }`}
                  >
                    English Content
                  </button>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334134] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({...form, isPublished: e.target.checked})
                    }
                    className="rounded border-[#CFE0B8] text-[#315C32]"
                  />
                  <span>
                    {lang === 'en'
                      ? 'Publish on website'
                      : 'Hiển thị ngay trên website'}
                  </span>
                </label>
              </div>

              {formTab === 'vi' ? (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tiêu đề bài viết (Tiếng Việt) *
                    </label>
                    <input
                      type="text"
                      value={form.viTitle}
                      onChange={(e) =>
                        setForm({...form, viTitle: e.target.value})
                      }
                      placeholder="VD: Lê Trung Thiên tham dự triển lãm thực phẩm quốc tế 2026"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tóm tắt ngắn (Tiếng Việt)
                    </label>
                    <textarea
                      rows={2}
                      value={form.viExcerpt}
                      onChange={(e) =>
                        setForm({...form, viExcerpt: e.target.value})
                      }
                      placeholder="Đoạn mô tả ngắn hiển thị ngoài trang chủ..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Nội dung chi tiết (Tiếng Việt — mỗi đoạn cách nhau bằng Enter)
                    </label>
                    <textarea
                      rows={6}
                      value={form.viBodyText}
                      onChange={(e) =>
                        setForm({...form, viBodyText: e.target.value})
                      }
                      placeholder="Nhập nội dung đầy đủ bài viết bằng tiếng Việt..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg leading-relaxed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Chú thích ảnh (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={form.viAlt}
                      onChange={(e) => setForm({...form, viAlt: e.target.value})}
                      placeholder="Mô tả ngắn cho hình ảnh..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Article Title (English)
                    </label>
                    <input
                      type="text"
                      value={form.enTitle}
                      onChange={(e) =>
                        setForm({...form, enTitle: e.target.value})
                      }
                      placeholder="e.g. Le Trung Thien Exhibits Tropical Dried Fruits at Global Food Expo"
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Short Excerpt (English)
                    </label>
                    <textarea
                      rows={2}
                      value={form.enExcerpt}
                      onChange={(e) =>
                        setForm({...form, enExcerpt: e.target.value})
                      }
                      placeholder="Short summary shown on the homepage news card..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Full Article Body (English — separate paragraphs with Enter)
                    </label>
                    <textarea
                      rows={6}
                      value={form.enBodyText}
                      onChange={(e) =>
                        setForm({...form, enBodyText: e.target.value})
                      }
                      placeholder="Enter full English article content..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg leading-relaxed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Image Alt Text (optional)
                    </label>
                    <input
                      type="text"
                      value={form.enAlt}
                      onChange={(e) => setForm({...form, enAlt: e.target.value})}
                      placeholder="Short visual description..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E5E8E0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#475548] bg-[#F3F5EE] rounded-lg cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  {saving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : lang === 'en'
                      ? 'Save & Publish'
                      : 'Lưu tin tức'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
