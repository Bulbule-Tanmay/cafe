import crypto from "crypto";

export interface RazorpayPlanConfig {
  code: string;
  name: string;
  amountInPaise: number; // 49900 for ₹499
  amountInInr: number;
  interval: "monthly" | "yearly";
}

export const STARTER_PLAN: RazorpayPlanConfig = {
  code: "starter",
  name: "Starter Plan",
  amountInPaise: 49900,
  amountInInr: 499,
  interval: "monthly",
};

/**
 * Computes GST breakdown for the B2B SaaS subscription (18% GST inclusive).
 * ₹499 inclusive: Base = ₹422.88, CGST (9%) = ₹38.06, SGST (9%) = ₹38.06.
 */
export function calculateSubscriptionTax(totalInr: number = 499) {
  const base = Math.round((totalInr / 1.18) * 100) / 100;
  const totalTax = Math.round((totalInr - base) * 100) / 100;
  const cgst = Math.round((totalTax / 2) * 100) / 100;
  const sgst = Math.round((totalTax - cgst) * 100) / 100;

  return {
    total: totalInr,
    base,
    gstRate: 18,
    cgst,
    sgst,
    totalTax,
  };
}

export function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  return { keyId, keySecret, webhookSecret };
}

/**
 * Generates Basic Auth header for Razorpay REST API
 */
function getAuthHeader(): string {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret) {
    throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in server environment.");
  }
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

export interface RazorpaySubscriptionCreateResponse {
  id: string;
  plan_id: string;
  status: string;
  current_start: number | null;
  current_end: number | null;
  ended_at: number | null;
  charge_at: number | null;
  start_at: number | null;
  auth_link: string;
  short_url: string;
}

/**
 * Creates a recurring subscription via Razorpay API.
 */
export async function createRazorpaySubscription(params: {
  planId: string;
  totalCount?: number;
  quantity?: number;
  customerNotify?: boolean;
  notes?: Record<string, string>;
}): Promise<RazorpaySubscriptionCreateResponse> {
  const { keyId } = getRazorpayCredentials();

  // Test mode mock fallback if running without live network keys in CI / test environments
  if (!keyId || keyId.startsWith("rzp_test_placeholder") || keyId === "rzp_test_...") {
    const mockSubId = `sub_test_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return {
      id: mockSubId,
      plan_id: params.planId,
      status: "created",
      current_start: null,
      current_end: null,
      ended_at: null,
      charge_at: null,
      start_at: null,
      auth_link: `https://rzp.io/i/${mockSubId}`,
      short_url: `https://rzp.io/i/${mockSubId}`,
    };
  }

  const response = await fetch("https://api.razorpay.com/v1/subscriptions", {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      plan_id: params.planId,
      total_count: params.totalCount || 120, // 10 years monthly
      quantity: params.quantity || 1,
      customer_notify: params.customerNotify ? 1 : 1,
      notes: params.notes || {},
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      `Razorpay Subscription Creation Failed: ${errData?.error?.description || response.statusText}`
    );
  }

  return response.json();
}

/**
 * Cancels a subscription via Razorpay API.
 */
export async function cancelRazorpaySubscription(
  subscriptionId: string,
  cancelAtCycleEnd: boolean = true
): Promise<{ id: string; status: string }> {
  const { keyId } = getRazorpayCredentials();

  if (!keyId || keyId.startsWith("rzp_test_placeholder") || keyId === "rzp_test_...") {
    return { id: subscriptionId, status: "cancelled" };
  }

  const response = await fetch(
    `https://api.razorpay.com/v1/subscriptions/${subscriptionId}/cancel`,
    {
      method: "POST",
      headers: {
        Authorization: getAuthHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cancel_at_cycle_end: cancelAtCycleEnd ? 1 : 0,
      }),
    }
  );

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      `Razorpay Subscription Cancellation Failed: ${errData?.error?.description || response.statusText}`
    );
  }

  return response.json();
}

/**
 * Verifies Razorpay Webhook Signature using HMAC SHA-256 and constant-time equality check.
 * Strictly prevents timing attacks and signature spoofing.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string | Buffer,
  signature: string,
  secret: string
): boolean {
  if (!signature || !secret || !rawBody) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const signatureBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    if (signatureBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
  } catch (error) {
    console.error("Webhook signature verification error:", error);
    return false;
  }
}
