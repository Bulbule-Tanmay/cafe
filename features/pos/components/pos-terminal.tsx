"use client";

import React, { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatINR, calculateBill } from "@/lib/money";
import { FoodMark } from "@/components/ui/food-mark";
import { Badge } from "@/components/ui/badge";
import { Category, MenuItem, ModifierGroup } from "@/features/menu/types";
import { DiningTable } from "@/features/tables/types";
import { CartItem, CartModifier } from "@/features/orders/types";
import { placeOrderAction } from "@/features/orders/actions";
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  UtensilsCrossed,
  Check,
  Send,
  Receipt,
  X,
  User,
  Phone,
  Clock,
  Sparkles,
  ChevronRight,
  AlertCircle,
  Loader2,
} from "lucide-react";

interface POSTerminalProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    gst_enabled: boolean;
    gst_rate: number;
    prices_include_gst: boolean;
  };
  tables: DiningTable[];
  categories: Category[];
  items: MenuItem[];
  modifierGroups: ModifierGroup[];
  initialTableId?: string | null;
}

export function POSTerminal({
  restaurant,
  tables,
  categories,
  items,
  modifierGroups,
  initialTableId,
}: POSTerminalProps) {
  const router = useRouter();

  // Search & Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  // Table selection (null = Takeaway)
  const [selectedTableId, setSelectedTableId] = useState<string | null>(
    initialTableId || null
  );

  // Customer details
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderNote, setOrderNote] = useState("");

  // Running POS Cart
  const [cart, setCart] = useState<CartItem[]>([]);

  // Modifier Customizer Modal State
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<CartModifier[]>([]);
  const [itemNote, setItemNote] = useState("");

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (!item.is_available) return false;
      if (vegOnly && !item.is_veg) return false;
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [items, selectedCategory, searchQuery, vegOnly]);

  // Open Modifier Selection or directly add to cart
  const handleItemClick = (item: MenuItem) => {
    if (item.modifier_groups && item.modifier_groups.length > 0) {
      setCustomizingItem(item);
      setSelectedModifiers([]);
      setItemNote("");
    } else {
      // Direct add
      const cartLineId = item.id;
      setCart((prev) => {
        const existing = prev.find((c) => c.id === cartLineId);
        if (existing) {
          return prev.map((c) => (c.id === cartLineId ? { ...c, qty: c.qty + 1 } : c));
        }
        return [
          ...prev,
          {
            id: cartLineId,
            menuItemId: item.id,
            name: item.name,
            basePrice: item.price,
            qty: 1,
            isVeg: item.is_veg,
            selectedModifiers: [],
            itemNote: "",
          },
        ];
      });
    }
  };

  // Add customized item
  const handleAddCustomized = () => {
    if (!customizingItem) return;

    const modifierKey = selectedModifiers
      .map((m) => m.modifierId)
      .sort()
      .join("-");
    const cartLineId = `${customizingItem.id}_${modifierKey}`;

    setCart((prev) => {
      const existing = prev.find((c) => c.id === cartLineId);
      if (existing) {
        return prev.map((c) =>
          c.id === cartLineId
            ? { ...c, qty: c.qty + 1, itemNote: itemNote || c.itemNote }
            : c
        );
      }
      return [
        ...prev,
        {
          id: cartLineId,
          menuItemId: customizingItem.id,
          name: customizingItem.name,
          basePrice: customizingItem.price,
          qty: 1,
          isVeg: customizingItem.is_veg,
          selectedModifiers,
          itemNote,
        },
      ];
    });

    setCustomizingItem(null);
  };

  // Stepper updates
  const handleUpdateQty = (cartLineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.id === cartLineId) {
            const nextQty = c.qty + delta;
            return nextQty > 0 ? { ...c, qty: nextQty } : null;
          }
          return c;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  // Remove line
  const handleRemoveLine = (cartLineId: string) => {
    setCart((prev) => prev.filter((c) => c.id !== cartLineId));
  };

  // Authoritative bill calculation preview
  const billBreakdown = useMemo(() => {
    const calcItems = cart.map((c) => ({
      price: c.basePrice,
      qty: c.qty,
      modifiersPrice: c.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0),
    }));

    return calculateBill({
      items: calcItems,
      gstEnabled: restaurant.gst_enabled,
      gstRate: restaurant.gst_rate,
      pricesIncludeGst: restaurant.prices_include_gst,
    });
  }, [cart, restaurant]);

  // Submit Order
  const handlePlaceOrder = async (quickSettle: boolean = false) => {
    if (cart.length === 0) return;

    // For dine-in, table is required. If Takeaway, use a dedicated table or fallback
    // In our schema, table_id is required on placeOrderAction, so if null, pick or assign first table / takeaway table
    const tableIdToUse = selectedTableId || tables[0]?.id;
    if (!tableIdToUse) {
      setSubmitError("No table found to assign this order.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    const payload = {
      table_id: tableIdToUse,
      customer_name: customerName.trim() || undefined,
      customer_phone: customerPhone.trim() || undefined,
      note: selectedTableId
        ? orderNote.trim() || undefined
        : `Takeaway Order${orderNote ? ` • ${orderNote}` : ""}`,
      honeypot: "",
      items: cart.map((c) => ({
        menu_item_id: c.menuItemId,
        qty: c.qty,
        modifier_ids: c.selectedModifiers.map((m) => m.modifierId),
        item_note: c.itemNote || undefined,
      })),
    };

    const res = await placeOrderAction(restaurant.slug, payload);
    setIsSubmitting(false);

    if (res.success && res.data) {
      setSubmitSuccess(`Order #${res.data.orderNo} sent to kitchen!`);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setOrderNote("");

      if (quickSettle) {
        // Redirect directly to billing
        router.push(`/${restaurant.slug}/dashboard/billing`);
      } else {
        setTimeout(() => setSubmitSuccess(null), 4000);
      }
    } else {
      setSubmitError(res.error || "Failed to create order.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT PANE: MENU CATEGORIES & TOUCH GRID (7 cols) */}
      <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-[#E7DFD3] shadow-xs space-y-4">
        {/* Search & Veg Filter */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6F655C] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coffee, toasties, bakes..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8402A]"
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly(!vegOnly)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 shrink-0 ${
              vegOnly
                ? "bg-emerald-50 border-emerald-300 text-emerald-800 ring-2 ring-emerald-200"
                : "bg-white border-[#E7DFD3] text-[#6F655C] hover:bg-slate-50"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>Veg Only</span>
          </button>
        </div>

        {/* Sticky Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition ${
              selectedCategory === "all"
                ? "bg-[#B8402A] text-white shadow-xs"
                : "bg-[#FAF7F2] text-[#6F655C] hover:bg-slate-100 border border-[#E7DFD3]"
            }`}
          >
            All Items ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? "bg-[#B8402A] text-white shadow-xs"
                  : "bg-[#FAF7F2] text-[#6F655C] hover:bg-slate-100 border border-[#E7DFD3]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Items Touch Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[620px] overflow-y-auto pr-1">
          {filteredItems.length === 0 ? (
            <div className="col-span-full py-16 text-center text-[#6F655C] text-xs">
              No matching items found.
            </div>
          ) : (
            filteredItems.map((item) => {
              const inCartCount = cart
                .filter((c) => c.menuItemId === item.id)
                .reduce((sum, c) => sum + c.qty, 0);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className="bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] active:scale-[0.98] border border-[#E7DFD3] hover:border-[#B8402A]/40 rounded-xl p-3 text-left transition flex flex-col justify-between h-36 relative group shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <FoodMark isVeg={item.is_veg} size="sm" />
                      {item.is_bestseller && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-1 py-0.2 rounded">
                          ★ Star
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-bold text-[#1F1A17] line-clamp-2 leading-tight">
                      {item.name}
                    </h3>
                  </div>

                  <div className="flex items-end justify-between mt-2 pt-2 border-t border-[#E7DFD3]/60">
                    <span className="text-xs font-extrabold text-[#1F1A17] font-display tabular-nums">
                      {formatINR(item.price)}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                        inCartCount > 0
                          ? "bg-[#B8402A] text-white font-bold text-xs"
                          : "bg-white text-[#B8402A] border border-[#E7DFD3] group-hover:border-[#B8402A]"
                      }`}
                    >
                      {inCartCount > 0 ? inCartCount : <Plus className="w-4 h-4" />}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANE: ORDER TICKET & ACTIONS (5 cols) */}
      <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-4">
        {/* Table Selector */}
        <div>
          <label className="text-xs font-bold text-[#1F1A17] block mb-1.5">
            Select Dining Table
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedTableId(null)}
              className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                selectedTableId === null
                  ? "bg-[#1F1A17] text-white border-[#1F1A17] shadow-xs"
                  : "bg-[#FAF7F2] text-[#1F1A17] border-[#E7DFD3] hover:bg-slate-100"
              }`}
            >
              🛍️ Takeaway / Counter
            </button>

            <select
              value={selectedTableId || ""}
              onChange={(e) => setSelectedTableId(e.target.value || null)}
              className="p-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] text-xs font-bold text-[#1F1A17] focus:bg-white focus:outline-none"
            >
              <option value="">Choose Table...</option>
              {tables.map((tbl) => (
                <option key={tbl.id} value={tbl.id}>
                  {tbl.label} {tbl.section ? `(${tbl.section})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Customer Info (Optional) */}
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Guest Name (optional)"
            className="text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
          />
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Phone (optional CRM)"
            className="text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
          />
        </div>

        {/* Running Cart Lines */}
        <div className="border border-[#E7DFD3] rounded-xl p-3 bg-[#FAF7F2]/40 space-y-2">
          <div className="flex justify-between items-center text-[11px] font-bold text-[#6F655C] uppercase border-b border-[#E7DFD3] pb-1.5">
            <span>Ticket Items ({cart.reduce((s, c) => s + c.qty, 0)})</span>
            <button
              type="button"
              onClick={() => setCart([])}
              disabled={cart.length === 0}
              className="text-[10px] text-rose-600 hover:underline disabled:opacity-30"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto divide-y divide-[#E7DFD3]/60 pr-1">
            {cart.length === 0 ? (
              <div className="py-8 text-center text-[#6F655C] text-xs">
                No items added to ticket yet. Tap any item on the left.
              </div>
            ) : (
              cart.map((line) => {
                const lineTotal =
                  (line.basePrice +
                    line.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0)) *
                  line.qty;

                return (
                  <div key={line.id} className="pt-2 flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <span className="text-xs font-bold text-[#1F1A17] block">
                        {line.name}
                      </span>
                      {line.selectedModifiers.length > 0 && (
                        <span className="text-[10px] text-[#6F655C] block">
                          {line.selectedModifiers.map((m) => m.name).join(", ")}
                        </span>
                      )}
                      {line.itemNote && (
                        <span className="text-[10px] text-amber-800 italic block font-semibold">
                          &quot;{line.itemNote}&quot;
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#1F1A17] tabular-nums mt-0.5 block">
                        {formatINR(lineTotal)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(line.id, -1)}
                        className="w-6 h-6 rounded-md bg-white border border-[#E7DFD3] flex items-center justify-center text-[#1F1A17] hover:bg-slate-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(line.id, 1)}
                        className="w-6 h-6 rounded-md bg-white border border-[#E7DFD3] flex items-center justify-center text-[#1F1A17] hover:bg-slate-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(line.id)}
                        className="w-6 h-6 rounded-md text-slate-400 hover:text-rose-600 transition flex items-center justify-center ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Order Instructions */}
        <input
          type="text"
          value={orderNote}
          onChange={(e) => setOrderNote(e.target.value)}
          placeholder="Special kitchen note (e.g. less ice, extra napkins)..."
          className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
        />

        {/* Bill Summary */}
        <div className="border-t border-[#E7DFD3] pt-3 space-y-1.5 text-xs text-[#6F655C]">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-[#1F1A17]">
              {formatINR(billBreakdown.itemsSubtotal)}
            </span>
          </div>
          {restaurant.gst_enabled && billBreakdown.taxTotal > 0 && (
            <div className="flex justify-between text-[11px]">
              <span>Estimated GST ({restaurant.gst_rate}%)</span>
              <span>{formatINR(billBreakdown.taxTotal)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline pt-2 border-t border-[#E7DFD3] text-sm font-bold text-[#1F1A17]">
            <span>Total Payable</span>
            <span className="text-lg font-black text-[#B8402A] font-display tabular-nums">
              {formatINR(billBreakdown.grandTotal)}
            </span>
          </div>
        </div>

        {/* Success or Error Notice */}
        {submitSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{submitSuccess}</span>
          </div>
        )}
        {submitError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => handlePlaceOrder(true)}
            disabled={cart.length === 0 || isSubmitting}
            className="flex-1 py-3 px-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-slate-100 text-xs font-bold text-[#1F1A17] flex items-center justify-center gap-1.5 transition disabled:opacity-40"
          >
            <Receipt className="w-4 h-4 text-[#B8402A]" />
            <span>Send & Pay</span>
          </button>

          <button
            type="button"
            onClick={() => handlePlaceOrder(false)}
            disabled={cart.length === 0 || isSubmitting}
            className="flex-1 py-3 px-3 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] active:scale-[0.98] transition shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Send to Kitchen</span>
          </button>
        </div>
      </div>

      {/* Modifier Dialog for customized items */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#E7DFD3] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#E7DFD3]">
              <div>
                <h3 className="text-sm font-bold text-[#1F1A17] font-display">
                  Customize {customizingItem.name}
                </h3>
                <span className="text-xs font-extrabold text-[#B8402A]">
                  Base: {formatINR(customizingItem.price)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {customizingItem.modifier_groups?.map((group) => (
                <div key={group.id} className="space-y-1.5">
                  <span className="text-xs font-bold text-[#1F1A17] block">
                    {group.name}
                  </span>
                  <div className="space-y-1">
                    {group.modifiers?.map((mod) => {
                      const isSelected = selectedModifiers.some(
                        (m) => m.modifierId === mod.id
                      );
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedModifiers((prev) =>
                                prev.filter((m) => m.modifierId !== mod.id)
                              );
                            } else {
                              // If group allows single, remove others from group
                              setSelectedModifiers((prev) => [
                                ...prev.filter((m) => m.groupId !== group.id),
                                {
                                  groupId: group.id,
                                  groupName: group.name,
                                  modifierId: mod.id,
                                  name: mod.name,
                                  extraPrice: mod.extra_price,
                                },
                              ]);
                            }
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition ${
                            isSelected
                              ? "bg-purple-50 border-purple-400 text-purple-900"
                              : "bg-[#FAF7F2] border-[#E7DFD3] text-[#1F1A17] hover:bg-slate-50"
                          }`}
                        >
                          <span>{mod.name}</span>
                          <span className="font-bold">
                            {mod.extra_price > 0 ? `+${formatINR(mod.extra_price)}` : "Free"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div>
                <label className="text-[11px] font-bold text-[#6F655C] block mb-1">
                  Item Note
                </label>
                <input
                  type="text"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="e.g. Less spicy, warm milk..."
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#E7DFD3]">
              <button
                type="button"
                onClick={() => setCustomizingItem(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#E7DFD3] text-xs font-bold text-[#6F655C]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCustomized}
                className="flex-1 py-2.5 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs"
              >
                Add to Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
