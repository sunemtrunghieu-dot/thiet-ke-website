import {
  AlertTriangle,
  CheckCircle2,
  CopyPlus,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {
  deleteCostSheetById,
  saveCostSheet,
  subscribeCostSheets,
  updateProductPriceOnly,
} from '../services/firestoreStore';
import type {
  CostAdditiveItem,
  CostExtraItem,
  ProcurementFruit,
  Product,
  ProductCostSheet,
  PublicUser,
  Supplier,
} from '../types';
import {
  calculateCostMetrics,
  formatMoneyVnd as formatMoney,
  positiveNum as numVal,
} from '../utils/costing';

interface CostCalculatorManagerProps {
  currentUser: PublicUser;
  products: Product[];
  suppliers: Supplier[];
  procurementFruits?: ProcurementFruit[];
}

interface DraftCostForm {
  id: string | null;
  title: string;
  linkedProductId: string;
  unitLabel: string;
  packageWeightGrams: number;
  freshFruitName: string;
  freshFruitPricePerKg: number;
  conversionRateKg: number;
  additives: CostAdditiveItem[];
  packagingCostPerUnitVnd: number;
  laborCostPerKgOutputVnd: number;
  energyAndOverheadPerKgOutputVnd: number;
  otherCosts: CostExtraItem[];
  taxVatPercent: number;
  taxCorporatePercent: number;
  taxOtherPercent: number;
  targetMarginPercent: number;
  manualSellingPriceText: string;
  notes: string;
}

function makeDefaultForm(): DraftCostForm {
  return {
    id: null,
    title: 'Bảng tính giá thành sản phẩm mới',
    linkedProductId: '',
    unitLabel: 'Túi 250g',
    packageWeightGrams: 250,
    freshFruitName: 'Xoài cát tươi',
    freshFruitPricePerKg: 24000,
    conversionRateKg: 6.5,
    additives: [
      {id: 'add-1', name: 'Đường mía tinh luyện', costPerKgOutputVnd: 12000},
    ],
    packagingCostPerUnitVnd: 5000,
    laborCostPerKgOutputVnd: 25000,
    energyAndOverheadPerKgOutputVnd: 22000,
    otherCosts: [
      {id: 'ext-1', name: 'Vận chuyển & hao hụt', costPerUnitVnd: 2000},
    ],
    taxVatPercent: 8,
    taxCorporatePercent: 20,
    taxOtherPercent: 0,
    targetMarginPercent: 20,
    manualSellingPriceText: '135000',
    notes: '',
  };
}

function sheetToForm(sheet: ProductCostSheet): DraftCostForm {
  return {
    id: sheet.id,
    title: sheet.title,
    linkedProductId: sheet.linkedProductId || '',
    unitLabel: sheet.unitLabel,
    packageWeightGrams: sheet.packageWeightGrams,
    freshFruitName: sheet.freshFruitName,
    freshFruitPricePerKg: sheet.freshFruitPricePerKg,
    conversionRateKg: sheet.conversionRateKg,
    additives: sheet.additives.map((a) => ({...a})),
    packagingCostPerUnitVnd: sheet.packagingCostPerUnitVnd,
    laborCostPerKgOutputVnd: sheet.laborCostPerKgOutputVnd,
    energyAndOverheadPerKgOutputVnd: sheet.energyAndOverheadPerKgOutputVnd,
    otherCosts: sheet.otherCosts.map((o) => ({...o})),
    taxVatPercent: sheet.taxVatPercent,
    taxCorporatePercent: sheet.taxCorporatePercent,
    taxOtherPercent: sheet.taxOtherPercent,
    targetMarginPercent: sheet.targetMarginPercent,
    manualSellingPriceText:
      sheet.manualSellingPriceVnd !== null
        ? String(Math.round(sheet.manualSellingPriceVnd))
        : '',
    notes: sheet.notes,
  };
}

export function CostCalculatorManager({
  currentUser,
  products,
  suppliers,
  procurementFruits = [],
}: CostCalculatorManagerProps) {
  const [sheets, setSheets] = useState<ProductCostSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<DraftCostForm>(makeDefaultForm);
  const [batchQty, setBatchQty] = useState<number>(100);
  const [saving, setSaving] = useState(false);
  const [applyingPrice, setApplyingPrice] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    const unsub = subscribeCostSheets((list) => {
      setSheets(list);
      setLoading(false);
      if (!initializedRef.current && list.length > 0) {
        initializedRef.current = true;
        setForm(sheetToForm(list[0]));
      }
    });
    return () => unsub();
  }, []);

  // Core Cost & Pricing Calculation Engine
  const calc = useMemo(() => {
    const parsedManual = Number(form.manualSellingPriceText);
    const manualSellingPriceVnd =
      form.manualSellingPriceText.trim() !== '' &&
      Number.isFinite(parsedManual) &&
      parsedManual >= 0
        ? parsedManual
        : null;
    return calculateCostMetrics({
      packageWeightGrams: form.packageWeightGrams,
      freshFruitPricePerKg: form.freshFruitPricePerKg,
      conversionRateKg: form.conversionRateKg,
      additives: form.additives,
      packagingCostPerUnitVnd: form.packagingCostPerUnitVnd,
      laborCostPerKgOutputVnd: form.laborCostPerKgOutputVnd,
      energyAndOverheadPerKgOutputVnd: form.energyAndOverheadPerKgOutputVnd,
      otherCosts: form.otherCosts,
      taxVatPercent: form.taxVatPercent,
      taxCorporatePercent: form.taxCorporatePercent,
      taxOtherPercent: form.taxOtherPercent,
      targetMarginPercent: form.targetMarginPercent,
      manualSellingPriceVnd,
    });
  }, [form]);

  const handleSelectLinkedProduct = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) {
      setForm((prev) => ({...prev, linkedProductId: ''}));
      return;
    }
    setForm((prev) => ({
      ...prev,
      linkedProductId: productId,
      title:
        prev.id === null || prev.title === 'Bảng tính giá thành sản phẩm mới'
          ? `${prod.name} (${prod.priceUnit})`
          : prev.title,
      unitLabel: prod.priceUnit || prev.unitLabel,
      freshFruitName:
        prev.id === null ? `${prod.fruitCategory} tươi` : prev.freshFruitName,
    }));
  };

  const handlePickSupplierPrice = (supplierId: string) => {
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup) return;
    setForm((prev) => ({
      ...prev,
      freshFruitName: `${sup.fruitType} (${sup.province})`,
      freshFruitPricePerKg: sup.expectedPriceVnd,
    }));
  };

  const handlePickProcurementPrice = (itemId: string) => {
    const pf = procurementFruits.find((p) => p.id === itemId);
    if (!pf) return;
    setForm((prev) => ({
      ...prev,
      freshFruitName: pf.varietyName,
      freshFruitPricePerKg: pf.purchasePriceVnd,
    }));
  };

  const addAdditive = () => {
    setForm((prev) => ({
      ...prev,
      additives: [
        ...prev.additives,
        {
          id: `add-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: '',
          costPerKgOutputVnd: 0,
        },
      ],
    }));
  };

  const updateAdditive = (
    id: string,
    patch: Partial<Pick<CostAdditiveItem, 'name' | 'costPerKgOutputVnd'>>,
  ) => {
    setForm((prev) => ({
      ...prev,
      additives: prev.additives.map((a) => (a.id === id ? {...a, ...patch} : a)),
    }));
  };

  const removeAdditive = (id: string) => {
    setForm((prev) => ({
      ...prev,
      additives: prev.additives.filter((a) => a.id !== id),
    }));
  };

  const addExtraCost = () => {
    setForm((prev) => ({
      ...prev,
      otherCosts: [
        ...prev.otherCosts,
        {
          id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: '',
          costPerUnitVnd: 0,
        },
      ],
    }));
  };

  const updateExtraCost = (
    id: string,
    patch: Partial<Pick<CostExtraItem, 'name' | 'costPerUnitVnd'>>,
  ) => {
    setForm((prev) => ({
      ...prev,
      otherCosts: prev.otherCosts.map((o) =>
        o.id === id ? {...o, ...patch} : o,
      ),
    }));
  };

  const removeExtraCost = (id: string) => {
    setForm((prev) => ({
      ...prev,
      otherCosts: prev.otherCosts.filter((o) => o.id !== id),
    }));
  };

  const handleSaveSheet = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    if (!form.title.trim()) {
      setErrorMsg('Vui lòng nhập Tên bảng tính / sản phẩm.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        linkedProductId: form.linkedProductId || null,
        unitLabel: form.unitLabel.trim() || `Túi ${form.packageWeightGrams}g`,
        packageWeightGrams: numVal(form.packageWeightGrams) || 250,
        freshFruitName: form.freshFruitName.trim() || 'Trái cây tươi',
        freshFruitPricePerKg: numVal(form.freshFruitPricePerKg),
        conversionRateKg: Math.max(0.1, numVal(form.conversionRateKg) || 1),
        additives: form.additives,
        packagingCostPerUnitVnd: numVal(form.packagingCostPerUnitVnd),
        laborCostPerKgOutputVnd: numVal(form.laborCostPerKgOutputVnd),
        energyAndOverheadPerKgOutputVnd: numVal(
          form.energyAndOverheadPerKgOutputVnd,
        ),
        otherCosts: form.otherCosts,
        taxVatPercent: numVal(form.taxVatPercent),
        taxCorporatePercent: numVal(form.taxCorporatePercent),
        taxOtherPercent: numVal(form.taxOtherPercent),
        targetMarginPercent: numVal(form.targetMarginPercent),
        manualSellingPriceVnd:
          form.manualSellingPriceText.trim() === ''
            ? null
            : Math.max(0, Number(form.manualSellingPriceText) || 0),
        notes: form.notes,
      };
      const isUpdate = Boolean(form.id);
      const saved = await saveCostSheet(payload, form.id, currentUser);
      setForm(sheetToForm(saved));
      setStatusMsg(
        isUpdate
          ? 'Đã cập nhật bảng tính chi phí lên đám mây.'
          : 'Đã lưu bảng tính chi phí mới lên đám mây.',
      );
    } catch {
      setErrorMsg('Không thể lưu bảng tính chi phí lên cơ sở dữ liệu.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSheet = async (id: string) => {
    await deleteCostSheetById(id);
    setConfirmDeleteId(null);
    if (form.id === id) {
      setForm(makeDefaultForm());
    }
  };

  const handleApplyPriceToProduct = async () => {
    if (!form.linkedProductId) return;
    const priceToApply = Math.round(calc.effectivePrice);
    if (!Number.isFinite(priceToApply) || priceToApply < 0) return;
    const linked = products.find((p) => p.id === form.linkedProductId);
    setApplyingPrice(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await updateProductPriceOnly(
        form.linkedProductId,
        priceToApply,
        form.unitLabel.trim() || `Túi ${form.packageWeightGrams}g`,
        currentUser.displayName,
      );
      setStatusMsg(
        `Đã lưu giá nội bộ ${formatMoney(priceToApply)} (${form.unitLabel}) cho sản phẩm "${linked?.name || 'đã chọn'}". Giá ngoài trang công khai vẫn được ẩn.`,
      );
    } catch {
      setErrorMsg('Không thể cập nhật giá sản phẩm lên cơ sở dữ liệu.');
    } finally {
      setApplyingPrice(false);
    }
  };

  const handleCreateNew = () => {
    setForm(makeDefaultForm());
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleDuplicateCurrent = () => {
    setForm((prev) => ({
      ...prev,
      id: null,
      title: `${prev.title} (Bản sao)`,
    }));
    setStatusMsg('Đã nhân bản số liệu sang bảng tính mới. Nhấn "Lưu bảng tính" để lưu.');
  };

  const qty = Math.max(1, numVal(batchQty));
  const isLoss = calc.netProfitPerUnit < 0;
  const isBelowTarget =
    !isLoss && calc.netMarginOnExVatPercent < numVal(form.targetMarginPercent);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Tính giá thành sản xuất &amp; Định giá sản phẩm nội bộ
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Tự nhập giá trái cây tươi, phụ gia, nhân công, bao bì và các mức thuế
            để tính giá vốn và ra lệnh mức giá bán cho từng sản phẩm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDuplicateCurrent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CopyPlus className="w-4 h-4" aria-hidden="true" />
            <span>Nhân bản bảng đang mở</span>
          </button>
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tạo bảng tính mới</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[#F2F7EA] border border-[#CFE0B8] text-sm text-[#244725] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#315C32]" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main 2-Column Costing Workspace */}
      <form
        onSubmit={handleSaveSheet}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left Column: All Editable Cost & Tax Inputs */}
        <div className="lg:col-span-7 bg-white border border-[#E5E8E0] rounded-xl divide-y divide-[#EEF0EA]">
          {/* 1. Product & Pack Specs */}
          <div className="p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              1. Sản phẩm &amp; Quy cách đóng gói
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Tên bảng tính / Sản phẩm *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({...form, title: e.target.value})}
                  placeholder="VD: Xoài sấy dẻo nguyên bản (Túi 250g)"
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Liên kết sản phẩm trong danh mục (tùy chọn)
                </label>
                <select
                  value={form.linkedProductId}
                  onChange={(e) => handleSelectLinkedProduct(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                >
                  <option value="">-- Không liên kết (Tính tự do) --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Trọng lượng 1 SP (gram)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={form.packageWeightGrams}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        packageWeightGrams: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    Tên quy cách bán
                  </label>
                  <input
                    type="text"
                    value={form.unitLabel}
                    onChange={(e) => setForm({...form, unitLabel: e.target.value})}
                    placeholder="Túi 250g"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Fresh Fruit Raw Material */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#1A261B]">
                2. Nguyên liệu trái cây tươi &amp; Định mức sấy
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                {procurementFruits.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handlePickProcurementPrice(e.target.value);
                      }
                    }}
                    aria-label="Lấy nhanh giá từ bảng Thu mua"
                    className="px-2.5 py-1.5 text-xs border border-[#CFE0B8] rounded-lg bg-[#F2F7EA] text-[#315C32] font-medium"
                  >
                    <option value="">Lấy giá từ Bảng Thu mua...</option>
                    {procurementFruits.map((pf) => (
                      <option key={pf.id} value={pf.id}>
                        {pf.fruitGroup} · {pf.varietyName} ({formatMoney(pf.purchasePriceVnd)}/{pf.unit})
                      </option>
                    ))}
                  </select>
                )}
                {suppliers.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) handlePickSupplierPrice(e.target.value);
                    }}
                    aria-label="Lấy nhanh giá trái cây từ nhà cung cấp"
                    className="px-2.5 py-1.5 text-xs border border-[#D8DFCE] rounded-lg bg-[#FAFBF7] text-[#315C32]"
                  >
                    <option value="">Lấy giá từ Nhà cung cấp...</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fruitType} · {s.province} ({formatMoney(s.expectedPriceVnd)}/kg)
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Loại trái cây tươi
                </label>
                <input
                  type="text"
                  value={form.freshFruitName}
                  onChange={(e) => setForm({...form, freshFruitName: e.target.value})}
                  placeholder="Xoài cát tươi"
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Giá trái cây tươi (VNĐ/kg)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={form.freshFruitPricePerKg}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      freshFruitPricePerKg: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Định mức (kg tươi → 1kg sấy)
                </label>
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={form.conversionRateKg}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      conversionRateKg: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#556457] tabular-nums">
              <span>Tỷ lệ thu hồi: {calc.yieldPercent.toFixed(1)}%</span>
              <span aria-hidden="true">·</span>
              <span>
                Tiền trái cây / 1 kg sấy: {formatMoney(calc.fruitPerKgOutput)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#315C32]">
                Cho 1 {form.unitLabel || 'sản phẩm'}: {formatMoney(calc.fruitPerUnit)}
              </span>
            </div>
          </div>

          {/* 3. Dynamic Additives List */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A261B]">
                  3. Chi phí phụ gia (tính trên 1 kg thành phẩm)
                </h3>
                <p className="text-xs text-[#647366]">
                  Đường mía, muối ớt, mật ong, chất bảo quản tự nhiên, hương liệu...
                </p>
              </div>
              <button
                type="button"
                onClick={addAdditive}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thêm phụ gia</span>
              </button>
            </div>

            {form.additives.length === 0 ? (
              <p className="text-xs text-[#647366]">
                Chưa có phụ gia nào. Nhấn &ldquo;Thêm phụ gia&rdquo; nếu sản phẩm
                có tẩm ướp gia vị hoặc đường.
              </p>
            ) : (
              <div className="space-y-2.5">
                {form.additives.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2.5 items-center"
                  >
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateAdditive(item.id, {name: e.target.value})
                      }
                      placeholder="Tên phụ gia (vd: Đường, Muối ớt)"
                      className="col-span-6 sm:col-span-6 px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                    />
                    <div className="col-span-4 sm:col-span-4 relative">
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={item.costPerKgOutputVnd}
                        onChange={(e) =>
                          updateAdditive(item.id, {
                            costPerKgOutputVnd: Number(e.target.value) || 0,
                          })
                        }
                        aria-label="Chi phí phụ gia VNĐ trên 1 kg thành phẩm"
                        className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                      />
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-2">
                      <span className="hidden sm:inline text-xs text-[#647366] tabular-nums">
                        {formatMoney(
                          numVal(item.costPerKgOutputVnd) * calc.unitWeightKg,
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAdditive(item.id)}
                        title="Xóa phụ gia"
                        className="p-2 text-[#647366] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="text-xs text-[#556457] tabular-nums">
              Tổng phụ gia / 1 kg sấy: {formatMoney(calc.additivesPerKgOutput)} · Cho
              1 {form.unitLabel || 'sản phẩm'}:{' '}
              <span className="font-semibold text-[#315C32]">
                {formatMoney(calc.additivesPerUnit)}
              </span>
            </div>
          </div>

          {/* 4. Processing, Packaging & Other Costs */}
          <div className="p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              4. Chi phí chế biến, bao bì &amp; chi phí khác
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Nhân công (VNĐ / 1 kg sấy)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.laborCostPerKgOutputVnd}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      laborCostPerKgOutputVnd: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Điện sấy &amp; xưởng (VNĐ / 1 kg sấy)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.energyAndOverheadPerKgOutputVnd}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      energyAndOverheadPerKgOutputVnd:
                        Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Bao bì &amp; tem nhãn (VNĐ / 1 SP)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={form.packagingCostPerUnitVnd}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      packagingCostPerUnitVnd: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#334134]">
                  Chi phí phát sinh theo 1 sản phẩm (vận chuyển, hộp quà, phí sàn...)
                </span>
                <button
                  type="button"
                  onClick={addExtraCost}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thêm chi phí</span>
                </button>
              </div>

              {form.otherCosts.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateExtraCost(item.id, {name: e.target.value})
                    }
                    placeholder="Tên chi phí (vd: Giao hàng, Chiết khấu)"
                    className="col-span-7 px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={item.costPerUnitVnd}
                    onChange={(e) =>
                      updateExtraCost(item.id, {
                        costPerUnitVnd: Number(e.target.value) || 0,
                      })
                    }
                    className="col-span-4 px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                  />
                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeExtraCost(item.id)}
                      title="Xóa chi phí"
                      className="p-2 text-[#647366] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Taxes & Target Margin */}
          <div className="p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              5. Thuế suất &amp; Mức lợi nhuận kỳ vọng (%)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Thuế GTGT / VAT (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={form.taxVatPercent}
                  onChange={(e) =>
                    setForm({...form, taxVatPercent: Number(e.target.value) || 0})
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Thuế TNDN (% lãi)
                </label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  step={0.5}
                  value={form.taxCorporatePercent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      taxCorporatePercent: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Thuế / Phí khác (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  step={0.5}
                  value={form.taxOtherPercent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      taxOtherPercent: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Biên lãi mục tiêu (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  step={1}
                  value={form.targetMarginPercent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      targetMarginPercent: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Ghi chú công thức / lô sản xuất
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({...form, notes: e.target.value})}
                placeholder="Ghi chú riêng cho nhân sự nội bộ (VD: Giá áp dụng cho lô hàng tháng 12, bao bì túi zip kraft...)"
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live Breakdown & User-Typed Selling Price Command */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
          {/* Summary & Price Command Panel */}
          <div className="bg-white border border-[#E5E8E0] rounded-xl p-5 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-medium text-[#556457]">
                Đơn vị tính: {form.unitLabel || `Túi ${form.packageWeightGrams}g`} ·{' '}
                {form.packageWeightGrams}g thành phẩm
              </div>
              <h3 className="font-display text-xl font-bold text-[#1A261B] mt-1">
                Bảng tổng hợp giá thành &amp; Quyết định giá
              </h3>
            </div>

            {/* Cost Breakdown Per 1 Product */}
            <div className="divide-y divide-[#EEF0EA] text-sm border-y border-[#EEF0EA]">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">Trái cây tươi ({form.freshFruitName})</span>
                <span className="font-mono font-medium text-[#1A261B] tabular-nums">
                  {formatMoney(calc.fruitPerUnit)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">
                  Phụ gia ({form.additives.length} loại)
                </span>
                <span className="font-mono font-medium text-[#1A261B] tabular-nums">
                  {formatMoney(calc.additivesPerUnit)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">Nhân công &amp; điện sấy xưởng</span>
                <span className="font-mono font-medium text-[#1A261B] tabular-nums">
                  {formatMoney(calc.processingPerUnit)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">Bao bì &amp; chi phí khác</span>
                <span className="font-mono font-medium text-[#1A261B] tabular-nums">
                  {formatMoney(calc.packagingPerUnit + calc.extraPerUnit)}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4 font-semibold">
                <span className="text-[#1A261B]">
                  Tổng giá vốn 1 {form.unitLabel || 'sản phẩm'}
                </span>
                <span className="font-mono text-base text-[#1A261B] tabular-nums">
                  {formatMoney(calc.baseCostPerUnit)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#556457] tabular-nums">
              <span>Quy đổi giá vốn 1 kg thành phẩm:</span>
              <span className="font-mono font-semibold text-[#315C32]">
                {formatMoney(calc.baseCostPerKgOutput)} / kg
              </span>
            </div>

            {/* Reference Prices */}
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0]">
              <div>
                <div className="text-xs text-[#556457]">Điểm hòa vốn (gồm VAT)</div>
                <div className="font-mono font-bold text-sm text-[#1A261B] tabular-nums mt-0.5">
                  {formatMoney(calc.breakevenPrice)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#556457]">
                  Giá đề xuất (lãi {form.targetMarginPercent}%)
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-bold text-sm text-[#315C32] tabular-nums">
                    {calc.suggestedPrice !== null
                      ? formatMoney(calc.suggestedPrice)
                      : 'Vượt ngưỡng %'}
                  </span>
                </div>
              </div>
            </div>

            {/* User-Typed Final Selling Price Command */}
            <div className="p-4 rounded-xl bg-[#F4F8EE] border border-[#C9DEB0] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="manual-selling-price"
                  className="text-xs font-bold text-[#244725]"
                >
                  LỆNH GIÁ BÁN 1 SẢN PHẨM DO BẠN TỰ GÕ (VNĐ)
                </label>
                {calc.suggestedPrice !== null && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        manualSellingPriceText: String(
                          Math.round(calc.suggestedPrice || 0),
                        ),
                      })
                    }
                    className="text-xs font-semibold text-[#315C32] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Lấy giá đề xuất
                  </button>
                )}
              </div>

              <input
                id="manual-selling-price"
                type="number"
                min={0}
                step={1000}
                value={form.manualSellingPriceText}
                onChange={(e) =>
                  setForm({...form, manualSellingPriceText: e.target.value})
                }
                placeholder="Nhập giá bán mong muốn (VD: 135000)"
                className="w-full px-3.5 py-2.5 text-lg font-mono font-bold text-[#1A261B] bg-white border border-[#8DBF45] rounded-lg tabular-nums"
              />

              <div className="space-y-1.5 text-xs pt-1">
                <div className="flex justify-between text-[#415042] tabular-nums">
                  <span>Doanh thu trước VAT:</span>
                  <span className="font-mono">{formatMoney(calc.revenueExVat)}</span>
                </div>
                <div className="flex justify-between text-[#415042] tabular-nums">
                  <span>Thuế GTGT / VAT ({form.taxVatPercent}%):</span>
                  <span className="font-mono">{formatMoney(calc.vatAmount)}</span>
                </div>
                {calc.otherTaxAmount > 0 && (
                  <div className="flex justify-between text-[#415042] tabular-nums">
                    <span>Thuế / Phí khác ({form.taxOtherPercent}%):</span>
                    <span className="font-mono">
                      {formatMoney(calc.otherTaxAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#415042] tabular-nums">
                  <span>Thuế TNDN dự tính ({form.taxCorporatePercent}% lãi):</span>
                  <span className="font-mono">{formatMoney(calc.corpTaxAmount)}</span>
                </div>
                <div className="flex justify-between font-semibold text-[#1A261B] pt-1 border-t border-[#DCE8C8] tabular-nums">
                  <span>Tổng thuế phải nộp / 1 SP:</span>
                  <span className="font-mono">{formatMoney(calc.totalTaxAmount)}</span>
                </div>
              </div>

              <div
                className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                  isLoss
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : isBelowTarget
                      ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                      : 'bg-white border-[#C9DEB0] text-[#1A261B]'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">
                    {isLoss
                      ? 'Cảnh báo: Giá đang thấp hơn điểm hòa vốn'
                      : isBelowTarget
                        ? 'Có lãi (thấp hơn mục tiêu kỳ vọng)'
                        : 'Lợi nhuận ròng thực nhận / 1 SP'}
                  </div>
                  <div className="text-xs opacity-85 tabular-nums">
                    Biên lãi ròng: {calc.netMarginOnExVatPercent.toFixed(1)}% trên doanh thu chưa VAT
                  </div>
                </div>
                <div className="font-mono font-bold text-base tabular-nums whitespace-nowrap">
                  {formatMoney(calc.netProfitPerUnit)}
                </div>
              </div>
            </div>

            {/* Batch Projection */}
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="batch-qty"
                  className="text-xs font-semibold text-[#334134]"
                >
                  Ước tính nhanh theo số lượng sản phẩm:
                </label>
                <input
                  id="batch-qty"
                  type="number"
                  min={1}
                  step={10}
                  value={batchQty}
                  onChange={(e) => setBatchQty(Number(e.target.value) || 1)}
                  className="w-24 px-2.5 py-1 text-xs font-mono font-semibold text-right bg-white border border-[#D8DFCE] rounded-lg tabular-nums"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#556457]">Doanh thu:</span>
                  <span className="font-mono font-medium">
                    {formatMoney(calc.effectivePrice * qty)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#556457]">Tổng vốn:</span>
                  <span className="font-mono font-medium">
                    {formatMoney(calc.baseCostPerUnit * qty)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#556457]">Tổng thuế:</span>
                  <span className="font-mono font-medium">
                    {formatMoney(calc.totalTaxAmount * qty)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#315C32] font-semibold">Lãi ròng:</span>
                  <span className="font-mono font-bold text-[#315C32]">
                    {formatMoney(calc.netProfitPerUnit * qty)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Đang lưu...'
                    : form.id
                      ? 'Cập nhật bảng tính chi phí'
                      : 'Lưu bảng tính chi phí'}
                </span>
              </button>

              {form.linkedProductId && (
                <button
                  type="button"
                  disabled={applyingPrice}
                  onClick={handleApplyPriceToProduct}
                  className="w-full px-4 py-2.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg cursor-pointer"
                >
                  {applyingPrice
                    ? 'Đang cập nhật giá...'
                    : `Áp dụng giá ${formatMoney(calc.effectivePrice)} vào Sản phẩm nội bộ`}
                </button>
              )}
            </div>
          </div>
        </div>
      </form>

      {/* Saved Cost Sheets Table */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E8E0] flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              Các bảng tính chi phí đã lưu ({sheets.length})
            </h3>
            <p className="text-xs text-[#647366]">
              Nhấn vào từng dòng để mở lại công thức, chỉnh sửa giá nguyên liệu
              hoặc thay đổi lệnh giá bán.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-[#5E6E60]">
            Đang tải danh sách bảng tính chi phí...
          </div>
        ) : sheets.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5E6E60]">
            Chưa có bảng tính nào được lưu. Nhập số liệu ở biểu mẫu phía trên và
            nhấn &ldquo;Lưu bảng tính chi phí&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                  <th className="py-3 px-4">Sản phẩm / Bảng tính</th>
                  <th className="py-3 px-3">Trái cây &amp; Định mức</th>
                  <th className="py-3 px-3 text-right">Thuế VAT / TNDN</th>
                  <th className="py-3 px-3 text-right">Giá bán đã đặt</th>
                  <th className="py-3 px-3">Cập nhật</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0EA] text-sm">
                {sheets.map((s) => {
                  const isActive = form.id === s.id;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => {
                        setForm(sheetToForm(s));
                        setStatusMsg('');
                        setErrorMsg('');
                      }}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-[#F4F8EE]' : 'hover:bg-[#FAFBF7]'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#1A261B]">{s.title}</div>
                        <div className="text-xs text-[#647366]">
                          {s.unitLabel} · {s.packageWeightGrams}g · {s.additives.length} phụ gia
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#415042] tabular-nums">
                        <div>{s.freshFruitName}</div>
                        <div className="text-[#647366]">
                          {formatMoney(s.freshFruitPricePerKg)}/kg · {s.conversionRateKg} kg → 1 kg
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right text-xs font-mono text-[#415042] tabular-nums whitespace-nowrap">
                        {s.taxVatPercent}% / {s.taxCorporatePercent}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-[#315C32] tabular-nums whitespace-nowrap">
                        {s.manualSellingPriceVnd !== null
                          ? formatMoney(s.manualSellingPriceVnd)
                          : 'Theo giá đề xuất'}
                      </td>
                      <td className="py-3 px-3 text-xs text-[#647366] whitespace-nowrap tabular-nums">
                        {new Date(s.updatedAt).toLocaleDateString('vi-VN')} · {s.updatedBy}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {confirmDeleteId === s.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteSheet(s.id)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded cursor-pointer"
                            >
                              Xác nhận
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
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(s.id)}
                            title="Xóa bảng tính"
                            className="p-2 text-[#475548] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
