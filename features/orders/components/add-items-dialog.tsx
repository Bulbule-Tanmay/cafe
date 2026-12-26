"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Minus, Plus, Search, X } from "lucide-react";
import { FoodMark } from "@/components/ui/food-mark";
import { formatINR } from "@/lib/money";
import type { ActionResult } from "@/lib/auth";
import type { MenuItem } from "@/features/menu/types";
import { getAddItemsMenuAction, type AddItemsInput } from "../add-items-actions";
import { ModifierSheet } from "./modifier-sheet";

interface Line {
  key: string;
  item: MenuItem;
  qty: number;
  modifierIds: string[];
  label: string;
  unitPrice: number;
}

interface AddItemsDialogProps {
  slug: string;
  title: string;
  onSubmit: (items: AddItemsInput, requestId: string) => Promise<ActionResult>;
  onAdded: () => void;
  onClose: () => void;
}

export function AddItemsDialog({ slug, title, onSubmit, onAdded, onClose }: AddItemsDialogProps) {
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [search, setSearch] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Same selection retried = same id (added once). Changed selection = new id.
  const requestId = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    getAddItemsMenuAction(slug)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) setMenu(res.data);
        else setError(res.error || "Could not load the menu.");
      })
      .catch(() => active && setError("Could not load the menu."));
    return () => {
      active = false;
    };
  }, [slug]);

  const change = (line: Omit<Line, "qty">, delta: number) => {
    requestId.current = null;
    setLines((prev) => {
      const existing = prev.find((l) => l.key === line.key);
      if (!existing) return delta > 0 ? [...prev, { ...line, qty: 1 }] : prev;
      return prev
        .map((l) => (l.key === line.key ? { ...l, qty: Math.min(l.qty + delta, 20) } : l))
        .filter((l) => l.qty > 0);
    });
  };

  const plainLine = (item: MenuItem) => ({
    key: item.id,
    item,
    modifierIds: [],
    label: item.name,
    unitPrice: item.price,
  });

  const addOne = (item: MenuItem) => {
    if (!item.modifier_groups?.length) {
      change(plainLine(item), 1);
      return;
    }
    const defaults: Record<string, string> = {};
    for (const group of item.modifier_groups) {
      if (group.required && group.modifiers?.length) defaults[group.id] = group.modifiers[0].id;
    }
    setSelected(defaults);
    setCustomizing(item);
  };

  const confirmCustomized = () => {
    if (!customizing) return;
    const mods = (customizing.modifier_groups || []).flatMap((group) =>
      (group.modifiers || []).filter((m) => m.id === selected[group.id])
    );
    const modifierIds = mods.map((m) => m.id).sort();
    change(
      {
        key: `${customizing.id}_${modifierIds.join("_")}`,
        item: customizing,
        modifierIds,
        label: mods.length ? `${customizing.name} (${mods.map((m) => m.name).join(", ")})` : customizing.name,
        unitPrice: customizing.price + mods.reduce((s, m) => s + Number(m.extra_price), 0),
      },
      1
    );
    setCustomizing(null);
  };

  const submit = async () => {
    if (!lines.length || submitting) return;
    setSubmitting(true);
    setError(null);
    requestId.current ??= crypto.randomUUID();
    try {
      const res = await onSubmit(
        lines.map((l) => ({ menu_item_id: l.item.id, qty: l.qty, modifier_ids: l.modifierIds })),
        requestId.current
      );
      if (res.success) {
        onAdded();
        onClose();
        return;
      }
      setError(res.error || "Could not add items.");
    } catch {
      setError("Network problem. Please tap Add again.");
    }
    setSubmitting(false);
  };

  const visible = (menu || []).filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase()));
  const total = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/40" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-[480px] max-h-[85vh] flex flex-col bg-white text-[#0f1a0c] rounded-t-2xl sm:rounded-2xl border border-[#d7e3d0] shadow-lg">
        <div className="p-4 border-b border-[#d7e3d0] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">{title}</h3>
            <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-[#eef7e7]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#3b4836]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu (naan, roti...)"
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#d7e3d0] text-xs focus:outline-none focus:ring-1 focus:ring-[#167a00]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#d7e3d0] px-4">
          {!menu && !error && (
            <div className="py-10 flex justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-[#167a00]" />
            </div>
          )}
          {menu && visible.length === 0 && <p className="py-8 text-center text-xs">No items found</p>}
          {visible.map((item) => {
            const hasOptions = Boolean(item.modifier_groups?.length);
            const qty = lines.filter((l) => l.item.id === item.id).reduce((s, l) => s + l.qty, 0);
            return (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    <FoodMark isVeg={item.is_veg} size="sm" />
                    {item.name}
                  </p>
                  <p className="text-[11px] text-[#3b4836] tabular-nums">{formatINR(item.price)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!hasOptions && qty > 0 && (
                    <button type="button" aria-label={`One less ${item.name}`} onClick={() => change(plainLine(item), -1)} className="p-1.5 rounded-lg border border-[#d7e3d0]">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {qty > 0 && <span className="text-xs font-bold tabular-nums">{qty}</span>}
                  <button type="button" aria-label={`Add ${item.name}`} onClick={() => addOne(item)} className="p-1.5 rounded-lg border border-[#167a00] text-[#167a00]">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-[#d7e3d0] space-y-2">
          {lines.map((l) => (
            <div key={l.key} className="flex items-center justify-between gap-2 text-xs">
              <span>
                <strong className="text-[#167a00] mr-1.5">{l.qty}×</strong>
                {l.label}
              </span>
              <button type="button" onClick={() => change(l, -1)} aria-label={`One less ${l.label}`} className="p-1 rounded border border-[#d7e3d0]">
                <Minus className="w-3 h-3" />
              </button>
            </div>
          ))}
          {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={!lines.length || submitting}
            className="w-full py-3 rounded-xl bg-[#167a00] text-white text-xs font-bold disabled:opacity-50"
          >
            {submitting ? "Adding..." : lines.length ? `Add to order · ${formatINR(total)}` : "Choose items"}
          </button>
        </div>
      </div>

      {customizing && (
        <ModifierSheet
          customizingItem={customizing}
          selectedModifiers={selected}
          onSelectModifier={(groupId, modifierId) => setSelected((p) => ({ ...p, [groupId]: modifierId }))}
          onAddCustomizedItem={confirmCustomized}
          onClose={() => setCustomizing(null)}
        />
      )}
    </div>
  );
}
