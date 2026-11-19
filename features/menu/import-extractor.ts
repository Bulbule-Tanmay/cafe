import { round2 } from "@/lib/money";

export interface ExtractedOption {
  name: string;
  price_delta: number;
}

export interface ExtractedModifierGroup {
  name: string;
  required: boolean;
  min: number;
  max: number;
  options: ExtractedOption[];
}

export interface ExtractedItem {
  id?: string; // client temporary ID
  name: string;
  description: string | null;
  price: number;
  is_veg: boolean;
  modifier_groups: ExtractedModifierGroup[];
}

export interface ExtractedCategory {
  id?: string; // client temporary ID
  name: string;
  items: ExtractedItem[];
}

export interface ExtractedMenuPayload {
  categories: ExtractedCategory[];
}

const MAX_PAYLOAD_CHARACTERS = 2 * 1024 * 1024; // 2MB max string size
const MAX_TOTAL_ITEMS = 500;

/**
 * Normalizes text: replaces smart quotes, trims, and collapses multiple whitespace.
 */
export function normalizeText(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Tolerantly parses a price input into a positive number (INR Rupees).
 * Handles raw numbers, strings with currency symbols ("₹150", "150/-", "Rs. 200", "INR 99").
 */
export function parsePrice(input: unknown): number {
  if (typeof input === "number") {
    return isNaN(input) ? 0 : round2(Math.max(0, input));
  }
  if (typeof input === "string") {
    const clean = input
      .replace(/[₹\u20B9]/g, "")
      .replace(/rs\.?/gi, "")
      .replace(/inr/gi, "")
      .replace(/\/-/g, "")
      .replace(/,/g, "")
      .trim();
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : round2(Math.max(0, num));
  }
  return 0;
}

/**
 * Strips markdown fences, removes trailing commas, smart quotes, and isolates
 * the outermost JSON object substring.
 */
export function cleanRawJsonString(raw: string): string {
  if (!raw || typeof raw !== "string") {
    throw new Error("Input payload is empty or not a string.");
  }

  if (raw.length > MAX_PAYLOAD_CHARACTERS) {
    throw new Error(`Payload exceeds the maximum allowed size of 2MB.`);
  }

  // 1. Normalize smart quotes first
  let cleaned = raw
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'");

  // 2. Strip markdown code fences if present (e.g. ```json ... ```)
  cleaned = cleaned.replace(/```(?:json)?([\s\S]*?)```/gi, "$1");

  // 3. Find the outermost JSON object bounds ({ ... })
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Could not find a valid JSON object. Ensure the text starts with '{' and ends with '}'.");
  }

  cleaned = cleaned.substring(firstBrace, lastBrace + 1);

  // 4. Remove trailing commas before closing braces/brackets: ,} or ,]
  cleaned = cleaned.replace(/,\s*([\]}])/g, "$1");

  return cleaned;
}

/**
 * Tolerantly extracts and normalizes the parsed menu structure.
 */
export function extractAndNormalizeMenuPayload(raw: string): ExtractedMenuPayload {
  const jsonString = cleanRawJsonString(raw);

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON";
    throw new Error(`JSON syntax error: ${msg}. Please check the pasted text.`);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Top-level JSON structure must be an object with a 'categories' list.");
  }

  const record = parsed as Record<string, unknown>;
  const rawCategories = record.categories ?? record.Categories ?? record.sections ?? record.menu;

  if (!Array.isArray(rawCategories)) {
    throw new Error("Missing 'categories' array in JSON output.");
  }

  let totalItemsCount = 0;
  const categories: ExtractedCategory[] = [];

  for (let cIdx = 0; cIdx < rawCategories.length; cIdx++) {
    const rawCat = rawCategories[cIdx];
    if (!rawCat || typeof rawCat !== "object") continue;

    const catName = normalizeText(
      String((rawCat as Record<string, unknown>).name ?? (rawCat as Record<string, unknown>).category ?? `Category ${cIdx + 1}`)
    );

    const rawItems = (rawCat as Record<string, unknown>).items ?? (rawCat as Record<string, unknown>).dishes ?? [];
    if (!Array.isArray(rawItems)) continue;

    const items: ExtractedItem[] = [];

    for (let iIdx = 0; iIdx < rawItems.length; iIdx++) {
      totalItemsCount++;
      if (totalItemsCount > MAX_TOTAL_ITEMS) {
        throw new Error(`Menu exceeds the maximum allowed limit of ${MAX_TOTAL_ITEMS} items.`);
      }

      const rawItem = rawItems[iIdx] as Record<string, unknown>;
      if (!rawItem || typeof rawItem !== "object") continue;

      const itemName = normalizeText(String(rawItem.name ?? `Item ${iIdx + 1}`));
      const itemDesc = rawItem.description ? normalizeText(String(rawItem.description)) : null;
      const price = parsePrice(rawItem.price);

      // Handle is_veg: boolean or null (default true)
      let isVeg = true;
      if (rawItem.is_veg !== undefined && rawItem.is_veg !== null) {
        if (typeof rawItem.is_veg === "boolean") {
          isVeg = rawItem.is_veg;
        } else if (typeof rawItem.is_veg === "string") {
          const lower = rawItem.is_veg.toLowerCase();
          isVeg = !lower.includes("non") && (lower.includes("veg") || lower === "true");
        }
      }

      // Handle modifier groups
      const modifierGroups: ExtractedModifierGroup[] = [];
      const rawGroups = rawItem.modifier_groups ?? rawItem.modifiers ?? rawItem.options;
      if (Array.isArray(rawGroups)) {
        for (const rawGroup of rawGroups) {
          if (!rawGroup || typeof rawGroup !== "object") continue;
          const groupName = normalizeText(String(rawGroup.name ?? "Customization"));
          const required = Boolean(rawGroup.required);
          const min = typeof rawGroup.min === "number" ? rawGroup.min : (typeof rawGroup.min_select === "number" ? rawGroup.min_select : 0);
          const max = typeof rawGroup.max === "number" ? rawGroup.max : (typeof rawGroup.max_select === "number" ? rawGroup.max_select : 1);

          const rawOptions = rawGroup.options ?? rawGroup.modifiers ?? rawGroup.choices;
          const options: ExtractedOption[] = [];
          if (Array.isArray(rawOptions)) {
            for (const rawOpt of rawOptions) {
              if (!rawOpt || typeof rawOpt !== "object") continue;
              const optName = normalizeText(String(rawOpt.name ?? "Option"));
              const delta = parsePrice(rawOpt.price_delta ?? rawOpt.extra_price ?? rawOpt.price ?? 0);
              options.push({ name: optName, price_delta: delta });
            }
          }

          modifierGroups.push({
            name: groupName,
            required,
            min,
            max,
            options,
          });
        }
      }

      items.push({
        id: `item-${cIdx}-${iIdx}-${Date.now()}`,
        name: itemName,
        description: itemDesc,
        price,
        is_veg: isVeg,
        modifier_groups: modifierGroups,
      });
    }

    if (items.length > 0 || catName.length > 0) {
      categories.push({
        id: `cat-${cIdx}-${Date.now()}`,
        name: catName,
        items,
      });
    }
  }

  if (categories.length === 0 || totalItemsCount === 0) {
    throw new Error("No categories or menu items could be found in the provided payload.");
  }

  return { categories };
}
