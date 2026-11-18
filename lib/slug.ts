/**
 * DineFlow Slug & Route Validation Utilities
 * Ensures tenant and table slugs do not collide with reserved system routes.
 */

export const RESERVED_RESTAURANT_SLUGS = new Set([
  "admin",
  "api",
  "login",
  "signup",
  "dashboard",
  "pricing",
  "about",
  "contact",
  "privacy",
  "terms",
  "blog",
  "_next",
  "static",
  "assets",
  "app",
  "help",
  "sitemap.xml",
  "robots.txt",
  "demo-cafe",
]);

export const RESERVED_TABLE_SLUGS = new Set([
  "dashboard",
  "admin",
  "api",
  "login",
  "menu",
  "cart",
  "order",
  "bill",
  "settings",
]);

/**
 * Normalizes an arbitrary text string into a URL-friendly slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // remove non-alphanumeric chars
    .replace(/[\s_-]+/g, "-") // collapse whitespace and underscores into single hyphen
    .replace(/^-+|-+$/g, ""); // trim leading/trailing hyphens
}

/**
 * Validates whether a candidate restaurant slug is allowed.
 */
export function isValidRestaurantSlug(slug: string): { valid: boolean; error?: string } {
  const clean = slug.toLowerCase().trim();

  if (clean.length < 3) {
    return { valid: false, error: "Slug must be at least 3 characters long." };
  }
  if (clean.length > 50) {
    return { valid: false, error: "Slug cannot exceed 50 characters." };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean)) {
    return {
      valid: false,
      error: "Slug must contain only lowercase letters, numbers, and single hyphens.",
    };
  }
  if (RESERVED_RESTAURANT_SLUGS.has(clean)) {
    return { valid: false, error: `'${clean}' is a reserved platform keyword.` };
  }

  return { valid: true };
}

/**
 * Validates whether a candidate table slug is allowed.
 */
export function isValidTableSlug(slug: string): { valid: boolean; error?: string } {
  const clean = slug.toLowerCase().trim();

  if (clean.length < 1) {
    return { valid: false, error: "Table slug cannot be empty." };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean)) {
    return {
      valid: false,
      error: "Table slug must contain only lowercase letters, numbers, and single hyphens.",
    };
  }
  if (RESERVED_TABLE_SLUGS.has(clean)) {
    return { valid: false, error: `'${clean}' is a reserved table keyword.` };
  }

  return { valid: true };
}
