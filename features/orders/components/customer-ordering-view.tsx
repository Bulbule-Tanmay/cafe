"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  Search,
  ShoppingBag,
  BellRing,
  ChevronRight,
  Plus,
  Minus,
  X,
  Loader2,
  Check,
  Receipt,
  Phone,
  User,
  Tag,
} from "lucide-react";
import { FoodMark } from "@/components/ui/food-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR, calculateBill } from "@/lib/money";
import { Category, MenuItem, ModifierGroup } from "@/features/menu/types";
import { CartItem, CartModifier } from "../types";
import { placeOrderAction, callWaiterAction } from "../actions";
import { validateAndApplyCouponAction } from "@/features/marketing/actions";
import { PushOptInBanner } from "@/features/marketing/components/push-opt-in-banner";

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
  };
  table: {
    id: string;
    label: string;
    slug: string;
    section: string | null;
  };
  categories: Category[];
  items: MenuItem[];
  modifierGroups: ModifierGroup[];
}

export function CustomerOrderingView({
  restaurant,
  table,
  categories,
  items,
  modifierGroups,
}: CustomerOrderingViewProps) {
  const router = useRouter();

  // Client states
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>(categories[0]?.id || "all");
  const [vegOnly, setVegOnly] = useState(false);

  // Cart state persisted per table in localStorage (migrates legacy dineflow_cart_ keys)
  const cartStorageKey = `cryemic_cart_${restaurant.slug}_${table.slug}`;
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
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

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
      const legacyKey = `dineflow_cart_${restaurant.slug}_${table.slug}`;
      const legacy = localStorage.getItem(legacyKey);
      if (legacy && !localStorage.getItem(cartStorageKey)) {
        localStorage.setItem(cartStorageKey, legacy);
        localStorage.removeItem(legacyKey);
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
  }, [cartStorageKey, restaurant.slug, table.slug]);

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

    setPlacingOrder(true);
    setOrderError(null);

    const payload = {
      table_id: table.id,
      order_type: "dine_in" as const,
      customer_name: customerName,
      customer_phone: customerPhone,
      note: orderNote,
      honeypot,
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
      // Clear cart
      setCart([]);
      try {
        localStorage.removeItem(cartStorageKey);
      } catch {
        // Ignore
      }
      // Redirect to live order tracking view
      router.push(`/${restaurant.slug}/${table.slug}?orderId=${res.data.orderId}`);
    } else {
      setOrderError(res.error || "Failed to place order. Please check with counter staff.");
    }
  };

  // Handle Call Waiter
  const handleCallWaiter = async () => {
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
                <p className="text-xs font-bold text-primary flex items-center gap-1">
                  <span>{table.label}</span>
                  {table.section && (
                    <span className="text-muted font-normal">· {table.section}</span>
                  )}
                </p>
              </div>
            </div>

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

        {/* MODIFIER BOTTOM SHEET */}
        {customizingItem && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-[480px] bg-surface rounded-t-[16px] sm:rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[85vh]">
              <div className="p-4 border-b border-line flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-bold text-ink">
                    Customize {customizingItem.name}
                  </h3>
                  <p className="text-xs font-bold text-primary tabular-nums mt-0.5">
                    Base: {formatINR(customizingItem.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomizingItem(null)}
                  className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
                {customizingItem.modifier_groups?.map((mg) => (
                  <div key={mg.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">{mg.name}</span>
                      <span className="text-[10px] text-muted">
                        {mg.required ? "Required" : "Optional"}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {mg.modifiers?.map((m) => {
                        const isSelected = selectedModifiers[mg.id] === m.id;
                        return (
                          <label
                            key={m.id}
                            className={`flex items-center justify-between p-2.5 rounded-[8px] border cursor-pointer transition-colors ${
                              isSelected
                                ? "border-primary bg-primary/5 text-ink font-semibold"
                                : "border-line bg-surface text-muted"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={mg.id}
                                checked={isSelected}
                                onChange={() =>
                                  setSelectedModifiers((prev) => ({
                                    ...prev,
                                    [mg.id]: m.id,
                                  }))
                                }
                                className="text-primary focus:ring-primary"
                              />
                              <span>{m.name}</span>
                            </div>
                            <span className="tabular-nums">
                              {m.extra_price > 0 ? `+${formatINR(m.extra_price)}` : "Free"}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-line bg-[#FAF7F2]">
                <Button onClick={handleAddCustomizedItem} className="w-full">
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* CART REVIEW DRAWER / MODAL */}
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-[480px] bg-surface rounded-t-[16px] sm:rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="p-4 border-b border-line flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">
                    Review Order
                  </h3>
                  <p className="text-xs text-muted">
                    {table.label} · {restaurant.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
                {orderError && (
                  <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
                    {orderError}
                  </div>
                )}

                {/* Items in cart */}
                <div className="divide-y divide-line">
                  {cart.map((c) => {
                    const unitPrice =
                      c.basePrice +
                      c.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0);

                    return (
                      <div key={c.id} className="py-3 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5">
                              <FoodMark isVeg={c.isVeg} size="sm" />
                              <span className="font-semibold text-ink text-sm">
                                {c.name}
                              </span>
                            </div>

                            {c.selectedModifiers.length > 0 && (
                              <p className="text-[11px] text-muted italic mt-0.5">
                                {c.selectedModifiers.map((m) => m.name).join(", ")}
                              </p>
                            )}

                            <span className="text-xs font-bold tabular-nums text-ink mt-0.5 block">
                              {formatINR(unitPrice * c.qty)}
                            </span>
                          </div>

                          {/* Stepper */}
                          <div className="flex items-center gap-2 border border-line rounded-[6px] px-2 py-1">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(c.id, -1)}
                              className="text-muted hover:text-ink"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-bold tabular-nums text-xs min-w-4 text-center">
                              {c.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(c.id, 1)}
                              className="text-muted hover:text-ink"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Per-item note */}
                        <input
                          type="text"
                          value={c.itemNote}
                          onChange={(e) => handleUpdateItemNote(c.id, e.target.value)}
                          placeholder="Note for chef (e.g. less ice, extra hot)..."
                          className="w-full text-[11px] p-1.5 rounded-[4px] bg-[#FAF7F2] border border-line placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Overall Order Note */}
                <div>
                  <label className="block text-[11px] font-semibold text-ink mb-1">
                    Special Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="e.g. Bring drinks together"
                    className="w-full text-xs p-2 rounded-[6px] border border-line bg-surface placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Customer Details */}
                <div className="p-3 bg-[#FAF7F2] rounded-[8px] border border-line space-y-2.5">
                  <span className="text-[11px] font-bold text-ink block">
                    Diner Details (Optional for updates &amp; loyalty)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-muted absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name"
                        className="w-full pl-8 pr-2 py-1.5 text-xs rounded-[6px] border border-line bg-surface"
                      />
                    </div>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-muted absolute left-2.5 top-2.5" />
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Phone (10 digits)"
                        className="w-full pl-8 pr-2 py-1.5 text-xs rounded-[6px] border border-line bg-surface font-mono"
                      />
                    </div>
                  </div>

                  {/* WhatsApp Bill & Marketing Consent Checkbox */}
                  <div className="flex items-start gap-2 pt-1 text-[11px] text-muted">
                    <input
                      type="checkbox"
                      id="order-mktg-consent"
                      checked={marketingConsent}
                      onChange={(e) => setMarketingConsent(e.target.checked)}
                      className="mt-0.5 rounded border-line text-primary focus:ring-primary/40 cursor-pointer"
                    />
                    <label htmlFor="order-mktg-consent" className="cursor-pointer leading-tight select-none">
                      Send digital bill receipt &amp; promotional offers on WhatsApp
                    </label>
                  </div>
                </div>

                {/* Coupon Code Section */}
                <div className="p-3 bg-[#FAF7F2] rounded-[8px] border border-line space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-primary" />
                      Have a Promo Code?
                    </span>
                    {appliedCoupon && (
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        Applied
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      disabled={!!appliedCoupon}
                      value={appliedCoupon ? appliedCoupon.code : couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        setCouponError(null);
                      }}
                      placeholder="e.g. WELCOME20"
                      className="flex-1 uppercase font-mono px-2.5 py-1.5 text-xs rounded-[6px] border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    {appliedCoupon ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponCode("");
                        }}
                        className="px-3 py-1.5 text-xs text-rose-600 border border-rose-300 rounded-[6px] hover:bg-rose-50 font-semibold"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!couponCode.trim() || applyingCoupon}
                        onClick={handleApplyCoupon}
                        className="px-3.5 py-1.5 text-xs bg-primary text-white rounded-[6px] hover:bg-primary/90 font-semibold disabled:opacity-50 transition"
                      >
                        {applyingCoupon ? "..." : "Apply"}
                      </button>
                    )}
                  </div>
                  {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
                </div>

                {/* Hidden Honeypot */}
                <input
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  style={{ display: "none" }}
                  tabIndex={-1}
                  autoComplete="off"
                />

                {/* Bill Breakdown */}
                <div className="p-3 bg-[#FAF7F2] rounded-[8px] border border-line space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatINR(billBreakdown.itemsSubtotal)}
                    </span>
                  </div>

                  {billBreakdown.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Discount ({appliedCoupon?.code})</span>
                      <span className="tabular-nums">
                        - {formatINR(billBreakdown.discountAmount)}
                      </span>
                    </div>
                  )}

                  {restaurant.gst_enabled && (
                    <>
                      <div className="flex justify-between text-muted">
                        <span>CGST ({billBreakdown.cgstRate}%)</span>
                        <span className="tabular-nums">
                          {formatINR(billBreakdown.cgstAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between text-muted">
                        <span>SGST ({billBreakdown.sgstRate}%)</span>
                        <span className="tabular-nums">
                          {formatINR(billBreakdown.sgstAmount)}
                        </span>
                      </div>
                    </>
                  )}

                  {billBreakdown.roundOff !== 0 && (
                    <div className="flex justify-between text-muted text-[11px]">
                      <span>Round-off</span>
                      <span className="tabular-nums">
                        {billBreakdown.roundOff > 0 ? "+" : ""}
                        {billBreakdown.roundOff.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-line flex justify-between font-bold text-sm text-ink">
                    <span>Grand Total</span>
                    <span className="tabular-nums text-primary font-display text-base">
                      {formatINR(billBreakdown.grandTotal)}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-muted text-center italic">
                  Payment is not charged online. Pay directly at the counter or to your server via cash or UPI.
                </p>
              </div>

              {/* Place Order CTA */}
              <div className="p-4 border-t border-line bg-surface">
                <Button
                  onClick={handlePlaceOrder}
                  disabled={placingOrder || cart.length === 0}
                  className="w-full h-11 text-sm font-semibold"
                >
                  {placingOrder ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Sending to Kitchen...
                    </>
                  ) : (
                    `Confirm & Place Order (${formatINR(billBreakdown.grandTotal)})`
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Push Notification Opt-in Modal (Platform USP) */}
        <PushOptInBanner
          slug={restaurant.slug}
          restaurantName={restaurant.name}
          customerPhone={customerPhone.trim() || null}
        />
      </div>
    </div>
  );
}
