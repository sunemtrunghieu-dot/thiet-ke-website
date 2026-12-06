import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  deleteProcurementFruitById,
  saveProcurementFruit,
  updateProcurementFruitPriceOnly,
} from '../services/firestoreStore';
import type {
  ProcurementFruit,
  ProcurementStatus,
  PublicUser,
} from '../types';
import {formatMoneyVnd} from '../utils/costing';

interface ProcurementManagerProps {
  items: ProcurementFruit[];
  loading: boolean;
  currentUser: PublicUser;
}

const DEFAULT_FRUIT_GROUPS = [
  'Xoài',
  'Thanh long',
  'Mít',
  'Thơm (Dứa)',
  'Bưởi',
  'Mãng cầu',
  'Chanh dây',
  'Khác',
];

const PROCUREMENT_STATUSES: ProcurementStatus[] = [
  'Đang thu mua',
  'Theo mùa',
  'Tạm ngưng',
];

interface ProcurementFormState {
  fruitGroupSelect: string;
  customFruitGroup: string;
  varietyName: string;
  purchasePriceText: string;
  unit: string;
  qualityGrade: string;
  region: string;
  status: ProcurementStatus;
  notes: string;
}

const EMPTY_FORM: ProcurementFormState = {
  fruitGroupSelect: 'Xoài',
  customFruitGroup: '',
  varietyName: '',
  purchasePriceText: '',
  unit: 'kg',
  qualityGrade: 'Loại 1 · Tươi sạch đạt chuẩn sấy dẻo',
  region: '',
  status: 'Đang thu mua',
  notes: '',
};

