"use client";

import { useState } from "react";
import { CustomerOrderStatusView } from "@/features/orders/components/customer-order-status-view";
import { LiveOrdersBoard } from "@/features/orders/components/live-orders-board";
import { OrderRecord } from "@/features/orders/types";

const mockRestaurant = {
  id: "rest-001",
  name: "Cafe Mocha Artisan Coffee",
  slug: "cafe-mocha",
  currency: "INR",
  gst_enabled: true,
  gst_rate: 5,
  prices_include_gst: true,
  accepts_takeaway: true,
  phone: "+91 98450 12345",
  address: "100ft Road, Indiranagar, Bengaluru, Karnataka 560038",
};

const mockTakeawayOrder: OrderRecord = {
  id: "ord_takeaway_demo_101",
  restaurant_id: "rest-001",
  table_id: null,
  table_label: undefined,
  order_no: "ORD-101",
  source: "qr",
  order_type: "takeaway",
  pickup_code: "0482",
  pickup_estimated_at: "2026-11-23T19:15:00.000Z",
  cancellation_deadline: "2026-11-23T19:02:00.000Z",
  is_no_show: false,
  no_show_at: null,
  public_token: "tok_preview_takeaway_482",
  status: "preparing",
  customer_name: "Rahul Verma",
  customer_phone: "9876543210",
  note: "Extra napkins please",
  subtotal: 380,
  tax_total: 19,
  discount_total: 0,
  round_off: 0,
  grand_total: 399,
  payment_status: "unpaid",
  bill_number: null,
  accepted_at: "2026-11-23T18:56:00.000Z",
  completed_at: null,
  created_at: new Date(Date.now() - 12 * 60_000).toISOString(),
  items: [
    {
      id: "item_ord_1",
      order_id: "ord_takeaway_demo_101",
      menu_item_id: "menu_1",
      name_snapshot: "Artisan Iced Pour Over",
      price_snapshot: 220,
      qty: 1,
      modifiers_snapshot: [],
      item_note: "Light ice",
      status: "preparing",
      created_at: new Date(Date.now() - 12 * 60_000).toISOString(),
    },
    {
      id: "item_ord_2",
      order_id: "ord_takeaway_demo_101",
      menu_item_id: "menu_2",
      name_snapshot: "Butter Almond Croissant",
      price_snapshot: 160,
      qty: 1,
      modifiers_snapshot: [],
      item_note: "Warm up slightly",
      status: "preparing",
      created_at: new Date(Date.now() - 12 * 60_000).toISOString(),
    },
  ],
};

const mockTakeawayReadyOrder: OrderRecord = {
  id: "ord_takeaway_demo_102",
  restaurant_id: "rest-001",
  table_id: null,
  table_label: undefined,
  order_no: "ORD-102",
  source: "qr",
  order_type: "takeaway",
  pickup_code: "7193",
  pickup_estimated_at: "2026-11-23T19:05:00.000Z",
  cancellation_deadline: "2026-11-23T18:50:00.000Z",
  is_no_show: false,
  no_show_at: null,
  public_token: "tok_preview_takeaway_7193",
  status: "ready",
  customer_name: "Pooja Hegde",
  customer_phone: "9812345678",
  note: null,
  subtotal: 420,
  tax_total: 21,
  discount_total: 0,
  round_off: 0,
  grand_total: 441,
  payment_status: "unpaid",
  bill_number: null,
  accepted_at: "2026-11-23T18:49:00.000Z",
  completed_at: null,
  created_at: new Date(Date.now() - 18 * 60_000).toISOString(),
  items: [
    {
      id: "item_ord_3",
      order_id: "ord_takeaway_demo_102",
      menu_item_id: "menu_3",
      name_snapshot: "Avocado Sourdough Toast",
      price_snapshot: 280,
      qty: 1,
      modifiers_snapshot: [],
      item_note: null,
      status: "ready",
      created_at: new Date(Date.now() - 18 * 60_000).toISOString(),
    },
    {
      id: "item_ord_4",
      order_id: "ord_takeaway_demo_102",
      menu_item_id: "menu_4",
      name_snapshot: "Cold Brew Tonic",
      price_snapshot: 140,
      qty: 1,
      modifiers_snapshot: [],
      item_note: null,
      status: "ready",
      created_at: new Date(Date.now() - 18 * 60_000).toISOString(),
    },
  ],
};

const mockDineInOrder: OrderRecord = {
  id: "ord_dinein_demo_103",
  restaurant_id: "rest-001",
  table_id: "tbl-04",
  table_label: "T-04",
  order_no: "ORD-103",
  source: "qr",
  order_type: "dine_in",
  pickup_code: null,
  pickup_estimated_at: null,
  cancellation_deadline: null,
  is_no_show: false,
  no_show_at: null,
  public_token: "tok_preview_dinein_103",
  status: "pending",
  customer_name: "Vikram Mehta",
  customer_phone: null,
  note: null,
  subtotal: 500,
  tax_total: 25,
  discount_total: 0,
  round_off: 0,
  grand_total: 525,
  payment_status: "unpaid",
  bill_number: null,
  accepted_at: null,
  completed_at: null,
  created_at: new Date(Date.now() - 3 * 60_000).toISOString(),
  items: [
    {
      id: "item_ord_5",
      order_id: "ord_dinein_demo_103",
      menu_item_id: "menu_5",
      name_snapshot: "Truffle Mushroom Pasta",
      price_snapshot: 500,
      qty: 1,
      modifiers_snapshot: [],
      item_note: "Medium spicy",
      status: "pending",
      created_at: new Date(Date.now() - 3 * 60_000).toISOString(),
    },
  ],
};

const mockInitialOrders: OrderRecord[] = [
  mockTakeawayOrder,
  mockTakeawayReadyOrder,
  mockDineInOrder,
];

export default function PreviewTakeawayPage() {
  const [view, setView] = useState<"tracker" | "kds">("tracker");

  return (
    <div className="min-h-screen bg-[#eef7e7]">
      {/* Top Preview Switcher Bar */}
      <div className="bg-[#0f1a0c] text-white px-4 py-3 sticky top-0 z-50 flex items-center justify-between border-b border-white/10 shadow-md">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm tracking-wide">Takeaway Preview:</span>
          <span className="text-xs text-white/70 hidden sm:inline">
            Phase 6B (Pay at Pickup, 4-digit code, KDS)
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setView("tracker")}
            className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
              view === "tracker"
                ? "bg-[#C46A47] text-white shadow"
                : "text-white/80 hover:text-white"
            }`}
          >
            📱 Diner Tracker (#0482)
          </button>
          <button
            type="button"
            onClick={() => setView("kds")}
            className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
              view === "kds"
                ? "bg-[#C46A47] text-white shadow"
                : "text-white/80 hover:text-white"
            }`}
          >
            👨‍🍳 Kitchen / Staff KDS
          </button>
        </div>
      </div>

      {/* Render selected view */}
      {view === "tracker" ? (
        <div className="max-w-2xl mx-auto py-6 px-4">
          <CustomerOrderStatusView
            restaurant={mockRestaurant}
            initialOrder={mockTakeawayOrder}
          />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto py-6 px-4">
          <LiveOrdersBoard
            restaurant={mockRestaurant}
            initialOrders={mockInitialOrders}
            initialWaiterCalls={[]}
          />
        </div>
      )}
    </div>
  );
}
