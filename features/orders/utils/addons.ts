import type { OrderRecord } from "../types";

/** True for items added after the order was placed that the kitchen has not finished yet. */
export function isNewAddon(order: Pick<OrderRecord, "status" | "addon_since">, createdAt: string) {
  if (!order.addon_since || !["pending", "accepted", "preparing"].includes(order.status)) return false;
  return new Date(createdAt).getTime() >= new Date(order.addon_since).getTime();
}
