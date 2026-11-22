import crypto from "crypto";

/**
 * SHA-256 hash helper for email addresses to protect owner privacy while
 * enforcing single-trial policy across multi-tenant signups.
 */
export function hashTrialEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

/**
 * SHA-256 hash helper for phone numbers.
 * Normalizes by extracting trailing 10 digits for Indian mobile numbers.
 */
export function hashTrialPhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length >= 10 ? digits.slice(-10) : digits;
  if (!normalized) return null;
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

/**
 * Normalizes GSTIN string for anti-repeat trial deduplication.
 */
export function normalizeGstin(gstin: string | null | undefined): string | null {
  if (!gstin) return null;
  const trimmed = gstin.trim().toUpperCase();
  return trimmed || null;
}
