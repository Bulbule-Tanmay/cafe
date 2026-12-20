"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  Search,
  ShoppingBag,
  BellRing,
  ChevronRight,
  Plus,
  Minus,
  Check,
  Receipt,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { FoodMark } from "@/components/ui/food-mark";
import { Badge } from "@/components/ui/badge";
import { formatINR, calculateBill } from "@/lib/money";
import { Category, MenuItem, ModifierGroup } from "@/features/menu/types";
import { CartItem, CartModifier } from "../types";
import { placeOrderAction, callWaiterAction } from "../actions";
import { validateAndApplyCouponAction } from "@/features/marketing/actions";
import { createClient } from "@/lib/supabase/client";

const ModifierSheet = dynamic(
  () => import("./modifier-sheet").then((mod) => mod.ModifierSheet),
  { ssr: false }
);

const CartDrawer = dynamic(
  () => import("./cart-drawer").then((mod) => mod.CartDrawer),
  { ssr: false }
);

const PushOptInBanner = dynamic(
  () =>
    import("@/features/marketing/components/push-opt-in-banner").then(
      (mod) => mod.PushOptInBanner
    ),
  { ssr: false }
);

interface CustomerOrderingViewProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    gst_enabled: boolean;
    gst_rate: number;
    prices_include_gst: boolean;
    upi_id: string | null;
    accepts_takeaway?: boolean;
    takeaway_prep_min?: number;
    geofence_enabled?: boolean;
    qr_ordering_paused?: boolean;
  };
  table?: {
    id: string;
    label: string;
    slug: string;
    section: string | null;
  } | null;
  categories: Category[];
  items: MenuItem[];
  modifierGroups: ModifierGroup[];
  initialOrderType?: "dine_in" | "takeaway";
}

