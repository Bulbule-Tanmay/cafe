"use client";

import { useState } from "react";
import { Plus, Edit2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { slugify, isValidTableSlug } from "@/lib/slug";
import { DiningTable } from "../types";
import { createTableAction, updateTableAction } from "../actions";

interface TableFormDialogProps {
  restaurantId: string;
  restaurantSlug: string;
  existingTable?: DiningTable | null;
  onClose?: () => void;
  triggerButton?: React.ReactNode;
}

export function TableFormDialog({
  restaurantId,
  restaurantSlug,
  existingTable,
  onClose,
  triggerButton,
}: TableFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [label, setLabel] = useState(existingTable?.label || "");
  const [slug, setSlug] = useState(existingTable?.slug || "");
  const [slugManual, setSlugManual] = useState(false);
  const [seats, setSeats] = useState(existingTable?.seats ?? 2);
  const [section, setSection] = useState(existingTable?.section || "");
  const [isActive, setIsActive] = useState(existingTable?.is_active ?? true);

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLabel(val);
    if (!slugManual && !existingTable) {
      setSlug(slugify(val));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugManual(true);
    setSlug(slugify(e.target.value));
  };

  const slugValidation = slug ? isValidTableSlug(slug) : { valid: true };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slugValidation.valid) {
      setError(slugValidation.error || "Invalid table slug");
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      label,
      slug,
      seats: Number(seats),
      section: section || null,
      is_active: isActive,
    };

    let res;
    if (existingTable) {
      res = await updateTableAction(existingTable.id, restaurantSlug, payload);
    } else {
      res = await createTableAction(restaurantId, restaurantSlug, payload);
    }

    setLoading(false);

    if (res.success) {
      setIsOpen(false);
      onClose?.();
      if (!existingTable) {
        setLabel("");
        setSlug("");
        setSlugManual(false);
        setSeats(2);
        setSection("");
      }
    } else {
      setError(res.error || "Failed to save table");
    }
  };

  return (
    <>
      {triggerButton ? (
        <span onClick={() => setIsOpen(true)} className="inline-block cursor-pointer">
          {triggerButton}
        </span>
      ) : existingTable ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(true)}
          className="h-8 px-2.5 text-xs"
        >
          <Edit2 className="w-3.5 h-3.5 mr-1 text-muted" />
          Edit
        </Button>
      ) : (
        <Button onClick={() => setIsOpen(true)} size="sm">
          <Plus className="w-4 h-4 mr-1.5" />
          Add Table
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  {existingTable ? "Edit Table" : "Add Dining Table"}
                </h3>
                <p className="text-xs text-muted">
                  Configure seating label, QR slug, and seating section.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onClose?.();
                }}
                className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Table Label *
                </label>
                <Input
                  required
                  value={label}
                  onChange={handleLabelChange}
                  placeholder="e.g. Table 6 or Verandah 2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  URL Slug *
                </label>
                <div className="flex items-center">
                  <span className="h-10 px-3 flex items-center text-xs text-muted bg-[#F5F0E8] border border-r-0 border-line rounded-l-[8px]">
                    /{restaurantSlug}/
                  </span>
                  <input
                    required
                    type="text"
                    value={slug}
                    onChange={handleSlugChange}
                    placeholder="table-6"
                    className="h-10 flex-1 px-3 text-xs font-mono border border-line rounded-r-[8px] bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                {!slugValidation.valid && (
                  <p className="mt-1 text-xs text-danger">{slugValidation.error}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Seats *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Section
                  </label>
                  <Input
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    placeholder="e.g. Main Hall"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-line text-primary focus:ring-primary"
                />
                <span>Table is active and available for ordering</span>
              </label>

              <div className="pt-3 border-t border-line flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsOpen(false);
                    onClose?.();
                  }}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={loading || !slugValidation.valid}>
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  {existingTable ? "Update Table" : "Save Table"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
