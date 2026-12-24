import type { SupabaseClient } from "@supabase/supabase-js";
import { calculatePushCashback } from "@/lib/wallet";

export interface AwardPushCashbackResult {
  awarded: boolean;
  amount: number;
  reason?: "disabled" | "device_already_rewarded" | "needs_phone" | "already_awarded" | "zero" | "error";
}

export interface ApplyPushDiscountResult {
  applied: boolean;
  amount: number;
  newGrandTotal?: number;
  reason?: "disabled" | "already_applied" | "paid_or_cancelled" | "zero" | "error";
}

/**
 * Applies the café's optional X% notification cashback directly as a discount
 * on the SAME order (grand_total drops immediately; no phone number required).
 * Idempotent via orders.push_discount_amount > 0.
 */
export async function applyPushDiscountToSameOrder(params: {
  supabase: SupabaseClient;
  restaurantId: string;
  orderId: string;
  enabled: boolean;
  percent: number;
}): Promise<ApplyPushDiscountResult> {
  const { supabase, restaurantId, orderId, enabled, percent } = params;

  if (!enabled || percent <= 0) {
    return { applied: false, amount: 0, reason: "disabled" };
  }

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .select("id, grand_total, discount_total, round_off, payment_status, status, push_discount_amount")
    .eq("id", orderId)
    .eq("restaurant_id", restaurantId)
    .maybeSingle();

  if (orderErr || !order) {
    return { applied: false, amount: 0, reason: "error" };
  }

  if (order.payment_status === "paid" || order.status === "cancelled") {
    return { applied: false, amount: 0, reason: "paid_or_cancelled" };
  }

  if (Number(order.push_discount_amount || 0) > 0) {
    return {
      applied: false,
      amount: Number(order.push_discount_amount),
      newGrandTotal: Number(order.grand_total),
      reason: "already_applied",
    };
  }

  const currentTotal = Number(order.grand_total || 0);
  const discountAmount = calculatePushCashback(currentTotal, percent);
  if (discountAmount <= 0) {
    return { applied: false, amount: 0, reason: "zero" };
  }

  const rawNewTotal = Math.max(0, currentTotal - discountAmount);
  const newGrandTotal = Math.round(rawNewTotal);
  const newDiscountTotal = Math.round((Number(order.discount_total || 0) + discountAmount) * 100) / 100;
  const newRoundOff =
    Math.round((Number(order.round_off || 0) + (newGrandTotal - rawNewTotal)) * 100) / 100;

  const { data: updated, error: updateErr } = await supabase
    .from("orders")
    .update({
      discount_total: newDiscountTotal,
      push_discount_amount: discountAmount,
      round_off: newRoundOff,
      grand_total: newGrandTotal,
    })
    .eq("id", orderId)
    .eq("restaurant_id", restaurantId)
    .eq("push_discount_amount", 0)
    .select("id")
    .maybeSingle();

  if (updateErr) {
    return { applied: false, amount: 0, reason: "error" };
  }
  if (!updated) {
    return { applied: false, amount: 0, reason: "already_applied" };
  }

  return { applied: true, amount: discountAmount, newGrandTotal };
}

/**
 * Credits optional X% wallet cashback for approving push notifications on an order.
 * Uses idempotency_key = `push_cashback:<orderId>` so each order can be rewarded at most once.
 */
