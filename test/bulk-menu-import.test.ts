import {
  extractAndNormalizeMenuPayload,
  parsePrice,
  normalizeText,
} from "../features/menu/import-extractor";
import {
  validateBulkImportPayload,
  type BulkImportPayload,
} from "../features/menu/validations";
import { MENU_IMPORT_PROMPT } from "../features/menu/prompts";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 1: AI-Assisted Bulk Menu Import ===");

// 1. Test Prompt constant exists and conforms to schema requirements
assert(typeof MENU_IMPORT_PROMPT === "string" && MENU_IMPORT_PROMPT.length > 100, "Prompt constant is defined");
assert(MENU_IMPORT_PROMPT.includes("is_veg"), "Prompt specifies is_veg field");
assert(MENU_IMPORT_PROMPT.includes("modifier_groups"), "Prompt specifies modifier_groups field");
assert(MENU_IMPORT_PROMPT.includes("INR"), "Prompt instructs INR currency rules");
console.log("✓ System prompt template verified!");

// 2. Test Price normalizer
assert(parsePrice(150) === 150, "Numeric 150 parsed");
assert(parsePrice("150") === 150, "String '150' parsed");
assert(parsePrice("₹180.50") === 180.5, "₹ symbol stripped and parsed");
assert(parsePrice("120/-") === 120, "/- suffix stripped");
assert(parsePrice("Rs. 250") === 250, "Rs. prefix stripped");
assert(parsePrice("INR 99.00") === 99, "INR prefix stripped");
assert(parsePrice("1,200.00") === 1200, "Commas in price stripped");
assert(parsePrice(-50) === 0, "Negative price clamped to 0");
assert(parsePrice("invalid") === 0, "Invalid string price defaults to 0");
console.log("✓ Price normalizer handles diverse formats!");

// 3. Test Text normalizer and Smart quotes
assert(normalizeText('“Special” Pizza') === '"Special" Pizza', "Double smart quotes replaced");
assert(normalizeText("‘Chef’s’ Choice") === "'Chef's' Choice", "Single smart quotes replaced");
assert(normalizeText("  Extra    Crispy   Fries  ") === "Extra Crispy Fries", "Whitespace collapsed and trimmed");
console.log("✓ Smart quotes and text normalization verified!");

// 4. Test Tolerant JSON Extractor (code fences, prose, trailing commas)
const rawFencedJson = `
Here is your extracted menu from the image:

\`\`\`json
{
  "categories": [
    {
      "name": "Hot Beverages",
      "items": [
        {
          "name": "Masala Chai",
          "description": "Brewed with ginger and cardamom",
          "price": "₹40/-",
          "is_veg": true,
          "modifier_groups": [
            {
              "name": "Sweetness",
              "required": false,
              "min": 0,
              "max": 1,
              "options": [
                { "name": "Less Sugar", "price_delta": 0 },
                { "name": "Jaggery", "price_delta": "₹10" },
              ]
            }
          ]
        },
        {
          "name": "Filter Coffee",
          "price": 60,
          "is_veg": true,
        }
      ]
    }
  ]
}
\`\`\`

Hope this helps! Let me know if you need anything else.
`;

const extracted = extractAndNormalizeMenuPayload(rawFencedJson);
assert(extracted.categories.length === 1, "Extracted 1 category");
assert(extracted.categories[0].name === "Hot Beverages", "Category name normalized");
assert(extracted.categories[0].items.length === 2, "Extracted 2 items");

const chai = extracted.categories[0].items[0];
assert(chai.name === "Masala Chai", "First item name matches");
assert(chai.price === 40, "Price normalized from '₹40/-' to 40");
assert(chai.is_veg === true, "Item veg status preserved");
assert(chai.modifier_groups.length === 1, "Modifier group parsed");
assert(chai.modifier_groups[0].options.length === 2, "Options parsed with trailing comma handled");
assert(chai.modifier_groups[0].options[1].price_delta === 10, "Option price delta parsed from '₹10'");

const coffee = extracted.categories[0].items[1];
assert(coffee.price === 60, "Second item price parsed");
console.log("✓ Tolerant extractor strips code fences, prose, and trailing commas!");

// 5. Test Garbage input handling
try {
  extractAndNormalizeMenuPayload("This is plain text with no json at all.");
  assert(false, "Should have thrown for plain text without JSON");
} catch (e) {
  assert(e instanceof Error && e.message.includes("Could not find a valid JSON object"), "Correct error on garbage");
}

try {
  extractAndNormalizeMenuPayload(`{"something": "else"}`);
  assert(false, "Should have thrown for JSON missing categories");
} catch (e) {
  assert(e instanceof Error && e.message.includes("Missing 'categories' array"), "Correct error on missing categories");
}
console.log("✓ Garbage inputs safely caught with clear error messages!");

// 6. Test Zod validation and row-level error reporting
const validPayload: BulkImportPayload = {
  mode: "add_only_new",
  categories: [
    {
      name: "Desserts",
      items: [
        {
          name: "Gulab Jamun",
          description: "Warm milk dumplings in saffron syrup",
          price: 90,
          is_veg: true,
          modifier_groups: [],
        },
      ],
    },
  ],
};

const validResult = validateBulkImportPayload(validPayload);
assert(validResult.isValid === true, "Valid payload passed");
assert(validResult.errors.length === 0, "No errors on valid payload");
assert(validResult.totalItems === 1, "Total items counted correctly");

// Invalid payload test: negative price and empty item name
const invalidPayload = {
  mode: "add_only_new",
  categories: [
    {
      name: "Bakery",
      items: [
        {
          name: "",
          price: -20,
          is_veg: true,
          modifier_groups: [],
        },
        {
          name: "Sourdough Loaf",
          price: 180,
          is_veg: true,
          modifier_groups: [],
        },
      ],
    },
  ],
};

const invalidResult = validateBulkImportPayload(invalidPayload);
assert(invalidResult.isValid === false, "Invalid payload correctly rejected");
assert(invalidResult.errors.length >= 2, "Reported row-level errors for empty name and negative price");
assert(
  invalidResult.errors.some((e) => e.message.includes("Bakery")),
  "Error message includes category context"
);
console.log("✓ Row-level validation errors correctly pinpoint offending fields!");

// 7. Test hard limits (e.g. > 500 items)
const oversizedItems = Array.from({ length: 501 }, (_, i) => ({
  name: `Item ${i + 1}`,
  price: 100,
  is_veg: true,
  modifier_groups: [],
}));

const oversizedResult = validateBulkImportPayload({
  mode: "add_only_new",
  categories: [{ name: "Massive Category", items: oversizedItems }],
});
assert(oversizedResult.isValid === false, "Oversized payload rejected");
assert(oversizedResult.errors[0].message.includes("500 items"), "Error specifies 500 items limit");
console.log("✓ 500-item hard limit enforced!");

console.log("🎉 All Phase 1 Bulk Menu Import tests passed successfully!");
