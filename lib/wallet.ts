/**
 * Cryemic Round-Up Rewards & Diner Wallet Utilities
 * Hard constant: ROUNDUP_MAX_INR = 9 (Max difference allowed as reward credit).
 */

export const ROUNDUP_MAX_INR = 9;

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
