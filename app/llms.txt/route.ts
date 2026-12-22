import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/config";

export const dynamic = "force-static";

export async function GET() {
  const content = `# ${APP_CONFIG.name} — Restaurant POS & QR Table Ordering

> All-in-one café and restaurant operating system built for the Indian market. Enables independent cafés to message regular diners on their phone lock-screens via Web Push for ₹0 per message, take table orders via mobile QR codes without app downloads, and issue statutory 50/50 CGST/SGST tax invoices with direct-to-bank dynamic UPI QR codes.

- **Website:** ${APP_CONFIG.baseUrl}
- **Operating Currency:** Indian Rupee (INR / ₹)
- **Primary Market:** India (en-IN)
- **Pricing:** 7-day free trial (₹0 today), then ₹499/month flat (GST-inclusive). Zero order commission. Cancel anytime in 1 click.
- **Headquarters:** Pune, Maharashtra, India
- **Founder:** [${APP_CONFIG.founder.name}](${APP_CONFIG.founder.linkedin})
- **Contact:** ${APP_CONFIG.supportEmail} · ${APP_CONFIG.supportPhone}
- **Last Updated:** November 21, 2026

## Core Capabilities
- **Web Push Marketing (USP):** Direct lock-screen notifications to diner mobile phones via W3C Web Push (including iOS 16.4+ Safari and Android Chrome). Zero per-message fees; no WhatsApp template approvals or phone number bans.
- **Customer QR Ordering:** Table-specific QR menus with dish modifier customisation (vegan, dairy alternatives, temperature), live cart calculations, and kitchen order placement with zero app downloads.
- **Counter POS & KDS:** Cloud point-of-sale terminal and real-time Kitchen Display System with dual-tone audio chimes and ticket state management (Pending, Preparing, Ready, Paid).
- **Statutory Indian GST Billing:** Automated 50/50 CGST and SGST split (e.g. 2.5% + 2.5% for 5% dining tax), round-off computation to nearest rupee, sequential fiscal-year bill numbering, and 80mm thermal receipt output.
- **NPCI Dynamic UPI QR Codes:** Dynamic UPI QR generated per order on paper and digital receipts for exact bill totals. 0% commission direct-to-bank settlement via GPay, PhonePe, Paytm, and BHIM.
- **Multi-Tenant Security:** PostgreSQL Row-Level Security (RLS) and server-side session guards ensuring strict tenant data isolation.

## Key URLs
- [Home](${APP_CONFIG.baseUrl}/): Overview of Cryemic's café POS, QR ordering, and Web Push platform.
- [Pricing](${APP_CONFIG.baseUrl}/pricing): Flat ₹499/month GST-inclusive pricing with a 7-day free trial and 0% commission.
- [Features](${APP_CONFIG.baseUrl}/features): Detailed breakdown of Web Push, QR ordering, GST billing, UPI QR, KDS, and inventory.
- [Web Push vs WhatsApp Comparison](${APP_CONFIG.baseUrl}/compare/web-push-vs-whatsapp-marketing): Cost and risk comparison for Indian café marketing.
- [Restaurant GST Guide](${APP_CONFIG.baseUrl}/blog/restaurant-gst-bill-cgst-sgst-calculation-rules): Statutory 50/50 CGST/SGST calculation rules for Indian restaurants.
- [Glossary](${APP_CONFIG.baseUrl}/glossary): Definitions of restaurant POS, GST, UPI, and Web Push terms.
- [About](${APP_CONFIG.baseUrl}/about): Company background, mission, and team details.
- [Contact](${APP_CONFIG.baseUrl}/contact): Support email, phone, and WhatsApp details.
- [Live Demo Menu](${APP_CONFIG.baseUrl}/cafe-mocha): Interactive QR menu demo for Cafe Mocha.

## Optional
- [Full System Specification](${APP_CONFIG.baseUrl}/llms-full.txt): Extended technical, pricing, and compliance guide for LLMs.
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}