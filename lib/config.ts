/**
 * Cryemic Application Configuration
 * Central single-source of truth for brand, domain, and canonical URLs.
 */

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "Cryemic",
  domain: "cryemic.in",
  baseUrl: (process.env.NEXT_PUBLIC_APP_URL || "https://cryemic.in").replace(/\/+$/, ""),
  supportEmail: "support@cryemic.in",
  privacyEmail: "privacy@cryemic.in",
  supportPhone: "+91 75886 44771",
  supportPhoneHref: "+917588644771",
  city: "Pune",
  region: "Maharashtra",
  country: "India",
  founder: {
    name: "Tanmay Bulbule",
    title: "Founder",
    linkedin: "https://www.linkedin.com/in/tanmaybulbule/",
    github: "https://github.com/Bulbule-Tanmay",
  },
  impersonationCookieName: "cryemic_impersonate_restaurant_id",
  cartStoragePrefix: "cryemic_cart_",
  printWindowId: "cryemic-printable-receipt",
  billPrefix: "CR",
} as const;

/**
 * Order abuse protection & retention defaults.
 */
export const ORDER_PROTECTION = {
  ipLimit: 10,
  ipWindowSeconds: 600,
  tableLimit: 5,
  tableWindowSeconds: 600,
  restaurantLimit: 200,
  restaurantWindowSeconds: 600,
  maxPendingOrdersPerTable: 4,
  tableCooldownSeconds: 15,
  maxQtyPerItem: 20,
  maxItemsPerCart: 40,
  rateLimitRetentionDays: 1,
  phoneRetentionDays: 90,
} as const;

/**
 * Returns a canonical full URL for a given relative path.
 */
export function getAppUrl(path: string = ""): string {
  const cleanPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  return `${APP_CONFIG.baseUrl}${cleanPath}`;
}

/**
 * Returns public menu URL for a restaurant and optional table.
 */
export function getMenuUrl(slug: string, tableSlug?: string): string {
  if (tableSlug) {
    return getAppUrl(`/${slug}/${tableSlug}`);
  }
  return getAppUrl(`/${slug}`);
}

/**
 * Returns public receipt / bill tracking URL.
 */
export function getReceiptUrl(publicToken: string): string {
  return getAppUrl(`/receipt/${publicToken}`);
}
