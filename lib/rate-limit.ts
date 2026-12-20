import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  retryAfterSeconds: number;
}

/**
 * Hashes a client IP with a server secret (HMAC-SHA256) so raw IPs are never stored.
 */
export function hashIpForRateLimit(ip: string | null | undefined, secret?: string): string {
  const cleanIp = (ip || "unknown").split(",")[0].trim() || "unknown";
  const effectiveSecret =
    secret ||
    process.env.RATE_LIMIT_SECRET ||
    process.env.CRON_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "cryemic-dev-rate-limit-secret";

  return crypto.createHmac("sha256", effectiveSecret).update(cleanIp).digest("hex").slice(0, 32);
}

/**
 * Deterministic in-memory rate limit helper (for unit tests without a live DB).
 * Mutates the supplied events array only when allowed.
 */
export function checkRateLimitInMemory(
  events: Array<{ key: string; createdAtMs: number }>,
  key: string,
  limit: number,
  windowSeconds: number,
  nowMs: number = Date.now()
): RateLimitResult {
  if (!key.trim()) {
    throw new Error("Rate limit key is required");
  }
  if (limit <= 0) {
    return { allowed: false, count: 0, retryAfterSeconds: Math.max(1, windowSeconds) };
  }

  const windowStartMs = nowMs - Math.max(1, windowSeconds) * 1000;
  const active = events.filter((e) => e.key === key && e.createdAtMs >= windowStartMs);

  if (active.length >= limit) {
    const oldest = Math.min(...active.map((e) => e.createdAtMs));
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowSeconds * 1000 - nowMs) / 1000)
    );
    return { allowed: false, count: active.length, retryAfterSeconds };
  }

  events.push({ key, createdAtMs: nowMs });
  return { allowed: true, count: active.length + 1, retryAfterSeconds: 0 };
}

/**
 * Atomic Supabase-backed rate limit check via public.check_rate_limit RPC.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error || !data) {
    console.error("Rate limit check error:", error?.message || "No data returned");
    // Fail safe: reject burst when limiter backend errors unexpectedly
    return { allowed: false, count: limit, retryAfterSeconds: 30 };
  }

  return {
    allowed: Boolean(data.allowed),
    count: Number(data.count ?? 0),
    retryAfterSeconds: Number(data.retry_after_seconds ?? 0),
  };
}

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Fails closed whenever TURNSTILE_SECRET_KEY is configured (or in production).
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  options?: {
    remoteIp?: string | null;
    secretKey?: string;
    fetchImpl?: typeof fetch;
  }
): Promise<{ success: boolean; error?: string }> {
  const secretKey = options?.secretKey ?? process.env.TURNSTILE_SECRET_KEY;

  if (!secretKey) {
    if (process.env.NODE_ENV === "production") {
      return { success: false, error: "Bot verification is temporarily unavailable." };
    }
    return { success: true };
  }

  const cleanToken = (token || "").trim();
  if (!cleanToken) {
    return { success: false, error: "Please complete the verification check and try again." };
  }

  const fetchFn = options?.fetchImpl ?? fetch;

  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: cleanToken,
    });
    if (options?.remoteIp && options.remoteIp !== "unknown") {
      body.set("remoteip", options.remoteIp.split(",")[0].trim());
    }

    const res = await fetchFn("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!res.ok) {
      return { success: false, error: "Verification check failed. Please retry." };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data?.success) {
      return { success: false, error: "Verification check failed. Please refresh and try again." };
    }

    return { success: true };
  } catch {
    return { success: false, error: "Could not verify request. Please try again." };
  }
}

/**
 * Constant-time Bearer token check for /api/cron/* endpoints.
 */
export function verifyCronAuth(authHeader: string | null, secret: string | undefined): boolean {
  if (!authHeader || !secret) return false;
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
