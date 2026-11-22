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
 * Creates a plan directly in Razorpay REST API.
 */
export async function createRazorpayPlan(params: {
  name: string;
  amountInPaise: number;
  interval?: "monthly" | "yearly";
  description?: string;
  code?: string;
}): Promise<{ id: string }> {
  const { keyId } = getRazorpayCredentials();

  if (!keyId || keyId.startsWith("rzp_test_placeholder") || keyId === "rzp_test_...") {
    return { id: `plan_mock_${params.code || "starter"}` };
  }

  const response = await fetch("https://api.razorpay.com/v1/plans", {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      period: params.interval === "yearly" ? "yearly" : "monthly",
      interval: 1,
      item: {
        name: params.name,
        amount: params.amountInPaise,
        currency: "INR",
        description: params.description || `${params.name} subscription`,
      },
      notes: {
        code: params.code || "starter",
      },
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      `Razorpay Plan Creation Failed: ${errData?.error?.description || response.statusText}`
    );
  }

  return response.json();
}

/**
 * Creates a recurring subscription via Razorpay API.
 * Auto-creates the plan on the configured Razorpay account if missing or invalid.
 */
export async function createRazorpaySubscription(params: {
  planId: string;
  totalCount?: number;
  quantity?: number;
  customerNotify?: boolean;
  startAt?: number;
  notes?: Record<string, string>;
  planDetails?: {
    name: string;
    amountInPaise: number;
    code: string;
  };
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
      charge_at: params.startAt || null,
      start_at: params.startAt || null,
      auth_link: `https://rzp.io/i/${mockSubId}`,
      short_url: `https://rzp.io/i/${mockSubId}`,
    };
  }

  let effectivePlanId = params.planId;

  // If no plan ID is provided, create it automatically on Razorpay
  if (!effectivePlanId || effectivePlanId === "plan_starter_monthly") {
    const newPlan = await createRazorpayPlan({
      name: params.planDetails?.name || STARTER_PLAN.name,
      amountInPaise: params.planDetails?.amountInPaise || STARTER_PLAN.amountInPaise,
      code: params.planDetails?.code || STARTER_PLAN.code,
    });
    effectivePlanId = newPlan.id;
  }

  const payload: Record<string, unknown> = {
    plan_id: effectivePlanId,
    total_count: params.totalCount || 120, // 10 years monthly
    quantity: params.quantity || 1,
    customer_notify: params.customerNotify ? 1 : 0,
    notes: params.notes || {},
  };

  if (params.startAt) {
    payload.start_at = params.startAt;
  }

  let response = await fetch("https://api.razorpay.com/v1/subscriptions", {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  // If the plan ID was invalid or stale on this account, auto-create a new plan and retry once
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const desc = errData?.error?.description || "";
    if (desc.includes("ID provided is invalid") || desc.includes("plan")) {
      try {
        const newPlan = await createRazorpayPlan({
          name: params.planDetails?.name || STARTER_PLAN.name,
          amountInPaise: params.planDetails?.amountInPaise || STARTER_PLAN.amountInPaise,
          code: params.planDetails?.code || STARTER_PLAN.code,
        });
        payload.plan_id = newPlan.id;

        response = await fetch("https://api.razorpay.com/v1/subscriptions", {
          method: "POST",
          headers: {
            Authorization: getAuthHeader(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      } catch (reErr) {
        console.error("Auto-provision plan retry failed:", reErr);
      }
    }

    if (!response.ok) {
      const retryErrData = await response.json().catch(() => ({}));
      throw new Error(
        `Razorpay Subscription Creation Failed: ${retryErrData?.error?.description || errData?.error?.description || response.statusText}`
      );
    }
  }

  return response.json();
}

export interface RazorpaySubscriptionDetails {
  id: string;
  status: string;
  current_start?: number | null;
  current_end?: number | null;
  plan_id?: string;
  [key: string]: unknown;
}

/**
 * Fetches subscription details from Razorpay REST API
 */
export async function getRazorpaySubscription(
  subscriptionId: string
): Promise<RazorpaySubscriptionDetails> {
  const { keyId } = getRazorpayCredentials();

  if (!keyId || keyId.startsWith("rzp_test_placeholder") || keyId === "rzp_test_...") {
    return {
      id: subscriptionId,
      status: "active",
      current_start: Math.floor(Date.now() / 1000),
      current_end: Math.floor((Date.now() + 30 * 86400000) / 1000),
    };
  }

  const response = await fetch(`https://api.razorpay.com/v1/subscriptions/${subscriptionId}`, {
    method: "GET",
    headers: {
      Authorization: getAuthHeader(),
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      `Failed to fetch Razorpay subscription: ${errData?.error?.description || response.statusText}`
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

/**
 * Verifies standard Razorpay Subscription Checkout Signature.
 * Signature payload: `${razorpay_payment_id}|${razorpay_subscription_id}`
 */
export function verifyRazorpaySubscriptionSignature(params: {
  paymentId: string;
  subscriptionId: string;
  signature: string;
  secret: string;
}): boolean {
  const { paymentId, subscriptionId, signature, secret } = params;
  if (!paymentId || !subscriptionId || !signature || !secret) {
    return false;
  }

  try {
    const payload = `${paymentId}|${subscriptionId}`;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    const signatureBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    if (signatureBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
  } catch (error) {
    console.error("Subscription signature verification error:", error);
    return false;
  }
}
