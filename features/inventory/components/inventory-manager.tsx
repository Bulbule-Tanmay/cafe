"use client";

import React, { useState, useMemo } from "react";
import { formatINR } from "@/lib/money";
import { InventoryItem, StockMovement } from "../types";
import {
  createInventoryItemAction,
  updateInventoryItemAction,
  recordStockMovementAction,
  deleteInventoryItemAction,
} from "../actions";
import {
  Package,
  AlertTriangle,
  Plus,
  Minus,
  Search,
  Check,
  X,
  History,
  TrendingDown,
  TrendingUp,
  Trash2,
  Edit2,
  ArrowDownRight,
  ArrowUpRight,
  Sparkles,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface InventoryManagerProps {
  restaurantSlug: string;
  initialItems: InventoryItem[];
  initialMovements: StockMovement[];
}

export function InventoryManager({
  restaurantSlug,
  initialItems,
  initialMovements,
}: InventoryManagerProps) {
  const [items, setItems] = useState<InventoryItem[]>(initialItems);
  const [movements, setMovements] = useState<StockMovement[]>(initialMovements);

  const [activeTab, setActiveTab] = useState<"items" | "movements">("items");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);

  // Modal states
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isItemFormOpen, setIsItemFormOpen] = useState(false);
  const [adjustingItem, setAdjustingItem] = useState<InventoryItem | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<"purchase" | "wastage" | "adjustment">("purchase");

  // Form field states for item creation/edit
  const [formData, setFormData] = useState({
    name: "",
    unit: "kg",
    current_qty: 0,
    low_stock_threshold: 5,
    cost_per_unit: 0,
  });

  // Adjustment form states
  const [adjustQty, setAdjustQty] = useState<number>(1);
  const [adjustNote, setAdjustNote] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; error?: boolean } | null>(null);

  // Summary Metrics
  const lowStockCount = useMemo(
    () => items.filter((i) => i.is_low_stock).length,
    [items]
  );
  const outOfStockCount = useMemo(
    () => items.filter((i) => i.current_qty <= 0).length,
    [items]
  );
  const totalValuation = useMemo(
    () => items.reduce((sum, i) => sum + i.current_qty * i.cost_per_unit, 0),
    [items]
  );

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filterLowStockOnly && !item.is_low_stock) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return item.name.toLowerCase().includes(q) || item.unit.toLowerCase().includes(q);
      }
      return true;
    });
  }, [items, filterLowStockOnly, searchQuery]);

  // Open item create modal
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      unit: "kg",
      current_qty: 0,
      low_stock_threshold: 5,
      cost_per_unit: 0,
    });
    setIsItemFormOpen(true);
    setFeedbackMsg(null);
  };

  // Open item edit modal
  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      unit: item.unit,
      current_qty: item.current_qty,
      low_stock_threshold: item.low_stock_threshold,
      cost_per_unit: item.cost_per_unit,
    });
    setIsItemFormOpen(true);
    setFeedbackMsg(null);
  };

  // Submit Item Create or Edit
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedbackMsg(null);

    if (editingItem) {
      const res = await updateInventoryItemAction(restaurantSlug, {
        id: editingItem.id,
        name: formData.name,
        unit: formData.unit,
        low_stock_threshold: formData.low_stock_threshold,
        cost_per_unit: formData.cost_per_unit,
      });
      setIsSubmitting(false);

      if (res.success) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === editingItem.id
              ? {
                  ...i,
                  name: formData.name,
                  unit: formData.unit,
                  low_stock_threshold: formData.low_stock_threshold,
                  cost_per_unit: formData.cost_per_unit,
                  is_low_stock: i.current_qty <= formData.low_stock_threshold,
                }
              : i
          )
        );
        setIsItemFormOpen(false);
      } else {
        setFeedbackMsg({ text: res.error || "Failed to update item", error: true });
      }
    } else {
      const res = await createInventoryItemAction(restaurantSlug, formData);
      setIsSubmitting(false);

      if (res.success) {
        // Optimistic append with temp id or reload
        const newItem: InventoryItem = {
          id: Math.random().toString(),
          restaurant_id: "",
          name: formData.name,
          unit: formData.unit,
          current_qty: formData.current_qty,
          low_stock_threshold: formData.low_stock_threshold,
          cost_per_unit: formData.cost_per_unit,
          created_at: new Date().toISOString(),
          is_low_stock: formData.current_qty <= formData.low_stock_threshold,
        };
        setItems((prev) => [...prev, newItem]);
        setIsItemFormOpen(false);
      } else {
        setFeedbackMsg({ text: res.error || "Failed to create item", error: true });
      }
    }
  };

  // Open Quick Stock Movement Modal
  const handleOpenMovement = (item: InventoryItem, type: "purchase" | "wastage" | "adjustment") => {
    setAdjustingItem(item);
    setAdjustmentType(type);
    setAdjustQty(type === "wastage" ? 1 : 5);
    setAdjustNote("");
    setFeedbackMsg(null);
  };

  // Submit Stock Movement
  const handleSaveMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem || adjustQty <= 0) return;

    setIsSubmitting(true);
    setFeedbackMsg(null);

    const res = await recordStockMovementAction(restaurantSlug, {
      inventory_item_id: adjustingItem.id,
      type: adjustmentType,
      qty: adjustQty,
      note: adjustNote,
    });

    setIsSubmitting(false);

    if (res.success) {
      const qtyChange = adjustmentType === "wastage" ? -adjustQty : adjustQty;
      const newQty = Math.max(adjustingItem.current_qty + qtyChange, 0);

      // Update local state
      setItems((prev) =>
        prev.map((i) =>
          i.id === adjustingItem.id
            ? {
                ...i,
                current_qty: newQty,
                is_low_stock: newQty <= i.low_stock_threshold,
              }
            : i
        )
      );

      // Append movement record
      const newMovement: StockMovement = {
        id: Math.random().toString(),
        restaurant_id: "",
        inventory_item_id: adjustingItem.id,
        item_name: adjustingItem.name,
        unit: adjustingItem.unit,
        type: adjustmentType,
        qty_change: qtyChange,
        note: adjustNote || null,
        created_at: new Date().toISOString(),
      };
      setMovements((prev) => [newMovement, ...prev]);

      setAdjustingItem(null);
    } else {
      setFeedbackMsg({ text: res.error || "Failed to record movement", error: true });
    }
  };

  // Delete item
  const handleDeleteItem = async (itemId: string) => {
    if (!confirm("Are you sure you want to delete this inventory item?")) return;

    setItems((prev) => prev.filter((i) => i.id !== itemId));
    await deleteInventoryItemAction(restaurantSlug, itemId);
  };

  return (
    <div className="space-y-6">
      {/* Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#d7e3d0] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#eef7e7] border border-[#d7e3d0] flex items-center justify-center text-[#167a00]">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#0f1a0c] font-display">
              Inventory & Raw Materials
            </h1>
            <p className="text-xs text-[#3b4836]">
              Track kitchen ingredients, purchases, spoilage logs, and low-stock alerts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 border border-[#d7e3d0] rounded-xl p-1 bg-[#eef7e7]">
            <button
              onClick={() => setActiveTab("items")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === "items"
                  ? "bg-white text-[#0f1a0c] shadow-xs"
                  : "text-[#3b4836] hover:text-[#0f1a0c]"
              }`}
            >
              Stock Items ({items.length})
            </button>
            <button
              onClick={() => setActiveTab("movements")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "movements"
                  ? "bg-white text-[#0f1a0c] shadow-xs"
                  : "text-[#3b4836] hover:text-[#0f1a0c]"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Movement Log</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Material</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#d7e3d0] shadow-xs">
          <span className="text-[11px] font-bold text-[#3b4836] block">Total Materials</span>
          <span className="text-2xl font-black text-[#0f1a0c] font-display mt-0.5 block">
            {items.length}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#d7e3d0] shadow-xs">
          <span className="text-[11px] font-bold text-amber-800 block">Low Stock Alerts</span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-2xl font-black text-amber-950 font-display">
              {lowStockCount}
            </span>
            {lowStockCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#d7e3d0] shadow-xs">
          <span className="text-[11px] font-bold text-rose-800 block">Out of Stock</span>
          <span className="text-2xl font-black text-rose-950 font-display mt-0.5 block">
            {outOfStockCount}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#d7e3d0] shadow-xs">
          <span className="text-[11px] font-bold text-[#3b4836] block">Total Stock Valuation</span>
          <span className="text-2xl font-black text-[#167a00] font-display mt-0.5 block tabular-nums">
            {formatINR(totalValuation)}
          </span>
        </div>
      </div>

      {activeTab === "items" ? (
        /* STOCK ITEMS TABLE */
        <div className="bg-white rounded-2xl p-5 border border-[#d7e3d0] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                  filterLowStockOnly
                    ? "bg-amber-100 text-amber-900 border-amber-300"
                    : "bg-[#eef7e7] text-[#3b4836] border-[#d7e3d0] hover:bg-slate-100"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                <span>Show Low Stock Only ({lowStockCount})</span>
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#3b4836] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search raw materials..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#d7e3d0] text-[#3b4836] font-semibold">
                  <th className="py-2.5 px-3">Item Name</th>
                  <th className="py-2.5 px-3">Current Stock</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Low Stock Limit</th>
                  <th className="py-2.5 px-3">Cost / Unit</th>
                  <th className="py-2.5 px-3">Asset Value</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d7e3d0]">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#3b4836]">
                      No inventory items found. Click &quot;Add Material&quot; to begin.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#eef7e7]/50 transition">
                      <td className="py-3 px-3 font-bold text-[#0f1a0c]">
                        {item.name}
                      </td>

                      <td className="py-3 px-3 font-mono font-black text-sm text-[#0f1a0c]">
                        {item.current_qty} <span className="text-xs font-normal text-[#3b4836]">{item.unit}</span>
                      </td>

                      <td className="py-3 px-3">
                        {item.current_qty <= 0 ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                            Out of Stock
                          </span>
                        ) : item.is_low_stock ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-[#3b4836] font-semibold">
                        {item.low_stock_threshold} {item.unit}
                      </td>

                      <td className="py-3 px-3 text-[#3b4836] font-semibold tabular-nums">
                        {formatINR(item.cost_per_unit)} / {item.unit}
                      </td>

                      <td className="py-3 px-3 font-bold text-[#0f1a0c] tabular-nums">
                        {formatINR(item.current_qty * item.cost_per_unit)}
                      </td>

                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenMovement(item, "purchase")}
                            className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold hover:bg-emerald-100 transition"
                            title="Add stock / Purchase"
                          >
                            + Stock
                          </button>
                          <button
                            onClick={() => handleOpenMovement(item, "wastage")}
                            className="px-2 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-bold hover:bg-rose-100 transition"
                            title="Log Spoilage / Wastage"
                          >
                            - Waste
                          </button>
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1 rounded-lg text-slate-400 hover:text-[#0f1a0c] hover:bg-[#eef7e7] transition"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-[#eef7e7] transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* STOCK MOVEMENTS LOG */
        <div className="bg-white rounded-2xl p-5 border border-[#d7e3d0] shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#0f1a0c] font-display">
              Stock Movement History
            </h2>
            <p className="text-xs text-[#3b4836]">
              Audit trail of purchases, wastage entries, and inventory adjustments.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#d7e3d0] text-[#3b4836] font-semibold">
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Quantity Change</th>
                  <th className="py-2.5 px-3">Reason / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d7e3d0]">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#3b4836]">
                      No stock movements recorded yet.
                    </td>
                  </tr>
                ) : (
                  movements.map((m) => (
                    <tr key={m.id} className="hover:bg-[#eef7e7]/50 transition">
                      <td className="py-3 px-3 text-[#3b4836] font-medium whitespace-nowrap">
                        {new Date(m.created_at).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      <td className="py-3 px-3 font-bold text-[#0f1a0c]">
                        {m.item_name}
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            m.type === "purchase"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : m.type === "wastage"
                              ? "bg-rose-50 text-rose-800 border border-rose-200"
                              : "bg-blue-50 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {m.type}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold">
                        <span
                          className={m.qty_change > 0 ? "text-emerald-700" : "text-rose-700"}
                        >
                          {m.qty_change > 0 ? `+${m.qty_change}` : m.qty_change} {m.unit}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-[#3b4836] italic">
                        {m.note || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT ITEM MODAL */}
      {isItemFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#d7e3d0] space-y-4 animate-in fade-in zoom-in-95 duration-150 relative">
            <button
              onClick={() => setIsItemFormOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-[#0f1a0c] font-display">
              {editingItem ? "Edit Material" : "Add Raw Material"}
            </h3>

            <form onSubmit={handleSaveItem} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Arabica Coffee Beans, Amul Milk"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="kg, L, pack, pcs"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                  />
                </div>

                {!editingItem && (
                  <div>
                    <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                      Opening Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.current_qty}
                      onChange={(e) =>
                        setFormData({ ...formData, current_qty: Number(e.target.value) || 0 })
                      }
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                    Low Stock Alert
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.low_stock_threshold}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        low_stock_threshold: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                    Cost / Unit (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.cost_per_unit}
                    onChange={(e) =>
                      setFormData({ ...formData, cost_per_unit: Number(e.target.value) || 0 })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                  />
                </div>
              </div>

              {feedbackMsg && (
                <div className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                  {feedbackMsg.text}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsItemFormOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#3b4836]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Save Material</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK MOVEMENT / ADJUSTMENT MODAL */}
      {adjustingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#d7e3d0] space-y-4 animate-in fade-in zoom-in-95 duration-150 relative">
            <button
              onClick={() => setAdjustingItem(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#3b4836] block">
                {adjustmentType === "purchase"
                  ? "Receive Stock"
                  : adjustmentType === "wastage"
                  ? "Log Spoilage / Wastage"
                  : "Manual Adjustment"}
              </span>
              <h3 className="text-base font-bold text-[#0f1a0c] font-display">
                {adjustingItem.name}
              </h3>
              <p className="text-xs text-[#3b4836]">
                Current stock: <strong>{adjustingItem.current_qty} {adjustingItem.unit}</strong>
              </p>
            </div>

            <form onSubmit={handleSaveMovement} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                  Quantity ({adjustingItem.unit})
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={adjustQty || ""}
                  onChange={(e) => setAdjustQty(Number(e.target.value) || 0)}
                  className="w-full text-base font-bold px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0f1a0c] block mb-1">
                  Reason / Note
                </label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder={
                    adjustmentType === "purchase"
                      ? "Vendor invoice #..."
                      : adjustmentType === "wastage"
                      ? "Spillage / expired / spoiled"
                      : "Inventory count correction"
                  }
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#3b4836]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || adjustQty <= 0}
                  className={`flex-1 py-2.5 rounded-xl text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 ${
                    adjustmentType === "wastage"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-[#167a00] hover:bg-[#0f5c00]"
                  }`}
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Confirm</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
