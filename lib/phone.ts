/**
 * Phone number normalization utilities for Indian Mobile Numbers (+91 / wa.me)
 */

export interface NormalizedPhoneResult {
  isValid: boolean;
  raw: string;
  normalized?: string; // 91XXXXXXXXXX (clean digits without + for wa.me)
  e164?: string;       // +91XXXXXXXXXX for CRM storage
  display?: string;    // +91 XXXXX XXXXX for UI display
  error?: string;
}

/**
 * Normalizes an Indian phone number from varied formats:
 * - 9876543210
 * - +91 98765 43210
 * - 09876543210
 * - 091-9876543210
 * - +91-98765-43210
 *
 * Validates that it is a 10-digit Indian mobile starting with 6, 7, 8, or 9.
 * Returns normalized format `91XXXXXXXXXX` (for wa.me) and E.164 `+91XXXXXXXXXX`.
 */
export function normalizeIndianPhone(input: string | null | undefined): NormalizedPhoneResult {
  if (!input || typeof input !== "string") {
    return { isValid: false, raw: "", error: "Phone number is required." };
  }

  const raw = input.trim();
  if (raw.length === 0) {
    return { isValid: false, raw, error: "Phone number is empty." };
  }

  // 1. Strip all non-numeric characters (spaces, hyphens, parentheses, plus, dots)
  let digits = raw.replace(/\D/g, "");

  // 2. Handle leading zeros and country code variations
  // If starts with '091' followed by 10 digits -> strip '0' -> '91...'
  if (digits.startsWith("091") && digits.length === 13) {
    digits = digits.slice(1);
  }
  // If starts with single '0' followed by 10 digits -> strip '0'
  else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }

  // If 12 digits and starts with '91'
  if (digits.length === 12 && digits.startsWith("91")) {
    const mobile10 = digits.slice(2);
    if (!/^[6-9]\d{9}$/.test(mobile10)) {
      return {
        isValid: false,
        raw,
        error: "Indian mobile numbers must start with 6, 7, 8, or 9.",
      };
    }
    return {
      isValid: true,
      raw,
      normalized: digits,
      e164: `+${digits}`,
      display: `+91 ${mobile10.slice(0, 5)} ${mobile10.slice(5)}`,
    };
  }

  // If exactly 10 digits
  if (digits.length === 10) {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return {
        isValid: false,
        raw,
        error: "Indian mobile numbers must start with 6, 7, 8, or 9.",
      };
    }
    const fullNormalized = `91${digits}`;
    return {
      isValid: true,
      raw,
      normalized: fullNormalized,
      e164: `+${fullNormalized}`,
      display: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
    };
  }

  return {
    isValid: false,
    raw,
    error: `Invalid phone format. Please enter a valid 10-digit Indian mobile number.`,
  };
}
