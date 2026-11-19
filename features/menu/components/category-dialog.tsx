"use client";

import { useState } from "react";
import { Plus, Edit2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Category } from "../types";
import { createCategoryAction, updateCategoryAction } from "../actions";

interface CategoryDialogProps {
  restaurantId: string;
  slug: string;
  existingCategory?: Category | null;
  onClose?: () => void;
  triggerButton?: React.ReactNode;
}

export function CategoryDialog({
  restaurantId,
  slug,
  existingCategory,
  onClose,
  triggerButton,
}: CategoryDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(existingCategory?.name || "");
  const [sortOrder, setSortOrder] = useState(existingCategory?.sort_order ?? 0);
  const [isActive, setIsActive] = useState(existingCategory?.is_active ?? true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      name,
      sort_order: Number(sortOrder),
      is_active: isActive,
    };

    let res;
    if (existingCategory) {
      res = await updateCategoryAction(existingCategory.id, slug, payload);
    } else {
      res = await createCategoryAction(restaurantId, slug, payload);
    }

    setLoading(false);

    if (res.success) {
      setIsOpen(false);
      onClose?.();
      if (!existingCategory) {
        setName("");
        setSortOrder(0);
      }
    } else {
      setError(res.error || "Failed to save category");
    }
  };

  return (
    <>
      {triggerButton ? (
        <span onClick={() => setIsOpen(true)} className="inline-block">
          {triggerButton}
        </span>
      ) : existingCategory ? (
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
          Add Category
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-ink">
                {existingCategory ? "Edit Category" : "New Menu Category"}
              </h3>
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
                  Category Name *
                </label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hot Coffees & Brews"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Sort Order
                </label>
                <Input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                />
                <p className="text-[10px] text-muted mt-1">
                  Lower numbers appear first on the menu.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-line text-primary focus:ring-primary"
                />
                <span>Visible to customers on digital menu</span>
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
                <Button type="submit" size="sm" disabled={loading}>
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  {existingCategory ? "Update Category" : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
