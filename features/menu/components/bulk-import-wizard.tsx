"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  FileText,
  AlertTriangle,
  Layers,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FoodMark } from "@/components/ui/food-mark";
import { formatINR } from "@/lib/money";
import { MENU_IMPORT_PROMPT } from "../prompts";
import {
  extractAndNormalizeMenuPayload,
  type ExtractedMenuPayload,
  type ExtractedCategory,
  type ExtractedItem,
} from "../import-extractor";
import {
  validateBulkImportPayload,
  type BulkImportMode,
  type BulkImportPayload,
  type BulkImportRowError,
} from "../validations";
import { bulkImportMenuAction, type BulkImportResult } from "../actions";
import type { Category, MenuItem } from "../types";

interface BulkImportWizardProps {
  slug: string;
  restaurantId: string;
  existingCategories: Category[];
  existingItems: MenuItem[];
}

interface EditableCategory {
  tempId: string;
  name: string;
  items: EditableItem[];
}

interface EditableItem {
  tempId: string;
  name: string;
  description: string;
  price: number | string;
  is_veg: boolean;
  selected: boolean;
  modifier_groups: ExtractedItem["modifier_groups"];
}

export function BulkImportWizard({
  slug,
  existingCategories,
  existingItems,
}: BulkImportWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [copied, setCopied] = useState(false);
  const [showPromptDetails, setShowPromptDetails] = useState(false);

  // Step 2 state
  const [rawJsonText, setRawJsonText] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  // Step 3 state (editable table)
  const [categories, setCategories] = useState<EditableCategory[]>([]);
  const [mode, setMode] = useState<BulkImportMode>("add_only_new");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);

  // Existing item index: lower(categoryName)::lower(itemName) -> existing item
  const existingItemMap = useMemo(() => {
    const map = new Map<string, MenuItem>();
    const catMap = new Map<string, string>();
    for (const c of existingCategories) {
      catMap.set(c.id, c.name.toLowerCase().trim());
    }
    for (const item of existingItems) {
      const catName = catMap.get(item.category_id) || "";
      const key = `${catName}:::${item.name.toLowerCase().trim()}`;
      map.set(key, item);
    }
    return map;
  }, [existingCategories, existingItems]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(MENU_IMPORT_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
      setCopied(true);
    }
  };

  const handleParseJson = () => {
    setParseError(null);
    try {
      const extracted: ExtractedMenuPayload = extractAndNormalizeMenuPayload(rawJsonText);
      const editable: EditableCategory[] = extracted.categories.map((c, cIdx) => ({
        tempId: `cat-${cIdx}-${Date.now()}`,
        name: c.name,
        items: c.items.map((it, iIdx) => ({
          tempId: `it-${cIdx}-${iIdx}-${Date.now()}`,
          name: it.name,
          description: it.description || "",
          price: it.price,
          is_veg: it.is_veg,
          selected: true,
          modifier_groups: it.modifier_groups,
        })),
      }));

      setCategories(editable);
      setStep(3);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to parse menu JSON.");
    }
  };

  // Convert current editable state to payload for validation and submission
  const currentPayload: BulkImportPayload = useMemo(() => {
    return {
      mode,
      categories: categories
        .map((cat) => ({
          name: cat.name.trim(),
          items: cat.items
            .filter((i) => i.selected)
            .map((i) => ({
              name: i.name.trim(),
              description: i.description.trim() || null,
              price: typeof i.price === "number" ? i.price : parseFloat(String(i.price)) || 0,
              is_veg: Boolean(i.is_veg),
              modifier_groups: i.modifier_groups || [],
            })),
        }))
        .filter((cat) => cat.items.length > 0 && cat.name.length > 0),
    };
  }, [categories, mode]);

  // Row-level validation on currently selected items
  const validationResult = useMemo(() => {
    if (categories.length === 0) {
      return { isValid: false, errors: [], totalItems: 0, totalCategories: 0 };
    }
    return validateBulkImportPayload(currentPayload);
  }, [currentPayload, categories]);

  // Per-item error lookup map
  const itemErrorMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!validationResult.errors) return map;
    for (const err of validationResult.errors) {
      if (err.categoryName && err.itemName) {
        const key = `${err.categoryName.toLowerCase()}:::${err.itemName.toLowerCase()}`;
        map.set(key, err.message);
      }
    }
    return map;
  }, [validationResult.errors]);

  // Item modification helpers
  const updateCategoryName = (cIdx: number, newName: string) => {
    setCategories((prev) => {
      const next = [...prev];
      next[cIdx] = { ...next[cIdx], name: newName };
      return next;
    });
  };

  const updateItemField = (
    cIdx: number,
    iIdx: number,
    field: keyof EditableItem,
    value: unknown
  ) => {
    setCategories((prev) => {
      const next = [...prev];
      const items = [...next[cIdx].items];
      items[iIdx] = { ...items[iIdx], [field]: value };
      next[cIdx] = { ...next[cIdx], items };
      return next;
    });
  };

  const deleteItem = (cIdx: number, iIdx: number) => {
    setCategories((prev) => {
      const next = [...prev];
      const items = next[cIdx].items.filter((_, idx) => idx !== iIdx);
      if (items.length === 0) {
        return next.filter((_, idx) => idx !== cIdx);
      }
      next[cIdx] = { ...next[cIdx], items };
      return next;
    });
  };

  const deleteCategory = (cIdx: number) => {
    setCategories((prev) => prev.filter((_, idx) => idx !== cIdx));
  };

  // Metrics for Step 3 summary
  const summaryMetrics = useMemo(() => {
    let selectedCount = 0;
    let matchCount = 0;
    for (const cat of categories) {
      for (const item of cat.items) {
        if (item.selected) {
          selectedCount++;
          const matchKey = `${cat.name.toLowerCase().trim()}:::${item.name.toLowerCase().trim()}`;
          if (existingItemMap.has(matchKey)) {
            matchCount++;
          }
        }
      }
    }
    return {
      totalCategories: categories.length,
      selectedCount,
      matchCount,
      errorsCount: validationResult.errors.length,
    };
  }, [categories, existingItemMap, validationResult.errors]);

  // Execute commit
  const handleCommit = async () => {
    if (!validationResult.isValid || summaryMetrics.selectedCount === 0) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await bulkImportMenuAction(slug, currentPayload);
      if (!res.success || !res.data) {
        setSubmitError(res.error || "Failed to import menu.");
        setIsSubmitting(false);
        return;
      }
      setImportResult(res.data);
      setStep(4);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Back Link & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href={`/${slug}/dashboard/menu`}
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink font-medium mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Menu
          </Link>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            AI Bulk Menu Import
          </h1>
          <p className="text-xs text-muted">
            Photograph your physical menu, convert it with ChatGPT or Claude, and import all dishes in one step.
          </p>
        </div>

        {/* Step indicator pills */}
        <div className="flex items-center gap-1.5 bg-surface p-1 rounded-lg border border-line text-xs font-semibold">
          <span
            className={`px-3 py-1 rounded-md transition-colors ${
              step === 1 ? "bg-primary text-white" : "text-muted"
            }`}
          >
            1. Copy Prompt
          </span>
          <span
            className={`px-3 py-1 rounded-md transition-colors ${
              step === 2 ? "bg-primary text-white" : "text-muted"
            }`}
          >
            2. Paste JSON
          </span>
          <span
            className={`px-3 py-1 rounded-md transition-colors ${
              step === 3 ? "bg-primary text-white" : "text-muted"
            }`}
          >
            3. Review &amp; Confirm
          </span>
        </div>
      </div>

      {/* STEP 1: GET THE PROMPT */}
      {step === 1 && (
        <Card className="border-line shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              <span>Step 1: Get the AI Prompt</span>
              <Button
                size="sm"
                variant={copied ? "primary" : "secondary"}
                onClick={handleCopyPrompt}
                className="flex items-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? "Prompt Copied!" : "Copy Prompt"}
              </Button>
            </CardTitle>
            <CardDescription>
              Follow these simple instructions to extract your menu using any AI assistant.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-surface/50 border border-line rounded-lg p-4 space-y-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <h4 className="font-semibold text-sm text-ink">Photograph Menu</h4>
                <p className="text-xs text-muted leading-relaxed">
                  Take a clear, well-lit photo of your paper menu or open an existing PDF/image on your phone or computer.
                </p>
              </div>

              <div className="bg-surface/50 border border-line rounded-lg p-4 space-y-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <h4 className="font-semibold text-sm text-ink">Open ChatGPT / Claude</h4>
                <p className="text-xs text-muted leading-relaxed">
                  Attach your menu photo and paste our specialized extraction prompt. The AI will output structured JSON.
                </p>
              </div>

              <div className="bg-surface/50 border border-line rounded-lg p-4 space-y-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <h4 className="font-semibold text-sm text-ink">Paste &amp; Review</h4>
                <p className="text-xs text-muted leading-relaxed">
                  Copy the JSON response, paste it into Step 2, and inspect all categories, prices, and options before importing.
                </p>
              </div>
            </div>

            {/* Prompt preview box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowPromptDetails(!showPromptDetails)}
                  className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showPromptDetails ? "Hide prompt text" : "View prompt text"}
                </button>
                <span className="text-xs text-muted">Formatted with Cryemic schema</span>
              </div>

              {showPromptDetails && (
                <pre className="bg-surface border border-line rounded-lg p-3 text-xs font-mono text-ink/80 max-h-60 overflow-y-auto whitespace-pre-wrap select-all">
                  {MENU_IMPORT_PROMPT}
                </pre>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-line">
              <Button onClick={() => setStep(2)} className="flex items-center gap-2">
                Next: Paste JSON
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* STEP 2: PASTE JSON */}
      {step === 2 && (
        <Card className="border-line shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Step 2: Paste AI-Generated JSON</CardTitle>
            <CardDescription>
              Paste the full text or JSON output returned by ChatGPT, Claude, or Gemini. Code fences and markdown are automatically stripped.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              value={rawJsonText}
              onChange={(e) => {
                setRawJsonText(e.target.value);
                setParseError(null);
              }}
              rows={14}
              placeholder={`{\n  "categories": [\n    {\n      "name": "Beverages",\n      "items": [\n        { "name": "Cold Coffee", "price": 140, "is_veg": true }\n      ]\n    }\n  ]\n}`}
              className="w-full font-mono text-xs p-3 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y"
            />

            {parseError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-start gap-2.5 text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Unable to parse JSON</p>
                  <p>{parseError}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-line">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex items-center gap-1.5">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>

              <Button
                onClick={handleParseJson}
                disabled={!rawJsonText.trim()}
                className="flex items-center gap-1.5"
              >
                Parse &amp; Review Menu
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* STEP 3: REVIEW & CONFIRM */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Controls & Summary Bar */}
          <Card className="border-line shadow-sm">
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Summary counters */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-ink text-sm">{summaryMetrics.totalCategories}</span>
                    <span className="text-muted">categories</span>
                  </div>
                  <span className="text-line">•</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-ink text-sm">{summaryMetrics.selectedCount}</span>
                    <span className="text-muted">items to import</span>
                  </div>
                  {summaryMetrics.matchCount > 0 && (
                    <>
                      <span className="text-line">•</span>
                      <div className="flex items-center gap-1.5 text-amber-500 font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{summaryMetrics.matchCount} existing match{summaryMetrics.matchCount > 1 ? "es" : ""}</span>
                      </div>
                    </>
                  )}
                  {summaryMetrics.errorsCount > 0 && (
                    <>
                      <span className="text-line">•</span>
                      <div className="flex items-center gap-1.5 text-rose-500 font-semibold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{summaryMetrics.errorsCount} need fixing</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Duplicate Strategy Selector */}
                <div className="flex items-center gap-2">
                  <label htmlFor="mode-select" className="text-xs font-semibold text-muted shrink-0">
                    Duplicate Handling:
                  </label>
                  <select
                    id="mode-select"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as BulkImportMode)}
                    className="text-xs font-medium bg-surface border border-line rounded-md px-2.5 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="add_only_new">Add only new (Skip existing)</option>
                    <option value="update_prices">Update prices of matches</option>
                    <option value="skip">Skip matches</option>
                  </select>
                </div>
              </div>

              {/* Validation errors banner */}
              {summaryMetrics.errorsCount > 0 && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-md text-xs text-rose-600 dark:text-rose-400 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Please fix or uncheck invalid rows before importing:
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {validationResult.errors.slice(0, 3).map((e, idx) => (
                      <li key={idx}>{e.message}</li>
                    ))}
                    {validationResult.errors.length > 3 && (
                      <li>...and {validationResult.errors.length - 3} more errors.</li>
                    )}
                  </ul>
                </div>
              )}

              {submitError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-md text-xs text-rose-600 font-medium">
                  {submitError}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Grouped Category Preview Tables */}
          {categories.map((cat, cIdx) => (
            <Card key={cat.tempId} className="border-line overflow-hidden shadow-sm">
              <div className="bg-surface/80 px-4 py-3 border-b border-line flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                  <Layers className="w-4 h-4 text-primary shrink-0" />
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => updateCategoryName(cIdx, e.target.value)}
                    placeholder="Category Name"
                    className="font-semibold text-sm bg-transparent border-b border-transparent hover:border-line focus:border-primary focus:outline-none px-1 py-0.5 text-ink w-full"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">
                    {cat.items.filter((i) => i.selected).length} / {cat.items.length} items selected
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cIdx)}
                    className="p-1 text-muted hover:text-rose-500 transition-colors"
                    title="Delete entire category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface/40 text-muted border-b border-line font-semibold">
                    <tr>
                      <th className="w-8 px-3 py-2 text-center">Inc.</th>
                      <th className="px-3 py-2">Item Name</th>
                      <th className="w-24 px-3 py-2">Price (₹)</th>
                      <th className="w-28 px-3 py-2">Diet</th>
                      <th className="px-3 py-2">Description</th>
                      <th className="w-24 px-3 py-2">Modifiers</th>
                      <th className="w-32 px-3 py-2">Status</th>
                      <th className="w-10 px-3 py-2 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {cat.items.map((item, iIdx) => {
                      const matchKey = `${cat.name.toLowerCase().trim()}:::${item.name.toLowerCase().trim()}`;
                      const existingMatch = existingItemMap.get(matchKey);
                      const rowError = itemErrorMap.get(matchKey);

                      return (
                        <tr
                          key={item.tempId}
                          className={`hover:bg-surface/30 transition-colors ${
                            !item.selected
                              ? "opacity-40 bg-surface/20"
                              : rowError
                              ? "bg-rose-500/5"
                              : ""
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={item.selected}
                              onChange={(e) =>
                                updateItemField(cIdx, iIdx, "selected", e.target.checked)
                              }
                              className="rounded border-line text-primary focus:ring-primary/40 cursor-pointer"
                            />
                          </td>

                          {/* Item Name */}
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={item.name}
                              disabled={!item.selected}
                              onChange={(e) =>
                                updateItemField(cIdx, iIdx, "name", e.target.value)
                              }
                              className="w-full bg-transparent border-b border-transparent hover:border-line focus:border-primary focus:outline-none px-1 py-0.5 text-ink font-medium"
                              placeholder="Item Name"
                            />
                          </td>

                          {/* Price */}
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={item.price}
                              disabled={!item.selected}
                              onChange={(e) =>
                                updateItemField(cIdx, iIdx, "price", e.target.value)
                              }
                              className="w-20 bg-transparent border-b border-transparent hover:border-line focus:border-primary focus:outline-none px-1 py-0.5 text-ink font-mono font-semibold"
                            />
                          </td>

                          {/* Diet Veg / Non-Veg */}
                          <td className="px-3 py-2">
                            <button
                              type="button"
                              disabled={!item.selected}
                              onClick={() =>
                                updateItemField(cIdx, iIdx, "is_veg", !item.is_veg)
                              }
                              className="flex items-center gap-1.5 px-2 py-1 rounded bg-surface hover:bg-surface/80 border border-line text-[11px] font-medium"
                            >
                              <FoodMark isVeg={item.is_veg} size="sm" />
                              <span>{item.is_veg ? "Veg" : "Non-Veg"}</span>
                            </button>
                          </td>

                          {/* Description */}
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={item.description}
                              disabled={!item.selected}
                              onChange={(e) =>
                                updateItemField(cIdx, iIdx, "description", e.target.value)
                              }
                              placeholder="Optional description"
                              className="w-full bg-transparent border-b border-transparent hover:border-line focus:border-primary focus:outline-none px-1 py-0.5 text-muted text-xs"
                            />
                          </td>

                          {/* Modifiers */}
                          <td className="px-3 py-2 text-muted text-[11px]">
                            {item.modifier_groups && item.modifier_groups.length > 0 ? (
                              <Badge variant="outline" className="text-[10px]">
                                {item.modifier_groups.length} group{item.modifier_groups.length > 1 ? "s" : ""}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </td>

                          {/* Status Badge */}
                          <td className="px-3 py-2">
                            {rowError ? (
                              <span className="text-[10px] text-rose-500 font-medium leading-tight">
                                Invalid
                              </span>
                            ) : existingMatch ? (
                              <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/30">
                                Match (₹{existingMatch.price})
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/30">
                                New Item
                              </Badge>
                            )}
                          </td>

                          {/* Delete Action */}
                          <td className="px-3 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => deleteItem(cIdx, iIdx)}
                              className="p-1 text-muted hover:text-rose-500 transition-colors"
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}

          {/* Action Bar */}
          <div className="flex items-center justify-between p-4 bg-surface rounded-lg border border-line sticky bottom-4 shadow-md">
            <Button
              variant="secondary"
              onClick={() => setStep(2)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Edit JSON
            </Button>

            <Button
              onClick={handleCommit}
              disabled={
                isSubmitting ||
                summaryMetrics.selectedCount === 0 ||
                summaryMetrics.errorsCount > 0
              }
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Importing Menu...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm &amp; Import ({summaryMetrics.selectedCount} Dishes)
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS */}
      {step === 4 && importResult && (
        <Card className="border-line shadow-sm text-center py-8">
          <CardContent className="space-y-6 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-ink">
                Menu Successfully Imported!
              </h2>
              <p className="text-xs text-muted">
                All parsed dishes and categories have been committed atomically to your restaurant catalog.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-surface p-4 rounded-lg border border-line text-center">
              <div>
                <p className="text-lg font-bold text-ink">{importResult.categories_created}</p>
                <p className="text-[11px] text-muted">Categories</p>
              </div>
              <div>
                <p className="text-lg font-bold text-emerald-500">{importResult.items_created}</p>
                <p className="text-[11px] text-muted">New Items</p>
              </div>
              <div>
                <p className="text-lg font-bold text-primary">{importResult.items_updated}</p>
                <p className="text-[11px] text-muted">Updated</p>
              </div>
              <div>
                <p className="text-lg font-bold text-muted">{importResult.items_skipped}</p>
                <p className="text-[11px] text-muted">Skipped</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={`/${slug}/dashboard/menu`}
                className="inline-flex items-center justify-center font-medium transition-colors bg-primary text-white hover:bg-primary-hover shadow-xs h-10 px-4 text-sm rounded-[8px] gap-2 w-full sm:w-auto"
              >
                Go to Menu Manager
              </Link>
              <Button
                variant="secondary"
                onClick={() => {
                  setStep(1);
                  setRawJsonText("");
                  setCategories([]);
                  setImportResult(null);
                }}
                className="w-full sm:w-auto"
              >
                Import Another Menu
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
