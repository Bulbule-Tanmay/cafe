"use server";

import { revalidatePath } from "next/cache";
import { calculateBill, generateBillNumber } from "@/lib/money";
import { withRestaurantAuth, getRestaurantEntitlement } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { APP_CONFIG } from "@/lib/config";
import { SettleBillSchema, type SettleBillInput } from "./validations";

interface OrderItemSnapshot {
  id: string;
  price_snapshot: number;
  qty: number;
  modifiers_snapshot?: Array<{ extra_price?: number }>;
}

/**
 * Settles a dining order, records single or split payments, generates a sequential
 * Indian FY tax invoice bill number, and marks the order completed.
 * Role required: owner, manager, cashier
 */
export async function settleBillAction(
  restaurantSlug: string,
  input: SettleBillInput
): Promise<ActionResult<{ billNumber: string; grandTotal: number }>> {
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

      const { order_id, discount_type, discount_value, service_charge_percent, payments } =
        parsed.data;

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

      // 3. Generate clean prefix from restaurant slug or config
      const prefix =
        restaurant.slug
          .split("-")
          .map((w: string) => w[0]?.toUpperCase() || "")
          .join("") || APP_CONFIG.billPrefix;

      // 4. Execute atomic settlement transaction via Postgres RPC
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
      });

      if (rpcError || !settleRes) {
        return {
          success: false,
          error: rpcError?.message || "Failed to settle bill. Please try again.",
        };
      }

      const generatedBillNo = settleRes.bill_number;
      const grandTotal = Number(settleRes.grand_total);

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
        },
      };
    }
  );
}
