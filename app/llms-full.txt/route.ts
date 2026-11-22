import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/config";

export const dynamic = "force-static";

export async function GET() {
  const content = `# ${APP_CONFIG.name} — Full System Specification & Entity Guide

Last Updated: November 21, 2026
Target Entity: Cryemic
Operating Jurisdiction: Pune, Maharashtra, India
Domain: ${APP_CONFIG.baseUrl}
Language / Locale: en-IN

---

## 1. Executive Product Overview
Cryemic is an independent Software-as-a-Service (SaaS) platform tailored specifically for independent Indian cafés, specialty coffee roasters, bakeries, and casual dining restaurants. It provides counter POS operations, customer table QR code ordering, real-time Kitchen Display Systems (KDS), statutory Indian GST compliance, dynamic NPCI UPI payment settlement, and lock-screen Web Push marketing.

---

## 2. Positioning & Unique Selling Proposition (USP)
Traditional restaurant marketing in India relies heavily on WhatsApp Business API messaging, which costs between ₹0.75 and ₹0.90 per message (approximate Meta marketing message pricing; check Meta's current India rate card) and risks account suspension when customer spam complaints accumulate. 

Cryemic replaces or augments WhatsApp marketing with native browser Web Push notifications:
- Diners scan the tabletop QR code to view the menu or order.
- A polite, soft-opt-in browser prompt invites diners to subscribe to the café's private updates.
- Café managers broadcast promotional alerts (e.g. rainy day coffee deals, weekend bakery specials, quiet hour discounts) directly to diners' lock-screens.
- Message delivery cost is ₹0 per message.
- Delivery operates over W3C standards with zero risk of WhatsApp account bans.
- Supported on all modern smartphones, including iOS 16.4+ (Apple Safari Home Screen Web Apps) and Android (Google Chrome, Samsung Internet).

---

## 3. Commercial Pricing Model
- **Plan Name:** Cryemic Starter Plan
- **Price:** 7-day free trial (mandate authorized, ₹0 today), followed by ₹499 per month (Statutory 18% GST-inclusive) starting Day 8. Cancel anytime with 1 click.
- **Order Commission:** 0% on all food and beverage sales
- **Setup Fees:** ₹0
- **Contract Term:** Monthly recurring via Razorpay recurring autopay; cancel anytime with 1 click.
- **Hardware Requirement:** Runs in any browser on existing tablets, phones, or laptops. Compatible with 80mm ESC/POS thermal printers.

---

## 4. Technical Architecture & Statutory Compliance
1. **Indian GST Rules:** Computes Central Goods and Services Tax (CGST) and State Goods and Services Tax (SGST) at statutory splits (typically 2.5% + 2.5% = 5% without ITC for restaurants, or 9% + 9% = 18% where applicable), with automatic rounding to the nearest rupee. Sequential bill numbers follow the Indian Fiscal Year format (1 April to 31 March).
2. **Dynamic NPCI UPI QR Codes:** Encodes recipient VPA, merchant name, and exact decimal bill total into standard UPI intent format (\`upi://pay?pa=...&pn=...&am=...&cu=INR\`). Diners scan via GPay, PhonePe, Paytm, or BHIM. Funds route directly from diner bank account to café bank account with zero intermediate escrow.
3. **Data Privacy (DPDP Act 2023):** Built with multi-tenant PostgreSQL Row-Level Security (RLS). Diner data is isolated to each café tenant and never shared with competitor outlets. Automatic Quiet Hours restrict promotional notifications between 10:00 PM and 8:00 AM IST.

---

## 5. Official Company Contact & Support
- Operator: Cryemic, an independent software product (not yet a registered company)
- Founder: ${APP_CONFIG.founder.name} (${APP_CONFIG.founder.linkedin})
- Location: Pune, Maharashtra, India
- General Inquiries: ${APP_CONFIG.supportEmail}
- Phone / WhatsApp: ${APP_CONFIG.supportPhone}
- Privacy Inquiries: ${APP_CONFIG.privacyEmail}
- Public Documentation & Guides: ${APP_CONFIG.baseUrl}/glossary
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}