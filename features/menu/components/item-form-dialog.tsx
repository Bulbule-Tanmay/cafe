"use client";

import { useState } from "react";
import { Plus, Edit2, X, Loader2, Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FoodMark } from "@/components/ui/food-mark";
import { Category, MenuItem, ModifierGroup } from "../types";
import { createMenuItemAction, updateMenuItemAction, uploadMenuItemImageAction } from "../actions";
import { compressImageToWebP } from "../utils/image-compressor";

interface ItemFormDialogProps {
  restaurantId: string;
  slug: string;
  categories: Category[];
  modifierGroups: ModifierGroup[];
  existingItem?: MenuItem | null;
  onClose?: () => void;
  triggerButton?: React.ReactNode;
}

export function ItemFormDialog({
  restaurantId,
  slug,
  categories,
  modifierGroups,
  existingItem,
  onClose,
  triggerButton,
}: ItemFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(existingItem?.name || "");
  const [categoryId, setCategoryId] = useState(
    existingItem?.category_id || categories[0]?.id || ""
  );
  const [description, setDescription] = useState(existingItem?.description || "");
  const [price, setPrice] = useState(existingItem?.price?.toString() || "");
  const [isVeg, setIsVeg] = useState(existingItem?.is_veg ?? true);
  const [isBestseller, setIsBestseller] = useState(existingItem?.is_bestseller ?? false);
  const [prepTimeMin, setPrepTimeMin] = useState(existingItem?.prep_time_min?.toString() || "");
  const [imageUrl, setImageUrl] = useState(existingItem?.image_url || "");
  const [imageSizeKB, setImageSizeKB] = useState<number | null>(null);

  // Selected modifier group IDs
  const initialSelectedGroups = (existingItem?.modifier_groups || []).map((mg) => mg.id);
  const [selectedGroups, setSelectedGroups] = useState<string[]>(initialSelectedGroups);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCompressing(true);
      setError(null);
      const compressed = await compressImageToWebP(file, {
        maxWidth: 1000,
        maxHeight: 1000,
        maxSizeKB: 200,
      });

      // Data URL ready for preview
      setImageSizeKB(compressed.sizeKB);

      // Upload to Supabase Storage bucket 'menu-images'
      const formData = new FormData();
      formData.append("file", compressed.file);
      const uploadRes = await uploadMenuItemImageAction(slug, formData);
      if (uploadRes.success && uploadRes.data?.publicUrl) {
        setImageUrl(uploadRes.data.publicUrl);
      } else {
        // Fallback to client-compressed WebP Data URL
        setImageUrl(compressed.dataUrl);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Image compression failed";
      setError(msg);
    } finally {
      setCompressing(false);
    }
  };

  const handleGroupToggle = (groupId: string) => {
    setSelectedGroups((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      name,
      category_id: categoryId,
      description,
      price: Number(price),
      is_veg: isVeg,
      is_available: existingItem?.is_available ?? true,
      is_bestseller: isBestseller,
      prep_time_min: prepTimeMin ? Number(prepTimeMin) : null,
      sort_order: existingItem?.sort_order ?? 0,
      image_url: imageUrl || null,
      modifier_group_ids: selectedGroups,
    };

    let res;
    if (existingItem) {
      res = await updateMenuItemAction(existingItem.id, slug, payload);
    } else {
      res = await createMenuItemAction(restaurantId, slug, payload);
    }

    setLoading(false);

    if (res.success) {
      setIsOpen(false);
      onClose?.();
      if (!existingItem) {
        setName("");
        setDescription("");
        setPrice("");
        setImageUrl("");
        setImageSizeKB(null);
      }
    } else {
      setError(res.error || "Failed to save menu item");
    }
  };

  return (
    <>
      {triggerButton ? (
        <span onClick={() => setIsOpen(true)} className="inline-block">
          {triggerButton}
        </span>
      ) : existingItem ? (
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
          Add Item
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-xl bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  {existingItem ? "Edit Menu Item" : "Create New Menu Item"}
                </h3>
                <p className="text-xs text-muted">
                  Configure name, category, pricing, veg mark, and modifiers.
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

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {error && (
                <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Item Name *
                  </label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Classic Cappuccino"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Price (₹ INR) *
                  </label>
                  <Input
                    required
                    type="number"
                    step="1"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="180"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Category *
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-line bg-surface text-sm text-ink focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Espresso shot topped with silky textured milk and dusting of cocoa."
                  className="w-full rounded-[8px] border border-line bg-surface p-2.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Diet & Flags */}
              <div className="p-3 rounded-[8px] bg-[#FAF7F2] border border-line space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink flex items-center gap-2">
                    <FoodMark isVeg={isVeg} size="sm" />
                    Food Type (Dietary Indicator)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsVeg(true)}
                      className={`px-3 py-1 rounded-[6px] text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        isVeg
                          ? "bg-success text-white"
                          : "bg-surface text-muted border border-line"
                      }`}
                    >
                      <FoodMark isVeg={true} size="sm" />
                      Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsVeg(false)}
                      className={`px-3 py-1 rounded-[6px] text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        !isVeg
                          ? "bg-danger text-white"
                          : "bg-surface text-muted border border-line"
                      }`}
                    >
                      <FoodMark isVeg={false} size="sm" />
                      Non-Veg
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-line/60">
                  <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBestseller}
                      onChange={(e) => setIsBestseller(e.target.checked)}
                      className="rounded border-line text-primary focus:ring-primary"
                    />
                    <span>Highlight as Bestseller / Chef&apos;s Pick</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <label className="text-[11px] text-muted font-medium">Prep time:</label>
                    <input
                      type="number"
                      min="0"
                      max="120"
                      value={prepTimeMin}
                      onChange={(e) => setPrepTimeMin(e.target.value)}
                      placeholder="min"
                      className="w-14 h-7 text-xs border border-line rounded-[6px] bg-surface px-2 text-center"
                    />
                    <span className="text-[11px] text-muted">m</span>
                  </div>
                </div>
              </div>

              {/* Client-Compressed Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Item Image (Auto-Compressed to WebP &lt;200 KB)
                </label>
                <div className="flex items-center gap-4">
                  {imageUrl ? (
                    <div className="w-16 h-16 rounded-[8px] border border-line overflow-hidden bg-bg shrink-0 relative group">
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl("");
                          setImageSizeKB(null);
                        }}
                        className="absolute inset-0 bg-ink/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-[8px] border border-dashed border-line flex items-center justify-center text-muted bg-[#FAF7F2] shrink-0">
                      <ImageIcon className="w-6 h-6 text-muted/60" />
                    </div>
                  )}

                  <div className="flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-line bg-surface text-xs font-medium text-ink hover:bg-bg cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5 text-muted" />
                      {compressing ? "Compressing WebP..." : "Choose Image"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-muted mt-1">
                      {imageSizeKB
                        ? `Optimized size: ${imageSizeKB} KB (WebP)`
                        : "Resized client-side to max 1000px, quality 82%"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modifier Groups Attachment */}
              {modifierGroups.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Attach Modifier Groups (Add-ons, Milk, Sugar)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 border border-line rounded-[8px] bg-surface">
                    {modifierGroups.map((mg) => {
                      const checked = selectedGroups.includes(mg.id);
                      return (
                        <label
                          key={mg.id}
                          className={`flex items-start gap-2 p-2 rounded-[6px] border text-xs cursor-pointer transition-colors ${
                            checked
                              ? "border-primary bg-primary/5 text-ink font-medium"
                              : "border-line bg-surface text-muted"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleGroupToggle(mg.id)}
                            className="mt-0.5 rounded border-line text-primary focus:ring-primary"
                          />
                          <div>
                            <span className="block leading-tight">{mg.name}</span>
                            <span className="text-[10px] text-muted">
                              {mg.modifiers?.length || 0} choices
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer */}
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
                <Button type="submit" size="sm" disabled={loading || compressing}>
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  {existingItem ? "Save Changes" : "Create Item"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
