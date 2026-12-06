import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Pencil,
  Plus,
  Save,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  deleteSalesQuoteById,
  saveSalesQuote,
  subscribeCostSheets,
  subscribeSalesQuotes,
} from '../services/firestoreStore';
import type {
  CompanyInfo,
  ProductCostSheet,
  PublicUser,
  SalesQuote,
  SalesQuoteItem,
  SalesQuoteStatus,
} from '../types';
import {
  evaluatePriceAgainstCost,
  formatMoneyVnd,
  sheetToMetrics,
} from '../utils/costing';

interface SalesQuoteManagerProps {
  currentUser: PublicUser;
  company: CompanyInfo;
  onJumpToCosting?: () => void;
  canAccessCosting?: boolean;
}

interface DraftQuoteLine {
  lineId: string;
  costSheetId: string;
  quantity: number;
  quotedPriceText: string;
}

const QUOTE_STATUSES: SalesQuoteStatus[] = [
  'Nháp',
  'Đã gửi khách',
  'Chốt đơn',
  'Hủy',
];

function generateQuoteCode(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
  return `BG-${y}${m}${d}-${suffix}`;
}

export function SalesQuoteManager({
  currentUser,
  company,
  onJumpToCosting,
  canAccessCosting = false,
}: SalesQuoteManagerProps) {
  const [costSheets, setCostSheets] = useState<ProductCostSheet[]>([]);
  const [quotes, setQuotes] = useState<SalesQuote[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Customer Quote Builder State
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [quoteCode, setQuoteCode] = useState<string>(generateQuoteCode);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [status, setStatus] = useState<SalesQuoteStatus>('Nháp');
  const [notes, setNotes] = useState(
    'Báo giá có hiệu lực 07 ngày. Hỗ trợ đóng gói theo quy cách sỉ/OEM theo yêu cầu.',
  );
  const [lines, setLines] = useState<DraftQuoteLine[]>([]);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const unsubSheets = subscribeCostSheets((list) => {
      setCostSheets(list);
      setLoading(false);
      setLines((prev) => {
        if (prev.length > 0 || list.length === 0) return prev;
        const first = list[0];
        const m = sheetToMetrics(first);
        return [
          {
            lineId: `line-${Date.now()}`,
            costSheetId: first.id,
            quantity: 50,
            quotedPriceText: String(Math.round(m.effectivePrice)),
          },
        ];
      });
    });
    const unsubQuotes = subscribeSalesQuotes((list) => {
      setQuotes(list);
    });
    return () => {
      unsubSheets();
      unsubQuotes();
    };
  }, []);

  // Precompute metrics for every cost sheet from "Tính giá thành & Định giá"
  const sheetCatalog = useMemo(() => {
    return costSheets.map((sheet) => ({
      sheet,
      metrics: sheetToMetrics(sheet),
    }));
  }, [costSheets]);

  // Live Line & Total Quote Profit Analysis
  const evaluatedLines = useMemo(() => {
    return lines.map((line) => {
      const sheet = costSheets.find((s) => s.id === line.costSheetId) || null;
      if (!sheet) {
        return {
          line,
          sheet: null,
          baseMetrics: null,
          quotedPrice: 0,
          qty: Math.max(1, Number(line.quantity) || 1),
          lineRevenue: 0,
          lineCost: 0,
          lineTax: 0,
          lineProfit: 0,
          evalAtQuoted: null,
          isBelowBreakeven: false,
          isBelowTarget: false,
        };
      }
      const baseMetrics = sheetToMetrics(sheet);
      const parsed = Number(line.quotedPriceText);
      const quotedPrice =
        line.quotedPriceText.trim() !== '' && Number.isFinite(parsed) && parsed >= 0
          ? parsed
          : baseMetrics.effectivePrice;
      const evalAtQuoted = evaluatePriceAgainstCost(
        sheet,
        baseMetrics.baseCostPerUnit,
        quotedPrice,
      );
      const qty = Math.max(1, Math.round(Number(line.quantity) || 1));
      const lineRevenue = quotedPrice * qty;
      const lineCost = baseMetrics.baseCostPerUnit * qty;
      const lineTax = evalAtQuoted.totalTaxAmount * qty;
      const lineProfit = evalAtQuoted.netProfitPerUnit * qty;

      return {
        line,
        sheet,
        baseMetrics,
        quotedPrice,
        qty,
        lineRevenue,
        lineCost,
        lineTax,
        lineProfit,
        evalAtQuoted,
        isBelowBreakeven: quotedPrice < baseMetrics.breakevenPrice - 0.5,
        isBelowTarget:
          quotedPrice >= baseMetrics.breakevenPrice - 0.5 &&
          evalAtQuoted.netMarginOnExVatPercent < sheet.targetMarginPercent,
      };
    });
  }, [costSheets, lines]);

  const totals = useMemo(() => {
    let totalRevenueVnd = 0;
    let totalRevenueExVatVnd = 0;
    let totalCostVnd = 0;
    let totalTaxVnd = 0;
    let totalNetProfitVnd = 0;
    let hasLossLine = false;

    evaluatedLines.forEach((row) => {
      if (!row.sheet || !row.evalAtQuoted) return;
      totalRevenueVnd += row.lineRevenue;
      totalRevenueExVatVnd += row.evalAtQuoted.revenueExVat * row.qty;
      totalCostVnd += row.lineCost;
      totalTaxVnd += row.lineTax;
      totalNetProfitVnd += row.lineProfit;
      if (row.isBelowBreakeven || row.evalAtQuoted.netProfitPerUnit < 0) {
        hasLossLine = true;
      }
    });

    const overallMarginOnExVatPercent =
      totalRevenueExVatVnd > 0
        ? (totalNetProfitVnd / totalRevenueExVatVnd) * 100
        : 0;
    const overallMarginOnSellingPercent =
      totalRevenueVnd > 0 ? (totalNetProfitVnd / totalRevenueVnd) * 100 : 0;
    const overallRoiOnCostPercent =
      totalCostVnd > 0 ? (totalNetProfitVnd / totalCostVnd) * 100 : 0;

    return {
      totalRevenueVnd,
      totalRevenueExVatVnd,
      totalCostVnd,
      totalTaxVnd,
      totalNetProfitVnd,
      overallMarginOnExVatPercent,
      overallMarginOnSellingPercent,
      overallRoiOnCostPercent,
      hasLossLine,
    };
  }, [evaluatedLines]);

  const handleAddLineFromSheet = (sheet: ProductCostSheet) => {
    const metrics = sheetToMetrics(sheet);
    setLines((prev) => [
      ...prev,
      {
        lineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        costSheetId: sheet.id,
        quantity: 50,
        quotedPriceText: String(Math.round(metrics.effectivePrice)),
      },
    ]);
    setStatusMsg(
      `Đã thêm "${sheet.title}" vào bảng báo giá khách hàng bên dưới.`,
    );
  };

  const handleUpdateLine = (
    lineId: string,
    patch: Partial<DraftQuoteLine>,
  ) => {
    setLines((prev) =>
      prev.map((l) => (l.lineId === lineId ? {...l, ...patch} : l)),
    );
  };

  const handleChangeLineSheet = (lineId: string, newSheetId: string) => {
    const sheet = costSheets.find((s) => s.id === newSheetId);
    if (!sheet) return;
    const m = sheetToMetrics(sheet);
    handleUpdateLine(lineId, {
      costSheetId: sheet.id,
      quotedPriceText: String(Math.round(m.effectivePrice)),
    });
  };

  const handleRemoveLine = (lineId: string) => {
    setLines((prev) => prev.filter((l) => l.lineId !== lineId));
  };

  const handleResetNewQuote = () => {
    setEditingQuoteId(null);
    setQuoteCode(generateQuoteCode());
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setStatus('Nháp');
    setNotes(
      'Báo giá có hiệu lực 07 ngày. Hỗ trợ đóng gói theo quy cách sỉ/OEM theo yêu cầu.',
    );
    if (costSheets.length > 0) {
      const first = costSheets[0];
      const m = sheetToMetrics(first);
      setLines([
        {
          lineId: `line-${Date.now()}`,
          costSheetId: first.id,
          quantity: 50,
          quotedPriceText: String(Math.round(m.effectivePrice)),
        },
      ]);
    } else {
      setLines([]);
    }
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    if (!customerName.trim()) {
      setErrorMsg('Vui lòng nhập Tên khách hàng / Công ty nhận báo giá.');
      return;
    }
    const validRows = evaluatedLines.filter((r) => r.sheet && r.evalAtQuoted);
    if (validRows.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 sản phẩm vào bảng báo giá.');
      return;
    }

    const itemsPayload: SalesQuoteItem[] = validRows.map((r) => ({
      costSheetId: r.sheet!.id,
      productTitle: r.sheet!.title,
      unitLabel: r.sheet!.unitLabel,
      quantity: r.qty,
      costPerUnitVnd: Math.round(r.baseMetrics!.baseCostPerUnit),
      breakevenPriceVnd: Math.round(r.baseMetrics!.breakevenPrice),
      quotedPriceVnd: Math.round(r.quotedPrice),
      netProfitPerUnitVnd: Math.round(r.evalAtQuoted!.netProfitPerUnit),
      netMarginPercent: Number(
        r.evalAtQuoted!.netMarginOnExVatPercent.toFixed(2),
      ),
    }));

    setSaving(true);
    try {
      const saved = await saveSalesQuote(
        {
          quoteCode: quoteCode.trim() || generateQuoteCode(),
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          status,
          items: itemsPayload,
          totalRevenueVnd: totals.totalRevenueVnd,
          totalCostVnd: totals.totalCostVnd,
          totalNetProfitVnd: totals.totalNetProfitVnd,
          overallMarginPercent: totals.overallMarginOnExVatPercent,
          notes,
        },
        editingQuoteId,
        currentUser,
      );
      setEditingQuoteId(saved.id);
      setQuoteCode(saved.quoteCode);
      setStatusMsg(
        editingQuoteId
          ? `Đã cập nhật báo giá ${saved.quoteCode} lên cơ sở dữ liệu đám mây.`
          : `Đã lưu báo giá ${saved.quoteCode} cho khách "${saved.customerName}" lên đám mây.`,
      );
    } catch {
      setErrorMsg('Không thể lưu báo giá lúc này. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadQuoteForEdit = (q: SalesQuote) => {
    setEditingQuoteId(q.id);
    setQuoteCode(q.quoteCode);
    setCustomerName(q.customerName);
    setCustomerPhone(q.customerPhone);
    setCustomerEmail(q.customerEmail);
    setStatus(q.status);
    setNotes(q.notes);
    setLines(
      q.items.map((it, idx) => ({
        lineId: `loaded-${idx}-${Date.now()}`,
        costSheetId: it.costSheetId,
        quantity: it.quantity,
        quotedPriceText: String(Math.round(it.quotedPriceVnd)),
      })),
    );
    setStatusMsg(`Đang mở chỉnh sửa báo giá ${q.quoteCode}.`);
    setErrorMsg('');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const buildCustomerQuoteText = (
    qCode: string,
    custName: string,
    itemsList: Array<{
      productTitle: string;
      unitLabel: string;
      quantity: number;
      quotedPriceVnd: number;
    }>,
    totalVal: number,
    noteText: string,
  ) => {
    const linesText = itemsList
      .map(
        (it, i) =>
          `${i + 1}. ${it.productTitle} (${it.unitLabel}): ${it.quantity.toLocaleString('vi-VN')} x ${formatMoneyVnd(it.quotedPriceVnd)} = ${formatMoneyVnd(it.quantity * it.quotedPriceVnd)}`,
      )
      .join('\n');

    return [
      `BẢNG BÁO GIÁ SẢN PHẨM - ${company.companyName.toUpperCase()}`,
      `Mã báo giá: ${qCode}`,
      `Kính gửi: ${custName || 'Quý Khách Hàng'}`,
      ``,
      `Chi tiết sản phẩm:`,
      linesText,
      ``,
      `Tổng cộng (đã bao gồm VAT): ${formatMoneyVnd(totalVal)}`,
      noteText ? `Ghi chú: ${noteText}` : '',
      ``,
      `Liên hệ đặt hàng & tư vấn: ${company.phone} (Zalo: ${company.zalo})`,
      `Email: ${company.email}`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');
  };

  const handleCopyDraftQuote = async () => {
    const validRows = evaluatedLines.filter((r) => r.sheet);
    if (validRows.length === 0) return;
    const text = buildCustomerQuoteText(
      quoteCode,
      customerName,
      validRows.map((r) => ({
        productTitle: r.sheet!.title,
        unitLabel: r.sheet!.unitLabel,
        quantity: r.qty,
        quotedPriceVnd: r.quotedPrice,
      })),
      totals.totalRevenueVnd,
      notes,
    );
    await navigator.clipboard.writeText(text);
    setCopiedId('draft');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleCopySavedQuote = async (q: SalesQuote) => {
    const text = buildCustomerQuoteText(
      q.quoteCode,
      q.customerName,
      q.items,
      q.totalRevenueVnd,
      q.notes,
    );
    await navigator.clipboard.writeText(text);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDeleteQuote = async (id: string) => {
    await deleteSalesQuoteById(id);
    setConfirmDeleteId(null);
    if (editingQuoteId === id) {
      handleResetNewQuote();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Sales · Báo giá khách hàng &amp; Kiểm soát lợi nhuận
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            Tự động đồng bộ giá thành sản xuất và điểm hòa vốn từ mục{' '}
            <span className="font-semibold">Tính giá thành &amp; Định giá</span>{' '}
            để tính chính xác lợi nhuận (%) khi chào giá cho khách.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canAccessCosting && onJumpToCosting && (
            <button
              type="button"
              onClick={onJumpToCosting}
              className="px-3.5 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg whitespace-nowrap cursor-pointer"
            >
              Mở mục Tính giá thành
            </button>
          )}
          <button
            type="button"
            onClick={handleResetNewQuote}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tạo báo giá mới</span>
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

      {/* 1. Reference Cost & Breakeven Table from Costing */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E8E0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              1. Bảng giá thành, Điểm hòa vốn &amp; Định giá đang có
            </h3>
            <p className="text-xs text-[#556457]">
              Số liệu tự động cập nhật khi bộ phận sản xuất / tài chính nhập ở
              mục Tính giá thành &amp; Định giá.
            </p>
          </div>
          <span className="text-xs font-medium text-[#315C32] bg-[#F2F7EA] px-3 py-1 rounded-md whitespace-nowrap">
            {sheetCatalog.length} bảng giá sản phẩm
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-[#5E6E60]">
            Đang tải dữ liệu giá thành từ đám mây...
          </div>
        ) : sheetCatalog.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5E6E60]">
            Chưa có bảng tính giá thành nào. Vui lòng nhập công thức sản phẩm ở
            mục &ldquo;Tính giá thành &amp; Định giá&rdquo; trước.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                  <th className="py-3 px-4">Sản phẩm &amp; Quy cách</th>
                  <th className="py-3 px-3 text-right">Giá thành (Giá vốn)</th>
                  <th className="py-3 px-3 text-right">Điểm hòa vốn (gồm VAT)</th>
                  <th className="py-3 px-3 text-right">Giá bán đã định</th>
                  <th className="py-3 px-3 text-right">Lợi nhuận ròng / SP</th>
                  <th className="py-3 px-3 text-right">Lợi nhuận %</th>
                  <th className="py-3 px-4 text-right">Báo giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0EA] text-sm">
                {sheetCatalog.map(({sheet, metrics}) => {
                  const isLoss = metrics.netProfitPerUnit < 0;
                  return (
                    <tr key={sheet.id} className="hover:bg-[#FAFBF7]">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#1A261B]">
                          {sheet.title}
                        </div>
                        <div className="text-xs text-[#647366]">
                          {sheet.unitLabel} ({sheet.packageWeightGrams}g) · VAT{' '}
                          {sheet.taxVatPercent}%
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <div className="font-medium text-[#1A261B]">
                          {formatMoneyVnd(metrics.baseCostPerUnit)}
                        </div>
                        <div className="text-xs text-[#647366]">
                          {formatMoneyVnd(metrics.baseCostPerKgOutput)}/kg
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-[#92400E] tabular-nums">
                        {formatMoneyVnd(metrics.breakevenPrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-[#315C32] tabular-nums">
                        {formatMoneyVnd(metrics.effectivePrice)}
                        <div className="text-[11px] font-sans font-normal text-[#647366]">
                          {metrics.hasManual ? 'Giá lệnh nhập' : 'Giá đề xuất'}
                        </div>
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-semibold tabular-nums ${
                          isLoss ? 'text-[#DC2626]' : 'text-[#1A261B]'
                        }`}
                      >
                        {formatMoneyVnd(metrics.netProfitPerUnit)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <div
                          className={`font-bold ${
                            isLoss ? 'text-[#DC2626]' : 'text-[#315C32]'
                          }`}
                        >
                          {metrics.netMarginOnExVatPercent.toFixed(1)}%
                        </div>
                        <div className="text-[11px] font-sans text-[#647366]">
                          {metrics.netMarginOnSellingPercent.toFixed(1)}% giá bán
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleAddLineFromSheet(sheet)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Đưa vào báo giá</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. Customer Quote Builder & Live Profit Analyzer */}
      <form
        onSubmit={handleSaveQuote}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Customer Info + Quote Line Items */}
        <div className="lg:col-span-7 space-y-5">
          {/* Customer Details Card */}
          <div className="bg-white border border-[#E5E8E0] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#1A261B]">
                2. Lập Báo Giá Cho Khách Hàng
              </h3>
              <span className="text-xs font-mono text-[#315C32] bg-[#F2F7EA] px-2.5 py-1 rounded-md">
                {editingQuoteId ? 'Đang sửa báo giá' : 'Báo giá mới'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Tên khách hàng / Công ty *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="VD: Siêu thị Nông Sản Xanh / Anh Minh"
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Số điện thoại / Zalo
                </label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Mã báo giá
                </label>
                <input
                  type="text"
                  value={quoteCode}
                  onChange={(e) => setQuoteCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D8DFCE] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Trạng thái báo giá
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SalesQuoteStatus)}
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                >
                  {QUOTE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  Email khách hàng (tùy chọn)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="khachhang@congty.vn"
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Quote Line Items Card */}
          <div className="bg-white border border-[#E5E8E0] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A261B]">
                  Sản phẩm báo giá &amp; Điều chỉnh giá bán
                </h3>
                <p className="text-xs text-[#556457]">
                  Nhập giá chào bán thực tế cho khách để kiểm tra ngay còn lãi
                  hay lỗ so với điểm hòa vốn.
                </p>
              </div>
              {costSheets.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleAddLineFromSheet(costSheets[0])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thêm dòng SP</span>
                </button>
              )}
            </div>

            {evaluatedLines.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#FAFBF7] border border-dashed border-[#D8DFCE] text-center text-xs text-[#556457]">
                Nhấn &ldquo;+ Đưa vào báo giá&rdquo; ở bảng giá thành phía trên để
                thêm sản phẩm cho khách hàng.
              </div>
            ) : (
              <div className="space-y-4">
                {evaluatedLines.map((row, idx) => {
                  const {
                    line,
                    sheet,
                    baseMetrics,
                    quotedPrice,
                    qty,
                    lineRevenue,
                    lineCost,
                    lineProfit,
                    evalAtQuoted,
                    isBelowBreakeven,
                    isBelowTarget,
                  } = row;
                  return (
                    <div
                      key={line.lineId}
                      className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E5E8E0] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#315C32]">
                          Sản phẩm #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveLine(line.lineId)}
                          title="Xóa dòng sản phẩm"
                          className="p-1.5 text-[#647366] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-6">
                          <label className="block text-xs font-semibold text-[#334134] mb-1">
                            Chọn sản phẩm từ bảng tính giá thành
                          </label>
                          <select
                            value={line.costSheetId}
                            onChange={(e) =>
                              handleChangeLineSheet(line.lineId, e.target.value)
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-[#D8DFCE] rounded-lg"
                          >
                            {costSheets.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.title} ({s.unitLabel})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#334134] mb-1">
                            Số lượng
                          </label>
                          <input
                            type="number"
                            min={1}
                            step={1}
                            value={line.quantity}
                            onChange={(e) =>
                              handleUpdateLine(line.lineId, {
                                quantity: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs font-mono font-semibold bg-white border border-[#D8DFCE] rounded-lg tabular-nums"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-xs font-semibold text-[#334134] mb-1">
                            Giá chào bán (VNĐ / 1 SP)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            value={line.quotedPriceText}
                            onChange={(e) =>
                              handleUpdateLine(line.lineId, {
                                quotedPriceText: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs font-mono font-bold text-[#1A261B] bg-white border border-[#8DBF45] rounded-lg tabular-nums"
                          />
                        </div>
                      </div>

                      {sheet && baseMetrics && evalAtQuoted && (
                        <>
                          {/* Quick Price Presets */}
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="text-[#556457]">Chọn nhanh giá:</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateLine(line.lineId, {
                                  quotedPriceText: String(
                                    Math.round(baseMetrics.effectivePrice),
                                  ),
                                })
                              }
                              className="px-2 py-0.5 rounded bg-white border border-[#D8DFCE] text-[#315C32] hover:bg-[#F2F7EA] cursor-pointer"
                            >
                              Giá định sẵn ({formatMoneyVnd(baseMetrics.effectivePrice)})
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateLine(line.lineId, {
                                  quotedPriceText: String(
                                    Math.round(baseMetrics.effectivePrice * 0.95),
                                  ),
                                })
                              }
                              className="px-2 py-0.5 rounded bg-white border border-[#D8DFCE] text-[#415042] hover:bg-[#F2F7EA] cursor-pointer"
                            >
                              Giảm 5%
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateLine(line.lineId, {
                                  quotedPriceText: String(
                                    Math.round(baseMetrics.effectivePrice * 0.9),
                                  ),
                                })
                              }
                              className="px-2 py-0.5 rounded bg-white border border-[#D8DFCE] text-[#415042] hover:bg-[#F2F7EA] cursor-pointer"
                            >
                              Giảm 10%
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateLine(line.lineId, {
                                  quotedPriceText: String(
                                    Math.ceil(baseMetrics.breakevenPrice),
                                  ),
                                })
                              }
                              className="px-2 py-0.5 rounded bg-white border border-[#FDE68A] text-[#92400E] hover:bg-[#FFFBEB] cursor-pointer"
                            >
                              Sát hòa vốn ({formatMoneyVnd(baseMetrics.breakevenPrice)})
                            </button>
                          </div>

                          {/* Instant Per-Line Cost / Breakeven / Profit Metrics */}
                          <div
                            className={`p-3 rounded-lg border text-xs grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums ${
                              isBelowBreakeven
                                ? 'bg-[#FEF2F2] border-[#FECACA]'
                                : isBelowTarget
                                  ? 'bg-[#FFFBEB] border-[#FDE68A]'
                                  : 'bg-white border-[#E5E8E0]'
                            }`}
                          >
                            <div>
                              <div className="text-[#647366]">Giá thành / SP</div>
                              <div className="font-mono font-semibold text-[#1A261B]">
                                {formatMoneyVnd(baseMetrics.baseCostPerUnit)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#647366]">Điểm hòa vốn</div>
                              <div className="font-mono font-semibold text-[#92400E]">
                                {formatMoneyVnd(baseMetrics.breakevenPrice)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#647366]">
                                Lãi ròng / 1 SP
                              </div>
                              <div
                                className={`font-mono font-bold ${
                                  evalAtQuoted.netProfitPerUnit < 0
                                    ? 'text-[#DC2626]'
                                    : 'text-[#315C32]'
                                }`}
                              >
                                {formatMoneyVnd(evalAtQuoted.netProfitPerUnit)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#647366]">
                                Lợi nhuận (%)
                              </div>
                              <div
                                className={`font-mono font-bold ${
                                  evalAtQuoted.netProfitPerUnit < 0
                                    ? 'text-[#DC2626]'
                                    : 'text-[#315C32]'
                                }`}
                              >
                                {evalAtQuoted.netMarginOnExVatPercent.toFixed(1)}%{' '}
                                <span className="font-sans font-normal text-[#647366]">
                                  ({evalAtQuoted.netMarginOnSellingPercent.toFixed(1)}% giá bán)
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#415042] tabular-nums">
                            <span>
                              Thành tiền {qty} {sheet.unitLabel}:{' '}
                              <strong className="font-mono text-[#1A261B]">
                                {formatMoneyVnd(lineRevenue)}
                              </strong>{' '}
                              (Vốn: {formatMoneyVnd(lineCost)})
                            </span>
                            <span
                              className={`font-semibold ${
                                isBelowBreakeven
                                  ? 'text-[#DC2626]'
                                  : 'text-[#315C32]'
                              }`}
                            >
                              {isBelowBreakeven
                                ? `Cảnh báo lỗ ${formatMoneyVnd(Math.abs(lineProfit))}`
                                : `Lãi ròng dòng này: ${formatMoneyVnd(lineProfit)}`}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#334134] mb-1">
                Ghi chú gửi khách hàng (điều kiện giao hàng, thanh toán, hiệu lực)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Right: Sticky Executive Profit & Quote Summary */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
          <div className="bg-white border border-[#E5E8E0] rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center">
                <TrendingUp className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A261B]">
                  Tổng kết Báo giá &amp; Lợi nhuận đơn hàng
                </h3>
                <p className="text-xs text-[#556457]">
                  Tính tự động theo giá bán Sales đang chào khách
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#EEF0EA] text-sm border-y border-[#EEF0EA] tabular-nums">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#415042]">
                  Tổng giá báo khách (đã gồm VAT)
                </span>
                <span className="font-mono font-bold text-lg text-[#315C32]">
                  {formatMoneyVnd(totals.totalRevenueVnd)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">Doanh thu chưa VAT</span>
                <span className="font-mono font-medium text-[#1A261B]">
                  {formatMoneyVnd(totals.totalRevenueExVatVnd)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">
                  Tổng giá thành (Giá vốn sản xuất)
                </span>
                <span className="font-mono font-semibold text-[#1A261B]">
                  {formatMoneyVnd(totals.totalCostVnd)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#415042]">
                  Tổng thuế dự tính (VAT + TNDN + Khác)
                </span>
                <span className="font-mono font-medium text-[#1A261B]">
                  {formatMoneyVnd(totals.totalTaxVnd)}
                </span>
              </div>
            </div>

            {/* Net Profit Callout */}
            <div
              className={`p-4 rounded-xl border space-y-2 tabular-nums ${
                totals.totalNetProfitVnd < 0 || totals.hasLossLine
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-[#F4F8EE] border-[#C9DEB0] text-[#1A261B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide">
                  {totals.totalNetProfitVnd < 0
                    ? 'CẢNH BÁO: BÁO GIÁ ĐANG LỖ'
                    : 'Lợi nhuận ròng thực nhận'}
                </span>
                <span className="font-mono text-xl font-bold text-[#315C32]">
                  {formatMoneyVnd(totals.totalNetProfitVnd)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/10 text-xs">
                <div>
                  <div className="opacity-75">Biên lãi ròng</div>
                  <div className="font-mono font-bold text-sm">
                    {totals.overallMarginOnExVatPercent.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="opacity-75">% trên giá bán</div>
                  <div className="font-mono font-bold text-sm">
                    {totals.overallMarginOnSellingPercent.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="opacity-75">Lãi / giá vốn</div>
                  <div className="font-mono font-bold text-sm">
                    {totals.overallRoiOnCostPercent.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Đang lưu báo giá...'
                    : editingQuoteId
                      ? 'Cập nhật báo giá lên đám mây'
                      : 'Lưu báo giá lên hệ thống'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyDraftQuote}
                disabled={evaluatedLines.filter((r) => r.sheet).length === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-xl cursor-pointer"
              >
                {copiedId === 'draft' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Đã copy nội dung báo giá (chỉ hiện giá bán cho khách)</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy bảng báo giá gửi khách (Zalo / Email)</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-[#647366] text-center leading-relaxed">
                Nội dung copy gửi khách chỉ hiển thị tên sản phẩm, quy cách và
                đơn giá bán — tự động ẩn toàn bộ giá vốn và lợi nhuận nội bộ.
              </p>
            </div>
          </div>
        </div>
      </form>

      {/* 3. Saved Quotes History */}
      <div className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E8E0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#315C32]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              3. Danh sách báo giá khách hàng đã lưu ({quotes.length})
            </h3>
          </div>
        </div>

        {quotes.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5E6E60]">
            Chưa có báo giá nào được lưu. Bạn có thể tạo báo giá ở mục 2 bên
            trên để lưu trữ lâu dài trên đám mây.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F8F4] border-b border-[#E5E8E0] text-xs font-semibold text-[#475548]">
                  <th className="py-3 px-4">Mã BG &amp; Khách hàng</th>
                  <th className="py-3 px-3">Sản phẩm</th>
                  <th className="py-3 px-3 text-right">Tổng giá báo</th>
                  <th className="py-3 px-3 text-right">Tổng giá vốn</th>
                  <th className="py-3 px-3 text-right">Lợi nhuận (VNĐ / %)</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0EA] text-sm">
                {quotes.map((q) => {
                  const isLoss = q.totalNetProfitVnd < 0;
                  return (
                    <tr key={q.id} className="hover:bg-[#FAFBF7]">
                      <td className="py-3 px-4">
                        <div className="font-mono text-xs font-bold text-[#315C32]">
                          {q.quoteCode}
                        </div>
                        <div className="font-semibold text-[#1A261B]">
                          {q.customerName}
                        </div>
                        {q.customerPhone && (
                          <div className="text-xs text-[#647366]">
                            {q.customerPhone}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-[#415042] max-w-xs">
                        {q.items.map((it, idx) => (
                          <div key={idx} className="truncate">
                            {it.quantity}x {it.productTitle} (
                            {formatMoneyVnd(it.quotedPriceVnd)})
                          </div>
                        ))}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-[#1A261B] tabular-nums whitespace-nowrap">
                        {formatMoneyVnd(q.totalRevenueVnd)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#556457] tabular-nums whitespace-nowrap">
                        {formatMoneyVnd(q.totalCostVnd)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div
                          className={`font-bold ${
                            isLoss ? 'text-[#DC2626]' : 'text-[#315C32]'
                          }`}
                        >
                          {formatMoneyVnd(q.totalNetProfitVnd)}
                        </div>
                        <div className="text-xs text-[#647366]">
                          {q.overallMarginPercent.toFixed(1)}% biên lãi
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-md ${
                            q.status === 'Chốt đơn'
                              ? 'bg-[#F2F7EA] text-[#315C32]'
                              : q.status === 'Hủy'
                                ? 'bg-[#FEF2F2] text-[#991B1B]'
                                : 'bg-[#F4F6F0] text-[#415042]'
                          }`}
                        >
                          {q.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === q.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteQuote(q.id)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded cursor-pointer"
                            >
                              Xóa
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
                              onClick={() => handleCopySavedQuote(q)}
                              title="Copy báo giá gửi khách"
                              className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                            >
                              {copiedId === q.id ? (
                                <Check className="w-4 h-4 text-[#315C32]" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLoadQuoteForEdit(q)}
                              title="Mở & sửa báo giá"
                              className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#EEF4E4] rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(q.id)}
                              title="Xóa báo giá"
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
