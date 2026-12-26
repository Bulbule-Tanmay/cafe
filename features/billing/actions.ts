"use server";

import { revalidatePath } from "next/cache";
import { withRestaurantAuth, getRestaurantEntitlement } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { APP_CONFIG } from "@/lib/config";
import { SettleBillSchema, type SettleBillInput } from "./validations";
import { normalizeIndianPhone } from "@/lib/phone";
import { neutralizeCsvFormula, ROUNDUP_MAX_INR } from "@/lib/wallet";
import type { ActiveBillableOrder, WalletLiabilityReport } from "./types";
import { getActiveOrdersForBilling } from "./queries";

/**
 * Settles a dining order, records single or split payments, generates a sequential
 * Indian FY tax invoice bill number, and marks the order completed.
 * Atomically handles voluntary cash round-up rewards (max ₹9) and wallet balance redemption.
 * Role required: owner, manager, cashier
 */
export async function settleBillAction(
  restaurantSlug: string,
  input: SettleBillInput
): Promise<
  ActionResult<{
    billNumber: string;
    grandTotal: number;
    roundupCredit: number;
    walletBalance: number;
  }>
> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, user, supabase }) => {
      // 1. Validate inputs
      const parsed = SettleBillSchema.safeParse(input);
      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues[0]?.message || "Validation failed",
        };
      }

      const {
        order_id,
        discount_type,
        discount_value,
        service_charge_percent,
        payments,
        roundup_credit,
        amount_received,
        customer_phone,
        wallet_redeem_amount,
      } = parsed.data;

      const entitlement = getRestaurantEntitlement(restaurant.plan_status);
      if (!entitlement.canBill) {
        return {
          success: false,
          error: "Billing is locked. An active subscription is required to settle bills.",
        };
      }

      // 2. Fetch Order with Items (verifying ownership)
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            id,
            price_snapshot,
            qty,
            modifiers_snapshot
          )
        `)
        .eq("id", order_id)
        .eq("restaurant_id", restaurant.id)
        .single();

      if (orderError || !order) {
        return { success: false, error: "Order not found." };
      }

      if (order.status === "cancelled") {
        return { success: false, error: "Cannot settle a cancelled order." };
      }

      if (order.payment_status === "paid" && order.bill_number) {
        return { success: false, error: `Order has already been billed as ${order.bill_number}.` };
      }

      // Normalize phone number if present
      const rawPhone = customer_phone || order.customer_phone;
      const normalizedPhoneResult = rawPhone ? normalizeIndianPhone(rawPhone) : null;
      const cleanPhone = normalizedPhoneResult?.isValid ? normalizedPhoneResult.normalized : null;

      // 3. Generate clean prefix from restaurant slug or config
      const prefix =
        restaurant.slug
          .split("-")
          .map((w: string) => w[0]?.toUpperCase() || "")
          .join("") || APP_CONFIG.billPrefix;

      // 4. Execute atomic settlement transaction via Postgres RPC
      const effectiveRoundup = Math.min(Math.max(roundup_credit || 0, 0), ROUNDUP_MAX_INR);

      const { data: settleRes, error: rpcError } = await supabase.rpc("settle_bill", {
        p_order_id: order.id,
        p_restaurant_id: restaurant.id,
        p_user_id: user.id,
        p_discount_type: discount_type,
        p_discount_value: discount_value,
        p_service_charge_percent: service_charge_percent,
        p_payments: payments.map((p) => ({
          method: p.method,
          amount: p.amount,
          reference: p.reference?.trim() || null,
        })),
        p_bill_prefix: prefix,
        p_roundup_credit: effectiveRoundup,
        p_amount_received: amount_received || null,
        p_customer_phone: cleanPhone || null,
        p_wallet_redeemed: wallet_redeem_amount || 0,
      });

      if (rpcError || !settleRes) {
        return {
          success: false,
          error: rpcError?.message || "Failed to settle bill. Please try again.",
        };
      }

      const generatedBillNo = settleRes.bill_number;
      const grandTotal = Number(settleRes.grand_total);
      const creditedReward = Number(settleRes.roundup_credit || 0);
      const newWalletBalance = Number(settleRes.wallet_balance || 0);

      // 5. If table was associated, resolve any pending waiter calls
      if (order.table_id) {
        await supabase
          .from("call_waiter_requests")
          .update({ status: "resolved" })
          .eq("restaurant_id", restaurant.id)
          .eq("table_id", order.table_id)
          .eq("status", "pending");
      }

      // 6. Audit log
      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: "bill.settled",
        entity: "order",
        entityId: order.id,
        meta: {
          billNumber: generatedBillNo,
          grandTotal,
          paymentsCount: payments.length,
          roundupCredit: creditedReward,
          walletRedeemed: Number(settleRes.wallet_redeemed || 0),
          walletBalanceAfter: newWalletBalance,
        },
      });

      // 7. Revalidate dashboard paths
      revalidatePath(`/${restaurantSlug}/dashboard/billing`);
      revalidatePath(`/${restaurantSlug}/dashboard`);
      revalidatePath(`/${restaurantSlug}/dashboard/tables`);

      return {
        success: true,
        data: {
          billNumber: generatedBillNo,
          grandTotal,
          roundupCredit: creditedReward,
          walletBalance: newWalletBalance,
        },
      };
    }
  );
}

/**
 * Look up diner reward wallet balance by customer mobile number at this restaurant.
 * Role required: owner, manager, cashier
 */
export async function getWalletBalanceAction(
  restaurantSlug: string,
  customerPhone: string
): Promise<
  ActionResult<{
    found: boolean;
    balance: number;
    customerId?: string;
    customerName?: string | null;
  }>
> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, supabase }) => {
      const phoneNorm = normalizeIndianPhone(customerPhone);
      if (!phoneNorm.isValid || !phoneNorm.normalized) {
        return { success: false, error: "Please enter a valid 10-digit mobile number." };
      }

      const { data, error } = await supabase.rpc("get_wallet_balance_by_phone", {
        p_restaurant_id: restaurant.id,
        p_phone: phoneNorm.normalized,
      });

      if (error || !data) {
        return { success: false, error: error?.message || "Failed to look up wallet balance." };
      }

      return {
        success: true,
        data: {
          found: Boolean(data.found),
          balance: Number(data.balance || 0),
          customerId: data.customer_id,
          customerName: data.customer_name,
        },
      };
    }
  );
}

/**
 * Manager void action for a wallet transaction.
 * Anti-abuse: writes an append-only reversing 'adjustment' ledger row, never deletes.
 * Role required: owner, manager
 */
export async function voidWalletTransactionAction(
  restaurantSlug: string,
  transactionId: string,
  reason: string
): Promise<ActionResult<{ voidedTxId: string; newBalance: number }>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager"],
    async ({ restaurant, user, supabase }) => {
      if (!transactionId) {
        return { success: false, error: "Transaction ID is required." };
      }
      if (!reason || reason.trim().length < 3) {
        return { success: false, error: "A valid audit reason is required to void transactions." };
      }

      const { data, error } = await supabase.rpc("void_wallet_transaction", {
        p_restaurant_id: restaurant.id,
        p_transaction_id: transactionId,
        p_user_id: user.id,
        p_reason: reason.trim(),
      });

      if (error || !data) {
        return { success: false, error: error?.message || "Failed to void transaction." };
      }

      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: "wallet.voided",
        entity: "wallet_transaction",
        entityId: transactionId,
        meta: {
          reason: reason.trim(),
          newBalance: data.new_balance,
        },
      });

      revalidatePath(`/${restaurantSlug}/dashboard/billing`);
      return {
        success: true,
        data: {
          voidedTxId: data.voided_tx_id,
          newBalance: Number(data.new_balance),
        },
      };
    }
  );
}

/**
 * Returns wallet liability reporting for this restaurant:
 * Total outstanding balance liability, total issued, total redeemed, total expired.
 * Role required: owner, manager
 */
export async function getWalletLiabilityReportAction(
  restaurantSlug: string
): Promise<ActionResult<WalletLiabilityReport>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager"],
    async ({ restaurant, supabase }) => {
      const { data, error } = await supabase.rpc("get_restaurant_wallet_liability", {
        p_restaurant_id: restaurant.id,
      });

      if (error || !data) {
        return { success: false, error: error?.message || "Failed to fetch liability report." };
      }

      return {
        success: true,
        data: {
          total_liability: Number(data.total_liability || 0),
          active_wallets: Number(data.active_wallets || 0),
          total_issued: Number(data.total_issued || 0),
          total_redeemed: Number(data.total_redeemed || 0),
          total_expired: Number(data.total_expired || 0),
        },
      };
    }
  );
}

/**
 * Exports wallet ledger rows to CSV with formula injection protection.
 * Role required: owner, manager
 */
export async function exportWalletLedgerCsvAction(
  restaurantSlug: string
): Promise<ActionResult<{ csv: string; filename: string }>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager"],
    async ({ restaurant, supabase }) => {
      const { data: rows, error } = await supabase
        .from("wallet_transactions")
        .select(`
          id,
          created_at,
          type,
          amount,
          balance_after,
          order_id,
          notes,
          customers (
            phone,
            name
          )
        `)
        .eq("restaurant_id", restaurant.id)
        .order("created_at", { ascending: false })
        .limit(1000);

      if (error || !rows) {
        return { success: false, error: "Failed to export ledger transactions." };
      }

      const headers = [
        "Date",
        "Transaction ID",
        "Customer Phone",
        "Customer Name",
        "Type",
        "Amount (INR)",
        "Balance After (INR)",
        "Order ID",
        "Notes",
      ];

      const csvRows = rows.map((r) => {
        const custRaw = r.customers;
        const cust = Array.isArray(custRaw) ? custRaw[0] : custRaw;
        return [
          neutralizeCsvFormula(new Date(r.created_at).toLocaleString("en-IN")),
          neutralizeCsvFormula(r.id),
          neutralizeCsvFormula(cust?.phone || ""),
          neutralizeCsvFormula(cust?.name || ""),
          neutralizeCsvFormula(r.type),
          neutralizeCsvFormula(r.amount),
          neutralizeCsvFormula(r.balance_after),
          neutralizeCsvFormula(r.order_id || ""),
          neutralizeCsvFormula(r.notes || ""),
        ].join(",");
      });

      const csv = [headers.join(","), ...csvRows].join("\n");
      const filename = `wallet-ledger-${restaurant.slug}-${new Date().toISOString().slice(0, 10)}.csv`;

      return {
        success: true,
        data: { csv, filename },
      };
    }
  );
}

/**
 * Fresh list of unpaid orders, so the billing screen picks up items added after it opened.
 * Role required: owner, manager, cashier
 */
export async function getActiveBillsAction(
  restaurantSlug: string
): Promise<ActionResult<ActiveBillableOrder[]>> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager", "cashier"], async ({ restaurant }) => ({
    success: true,
    data: await getActiveOrdersForBilling(restaurant.id),
  }));
}