function normalizeVi(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function ProcurementManager({
  items,
  loading,
  currentUser,
}: ProcurementManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('Tất cả');
  const [statusFilter, setStatusFilter] = useState<'Tất cả' | ProcurementStatus>(
    'Tất cả',
  );

  // Inline quick price edits keyed by item id
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);
  const [savedPriceId, setSavedPriceId] = useState<string | null>(null);

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProcurementFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  const availableGroups = useMemo(() => {
    const set = new Set<string>(DEFAULT_FRUIT_GROUPS);
    items.forEach((it) => {
      if (it.fruitGroup.trim()) set.add(it.fruitGroup.trim());
    });
    return Array.from(set);
  }, [items]);

  const activeGroupsInData = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => {
      if (it.fruitGroup.trim()) set.add(it.fruitGroup.trim());
    });
    return ['Tất cả', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = normalizeVi(searchQuery.trim());
    return items.filter((it) => {
      if (groupFilter !== 'Tất cả' && it.fruitGroup !== groupFilter) return false;
      if (statusFilter !== 'Tất cả' && it.status !== statusFilter) return false;
      if (q) {
        const hay = normalizeVi(
          `${it.fruitGroup} ${it.varietyName} ${it.qualityGrade} ${it.region} ${it.notes}`,
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [groupFilter, items, searchQuery, statusFilter]);

  const groupedEntries = useMemo(() => {
    const map = new Map<string, ProcurementFruit[]>();
    filteredItems.forEach((it) => {
      const grp = it.fruitGroup || 'Khác';
      const existing = map.get(grp);
      if (existing) existing.push(it);
      else map.set(grp, [it]);
    });
    return Array.from(map.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'vi'),
    );
  }, [filteredItems]);

  const openCreateModal = (presetGroup = 'Xoài') => {
    const inDefaultList = availableGroups.includes(presetGroup);
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      fruitGroupSelect: inDefaultList ? presetGroup : '__custom__',
      customFruitGroup: inDefaultList ? '' : presetGroup,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: ProcurementFruit) => {
    const inList = availableGroups.includes(item.fruitGroup);
    setEditingId(item.id);
    setForm({
      fruitGroupSelect: inList ? item.fruitGroup : '__custom__',
      customFruitGroup: inList ? '' : item.fruitGroup,
      varietyName: item.varietyName,
      purchasePriceText: String(Math.round(item.purchasePriceVnd)),
      unit: item.unit || 'kg',
      qualityGrade: item.qualityGrade,
      region: item.region,
      status: item.status,
      notes: item.notes,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setStatusMsg('');
    setErrorMsg('');

    const finalGroup =
      form.fruitGroupSelect === '__custom__'
        ? form.customFruitGroup.trim()
        : form.fruitGroupSelect.trim();
    if (!finalGroup) {
      setFormError('Vui lòng chọn hoặc nhập tên Nhóm trái cây (vd: Xoài, Mít...).');
      return;
    }
    if (!form.varietyName.trim()) {
      setFormError(
        'Vui lòng nhập Tên giống / loại trái (vd: Xoài Đài Loan, Xoài Keo...).',
      );
      return;
    }
    const priceNum = Number(form.purchasePriceText);
    if (
      form.purchasePriceText.trim() === '' ||
      !Number.isFinite(priceNum) ||
      priceNum < 0
    ) {
      setFormError('Vui lòng nhập giá thu mua hợp lệ (từ 0 VNĐ trở lên).');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveProcurementFruit(
        {
          fruitGroup: finalGroup,
          varietyName: form.varietyName.trim(),
          purchasePriceVnd: Math.round(priceNum),
          unit: form.unit.trim() || 'kg',
          qualityGrade: form.qualityGrade.trim(),
          region: form.region.trim(),
          status: form.status,
          notes: form.notes.trim(),
        },
        editingId,
        currentUser,
      );
      setModalOpen(false);
      setPriceDrafts((prev) => {
        const next = {...prev};
        delete next[saved.id];
        return next;
      });
      setStatusMsg(
        editingId
          ? `Đã cập nhật "${saved.varietyName}" (${formatMoneyVnd(saved.purchasePriceVnd)}/${saved.unit}).`
          : `Đã thêm "${saved.varietyName}" vào nhóm ${saved.fruitGroup} với giá ${formatMoneyVnd(saved.purchasePriceVnd)}/${saved.unit}.`,
      );
    } catch {
      setFormError('Không thể lưu dữ liệu lên cơ sở dữ liệu đám mây.');
    } finally {
      setSaving(false);
    }
  };

  const handleInlinePriceSave = async (item: ProcurementFruit) => {
    const raw = priceDrafts[item.id];
    if (raw === undefined) return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setErrorMsg('Giá thu mua nhập vào không hợp lệ.');
      return;
    }
    setSavingPriceId(item.id);
    setErrorMsg('');
    try {
      await updateProcurementFruitPriceOnly(item.id, parsed, currentUser);
      setPriceDrafts((prev) => {
        const next = {...prev};
        delete next[item.id];
        return next;
      });
      setSavedPriceId(item.id);
      setTimeout(() => {
        setSavedPriceId((curr) => (curr === item.id ? null : curr));
      }, 2200);
    } catch {
      setErrorMsg(`Không thể lưu giá mới cho "${item.varietyName}".`);
    } finally {
      setSavingPriceId(null);
    }
  };

  const handleDelete = async (item: ProcurementFruit) => {
    setErrorMsg('');
    try {
      await deleteProcurementFruitById(item.id);
      setConfirmDeleteId(null);
      setStatusMsg(`Đã xóa "${item.varietyName}" khỏi danh mục thu mua.`);
    } catch {
      setErrorMsg(`Không thể xóa "${item.varietyName}". Vui lòng thử lại.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Quản lý Thu mua &amp; Bảng giá Trái cây tươi
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Theo dõi danh sách từng loại trái, từng giống riêng biệt (ví dụ nhóm{' '}
            <span className="font-semibold">Xoài</span> gồm{' '}
            <span className="font-semibold">Xoài Đài Loan, Xoài Keo...</span>)
            và nhập giá thu mua trực tiếp cho từng loại.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal('Xoài')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>+ Thêm trái thu mua</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] text-sm text-[#244725] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="w-4 h-4 shrink-0 text-[#315C32]"
              aria-hidden="true"
            />
            <span>{statusMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMsg('')}
            aria-label="Đóng thông báo"
            className="p-1 text-[#475548] hover:text-[#1A261B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search & Group Filter Bar */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              className="w-4 h-4 text-[#647366] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh theo tên trái, giống xoài, vùng thu mua..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBF7] border border-[#D8DFCE] rounded-lg"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              aria-label="Lọc theo nhóm trái cây"
              className="w-full px-3 py-2 text-sm bg-[#FAFBF7] border border-[#D8DFCE] rounded-lg"
            >
              {activeGroupsInData.map((grp) => (
                <option key={grp} value={grp}>
                  {grp === 'Tất cả' ? 'Tất cả nhóm trái' : `Nhóm: ${grp}`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'Tất cả' | ProcurementStatus)
              }
              aria-label="Lọc theo trạng thái thu mua"
              className="w-full px-3 py-2 text-sm bg-[#FAFBF7] border border-[#D8DFCE] rounded-lg"
            >
              <option value="Tất cả">Tất cả trạng thái</option>
              {PROCUREMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#556457]">
          <span>
            Đang hiển thị{' '}
            <strong className="text-[#1A261B]">{filteredItems.length}</strong>{' '}
            giống / loại trái thuộc{' '}
            <strong className="text-[#1A261B]">{groupedEntries.length}</strong>{' '}
            nhóm trái cây
          </span>
          <span>
            Mẹo: Nhập trực tiếp số tiền vào ô <strong>Giá thu mua</strong> trên
            từng dòng rồi nhấn Enter hoặc bấm <strong>Lưu giá</strong>.
          </span>
        </div>
      </div>

      {/* Grouped Fruit Varieties Cards */}
      {loading ? (
        <div className="bg-white border border-[#E5E8E0] rounded-xl p-10 text-center text-sm text-[#5E6E60]">
          Đang tải bảng giá thu mua từ cơ sở dữ liệu đám mây...
        </div>
      ) : groupedEntries.length === 0 ? (
        <div className="bg-white border border-[#E5E8E0] rounded-xl p-10 text-center space-y-3">
          <ShoppingBasket
            className="w-8 h-8 text-[#647366] mx-auto"
            aria-hidden="true"
          />
          <p className="text-sm text-[#556457]">
            Chưa có loại trái nào khớp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={() => openCreateModal('Xoài')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>+ Thêm loại trái thu mua</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedEntries.map(([groupName, groupItems]) => (
            <div
              key={groupName}
              className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden"
            >
              {/* Group Card Header */}
              <div className="px-5 py-3.5 bg-[#F7F8F4] border-b border-[#E5E8E0] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-lg font-bold text-[#1A261B]">
                    {groupName}
                  </h3>
                  <span className="px-2.5 py-0.5 text-xs font-semibold text-[#315C32] bg-[#E8F1DC] rounded-md tabular-nums">
                    {groupItems.length} loại
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateModal(groupName)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-white hover:bg-[#F2F7EA] border border-[#CFE0B8] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thêm giống {groupName}</span>
                </button>
              </div>

              {/* Varieties Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EEF0EA] text-xs font-semibold text-[#475548] bg-[#FCFDFB]">
                      <th className="py-2.5 px-5">Tên giống / Loại trái</th>
                      <th className="py-2.5 px-3">Tiêu chuẩn &amp; Vùng</th>
                      <th className="py-2.5 px-3">Trạng thái</th>
                      <th className="py-2.5 px-3">Giá thu mua (VNĐ)</th>
                      <th className="py-2.5 px-3">Cập nhật</th>
                      <th className="py-2.5 px-5 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF0EA] text-sm">
                    {groupItems.map((item) => {
                      const draftVal = priceDrafts[item.id];
                      const currentText =
                        draftVal !== undefined
                          ? draftVal
                          : String(Math.round(item.purchasePriceVnd));
                      const isDirty =
                        draftVal !== undefined &&
                        Number(draftVal) !== Math.round(item.purchasePriceVnd);
                      const isSavingThis = savingPriceId === item.id;
                      const isJustSaved = savedPriceId === item.id;

                      return (
                        <tr key={item.id} className="hover:bg-[#FAFBF7]">
                          <td className="py-3 px-5">
                            <div className="font-semibold text-[#1A261B]">
                              {item.varietyName}
                            </div>
                            {item.notes && (
                              <div className="text-xs text-[#647366] max-w-xs line-clamp-2 mt-0.5">
                                {item.notes}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-3 text-xs text-[#415042] max-w-xs">
                            <div>{item.qualityGrade || 'Tiêu chuẩn xưởng'}</div>
                            {item.region && (
                              <div className="text-[#647366] mt-0.5">
                                Vùng: {item.region}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-md ${
                                item.status === 'Đang thu mua'
                                  ? 'bg-[#F2F7EA] text-[#315C32]'
                                  : item.status === 'Theo mùa'
                                    ? 'bg-[#FFFBEB] text-[#92400E]'
                                    : 'bg-[#F3F4F6] text-[#4B5563]'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>

                          {/* Inline Editable Price Cell */}
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                step={500}
                                aria-label={`Giá thu mua ${item.varietyName}`}
                                value={currentText}
                                onChange={(e) =>
                                  setPriceDrafts((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleInlinePriceSave(item);
                                  }
                                }}
                                className={`w-32 px-2.5 py-1.5 text-sm font-mono font-bold text-right rounded-lg border tabular-nums ${
                                  isDirty
                                    ? 'border-[#8DBF45] bg-[#F7FBF1] text-[#1A261B]'
                                    : 'border-[#D8DFCE] bg-white text-[#1A261B]'
                                }`}
                              />
                              <span className="text-xs text-[#647366]">
                                ₫/{item.unit}
                              </span>
                              {isDirty && (
                                <button
                                  type="button"
                                  disabled={isSavingThis}
                                  onClick={() => handleInlinePriceSave(item)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                                >
                                  {isSavingThis ? '...' : 'Lưu giá'}
                                </button>
                              )}
                              {!isDirty && isJustSaved && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#315C32]">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Đã lưu</span>
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap text-xs text-[#647366]">
                            <div className="tabular-nums">
                              {new Date(item.updatedAt).toLocaleDateString(
                                'vi-VN',
                              )}
                            </div>
                            {item.updatedBy && (
                              <div className="truncate max-w-[110px]">
                                {item.updatedBy}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-5 whitespace-nowrap text-right">
                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item)}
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
                                  onClick={() => openEditModal(item)}
                                  title="Chỉnh sửa thông tin trái"
                                  className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  title="Xóa loại trái này"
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
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Fruit Variety Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="procurement-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E5E8E0] max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center">
                  <ShoppingBasket className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="procurement-modal-title"
                    className="font-display text-lg font-bold text-[#1A261B]"
                  >
                    {editingId
                      ? 'Cập nhật thông tin trái thu mua'
                      : 'Thêm loại trái thu mua mới'}
                  </h3>
                  <p className="text-xs text-[#556457]">
                    Chọn nhóm trái (vd: Xoài) và nhập tên giống cụ thể + giá thu
                    mua
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng hộp thoại"
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Nhóm trái cây *
                  </label>
                  <select
                    value={form.fruitGroupSelect}
                    onChange={(e) =>
                      setForm({...form, fruitGroupSelect: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                  >
                    {availableGroups.map((grp) => (
                      <option key={grp} value={grp}>
                        {grp}
                      </option>
                    ))}
                    <option value="__custom__">+ Nhập nhóm trái mới...</option>
                  </select>
                </div>

                {form.fruitGroupSelect === '__custom__' ? (
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Tên nhóm trái mới *
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={form.customFruitGroup}
                      onChange={(e) =>
                        setForm({...form, customFruitGroup: e.target.value})
                      }
                      placeholder="VD: Sầu riêng, Chuối, Ổi..."
                      className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Trạng thái thu mua
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as ProcurementStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                    >
                      {PROCUREMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Tên giống / Loại trái cụ thể *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus={form.fruitGroupSelect !== '__custom__'}
                    value={form.varietyName}
                    onChange={(e) =>
                      setForm({...form, varietyName: e.target.value})
                    }
                    placeholder="VD: Xoài Đài Loan, Xoài Keo, Xoài Cát Hòa Lộc..."
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Giá thu mua (VNĐ) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    required
                    value={form.purchasePriceText}
                    onChange={(e) =>
                      setForm({...form, purchasePriceText: e.target.value})
                    }
                    placeholder="VD: 22000"
                    className="w-full px-3 py-2 text-sm font-mono font-bold border border-[#8DBF45] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Đơn vị tính
                  </label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({...form, unit: e.target.value})}
                    placeholder="kg"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Phân loại / Chất lượng
                  </label>
                  <input
                    type="text"
                    value={form.qualityGrade}
                    onChange={(e) =>
                      setForm({...form, qualityGrade: e.target.value})
                    }
                    placeholder="VD: Loại 1 · Hườm chín, thịt dày"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Vùng thu mua / Nguồn hàng
                  </label>
                  <input
                    type="text"
                    value={form.region}
                    onChange={(e) => setForm({...form, region: e.target.value})}
                    placeholder="VD: Đồng Tháp, Tiền Giang"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                {form.fruitGroupSelect === '__custom__' && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#334134] mb-1">
                      Trạng thái thu mua
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as ProcurementStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D8DFCE] rounded-lg"
                    >
                      {PROCUREMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Ghi chú thu mua
                  </label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({...form, notes: e.target.value})}
                    placeholder="VD: Quy cách chọn trái, độ chín, yêu cầu cắt cuống..."
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EEF0EA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#475548] bg-[#F3F5EE] hover:bg-[#E7EBE0] rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {saving
                      ? 'Đang lưu...'
                      : editingId
                        ? 'Lưu cập nhật'
                        : 'Thêm vào bảng Thu mua'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
