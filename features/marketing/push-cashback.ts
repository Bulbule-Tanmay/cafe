import type { SupabaseClient } from "@supabase/supabase-js";
import { calculatePushCashback } from "@/lib/wallet";

export interface AwardPushCashbackResult {
  awarded: boolean;
  amount: number;
  reason?: "disabled" | "needs_phone" | "already_awarded" | "zero" | "error";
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
  } = params;

  if (!enabled || percent <= 0) {
    return { awarded: false, amount: 0, reason: "disabled" };
  }

  const amount = calculatePushCashback(grandTotal, percent);
  if (amount <= 0) {
    return { awarded: false, amount: 0, reason: "zero" };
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
