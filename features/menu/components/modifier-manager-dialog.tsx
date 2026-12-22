"use client";

import { useState } from "react";
import { Plus, Trash2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createModifierGroupAction } from "../actions";

interface ModifierManagerDialogProps {
  restaurantId: string;
  slug: string;
}

export function ModifierManagerDialog({ restaurantId, slug }: ModifierManagerDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [required, setRequired] = useState(false);
  const [minSelect, setMinSelect] = useState(0);
  const [maxSelect, setMaxSelect] = useState(1);

  const [modifiers, setModifiers] = useState<Array<{ name: string; extra_price: number }>>([
    { name: "", extra_price: 0 },
    { name: "", extra_price: 0 },
  ]);

  const handleAddOption = () => {
    setModifiers((prev) => [...prev, { name: "", extra_price: 0 }]);
  };

  const handleRemoveOption = (index: number) => {
    setModifiers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleOptionChange = (
    index: number,
    field: "name" | "extra_price",
    value: string | number
  ) => {
    setModifiers((prev) =>
      prev.map((opt, i) => (i === index ? { ...opt, [field]: value } : opt))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validModifiers = modifiers.filter((m) => m.name.trim().length > 0);
    if (validModifiers.length === 0) {
      setError("Add at least one modifier option (e.g. Oat Milk +₹45)");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await createModifierGroupAction(restaurantId, slug, {
      name,
      required,
      min_select: Number(minSelect),
      max_select: Number(maxSelect),
      modifiers: validModifiers.map((m) => ({
        name: m.name,
        extra_price: Number(m.extra_price),
      })),
    });

    setLoading(false);

    if (res.success) {
      setIsOpen(false);
      setName("");
      setModifiers([
        { name: "", extra_price: 0 },
        { name: "", extra_price: 0 },
      ]);
    } else {
      setError(res.error || "Failed to create modifier group");
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} size="sm" variant="outline">
        <Plus className="w-4 h-4 mr-1.5" />
        New Modifier Group
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Add Modifier Group
                </h3>
                <p className="text-xs text-muted">
                  Customizations diners can choose (e.g. Milk Choice, Extra Shot, Sweetness).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {error && (
                <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Group Name *
                </label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Milk Options"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Min Selections
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={minSelect}
                    onChange={(e) => setMinSelect(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Max Selections
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={maxSelect}
                    onChange={(e) => setMaxSelect(Number(e.target.value))}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={required}
                  onChange={(e) => setRequired(e.target.checked)}
                  className="rounded border-line text-primary focus:ring-primary"
                />
                <span>Selection is mandatory for diners</span>
              </label>

              {/* Modifier Options list */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-ink">
                    Modifier Choices &amp; Add-on Prices
                  </label>
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Add Option
                  </button>
                </div>

                <div className="space-y-2">
                  {modifiers.map((m, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={m.name}
                        onChange={(e) => handleOptionChange(idx, "name", e.target.value)}
                        placeholder="Option name (e.g. Oat Milk)"
                        className="text-xs h-8"
                      />
                      <div className="flex items-center shrink-0 w-28">
                        <span className="h-8 px-2 flex items-center text-xs text-muted bg-[#eef7e7] border border-r-0 border-line rounded-l-[6px]">
                          +₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={m.extra_price}
                          onChange={(e) =>
                            handleOptionChange(idx, "extra_price", Number(e.target.value))
                          }
                          className="h-8 w-full px-2 text-xs border border-line rounded-r-[6px] bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      {modifiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="p-1.5 text-muted hover:text-danger rounded-[4px] hover:bg-bg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={loading}>
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  Save Modifier Group
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
