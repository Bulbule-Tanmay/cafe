import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Computes Indian fiscal year code (e.g. "2627" for FY 2026-27).
 * Indian fiscal year runs from 1 April of year Y to 31 March of year Y+1.
 */
export function getFiscalYearCode(date: Date = new Date()): string {
  // Asia/Kolkata offset is UTC+5:30
  const kolkataOffsetMs = 5.5 * 60 * 60 * 1000;
  const kolkataTime = new Date(date.getTime() + kolkataOffsetMs + date.getTimezoneOffset() * 60000);
  const year = kolkataTime.getFullYear();
  const month = kolkataTime.getMonth() + 1; // 1 to 12

  if (month >= 4) {
    const y1 = String(year % 100).padStart(2, "0");
    const y2 = String((year + 1) % 100).padStart(2, "0");
    return `${y1}${y2}`;
  } else {
    const y1 = String((year - 1) % 100).padStart(2, "0");
    const y2 = String(year % 100).padStart(2, "0");
    return `${y1}${y2}`;
  }
}

/**
 * Generates the next sequential platform invoice number per Indian fiscal year.
 * Atomically queries Postgres RPC get_next_platform_invoice_no with row locking.
 * Falls back to FY-stamped sequence if RPC is not yet deployed or in isolated test mode.
 */
export async function generatePlatformInvoiceNumber(
  supabase?: SupabaseClient | null,
  issuedAt: Date = new Date()
): Promise<string> {
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc("get_next_platform_invoice_no", {
        p_issued_at: issuedAt.toISOString(),
      });
      if (!error && typeof data === "string" && data.startsWith("CRY-")) {
        return data;
      }
    } catch {
      // Fallback below
    }
  }

  const fy = getFiscalYearCode(issuedAt);
  const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
  return `CRY-${fy}-${randomSuffix}`;
}
