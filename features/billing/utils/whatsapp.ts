import { normalizeIndianPhone } from "@/lib/phone";
import { APP_CONFIG } from "@/lib/config";

export interface WhatsAppBillParams {
  restaurantName: string;
  restaurantSlug: string;
  invoiceNo: string;
  grandTotal: number;
  publicToken?: string | null;
  phone: string;
}

/**
 * Standard WhatsApp bill sharing message template for Cryemic.
 * Can easily be edited or extended for the WhatsApp Business API.
 */
export function formatWhatsAppBillMessage(params: {
  restaurantName: string;
  invoiceNo: string;
  grandTotal: number;
  receiptUrl: string;
}): string {
  return `Thanks for visiting ${params.restaurantName}! 🧾 Your bill ${params.invoiceNo} of ₹${params.grandTotal} is here: ${params.receiptUrl}`;
}

/**
 * Builds the wa.me link for sending a digital bill to a customer.
 */
export function buildWhatsAppBillUrl(params: WhatsAppBillParams): {
  url?: string;
  normalizedPhone?: string;
  error?: string;
} {
  const phoneNorm = normalizeIndianPhone(params.phone);
  if (!phoneNorm.isValid || !phoneNorm.normalized) {
    return { error: phoneNorm.error || "Invalid phone number." };
  }

  // Construct absolute receipt link
  const origin = typeof window !== "undefined" ? window.location.origin : APP_CONFIG.baseUrl;
  const receiptUrl = params.publicToken
    ? `${origin}/${params.restaurantSlug}/bill/${params.publicToken}`
    : `${origin}/${params.restaurantSlug}`;

  const messageText = formatWhatsAppBillMessage({
    restaurantName: params.restaurantName,
    invoiceNo: params.invoiceNo,
    grandTotal: params.grandTotal,
    receiptUrl,
  });

  const waUrl = `https://wa.me/${phoneNorm.normalized}?text=${encodeURIComponent(messageText)}`;

  return {
    url: waUrl,
    normalizedPhone: phoneNorm.normalized,
  };
}
