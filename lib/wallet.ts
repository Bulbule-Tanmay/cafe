/**
 * Cryemic Round-Up Rewards & Diner Wallet Utilities
 * Hard constant: ROUNDUP_MAX_INR = 9 (Max difference allowed as reward credit).
 */

export const ROUNDUP_MAX_INR = 9;
export const PUSH_CASHBACK_MAX_PERCENT = 50;

/**
 * Calculates optional wallet cashback for approving push notifications on an order.
 * Clamps percent to [0, 50] and rounds to 2 decimal places (INR).
 */
export function calculatePushCashback(orderTotal: number, percent: number): number {
  if (!Number.isFinite(orderTotal) || !Number.isFinite(percent)) return 0;
  if (orderTotal <= 0 || percent <= 0) return 0;
  const clampedPercent = Math.min(percent, PUSH_CASHBACK_MAX_PERCENT);
  return Math.round(orderTotal * clampedPercent) / 100;
}

export interface RoundupCalculation {
  grandTotal: number;
  received: number;
  changeDue: number;
  eligibleRoundup: number;
  actualChangeAfterRoundup: number;
  canRoundup: boolean;
}

/**
 * Calculates change due and eligible round-up reward amount.
 * - If received <= grandTotal: changeDue = 0, eligibleRoundup = 0.
 * - If received > grandTotal:
 *     changeDue = received - grandTotal
 *     eligibleRoundup = min(changeDue, maxCap, 9)
 *     actualChangeAfterRoundup = changeDue - eligibleRoundup
 */
export function calculateRoundup(
  grandTotal: number,
  received: number,
  maxCap: number = ROUNDUP_MAX_INR
): RoundupCalculation {
  const cleanTotal = Math.round(grandTotal * 100) / 100;
  const cleanReceived = Math.round(received * 100) / 100;

  if (cleanReceived <= cleanTotal) {
    return {
      grandTotal: cleanTotal,
      received: cleanReceived,
      changeDue: 0,
      eligibleRoundup: 0,
      actualChangeAfterRoundup: 0,
      canRoundup: false,
    };
  }

  const changeDue = Math.round((cleanReceived - cleanTotal) * 100) / 100;
  const effectiveCap = Math.min(Math.max(maxCap, 1), ROUNDUP_MAX_INR);
  const eligibleRoundup = Math.min(changeDue, effectiveCap);
  const actualChangeAfterRoundup = Math.round((changeDue - eligibleRoundup) * 100) / 100;

  return {
    grandTotal: cleanTotal,
    received: cleanReceived,
    changeDue,
    eligibleRoundup,
    actualChangeAfterRoundup,
    canRoundup: eligibleRoundup > 0,
  };
}

/**
 * Neutralizes CSV formula injection attempts.
 * Prevents Excel/Calc formula execution by prepending a single quote (')
 * if the text starts with '=', '+', '-', or '@'.
 */
export function neutralizeCsvFormula(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/^[=+\-@]/.test(str)) {
    return `'${str}`;
  }
  return str;
}
