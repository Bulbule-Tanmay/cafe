/**
 * DineFlow Money & Tax Utilities (India / INR)
 * Single source of truth for all monetary rounding, GST breakdown, and bill numbering.
 */

export interface BillItem {
  price: number;
  qty: number;
  modifiersPrice?: number;
}

export interface DiscountConfig {
  type: "flat" | "percentage";
  value: number;
}

export interface BillCalculationParams {
  items: BillItem[];
  gstEnabled: boolean;
  gstRate: number; // e.g. 5 for 5%
  pricesIncludeGst: boolean;
  discount?: DiscountConfig | null;
  serviceChargePercent?: number; // optional
}

export interface BillBreakdown {
  itemsSubtotal: number;
  discountAmount: number;
  taxableSubtotal: number;
  serviceChargeAmount: number;
  gstRate: number;
  cgstRate: number;
  sgstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  taxTotal: number;
  rawTotal: number;
  roundOff: number;
  grandTotal: number;
}

/**
 * Rounds a number to exactly 2 decimal places cleanly.
 */
export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Formats an amount in Indian Rupees (₹) with Indian numbering format (lakhs/crores).
 */
export function formatINR(amount: number, options?: { showFraction?: boolean }): string {
  const showFraction = options?.showFraction ?? true;
  const rounded = round2(amount);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showFraction ? 2 : 0,
    maximumFractionDigits: showFraction ? 2 : 0,
  }).format(rounded);
}

/**
 * Returns the current Indian Financial Year string (e.g., '2026-27').
 * In India, FY starts on April 1 and ends on March 31.
 */
export function getCurrentFiscalYear(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed: 0 = Jan, 3 = April

  if (month >= 3) {
    const nextYearShort = (year + 1).toString().slice(-2);
    return `${year}-${nextYearShort}`;
  } else {
    const prevYear = year - 1;
    const yearShort = year.toString().slice(-2);
    return `${prevYear}-${yearShort}`;
  }
}

/**
 * Generates sequential bill number in format: [PREFIX]/[FY]/[000000]
 * Example: CM/2026-27/000123
 */
export function generateBillNumber(
  prefix: string,
  sequence: number,
  fiscalYear?: string
): string {
  const cleanPrefix = (prefix || "DF").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const fy = fiscalYear || getCurrentFiscalYear();
  const paddedSeq = sequence.toString().padStart(6, "0");
  return `${cleanPrefix}/${fy}/${paddedSeq}`;
}

/**
 * Calculates complete bill breakdown with GST (CGST + SGST split) and round-off.
 * Adheres strictly to Indian GST guidelines for restaurant services.
 */
export function calculateBill(params: BillCalculationParams): BillBreakdown {
  const {
    items,
    gstEnabled,
    gstRate = 5,
    pricesIncludeGst = false,
    discount,
    serviceChargePercent = 0,
  } = params;

  // 1. Calculate raw items total
  let grossItemsTotal = 0;
  for (const item of items) {
    const unitPrice = round2(item.price + (item.modifiersPrice ?? 0));
    grossItemsTotal = round2(grossItemsTotal + unitPrice * item.qty);
  }

  // 2. Compute base subtotal depending on whether prices are GST-inclusive
  let baseSubtotal = grossItemsTotal;
  if (gstEnabled && pricesIncludeGst && gstRate > 0) {
    // If prices include 5% GST, base = gross / (1 + 0.05)
    baseSubtotal = round2(grossItemsTotal / (1 + gstRate / 100));
  }

  // 3. Discount calculation on the taxable base
  let discountAmount = 0;
  if (discount && discount.value > 0) {
    if (discount.type === "percentage") {
      const pct = Math.min(Math.max(discount.value, 0), 100);
      discountAmount = round2((baseSubtotal * pct) / 100);
    } else {
      discountAmount = round2(Math.min(discount.value, baseSubtotal));
    }
  }

  const taxableSubtotal = round2(Math.max(baseSubtotal - discountAmount, 0));

  // 4. Service charge (if enabled)
  let serviceChargeAmount = 0;
  if (serviceChargePercent > 0) {
    serviceChargeAmount = round2((taxableSubtotal * serviceChargePercent) / 100);
  }

  // 5. GST calculation (CGST + SGST split 50/50)
  let cgstAmount = 0;
  let sgstAmount = 0;
  let taxTotal = 0;
  const effectiveGstRate = gstEnabled ? Math.max(gstRate, 0) : 0;
  const halfRate = round2(effectiveGstRate / 2);

  if (gstEnabled && effectiveGstRate > 0) {
    const taxBase = round2(taxableSubtotal + serviceChargeAmount);
    cgstAmount = round2((taxBase * halfRate) / 100);
    sgstAmount = round2((taxBase * halfRate) / 100);
    taxTotal = round2(cgstAmount + sgstAmount);
  }

  // 6. Grand total before round-off
  const rawTotal = round2(taxableSubtotal + serviceChargeAmount + taxTotal);

  // 7. Round off to the nearest rupee (standard Indian retail convention)
  const roundedGrandTotal = Math.round(rawTotal);
  const roundOff = round2(roundedGrandTotal - rawTotal);

  return {
    itemsSubtotal: grossItemsTotal,
    discountAmount,
    taxableSubtotal,
    serviceChargeAmount,
    gstRate: effectiveGstRate,
    cgstRate: halfRate,
    sgstRate: halfRate,
    cgstAmount,
    sgstAmount,
    taxTotal,
    rawTotal,
    roundOff,
    grandTotal: roundedGrandTotal,
  };
}
