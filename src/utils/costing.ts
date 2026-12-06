import type {CostAdditiveItem, CostExtraItem, ProductCostSheet} from '../types';

export interface CostMetricsInput {
  packageWeightGrams: number;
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
  manualSellingPriceVnd: number | null;
}

export interface CostMetricsResult {
  unitWeightKg: number;
  yieldPercent: number;
  fruitPerKgOutput: number;
  additivesPerKgOutput: number;
  fruitPerUnit: number;
  additivesPerUnit: number;
  processingPerUnit: number;
  packagingPerUnit: number;
  extraPerUnit: number;
  baseCostPerUnit: number;
  baseCostPerKgOutput: number;
  breakevenPrice: number;
  suggestedPrice: number | null;
  hasManual: boolean;
  effectivePrice: number;
  revenueExVat: number;
  vatAmount: number;
  otherTaxAmount: number;
  corpTaxAmount: number;
  totalTaxAmount: number;
  netProfitPerUnit: number;
  netMarginOnSellingPercent: number;
  netMarginOnExVatPercent: number;
  roiOnCostPercent: number;
}

export function positiveNum(val: number): number {
  return Number.isFinite(val) && val > 0 ? val : 0;
}

export function formatMoneyVnd(val: number): string {
  if (!Number.isFinite(val)) return '0 ₫';
  return `${Math.round(val).toLocaleString('vi-VN')} ₫`;
}

export function evaluatePriceAgainstCost(
  input: Pick<
    CostMetricsInput,
    'taxVatPercent' | 'taxCorporatePercent' | 'taxOtherPercent'
  >,
  baseCostPerUnit: number,
  sellingPriceVnd: number,
) {
  const safePrice = Number.isFinite(sellingPriceVnd) && sellingPriceVnd >= 0 ? sellingPriceVnd : 0;
  const vatRate = Math.min(100, positiveNum(input.taxVatPercent)) / 100;
  const corpRate = Math.min(99, positiveNum(input.taxCorporatePercent)) / 100;
  const otherTaxRate = Math.min(99, positiveNum(input.taxOtherPercent)) / 100;

  const revenueExVat = safePrice / (1 + vatRate);
  const vatAmount = safePrice - revenueExVat;
  const otherTaxAmount = revenueExVat * otherTaxRate;
  const profitBeforeCorpTax = revenueExVat - baseCostPerUnit - otherTaxAmount;
  const corpTaxAmount =
    profitBeforeCorpTax > 0 ? profitBeforeCorpTax * corpRate : 0;
  const totalTaxAmount = vatAmount + otherTaxAmount + corpTaxAmount;
  const netProfitPerUnit = profitBeforeCorpTax - corpTaxAmount;
  const netMarginOnSellingPercent =
    safePrice > 0 ? (netProfitPerUnit / safePrice) * 100 : 0;
  const netMarginOnExVatPercent =
    revenueExVat > 0 ? (netProfitPerUnit / revenueExVat) * 100 : 0;
  const roiOnCostPercent =
    baseCostPerUnit > 0 ? (netProfitPerUnit / baseCostPerUnit) * 100 : 0;

  return {
    revenueExVat,
    vatAmount,
    otherTaxAmount,
    corpTaxAmount,
    totalTaxAmount,
    netProfitPerUnit,
    netMarginOnSellingPercent,
    netMarginOnExVatPercent,
    roiOnCostPercent,
  };
}

export function calculateCostMetrics(
  input: CostMetricsInput,
  overrideSellingPriceVnd?: number | null,
): CostMetricsResult {
  const unitWeightKg = Math.max(
    0.001,
    positiveNum(input.packageWeightGrams) / 1000,
  );
  const freshPrice = positiveNum(input.freshFruitPricePerKg);
  const convRate = Math.max(0.1, positiveNum(input.conversionRateKg) || 1);
  const yieldPercent = (1 / convRate) * 100;

  const fruitPerKgOutput = freshPrice * convRate;
  const additivesPerKgOutput = input.additives.reduce(
    (sum, a) => sum + positiveNum(a.costPerKgOutputVnd),
    0,
  );
  const laborPerKgOutput = positiveNum(input.laborCostPerKgOutputVnd);
  const energyPerKgOutput = positiveNum(input.energyAndOverheadPerKgOutputVnd);

  const fruitPerUnit = fruitPerKgOutput * unitWeightKg;
  const additivesPerUnit = additivesPerKgOutput * unitWeightKg;
  const processingPerUnit = (laborPerKgOutput + energyPerKgOutput) * unitWeightKg;
  const packagingPerUnit = positiveNum(input.packagingCostPerUnitVnd);
  const extraPerUnit = input.otherCosts.reduce(
    (sum, o) => sum + positiveNum(o.costPerUnitVnd),
    0,
  );

  const baseCostPerUnit =
    fruitPerUnit +
    additivesPerUnit +
    processingPerUnit +
    packagingPerUnit +
    extraPerUnit;
  const baseCostPerKgOutput = baseCostPerUnit / unitWeightKg;

  const vatRate = Math.min(100, positiveNum(input.taxVatPercent)) / 100;
  const corpRate = Math.min(99, positiveNum(input.taxCorporatePercent)) / 100;
  const otherTaxRate = Math.min(99, positiveNum(input.taxOtherPercent)) / 100;
  const targetMargin = Math.min(95, positiveNum(input.targetMarginPercent)) / 100;

  // Breakeven selling price (including VAT)
  const netFactor = 1 - otherTaxRate;
  const breakevenExVat = netFactor > 0 ? baseCostPerUnit / netFactor : Infinity;
  const breakevenPrice = breakevenExVat * (1 + vatRate);

  // Suggested selling price to hit target net profit margin on revenue ex-VAT
  const marginDenom = (1 - otherTaxRate) * (1 - corpRate) - targetMargin;
  const suggestedExVat =
    marginDenom > 0.001
      ? (baseCostPerUnit * (1 - corpRate)) / marginDenom
      : null;
  const suggestedPrice =
    suggestedExVat !== null ? suggestedExVat * (1 + vatRate) : null;

  const hasOverride =
    overrideSellingPriceVnd !== undefined &&
    overrideSellingPriceVnd !== null &&
    Number.isFinite(overrideSellingPriceVnd) &&
    overrideSellingPriceVnd >= 0;

  const hasManual =
    input.manualSellingPriceVnd !== null &&
    Number.isFinite(input.manualSellingPriceVnd) &&
    input.manualSellingPriceVnd >= 0;

  const effectivePrice = hasOverride
    ? Number(overrideSellingPriceVnd)
    : hasManual
      ? Number(input.manualSellingPriceVnd)
      : suggestedPrice ?? breakevenPrice;

  const evalResult = evaluatePriceAgainstCost(
    input,
    baseCostPerUnit,
    effectivePrice,
  );

  return {
    unitWeightKg,
    yieldPercent,
    fruitPerKgOutput,
    additivesPerKgOutput,
    fruitPerUnit,
    additivesPerUnit,
    processingPerUnit,
    packagingPerUnit,
    extraPerUnit,
    baseCostPerUnit,
    baseCostPerKgOutput,
    breakevenPrice,
    suggestedPrice,
    hasManual,
    effectivePrice,
    ...evalResult,
  };
}

export function sheetToMetrics(
  sheet: ProductCostSheet,
  overrideSellingPriceVnd?: number | null,
): CostMetricsResult {
  return calculateCostMetrics(sheet, overrideSellingPriceVnd);
}
