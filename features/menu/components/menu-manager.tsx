"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Trash2,
  CheckCircle,
  XCircle,
  Tag,
  Clock,
  Layers,
  Sparkles,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FoodMark } from "@/components/ui/food-mark";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { formatINR } from "@/lib/money";
import { Category, MenuItem, ModifierGroup } from "../types";
import {
  toggleItemAvailabilityAction,
  deleteMenuItemAction,
  deleteCategoryAction,
  deleteModifierGroupAction,
} from "../actions";
import { ItemFormDialog } from "./item-form-dialog";
import { CategoryDialog } from "./category-dialog";
import { ModifierManagerDialog } from "./modifier-manager-dialog";
import { BulkPriceModal } from "./bulk-price-modal";

interface MenuManagerProps {
  restaurantId: string;
  slug: string;
  categories: Category[];
  items: MenuItem[];
  modifierGroups: ModifierGroup[];
}

export function MenuManager({
  restaurantId,
  slug,
  categories,
  items,
  modifierGroups,
}: MenuManagerProps) {
  const [activeTab, setActiveTab] = useState<"items" | "categories" | "modifiers">("items");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "nonveg">("all");

  // Filtering items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(search.toLowerCase()));

      const matchCategory =
        selectedCategory === "all" || item.category_id === selectedCategory;

      const matchVeg =
        vegFilter === "all" || (vegFilter === "veg" ? item.is_veg : !item.is_veg);

      return matchSearch && matchCategory && matchVeg;
    });
  }, [items, search, selectedCategory, vegFilter]);

  const handleToggleAvailability = async (itemId: string, current: boolean) => {
    await toggleItemAvailabilityAction(itemId, slug, !current);
  };

  const handleDeleteItem = async (itemId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the menu?`)) return;
    await deleteMenuItemAction(itemId, slug);
  };

  const handleDeleteCategory = async (catId: string, name: string) => {
    if (
      !window.confirm(
        `Are you sure you want to delete category "${name}"? Items under this category may become unassigned.`
      )
    )
      return;
    await deleteCategoryAction(catId, slug);
  };

  const handleDeleteModGroup = async (groupId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete modifier group "${name}"?`)) return;
    await deleteModifierGroupAction(groupId, slug);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Global Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Menu Management
          </h1>
          <p className="text-xs text-muted">
            Configure dishes, categories, modifier groups, and real-time availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/${slug}/dashboard/menu/import`}
            className="inline-flex items-center justify-center font-medium transition-colors border border-line bg-surface text-ink hover:bg-bg hover:border-[#D5CABE] h-8 px-3 text-xs rounded-[6px] gap-1.5 shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-primary" />
            <span>Bulk Import</span>
          </Link>
          <BulkPriceModal slug={slug} items={items} />
          <CategoryDialog
            restaurantId={restaurantId}
            slug={slug}
            triggerButton={
              <Button size="sm" variant="secondary">
                + Category
              </Button>
            }
          />
          <ModifierManagerDialog restaurantId={restaurantId} slug={slug} />
          <ItemFormDialog
            restaurantId={restaurantId}
            slug={slug}
            categories={categories}
            modifierGroups={modifierGroups}
          />
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-line pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("items")}
          className={`px-3.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === "items"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-surface"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Dishes &amp; Items ({items.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("categories")}
          className={`px-3.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === "categories"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-surface"
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          Categories ({categories.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("modifiers")}
          className={`px-3.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === "modifiers"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-surface"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Modifier Groups ({modifierGroups.length})
        </button>
      </div>

      {/* TAB 1: MENU ITEMS */}
      {activeTab === "items" && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search menu items..."
                className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-line bg-surface text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 px-3 text-xs rounded-[8px] border border-line bg-surface text-ink focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Diet filter */}
              <div className="flex items-center gap-1 bg-surface border border-line rounded-[8px] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setVegFilter("all")}
                  className={`px-2.5 py-1 rounded-[6px] font-medium transition-colors ${
                    vegFilter === "all" ? "bg-primary text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setVegFilter("veg")}
                  className={`px-2.5 py-1 rounded-[6px] font-medium transition-colors flex items-center gap-1 ${
                    vegFilter === "veg" ? "bg-success text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  <FoodMark isVeg={true} size="sm" />
                  Veg
                </button>
                <button
                  type="button"
                  onClick={() => setVegFilter("nonveg")}
                  className={`px-2.5 py-1 rounded-[6px] font-medium transition-colors flex items-center gap-1 ${
                    vegFilter === "nonveg" ? "bg-danger text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  <FoodMark isVeg={false} size="sm" />
                  Non-Veg
                </button>
              </div>
            </div>
          </div>

          {/* Items Grid/List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredItems.length === 0 ? (
              <div className="col-span-full p-12 text-center text-muted bg-surface rounded-[12px] border border-line">
                No items match your criteria.
              </div>
            ) : (
              filteredItems.map((item) => (
                <Card
                  key={item.id}
                  className={`p-4 transition-all ${
                    !item.is_available ? "opacity-60 bg-[#FAF7F2]/60" : "hover:border-[#D5CABE]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <FoodMark isVeg={item.is_veg} size="sm" />
                        <span className="text-xs font-semibold text-muted">
                          {item.category_name}
                        </span>
                        {item.is_bestseller && (
                          <Badge variant="warning" className="text-[9px] py-0 px-1 font-bold">
                            Bestseller
                          </Badge>
                        )}
                        {!item.is_available && (
                          <Badge variant="danger" className="text-[9px] py-0 px-1 font-bold">
                            86&apos;D (Unavailable)
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-display text-sm font-bold text-ink truncate">
                        {item.name}
                      </h3>

                      <p className="text-xs font-bold text-ink tabular-nums">
                        {formatINR(item.price)}
                      </p>

                      {item.description && (
                        <p className="text-[11px] text-muted line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {item.prep_time_min && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted">
                          <Clock className="w-3 h-3" />
                          {item.prep_time_min} mins prep
                        </span>
                      )}

                      {item.modifier_groups && item.modifier_groups.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {item.modifier_groups.map((mg) => (
                            <span
                              key={mg.id}
                              className="px-1.5 py-0.5 rounded-[4px] bg-[#FAF7F2] border border-line text-[10px] text-muted"
                            >
                              + {mg.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right action column */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {/* One-click availability toggle ("86 it") */}
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item.id, item.is_available)}
                        className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          item.is_available
                            ? "bg-[#EDF7F1] text-success border border-[#BFE6CF] hover:bg-danger hover:text-white hover:border-transparent"
                            : "bg-[#FDF2F2] text-danger border border-[#F8C8C6] hover:bg-success hover:text-white hover:border-transparent"
                        }`}
                        title={item.is_available ? "Click to 86 / Mark Out of Stock" : "Click to mark In Stock"}
                      >
                        {item.is_available ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            In Stock
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            Out of Stock
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1 mt-1">
                        <ItemFormDialog
                          restaurantId={restaurantId}
                          slug={slug}
                          categories={categories}
                          modifierGroups={modifierGroups}
                          existingItem={item}
                        />

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, item.name)}
                          className="p-1.5 rounded-[6px] border border-line text-muted hover:text-danger hover:bg-bg transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === "categories" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Menu Categories</CardTitle>
              <CardDescription>
                Sections that organize your customer digital menu and POS screen.
              </CardDescription>
            </div>
            <CategoryDialog restaurantId={restaurantId} slug={slug} />
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-line">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-[#FAF7F2]/60 transition-colors"
                >
                  <div>
                    <h4 className="font-semibold text-sm text-ink">{cat.name}</h4>
                    <p className="text-[11px] text-muted">
                      Sort order: {cat.sort_order} ·{" "}
                      {cat.is_active ? "Visible to diners" : "Hidden"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <CategoryDialog
                      restaurantId={restaurantId}
                      slug={slug}
                      existingCategory={cat}
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      className="p-1.5 rounded-[6px] border border-line text-muted hover:text-danger hover:bg-bg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: MODIFIER GROUPS */}
      {activeTab === "modifiers" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted">
              Add-ons and customizations attached to drinks and dishes.
            </p>
            <ModifierManagerDialog restaurantId={restaurantId} slug={slug} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modifierGroups.map((mg) => (
              <Card key={mg.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-line">
                  <div>
                    <h4 className="font-display text-sm font-bold text-ink">{mg.name}</h4>
                    <span className="text-[10px] text-muted">
                      {mg.required ? "Mandatory" : "Optional"} · Select {mg.min_select} to{" "}
                      {mg.max_select}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteModGroup(mg.id, mg.name)}
                    className="p-1.5 text-muted hover:text-danger rounded-[6px] border border-line hover:bg-bg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {mg.modifiers?.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between text-xs py-1 px-2 rounded-[4px] bg-[#FAF7F2]"
                    >
                      <span className="text-ink font-medium">{m.name}</span>
                      <span className="text-primary font-bold tabular-nums">
                        {m.extra_price > 0 ? `+${formatINR(m.extra_price)}` : "Free"}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