export function CustomerOrderingView({
  restaurant,
  table,
  categories,
  items,
  modifierGroups,
  initialOrderType,
}: CustomerOrderingViewProps) {
  const router = useRouter();

  // Order type: "dine_in" (requires table) or "takeaway"
  const [orderType, setOrderType] = useState<"dine_in" | "takeaway">(
    initialOrderType || (table ? "dine_in" : "takeaway")
  );

  // Client states
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [vegOnly, setVegOnly] = useState(false);

  // Cart state persisted per table or takeaway in localStorage
  const cartStorageKey = table
    ? `cryemic_cart_${restaurant.slug}_${table.slug}`
    : `cryemic_cart_${restaurant.slug}_takeaway`;
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modifier sheet state
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, string>>({}); // groupId -> modifierId

  // Checkout inputs
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const idempotencyKeyRef = useRef<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const handleTurnstileVerify = useCallback((token: string) => setTurnstileToken(token), []);
  const handleTurnstileExpire = useCallback(() => setTurnstileToken(""), []);

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  // Call waiter state
  const [callingWaiter, setCallingWaiter] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);

  // Load cart from localStorage with backwards compatibility migration
  useEffect(() => {
    try {
      if (table) {
        const legacyKey = `dineflow_cart_${restaurant.slug}_${table.slug}`;
        const legacy = localStorage.getItem(legacyKey);
        if (legacy && !localStorage.getItem(cartStorageKey)) {
          localStorage.setItem(cartStorageKey, legacy);
          localStorage.removeItem(legacyKey);
        }
      }
      const stored = localStorage.getItem(cartStorageKey);
      if (stored) {
        const parsedCart = JSON.parse(stored);
        Promise.resolve().then(() => setCart(parsedCart));
      }
    } catch {
      // Ignore
    }
    Promise.resolve().then(() => setCartLoaded(true));
  }, [cartStorageKey, restaurant.slug, table]);

  // Persist cart to localStorage
  useEffect(() => {
    if (!cartLoaded) return;
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, cartLoaded, cartStorageKey]);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(search.toLowerCase()));

      const matchCategory =
        activeCategory === "all" || item.category_id === activeCategory;

      const matchVeg = !vegOnly || item.is_veg;

      return matchSearch && matchCategory && matchVeg && item.is_available;
    });
  }, [items, search, activeCategory, vegOnly]);

  // Add item without modifiers
  const handleQuickAdd = (item: MenuItem) => {
    const existingIndex = cart.findIndex(
      (c) => c.menuItemId === item.id && c.selectedModifiers.length === 0
    );

    if (existingIndex > -1) {
      setCart((prev) =>
        prev.map((c, i) => (i === existingIndex ? { ...c, qty: c.qty + 1 } : c))
      );
    } else {
      setCart((prev) => [
        ...prev,
        {
          id: `${item.id}_default`,
          menuItemId: item.id,
          name: item.name,
          basePrice: item.price,
          qty: 1,
          isVeg: item.is_veg,
          selectedModifiers: [],
          itemNote: "",
        },
      ]);
    }
  };

  // Open customization bottom sheet
  const handleOpenCustomization = (item: MenuItem) => {
    setCustomizingItem(item);
    // Pre-select first option for required groups
    const defaults: Record<string, string> = {};
    for (const mg of item.modifier_groups || []) {
      if (mg.required && mg.modifiers && mg.modifiers.length > 0) {
        defaults[mg.id] = mg.modifiers[0].id;
      }
    }
    setSelectedModifiers(defaults);
  };

  // Confirm custom item into cart
  const handleAddCustomizedItem = () => {
    if (!customizingItem) return;

    const chosenModifiers: CartModifier[] = [];
    for (const mg of customizingItem.modifier_groups || []) {
      const chosenModId = selectedModifiers[mg.id];
      if (chosenModId) {
        const mod = mg.modifiers?.find((m) => m.id === chosenModId);
        if (mod) {
          chosenModifiers.push({
            groupId: mg.id,
            groupName: mg.name,
            modifierId: mod.id,
            name: mod.name,
            extraPrice: mod.extra_price,
          });
        }
      }
    }

    const modifierKey = chosenModifiers.map((m) => m.modifierId).sort().join("_");
    const cartLineId = `${customizingItem.id}_${modifierKey || "none"}`;

    const existingIndex = cart.findIndex((c) => c.id === cartLineId);

    if (existingIndex > -1) {
      setCart((prev) =>
        prev.map((c, i) => (i === existingIndex ? { ...c, qty: c.qty + 1 } : c))
      );
    } else {
      setCart((prev) => [
        ...prev,
        {
          id: cartLineId,
          menuItemId: customizingItem.id,
          name: customizingItem.name,
          basePrice: customizingItem.price,
          qty: 1,
          isVeg: customizingItem.is_veg,
          selectedModifiers: chosenModifiers,
          itemNote: "",
        },
      ]);
    }

    setCustomizingItem(null);
  };

  const handleUpdateQty = (cartLineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.id === cartLineId) {
            const newQty = c.qty + delta;
            return newQty > 0 ? { ...c, qty: newQty } : null;
          }
          return c;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleUpdateItemNote = (cartLineId: string, note: string) => {
    setCart((prev) =>
      prev.map((c) => (c.id === cartLineId ? { ...c, itemNote: note } : c))
    );
  };

  // Live bill calculation for cart
  const billBreakdown = useMemo(() => {
    const calculationItems = cart.map((c) => ({
      price: c.basePrice,
      qty: c.qty,
      modifiersPrice: c.selectedModifiers.reduce((sum, m) => sum + m.extraPrice, 0),
    }));

    const discountConfig = appliedCoupon
      ? { type: "flat" as const, value: appliedCoupon.discountAmount }
      : null;

    return calculateBill({
      items: calculationItems,
      gstEnabled: restaurant.gst_enabled,
      gstRate: restaurant.gst_rate,
      pricesIncludeGst: restaurant.prices_include_gst,
      discount: discountConfig,
    });
  }, [cart, restaurant, appliedCoupon]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    setCouponError(null);

    const rawSubtotal = cart.reduce((sum, c) => {
      const mods = c.selectedModifiers.reduce((mSum, m) => mSum + m.extraPrice, 0);
      return sum + (c.basePrice + mods) * c.qty;
    }, 0);

    const res = await validateAndApplyCouponAction(restaurant.slug, {
      code: couponCode.trim(),
      order_amount: rawSubtotal,
      customer_phone: customerPhone.trim() || undefined,
    });

    setApplyingCoupon(false);
    if (!res.success || !res.data) {
      setCouponError(res.error || "Invalid coupon code");
      return;
    }

    setAppliedCoupon({
      code: res.data.code,
      discountAmount: res.data.discountAmount,
    });
  };

  const totalItemsCount = cart.reduce((sum, c) => sum + c.qty, 0);

  // Handle Checkout / Place Order
  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    if (orderType === "takeaway") {
      const cleanPhone = customerPhone.replace(/\D/g, "").slice(-10);
      if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
        setOrderError("Please enter a valid 10-digit Indian mobile number for takeaway pickup.");
        return;
      }
    }

    setPlacingOrder(true);
    setOrderError(null);

    // Request diner location ONLY at order-submit time for dine-in when geofence is enabled.
    let reportedLat: number | null | undefined = undefined;
    let reportedLng: number | null | undefined = undefined;
    let reportedAccuracy: number | null | undefined = undefined;

    if (orderType === "dine_in" && restaurant.geofence_enabled) {
      try {
        if (typeof navigator !== "undefined" && navigator.geolocation) {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 8000,
              maximumAge: 30000,
            });
          });
          reportedLat = pos.coords.latitude;
          reportedLng = pos.coords.longitude;
          reportedAccuracy = pos.coords.accuracy;
        }
      } catch {
        // Location denied or unavailable — server will hold as awaiting_confirmation
        reportedLat = null;
        reportedLng = null;
        reportedAccuracy = null;
      }
    }

    // Generate one idempotency key per cart submit attempt to stop double taps/replays
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    }

    const payload = {
      table_id: orderType === "dine_in" && table ? table.id : undefined,
      order_type: orderType,
      customer_name: customerName,
      customer_phone: customerPhone,
      note: orderNote,
      honeypot,
      turnstile_token: turnstileToken || null,
      idempotency_key: idempotencyKeyRef.current,
      lat: reportedLat,
      lng: reportedLng,
      accuracy_m: reportedAccuracy,
      items: cart.map((c) => ({
        menu_item_id: c.menuItemId,
        qty: c.qty,
        modifier_ids: c.selectedModifiers.map((m) => m.modifierId),
        item_note: c.itemNote,
      })),
    };

    const res = await placeOrderAction(restaurant.slug, payload);
    setPlacingOrder(false);

    if (res.success && res.data) {
      // Clear cart & reset idempotency key
      idempotencyKeyRef.current = null;
      setCart([]);
      try {
        localStorage.removeItem(cartStorageKey);
      } catch {
        // Ignore
      }

      // Fast-path broadcast new order notification to staff dashboard
      try {
        const supabase = createClient();
        const liveChannel = supabase.channel(`live-orders-${restaurant.id}`);
        liveChannel.subscribe((status: string) => {
          if (status === "SUBSCRIBED") {
            liveChannel.send({
              type: "broadcast",
              event: "new_order",
              payload: {
                orderId: res.data?.orderId,
                orderNo: res.data?.orderNo,
                orderType,
              },
            });
          }
        });
      } catch {
        // Non-blocking fallback
      }

      // Redirect to live order tracking view
      if (orderType === "takeaway") {
        router.push(
          `/${restaurant.slug}/order/${res.data.publicToken || res.data.orderId}`
        );
      } else {
        router.push(
          `/${restaurant.slug}/${table?.slug || "order"}?orderId=${res.data.orderId}`
        );
      }
    } else {
      setOrderError(res.error || "Failed to place order. Please check with counter staff.");
    }
  };

  // Handle Call Waiter
  const handleCallWaiter = async () => {
    if (!table) return;
    setCallingWaiter(true);
    const res = await callWaiterAction(restaurant.slug, {
      table_id: table.id,
      type: "call_waiter",
    });
    setCallingWaiter(false);

    if (res.success) {
      setWaiterCalled(true);
      setTimeout(() => setWaiterCalled(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col items-center">
      {/* Mobile Frame Container (max-w-[480px]) */}
      <div className="w-full max-w-[480px] bg-surface min-h-screen flex flex-col shadow-xs border-x border-line relative pb-28">
        {/* Header */}
        <header className="p-4 border-b border-line bg-surface sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[8px] bg-primary flex items-center justify-center text-white shrink-0 shadow-xs">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-base font-bold text-ink leading-tight truncate capitalize">
                  {restaurant.name}
                </h1>
                {orderType === "takeaway" || !table ? (
                  <p className="text-xs font-bold text-amber-800 flex items-center gap-1">
                    <span>🥡 Takeaway (Pickup)</span>
                  </p>
                ) : (
                  <p className="text-xs font-bold text-primary flex items-center gap-1">
                    <span>{table.label}</span>
                    {table.section && (
                      <span className="text-muted font-normal">· {table.section}</span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {orderType === "takeaway" || !table ? (
              <div className="px-2.5 py-1 rounded-[6px] bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold">
                ⚡ Ready ~{restaurant.takeaway_prep_min || 15}m
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCallWaiter}
                disabled={callingWaiter || waiterCalled}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-xs font-medium transition-colors ${
                  waiterCalled
                    ? "bg-success text-white border-transparent"
                    : "border-line text-ink hover:bg-bg"
                }`}
              >
                {callingWaiter ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : waiterCalled ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Waiter Alerted
                  </>
                ) : (
                  <>
                    <BellRing className="w-3.5 h-3.5 text-muted" />
                    Call Waiter
                  </>
                )}
              </button>
            )}
          </div>

          {/* Search & Veg Filter */}
          <div className="mt-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search food, coffee, snacks..."
                className="w-full h-9 pl-9 pr-3 rounded-[6px] bg-bg border border-line text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              className={`h-9 px-3 rounded-[6px] border text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
                vegOnly
                  ? "bg-success text-white border-transparent"
                  : "bg-bg text-ink border-line hover:border-success/40"
              }`}
            >
              <FoodMark isVeg={true} size="sm" />
              Veg Only
            </button>
          </div>

          {/* Sticky Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pt-3 pb-1 no-scrollbar text-xs">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors ${
                activeCategory === "all"
                  ? "bg-primary text-white"
                  : "bg-bg text-ink border border-line hover:border-primary/40"
              }`}
            >
              All Items ({items.filter((i) => i.is_available).length})
            </button>

            {categories.map((cat) => {
              const count = items.filter(
                (i) => i.category_id === cat.id && i.is_available
              ).length;
              if (count === 0) return null;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors ${
                    activeCategory === cat.id
                      ? "bg-primary text-white"
                      : "bg-bg text-ink border border-line hover:border-primary/40"
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </header>

        {/* Menu Items List */}
        <main className="p-4 space-y-3 flex-1">
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center text-muted">
              <p className="font-semibold text-sm text-ink">No items found</p>
              <p className="text-xs text-muted mt-0.5">
                {vegOnly ? "No vegetarian items in this category" : "Try searching something else"}
              </p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const hasModifiers =
                item.modifier_groups && item.modifier_groups.length > 0;

              // Find quantity already in cart
              const inCartQty = cart
                .filter((c) => c.menuItemId === item.id)
                .reduce((sum, c) => sum + c.qty, 0);

              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-[10px] border border-line bg-surface hover:border-[#D5CABE] transition-all flex items-start justify-between gap-3 shadow-2xs"
                >
                  {item.image_url && (
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-[8px] overflow-hidden bg-bg shrink-0 border border-line/60 self-center">
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 64px, 80px"
                        className="object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <FoodMark isVeg={item.is_veg} size="sm" />
                      {item.is_bestseller && (
                        <Badge variant="warning" className="text-[9px] py-0 px-1 font-bold">
                          Bestseller
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-sm font-semibold text-ink leading-tight">
                      {item.name}
                    </h3>

                    <p className="text-xs font-bold tabular-nums text-ink">
                      {formatINR(item.price)}
                    </p>

                    {item.description && (
                      <p className="text-[11px] text-muted line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Add / Stepper Control */}
                  <div className="flex flex-col items-end gap-1 shrink-0 self-center">
                    {hasModifiers ? (
                      <button
                        type="button"
                        onClick={() => handleOpenCustomization(item)}
                        className="px-3 py-1.5 rounded-[6px] border border-primary text-primary font-bold text-xs hover:bg-primary hover:text-white transition-colors"
                      >
                        {inCartQty > 0 ? `Add (${inCartQty}) +` : "Customize +"}
                      </button>
                    ) : inCartQty > 0 ? (
                      <div className="flex items-center gap-1.5 bg-primary text-white rounded-[6px] px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => {
                            const cartLine = cart.find(
                              (c) => c.menuItemId === item.id
                            );
                            if (cartLine) handleUpdateQty(cartLine.id, -1);
                          }}
                          className="p-0.5 hover:bg-primary-hover rounded"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold tabular-nums px-1">
                          {inCartQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(item)}
                          className="p-0.5 hover:bg-primary-hover rounded"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        className="px-4 py-1.5 rounded-[6px] border border-primary text-primary font-bold text-xs hover:bg-primary hover:text-white transition-colors"
                      >
                        ADD +
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </main>

        {/* Sticky Bottom Cart Bar */}
        {totalItemsCount > 0 && (
          <div className="fixed bottom-0 max-w-[480px] w-full p-3 bg-surface/95 backdrop-blur-xs border-t border-line z-30">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="w-full h-12 rounded-[8px] bg-primary text-white px-4 flex items-center justify-between font-medium shadow-xs hover:bg-primary-hover transition-colors"
            >
              <div className="flex items-center gap-2 text-sm">
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"} ·{" "}
                  {formatINR(billBreakdown.grandTotal)}
                </span>
              </div>
              <span className="text-xs font-semibold flex items-center gap-1">
                View Order
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}

        {/* MODIFIER BOTTOM SHEET (Lazy Loaded) */}
        {customizingItem && (
          <ModifierSheet
            customizingItem={customizingItem}
            selectedModifiers={selectedModifiers}
            onSelectModifier={(groupId, modifierId) =>
              setSelectedModifiers((prev) => ({
                ...prev,
                [groupId]: modifierId,
              }))
            }
            onAddCustomizedItem={handleAddCustomizedItem}
            onClose={() => setCustomizingItem(null)}
          />
        )}

        {/* CART REVIEW DRAWER / MODAL (Lazy Loaded) */}
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          restaurant={restaurant}
          table={table}
          orderType={orderType}
          onOrderTypeChange={(t) => setOrderType(t)}
          acceptsTakeaway={restaurant.accepts_takeaway !== false}
          takeawayPrepMin={restaurant.takeaway_prep_min || 15}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onUpdateItemNote={handleUpdateItemNote}
          orderNote={orderNote}
          setOrderNote={setOrderNote}
          customerName={customerName}
          setCustomerName={setCustomerName}
          customerPhone={customerPhone}
          setCustomerPhone={setCustomerPhone}
          marketingConsent={marketingConsent}
          setMarketingConsent={setMarketingConsent}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          appliedCoupon={appliedCoupon}
          couponError={couponError}
          applyingCoupon={applyingCoupon}
          onApplyCoupon={handleApplyCoupon}
          onRemoveCoupon={() => {
            setAppliedCoupon(null);
            setCouponCode("");
          }}
          billBreakdown={billBreakdown}
          placingOrder={placingOrder}
          orderError={orderError}
          onPlaceOrder={handlePlaceOrder}
          honeypot={honeypot}
          setHoneypot={setHoneypot}
          geofenceEnabled={Boolean(restaurant.geofence_enabled)}
          qrOrderingPaused={Boolean(restaurant.qr_ordering_paused)}
          onTurnstileVerify={handleTurnstileVerify}
          onTurnstileExpire={handleTurnstileExpire}
        />

        {/* Push Notification Opt-in Modal (Platform USP) - manual trigger only on cold menu browsing */}
        <PushOptInBanner
          slug={restaurant.slug}
          restaurantName={restaurant.name}
          customerPhone={customerPhone.trim() || null}
          trigger="manual"
        />
      </div>
    </div>
  );
}
