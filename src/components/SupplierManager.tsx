import {Eye, Pencil, Plus, Search, Trash2, Upload, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {compressImageFileToDataUrl} from '../data/seedData';
import {deleteSupplierById, saveSupplier} from '../services/firestoreStore';
import type {PublicUser, Supplier, SupplierFruitType, SupplierType} from '../types';
import {ProductVisual} from './ProductVisual';

interface SupplierManagerProps {
  suppliers: Supplier[];
  loading: boolean;
  currentUser: PublicUser;
}

const FRUIT_TYPES: Array<'Tất cả' | SupplierFruitType> = [
  'Tất cả',
  'Xoài',
  'Thanh long',
  'Mít',
  'Thơm (Dứa)',
  'Bưởi',
  'Mãng cầu',
  'Chanh dây',
  'Khác',
];

const SUPPLIER_TYPES: SupplierType[] = [
  'Nhà vườn',
  'Hợp tác xã',
  'Thương lái',
  'Trang trại VietGAP',
];

const FRUIT_IMAGE_PRESETS: Record<SupplierFruitType, string> = {
  Xoài: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
  'Thanh long': '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
  Mít: '/src/assets/images/product_mit_say_deo_1796193457306.jpg',
  'Thơm (Dứa)': '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
  Bưởi: '/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg',
  'Mãng cầu': '/src/assets/images/soursop_bowl_clean_1797576570963.jpg',
  'Chanh dây': '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
  Khác: 'botanical:default',
};

function normalize(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

interface SupplierFormState {
  supplierName: string;
  supplierType: SupplierType;
  contactName: string;
  phone: string;
  address: string;
  province: string;
  growingRegion: string;
  fruitType: SupplierFruitType;
  supplyVolume: string;
  expectedPriceVnd: string;
  harvestSeason: string;
  qualityGrade: string;
  imageUrl: string;
  notes: string;
}

const EMPTY_FORM: SupplierFormState = {
  supplierName: '',
  supplierType: 'Nhà vườn',
  contactName: '',
  phone: '',
  address: '',
  province: '',
  growingRegion: '',
  fruitType: 'Xoài',
  supplyVolume: '',
  expectedPriceVnd: '',
  harvestSeason: '',
  qualityGrade: '',
  imageUrl: FRUIT_IMAGE_PRESETS['Xoài'],
  notes: '',
};

export function SupplierManager({
  suppliers,
  loading,
  currentUser,
}: SupplierManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [fruitFilter, setFruitFilter] = useState<'Tất cả' | SupplierFruitType>('Tất cả');
  const [provinceFilter, setProvinceFilter] = useState('Tất cả');
  const [typeFilter, setTypeFilter] = useState<'Tất cả' | SupplierType>('Tất cả');
  const [sortBy, setSortBy] = useState<'updated' | 'price_asc' | 'price_desc'>('updated');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SupplierFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const provinces = useMemo(() => {
    const set = new Set<string>();
    suppliers.forEach((s) => {
      if (s.province) set.add(s.province);
    });
    return ['Tất cả', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'))];
  }, [suppliers]);

  const fruitCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    suppliers.forEach((s) => {
      counts[s.fruitType] = (counts[s.fruitType] || 0) + 1;
    });
    return counts;
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    const q = normalize(searchQuery.trim());
    const list = suppliers.filter((s) => {
      if (fruitFilter !== 'Tất cả' && s.fruitType !== fruitFilter) return false;
      if (provinceFilter !== 'Tất cả' && s.province !== provinceFilter) return false;
      if (typeFilter !== 'Tất cả' && s.supplierType !== typeFilter) return false;
      if (q) {
        const hay = normalize(
          `${s.supplierName} ${s.fruitType} ${s.province} ${s.growingRegion} ${s.phone} ${s.supplierType} ${s.contactName} ${s.address} ${s.qualityGrade}`,
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.expectedPriceVnd - b.expectedPriceVnd);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.expectedPriceVnd - a.expectedPriceVnd);
    }
    return [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [suppliers, searchQuery, fruitFilter, provinceFilter, typeFilter, sortBy]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (sup: Supplier) => {
    setEditingId(sup.id);
    setForm({
      supplierName: sup.supplierName,
      supplierType: sup.supplierType,
      contactName: sup.contactName,
      phone: sup.phone,
      address: sup.address,
      province: sup.province,
      growingRegion: sup.growingRegion,
      fruitType: sup.fruitType,
      supplyVolume: sup.supplyVolume,
      expectedPriceVnd: String(sup.expectedPriceVnd),
      harvestSeason: sup.harvestSeason,
      qualityGrade: sup.qualityGrade,
      imageUrl: sup.imageUrl,
      notes: sup.notes,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP.');
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setForm((prev) => ({...prev, imageUrl: compressed}));
      setFormError('');
    } catch {
      setFormError('Không thể xử lý tệp ảnh đã chọn.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (
      !form.supplierName.trim() ||
      !form.contactName.trim() ||
      !form.phone.trim() ||
      !form.province.trim()
    ) {
      setFormError(
        'Vui lòng nhập đầy đủ Tên nhà cung cấp, Người liên hệ, Số điện thoại và Tỉnh/thành phố.',
      );
      return;
    }
    setSaving(true);
    try {
      await saveSupplier(
        {
          ...form,
          expectedPriceVnd: Number(form.expectedPriceVnd || 0),
        },
        editingId,
        currentUser,
      );
      setModalOpen(false);
    } catch {
      setFormError('Không thể lưu thông tin nhà cung cấp lên đám mây.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteSupplierById(id);
      setConfirmDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Nguồn cung ứng trái cây tươi
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Quản lý danh bạ nhà vườn, hợp tác xã, thương lái và trang trại
            nguyên liệu phục vụ sản xuất.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>+ Thêm nhà cung cấp mới</span>
        </button>
      </div>

      {/* Category Breakdown Strip */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        {FRUIT_TYPES.map((fruit) => {
          const active = fruitFilter === fruit;
          const count =
            fruit === 'Tất cả' ? suppliers.length : fruitCounts[fruit] || 0;
          return (
            <button
              key={fruit}
              type="button"
              onClick={() => setFruitFilter(fruit)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                active
                  ? 'border-[#315C32] bg-[#315C32] text-white'
                  : 'border-[#E2E6DC] bg-white text-[#415042] hover:bg-[#F5F8F0]'
              }`}
            >
              {fruit} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Multi-Criteria Filter Toolbar */}
      <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative flex items-center bg-white border border-[#D8DFCE] rounded-lg px-3">
          <Search className="w-4 h-4 text-[#5E6E60] shrink-0 mr-2" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo trái cây, tên NCC, tỉnh, vùng trồng, SĐT..."
            aria-label="Tìm kiếm nhà cung cấp"
            className="w-full py-2 text-sm bg-transparent focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa"
              className="p-1 text-[#647366] hover:text-[#1A261B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Lọc theo tỉnh thành"
            value={provinceFilter}
            onChange={(e) => setProvinceFilter(e.target.value)}
            className="w-full py-2 px-3 text-sm bg-white border border-[#D8DFCE] rounded-lg focus:outline-none"
          >
            {provinces.map((p) => (
              <option key={p} value={p}>
                {p === 'Tất cả' ? 'Tất cả tỉnh/thành' : p}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Lọc theo loại hình"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'Tất cả' | SupplierType)}
            className="w-full py-2 px-3 text-sm bg-white border border-[#D8DFCE] rounded-lg focus:outline-none"
          >
            <option value="Tất cả">Tất cả loại hình</option>
            {SUPPLIER_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Sắp xếp theo giá bán"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'updated' | 'price_asc' | 'price_desc')
            }
            className="w-full py-2 px-3 text-sm bg-white border border-[#D8DFCE] rounded-lg focus:outline-none"
          >
            <option value="updated">Sắp xếp: Mới cập nhật</option>
            <option value="price_asc">Giá bán dự kiến: Thấp → Cao</option>
            <option value="price_desc">Giá bán dự kiến: Cao → Thấp</option>
          </select>
        </div>
      </div>

      {/* Suppliers Data Table */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-[#5E6E60]">Đang tải danh sách nhà cung cấp...</div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-3">
            <p className="text-base font-semibold text-[#1A261B]">
              Không tìm thấy nhà cung cấp nào phù hợp
            </p>
            <p className="text-sm text-[#5E6E60]">
              Thử thay đổi từ khóa tìm kiếm hoặc thêm mới nhà cung cấp vào hệ thống.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#315C32] rounded-lg cursor-pointer"
            >
              + Thêm nhà cung cấp mới
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                  <th className="py-3 px-4">Nhà cung cấp</th>
                  <th className="py-3 px-3">Trái cây</th>
                  <th className="py-3 px-3">Khu vực / Tỉnh</th>
                  <th className="py-3 px-3">Liên hệ</th>
                  <th className="py-3 px-3">Sản lượng</th>
                  <th className="py-3 px-3 text-right">Giá dự kiến (đ/kg)</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0EA] text-sm">
                {filteredSuppliers.map((sup) => (
                  <tr
                    key={sup.id}
                    className="hover:bg-[#FAFBF7] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1A261B]">
                        {sup.supplierName}
                      </div>
                      <div className="text-xs text-[#647366]">
                        {sup.supplierType} · {sup.contactName}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-[#315C32]">
                      {sup.fruitType}
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-[#1A261B]">{sup.province}</div>
                      <div className="text-xs text-[#647366]">{sup.growingRegion}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-xs text-[#334134] tabular-nums">
                      {sup.phone}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-xs text-[#415042]">
                      {sup.supplyVolume}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-right font-mono font-medium text-[#1A261B] tabular-nums">
                      {new Intl.NumberFormat('vi-VN').format(sup.expectedPriceVnd)} đ
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      {confirmDeleteId === sup.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => handleDelete(sup.id)}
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
                            title="Xem chi tiết"
                            onClick={() => setViewingSupplier(sup)}
                            className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Chỉnh sửa"
                            onClick={() => openEditModal(sup)}
                            className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Xóa"
                            onClick={() => setConfirmDeleteId(sup.id)}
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
        )}
      </div>

      {/* Add / Edit Supplier Modal (12 Required Fields) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Chỉnh sửa nhà cung cấp' : 'Thêm nhà cung cấp mới'}
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {editingId ? 'Cập nhật thông tin nhà cung cấp' : 'Thêm nhà cung cấp trái cây tươi'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng biểu mẫu"
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    1. Tên nhà cung cấp *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.supplierName}
                    onChange={(e) => setForm({...form, supplierName: e.target.value})}
                    placeholder="VD: HTX Xoài Cao Lãnh"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Loại hình nhà cung cấp
                  </label>
                  <select
                    value={form.supplierType}
                    onChange={(e) =>
                      setForm({...form, supplierType: e.target.value as SupplierType})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {SUPPLIER_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    2. Tên người liên hệ *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.contactName}
                    onChange={(e) => setForm({...form, contactName: e.target.value})}
                    placeholder="Họ tên đại diện"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    3. Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({...form, phone: e.target.value})}
                    placeholder="09xx xxx xxx"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    4. Địa chỉ chi tiết *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({...form, address: e.target.value})}
                    placeholder="Số nhà / Ấp / Xã / Huyện"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    5. Tỉnh / Thành phố *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.province}
                    onChange={(e) => setForm({...form, province: e.target.value})}
                    placeholder="VD: Đồng Tháp, Tiền Giang..."
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Khu vực trồng trọt
                  </label>
                  <input
                    type="text"
                    value={form.growingRegion}
                    onChange={(e) => setForm({...form, growingRegion: e.target.value})}
                    placeholder="VD: Vùng chuyên canh Cao Lãnh"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    6. Loại trái cây cung cấp *
                  </label>
                  <select
                    value={form.fruitType}
                    onChange={(e) => {
                      const nextFruit = e.target.value as SupplierFruitType;
                      setForm({
                        ...form,
                        fruitType: nextFruit,
                        imageUrl: FRUIT_IMAGE_PRESETS[nextFruit] || form.imageUrl,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {FRUIT_TYPES.filter((f) => f !== 'Tất cả').map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    7. Sản lượng cung cấp (kg/ngày hoặc tấn/tháng)
                  </label>
                  <input
                    type="text"
                    value={form.supplyVolume}
                    onChange={(e) => setForm({...form, supplyVolume: e.target.value})}
                    placeholder="VD: 2 tấn/ngày hoặc 35 tấn/tháng"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    8. Giá bán dự kiến (VNĐ/kg)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={form.expectedPriceVnd}
                    onChange={(e) => setForm({...form, expectedPriceVnd: e.target.value})}
                    placeholder="22000"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    9. Mùa vụ thu hoạch
                  </label>
                  <input
                    type="text"
                    value={form.harvestSeason}
                    onChange={(e) => setForm({...form, harvestSeason: e.target.value})}
                    placeholder="VD: Tháng 3 – Tháng 7 & vụ nghịch"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    10. Chất lượng và phân loại trái cây
                  </label>
                  <input
                    type="text"
                    value={form.qualityGrade}
                    onChange={(e) => setForm({...form, qualityGrade: e.target.value})}
                    placeholder="VD: Loại 1 VietGAP · Độ Brix ≥ 15% · Không dập nát"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold text-[#334134]">
                    11. Hình ảnh trái cây thực tế
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="w-24 h-18 rounded-lg overflow-hidden border border-[#E5E8E0] shrink-0">
                      <ProductVisual imageUrl={form.imageUrl} alt={form.supplierName || 'Mẫu trái cây'} />
                    </div>
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E7F0D9] rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tải ảnh thực tế từ máy</span>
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
                        placeholder="Hoặc dán đường dẫn ảnh (https://...)"
                        className="w-full px-3 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    12. Ghi chú thêm
                  </label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({...form, notes: e.target.value})}
                    placeholder="Điều kiện vận chuyển, lịch thu mua, thanh toán..."
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E8E0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {saving ? 'Đang lưu...' : 'Lưu thông tin nhà cung cấp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Detail Drawer/Modal */}
      {viewingSupplier && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Hồ sơ chi tiết nhà cung cấp"
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-2xl w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E8E0] flex items-center justify-between">
              <div>
                <div className="text-xs text-[#5E6E60]">
                  {viewingSupplier.supplierType} · {viewingSupplier.fruitType}
                </div>
                <h3 className="font-display text-xl font-bold text-[#1A261B]">
                  {viewingSupplier.supplierName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingSupplier(null)}
                aria-label="Đóng chi tiết"
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E5E8E0]">
                <ProductVisual
                  imageUrl={viewingSupplier.imageUrl}
                  alt={viewingSupplier.supplierName}
                />
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#647366]">Người liên hệ</dt>
                  <dd className="font-semibold text-[#1A261B]">{viewingSupplier.contactName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#647366]">Số điện thoại</dt>
                  <dd className="font-mono font-semibold text-[#315C32] tabular-nums">
                    {viewingSupplier.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#647366]">Tỉnh / Thành phố</dt>
                  <dd className="text-[#1A261B]">{viewingSupplier.province}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#647366]">Khu vực trồng trọt</dt>
                  <dd className="text-[#1A261B]">{viewingSupplier.growingRegion}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#647366]">Địa chỉ chi tiết</dt>
                  <dd className="text-[#1A261B]">{viewingSupplier.address}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#647366]">Sản lượng cung cấp</dt>
                  <dd className="font-medium text-[#1A261B]">{viewingSupplier.supplyVolume}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#647366]">Giá bán dự kiến</dt>
                  <dd className="font-mono font-bold text-[#315C32] tabular-nums">
                    {new Intl.NumberFormat('vi-VN').format(viewingSupplier.expectedPriceVnd)} đ/kg
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#647366]">Mùa vụ thu hoạch</dt>
                  <dd className="text-[#1A261B]">{viewingSupplier.harvestSeason}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#647366]">Chất lượng & phân loại</dt>
                  <dd className="text-[#1A261B]">{viewingSupplier.qualityGrade}</dd>
                </div>
                {viewingSupplier.notes && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#647366]">Ghi chú thêm</dt>
                    <dd className="text-[#415042]">{viewingSupplier.notes}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
