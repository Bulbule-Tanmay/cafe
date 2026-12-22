"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/money";
import { MenuItem } from "@/features/menu/types";

interface ModifierSheetProps {
  customizingItem: MenuItem;
  selectedModifiers: Record<string, string>;
  onSelectModifier: (groupId: string, modifierId: string) => void;
  onAddCustomizedItem: () => void;
  onClose: () => void;
}

export function ModifierSheet({
  customizingItem,
  selectedModifiers,
  onSelectModifier,
  onAddCustomizedItem,
  onClose,
}: ModifierSheetProps) {
  return (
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
            onClick={onClose}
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
                          onChange={() => onSelectModifier(mg.id, m.id)}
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

        <div className="p-4 border-t border-line bg-[#eef7e7]">
          <Button onClick={onAddCustomizedItem} className="w-full">
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}
