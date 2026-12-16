import {Image as ImageIcon, Plus, RotateCcw, Save, Trash2, Upload} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  compressImageFileToDataUrl,
  DEFAULT_SITE_CONTENT,
} from '../data/seedData';
import {saveSiteContent} from '../services/firestoreStore';
import type {PublicUser, SiteContent, SiteFactoryPhoto} from '../types';
import {WatermarkedImage} from './WatermarkedImage';

interface SiteContentAdminManagerProps {
  siteContent: SiteContent;
  currentUser: PublicUser;
  onOpenRulesModal?: () => void;
}

export function SiteContentAdminManager({
  siteContent,
  currentUser,
  onOpenRulesModal,
}: SiteContentAdminManagerProps) {
  const [form, setForm] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setForm(siteContent);
  }, [siteContent]);

  const handleHeroFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, 150_000);
      setForm((prev) => ({...prev, heroImageUrl: compressed}));
      setError('');
      setSavedMsg('');
    } catch {
      setError('Không thể xử lý tệp ảnh banner đã chọn.');
    }
  };

  const handleFactoryFile = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, 120_000);
      setForm((prev) => ({
        ...prev,
        factoryPhotos: prev.factoryPhotos.map((item, i) =>
          i === idx ? {...item, imageUrl: compressed} : item,
        ),
      }));
      setError('');
      setSavedMsg('');
    } catch {
      setError('Không thể xử lý ảnh nhà máy đã chọn.');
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

  const handleResetDefault = () => {
    setForm(DEFAULT_SITE_CONTENT);
    setError('');
    setSavedMsg(
      'Đã khôi phục mẫu mặc định vào biểu mẫu. Nhấn "Lưu nội dung trang chủ" để áp dụng lên website.',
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
      setSavedMsg(
        res.savedToCloud
          ? 'Đã lưu toàn bộ hình ảnh & nội dung trang chủ lên website và đồng bộ Firebase Cloud. Khách truy cập sẽ thấy thay đổi ngay lập tức.'
          : 'Đã lưu trực tiếp hình ảnh & nội dung trang chủ lên máy chủ website (hiển thị ngay trên trang chủ). Để đồng bộ thêm lên Firebase Cloud, hãy xuất bản Quy tắc Firestore.',
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể lưu nội dung trang chủ. Vui lòng thử lại.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Chỉnh sửa Hình ảnh &amp; Nội dung Trang chủ
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Thay đổi ảnh banner mở đầu, tiêu đề, câu chuyện doanh nghiệp và bộ
            ảnh xưởng sản xuất (ảnh tải lên tự động đóng dấu logo LTT).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onOpenRulesModal && (
            <button
              type="button"
              onClick={onOpenRulesModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#92400E] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-lg cursor-pointer"
            >
              <span>Xuất bản Quy tắc Firestore</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Khôi phục mặc định</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Đang lưu...' : 'Lưu nội dung trang chủ'}</span>
          </button>
        </div>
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

      {/* Hero Banner Section */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#EEF0EA] pb-3">
          <ImageIcon className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[#1A261B]">
            1. Banner mở đầu trang chủ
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
                <span>Tải ảnh banner mới (tự đóng dấu LTT)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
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
                Mô tả ngắn dưới tiêu đề (Tiếng Việt)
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
                Mô tả ngắn dưới tiêu đề (English)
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
          </div>
        </div>
      </div>

      {/* Story Section */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
        <div className="border-b border-[#EEF0EA] pb-3">
          <h3 className="font-display text-lg font-bold text-[#1A261B]">
            2. Nội dung giới thiệu nhà sản xuất (Phần 2 Trang chủ)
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

      {/* Factory Photos Section */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0EA] pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              3. Bộ ảnh nhà máy &amp; quy trình sản xuất (tối đa 6 ảnh)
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
                      accept="image/png,image/jpeg,image/webp"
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

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Đang lưu...' : 'Lưu toàn bộ thay đổi trang chủ'}</span>
        </button>
      </div>
    </form>
  );
}