export async function awardPushOptInCashback(params: {
  supabase: SupabaseClient;
  restaurantId: string;
  orderId: string;
  customerId: string | null;
  grandTotal: number;
  enabled: boolean;
  percent: number;
  expiryDays?: number;
  /** When given, a device is rewarded only once per café. */
  subscriptionId?: string;
}): Promise<AwardPushCashbackResult> {
  const {
    supabase,
    restaurantId,
    orderId,
    customerId,
    grandTotal,
    enabled,
    percent,
    expiryDays = 90,
    subscriptionId,
  } = params;

  if (!enabled || percent <= 0) {
    return { awarded: false, amount: 0, reason: "disabled" };
  }

  const amount = calculatePushCashback(grandTotal, percent);
  if (amount <= 0) {
    return { awarded: false, amount: 0, reason: "zero" };
  }

  if (subscriptionId) {
    const { data: links, error: linkErr } = await supabase
      .from("order_push_subscriptions")
      .select("order_id")
      .eq("subscription_id", subscriptionId)
      .neq("order_id", orderId);
    if (linkErr) return { awarded: false, amount: 0, reason: "error" };

    const otherOrderIds = (links || []).map((l) => l.order_id as string);
    if (otherOrderIds.length > 0) {
      const { data: earlier, error: earlierErr } = await supabase
        .from("wallet_transactions")
        .select("id")
        .eq("type", "push_cashback")
        .in("order_id", otherOrderIds)
        .limit(1);
      if (earlierErr) return { awarded: false, amount: 0, reason: "error" };
      if (earlier && earlier.length > 0) {
        return { awarded: false, amount: 0, reason: "device_already_rewarded" };
      }
    }
  }

  if (!customerId) {
    return { awarded: false, amount, reason: "needs_phone" };
  }

  const idempotencyKey = `push_cashback:${orderId}`;

  // Fast pre-check to avoid unnecessary wallet mutation
  const { data: existingTx } = await supabase
    .from("wallet_transactions")
    .select("id")
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();

  if (existingTx) {
    return { awarded: false, amount: 0, reason: "already_awarded" };
  }

  // Find or create wallet account for (restaurant_id, customer_id)
  let { data: wallet } = await supabase
    .from("wallet_accounts")
    .select("id, balance")
    .eq("restaurant_id", restaurantId)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (!wallet) {
    const { data: created, error: createErr } = await supabase
      .from("wallet_accounts")
      .insert({
        restaurant_id: restaurantId,
        customer_id: customerId,
        balance: 0,
      })
      .select("id, balance")
      .single();

    if (createErr || !created) {
      return { awarded: false, amount: 0, reason: "error" };
    }
    wallet = created;
  }

  const newBalance = Math.round((Number(wallet.balance || 0) + amount) * 100) / 100;
  const expiresAt = new Date(Date.now() + Math.max(1, expiryDays) * 86400 * 1000).toISOString();

  // Insert ledger row FIRST so unique idempotency_key prevents concurrent double-credit
  const { error: txErr } = await supabase.from("wallet_transactions").insert({
    restaurant_id: restaurantId,
    wallet_id: wallet.id,
    customer_id: customerId,
    order_id: orderId,
    type: "push_cashback",
    amount,
    balance_after: newBalance,
    expires_at: expiresAt,
    idempotency_key: idempotencyKey,
    notes: `${percent}% cashback for enabling order alerts`,
  });

  if (txErr) {
    if (txErr.code === "23505") {
      return { awarded: false, amount: 0, reason: "already_awarded" };
    }
    return { awarded: false, amount: 0, reason: "error" };
  }

  await supabase
    .from("wallet_accounts")
    .update({
      balance: newBalance,
      updated_at: new Date().toISOString(),
    })
    .eq("id", wallet.id);

  return { awarded: true, amount };
}

/**
 * Takes back the opt-in cashback when its order is cancelled.
 * Never drives the wallet negative; safe to call more than once.
 */
export async function reversePushOptInCashback(
  supabase: SupabaseClient,
  orderId: string
): Promise<void> {
  const { data: tx } = await supabase
    .from("wallet_transactions")
    .select("restaurant_id, wallet_id, customer_id, amount")
    .eq("idempotency_key", `push_cashback:${orderId}`)
    .maybeSingle();
  if (!tx) return;

  const { data: wallet } = await supabase
    .from("wallet_accounts")
    .select("balance")
    .eq("id", tx.wallet_id)
    .maybeSingle();
  if (!wallet) return;

  const balance = Number(wallet.balance || 0);
  const amount = Math.min(balance, Number(tx.amount || 0));
  if (amount <= 0) return;
  const newBalance = Math.round((balance - amount) * 100) / 100;

  // Ledger row first: the unique key stops a double deduction.
  const { error } = await supabase.from("wallet_transactions").insert({
    restaurant_id: tx.restaurant_id,
    wallet_id: tx.wallet_id,
    customer_id: tx.customer_id,
    order_id: orderId,
    type: "adjustment",
    amount,
    balance_after: newBalance,
    idempotency_key: `push_cashback_reversal:${orderId}`,
    notes: "Alert cashback reversed: order cancelled",
  });
  if (error) return;

  await supabase
    .from("wallet_accounts")
    .update({ balance: newBalance, updated_at: new Date().toISOString() })
    .eq("id", tx.wallet_id);
}
