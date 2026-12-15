import {Pencil, Plus, Trash2, Upload, X} from 'lucide-react';
import {useState} from 'react';
import {compressImageFileToDataUrl} from '../data/seedData';
import {
  deleteProductAndPrice,
  saveProductWithPrice,
} from '../services/firestoreStore';
import type {FlavorProfile, FruitCategory, Product, PublicUser} from '../types';
import {ProductVisual} from './ProductVisual';
import {formatVnd} from './SmartProductSearch';

interface ProductAdminManagerProps {
  products: Product[];
  currentUser: PublicUser;
}

const FRUIT_CATEGORIES: FruitCategory[] = [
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

const CATEGORY_IMAGE_DEFAULTS: Record<FruitCategory, string> = {
  Xoài: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
  'Thanh long': '/src/assets/images/product_thanh_long_say_deo_1796193456071.jpg',
  Mít: '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
  'Thơm (Dứa)': '/src/assets/images/product_thom_say_deo_1796193457481.jpg',
  'Chanh dây': 'botanical:chanh-day',
  'Vỏ bưởi': 'botanical:vo-buoi',
  'Mãng cầu': 'botanical:mang-cau',
  'Ổi': '/assets/aistudio/image_78bbfaaf.png',
  'Cam': '/src/assets/images/orange_bowl_clean_1797303604660.jpg',
  'Đu đủ': '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
  Khác: 'botanical:default',
};

interface ProductFormState {
  name: string;
  fruitCategory: FruitCategory;
  flavor: FlavorProfile;
  shortDescription: string;
  fullDescription: string;
  ingredients: string;
  highlightsText: string;
  packagingSpecs: string;
  storageInfo: string;
  origin: string;
  priceVnd: string;
  priceUnit: string;
  imageUrl: string;
  isFeatured: boolean;
}

const EMPTY_PRODUCT: ProductFormState = {
  name: '',
  fruitCategory: 'Xoài',
  flavor: 'Nguyên bản',
  shortDescription: '',
  fullDescription: '',
  ingredients: '',
  highlightsText: '',
  packagingSpecs: 'Túi zip 250g, 500g · Thùng sỉ 5kg',
  storageInfo: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
  origin: '',
  priceVnd: '',
  priceUnit: 'Túi 250g',
  imageUrl: CATEGORY_IMAGE_DEFAULTS['Xoài'],
  isFeatured: false,
};

export function ProductAdminManager({
  products,
  currentUser,
}: ProductAdminManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      fruitCategory: p.fruitCategory,
      flavor: p.flavor,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription,
      ingredients: p.ingredients,
      highlightsText: p.highlights.join('\n'),
      packagingSpecs: p.packagingSpecs,
      storageInfo: p.storageInfo,
      origin: p.origin,
      priceVnd: p.priceVnd !== null ? String(p.priceVnd) : '',
      priceUnit: p.priceUnit,
      imageUrl: p.imageUrl,
      isFeatured: p.isFeatured,
    });
    setError('');
    setModalOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setForm((prev) => ({...prev, imageUrl: compressed}));
      setError('');
    } catch {
      setError('Không thể xử lý tệp ảnh đã chọn.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Tên sản phẩm không được để trống.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        fruitCategory: form.fruitCategory,
        flavor: form.flavor,
        shortDescription: form.shortDescription,
        fullDescription: form.fullDescription,
        ingredients: form.ingredients,
        highlights: form.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        packagingSpecs: form.packagingSpecs,
        storageInfo: form.storageInfo,
        origin: form.origin,
        priceVnd: form.priceVnd.trim() === '' ? null : Number(form.priceVnd),
        priceUnit: form.priceUnit,
        imageUrl: form.imageUrl,
        isFeatured: form.isFeatured,
      };
      await saveProductWithPrice(payload, editingId, currentUser.displayName);
      setModalOpen(false);
    } catch {
      setError('Không thể lưu sản phẩm lên cơ sở dữ liệu.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteProductAndPrice(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Quản lý danh mục sản phẩm sấy dẻo
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Thêm mới, chỉnh sửa thông số kỹ thuật, cập nhật giá bán hoặc xóa sản
            phẩm hiển thị trên website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Thêm sản phẩm mới</span>
        </button>
      </div>

      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                <th className="py-3 px-4">Sản phẩm</th>
                <th className="py-3 px-3">Nhóm trái cây</th>
                <th className="py-3 px-3">Hương vị</th>
                <th className="py-3 px-3">Quy cách</th>
                <th className="py-3 px-3 text-right">Giá bán</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0EA] text-sm">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFBF7]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-10 rounded-lg overflow-hidden border border-[#E5E8E0] shrink-0">
                        <ProductVisual imageUrl={p.imageUrl} alt={p.name} />
                      </div>
                      <div>
                        <div className="font-semibold text-[#1A261B]">{p.name}</div>
                        <div className="text-xs text-[#647366] max-w-[280px] truncate">
                          {p.ingredients.trim()
                            ? `Thành phần: ${p.ingredients}`
                            : 'Thành phần: Chưa nhập (đang ẩn)'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-[#315C32] font-medium">
                    {p.fruitCategory}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-[#415042]">{p.flavor}</td>
                  <td className="py-3 px-3 text-xs text-[#556457] max-w-[220px] truncate">
                    {p.packagingSpecs}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-right font-mono font-medium text-[#1A261B] tabular-nums">
                    {formatVnd(p.priceVnd)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    {confirmDeleteId === p.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded cursor-pointer"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 text-xs font-medium text-[#475548] bg-[#F1F3ED] rounded cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          title="Chỉnh sửa sản phẩm"
                          className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          title="Xóa sản phẩm"
                          className="p-2 text-[#475548] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {editingId ? 'Cập nhật sản phẩm sấy dẻo' : 'Thêm sản phẩm trái cây sấy dẻo'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Tên sản phẩm *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    placeholder="VD: Xoài sấy dẻo ít đường"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Nhóm trái cây
                  </label>
                  <select
                    value={form.fruitCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value as FruitCategory;
                      setForm({
                        ...form,
                        fruitCategory: nextCat,
                        imageUrl: CATEGORY_IMAGE_DEFAULTS[nextCat] || form.imageUrl,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {FRUIT_CATEGORIES.map((c) => (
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
                    value={form.flavor}
                    onChange={(e) => setForm({...form, flavor: e.target.value as FlavorProfile})}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {FLAVORS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Giá bán nội bộ (VNĐ — có thể để trống)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={form.priceVnd}
                    onChange={(e) => setForm({...form, priceVnd: e.target.value})}
                    placeholder="135000"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Đơn vị tính giá
                  </label>
                  <input
                    type="text"
                    value={form.priceUnit}
                    onChange={(e) => setForm({...form, priceUnit: e.target.value})}
                    placeholder="Túi 250g"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Mô tả ngắn
                  </label>
                  <textarea
                    rows={2}
                    value={form.shortDescription}
                    onChange={(e) => setForm({...form, shortDescription: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Giới thiệu chi tiết
                  </label>
                  <textarea
                    rows={3}
                    value={form.fullDescription}
                    onChange={(e) => setForm({...form, fullDescription: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Thành phần nguyên liệu{' '}
                    <span className="font-normal text-[#647366]">
                      (để trống sẽ ẩn trên web; nhập để hiển thị)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={form.ingredients}
                    onChange={(e) => setForm({...form, ingredients: e.target.value})}
                    placeholder="VD: 100% xoài tươi tuyển chọn (để trống nếu chưa hiển thị)"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Đặc điểm nổi bật (mỗi dòng 1 ý)
                  </label>
                  <textarea
                    rows={3}
                    value={form.highlightsText}
                    onChange={(e) => setForm({...form, highlightsText: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Quy cách đóng gói
                  </label>
                  <input
                    type="text"
                    value={form.packagingSpecs}
                    onChange={(e) => setForm({...form, packagingSpecs: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Thông tin bảo quản
                  </label>
                  <input
                    type="text"
                    value={form.storageInfo}
                    onChange={(e) => setForm({...form, storageInfo: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold text-[#334134]">
                    Hình ảnh sản phẩm
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="w-24 h-18 rounded-lg overflow-hidden border border-[#E5E8E0]">
                      <ProductVisual imageUrl={form.imageUrl} alt={form.name || 'Sản phẩm'} />
                    </div>
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tải ảnh sản phẩm mới</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleImageFile}
                          className="sr-only"
                        />
                      </label>
                      <input
                        type="text"
                        value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                        onChange={(e) => setForm({...form, imageUrl: e.target.value})}
                        placeholder="Hoặc dán URL hình ảnh"
                        className="w-full px-3 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E8E0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#475548] bg-[#F3F5EE] rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
