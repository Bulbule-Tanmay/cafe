# Cryemic Comprehensive SEO, AEO & GEO Technical Audit

**Target URL:** https://cryemic.in  
**Locale / Geo Target:** `en-IN` (India)  
**Audit Date:** November 21, 2026  
**Auditor:** Senior Technical SEO + AEO + GEO Engineer  
**Stack Context:** Next.js 16.4.6 (App Router with `proxy.ts`), React 19, Tailwind CSS v4, Supabase (`@supabase/ssr`), Zod 4, Razorpay Subscriptions.

---

## 1. Executive Summary & Baseline Findings

Cryemic is an all-in-one café and restaurant operating system designed for the Indian hospitality sector, combining:
1. **Web Push Notification Marketing (USP):** Zero-cost lock-screen messaging to café regulars without WhatsApp Business per-message charges (₹0.75–₹0.90/msg) or phone number ban risks.
2. **Customer QR Table Ordering:** Frictionless mobile browser menus with modifier selections, instant cart validation, and zero app install requirement.
3. **Indian Statutory GST Billing:** 50/50 CGST & SGST automatic tax breakdown, round-off calculation, and sequential fiscal year invoice numbering.
4. **NPCI Dynamic UPI QR Settlement:** 0% commission direct-to-bank settlement via dynamic QR generation on receipts (GPay, PhonePe, Paytm, BHIM).
5. **Kitchen Display System (KDS) & POS:** Real-time web audio chimes and live ticket status management for counter staff.

### Overall Assessment
While the functional application and database architectures are robust, the search engine optimization (SEO), answer engine optimization (AEO), and generative engine optimization (GEO) foundations currently suffer from several critical shortcomings:
- **Indexation Leaks:** `app/sitemap.ts` queries all active tenant menus from the database and exposes them to indexation. Every private restaurant menu is currently eligible for indexing, risking duplicate content and indexing uncurated tenant content. Only the `/cafe-mocha` demo should be indexable.
- **AI Crawler Directives:** `app/robots.ts` does not explicitly grant permissions to major AI search and citation crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, `Applebot-Extended`).
- **Metadata Gaps:** Several pages lack explicit canonical tags, Open Graph images, Twitter card specifications, or structured schema graphs.
- **Canonical Domain & Redirects:** Legacy Vercel domain (`cafe-gray-ten.vercel.app`) and non-canonical variants (`www.cryemic.in`, HTTP) need strict, permanent 301 redirects to `https://cryemic.in`.
- **Content Hierarchy & AEO:** Landing and feature pages are designed for direct visual browsing rather than "answer-first" parsing. AI engines (Google AI Overviews, Perplexity, Claude, ChatGPT) require structured Q&A H2 headings, concise 40–60 word declarative answer paragraphs, and semantic comparison tables.
- **Missing Link-Worthy Assets:** No free public calculators (e.g. WhatsApp vs Web Push ROI calculator, GST bill calculator, UPI QR generator) or educational glossary to capture top-of-funnel search volume.

---

## 2. Per-Route Detailed Technical Audit

### 2.1 Route: `/` (Home / Landing Page)
- **File:** `app/page.tsx`
- **Rendering Mode:** Static Pre-rendered (`○ Static`)
- **Title:** `Cryemic — Own Your Regulars | Web Push & QR Ordering for Cafés` (61 chars) — *Good length and keyword density.*
- **Description:** `Message your regulars directly on their phone screens. No WhatsApp bans, no per-message fees. Collect subscribers seamlessly via table QR ordering and GST billing. ₹499/month flat.` (177 chars) — *Compelling, but exceeds standard 155-160 char snippet limit slightly.*
- **Canonical:** Missing explicit canonical tag in page metadata.
- **Open Graph / Twitter:** OG present (`title`, `description`, `url`, `siteName`, `locale: en_IN`, `type: website`). Twitter card present (`summary_large_image`). Missing dynamic or static `og:image` URL.
- **Robots:** Defaults to `index, follow`.
- **H1 Structure:**
  - One `<h1>`: `Message your regulars directly. No WhatsApp bans. No per-message fees.`
  - *Critique:* Clear value proposition, but lacks core target entities ("Café POS", "QR Code Table Ordering", "GST Billing") in the primary heading.
- **Internal Links:** Links to `#why-push`, `#how-it-works`, `#interactive-demo`, `#features`, `#pricing`, `#faq`, `/cafe-mocha`, `/login`, `/signup`.
  - *Critique:* Internal header links are primarily anchor jumps (`#...`) rather than indexable sub-pages.
- **Images & Media:** Uses Lucide SVG icons. The phone mockup is constructed with pure CSS and HTML. No `next/image` LCP bottleneck, but lacks visual preview assets.
- **Schema Markup:** No JSON-LD schema injected on the homepage (missing `WebSite`, `Organization`, `SoftwareApplication`).
- **Core Web Vitals (CWV) Risks:**
  - `InteractiveLandingDemo` is an interactive client component rendered inside the page without dynamic import, adding to client bundle size.
  - Custom Google Fonts (`Bricolage_Grotesque`, `DM_Sans`) properly use `display: "swap"`.

---

### 2.2 Route: `/pricing`
- **File:** `app/pricing/page.tsx`
- **Rendering Mode:** Static Pre-rendered (`○ Static`)
- **Title:** `Pricing — Cryemic | ₹499/month Flat` (35 chars) — *Short; lacks secondary keywords.*
- **Description:** `One flat plan: ₹499/month (GST-inclusive) with a 14-day free trial. Your café's own push notification marketing channel, QR ordering, and GST billing. 0% commission.` (163 chars)
- **Canonical:** Missing explicit canonical tag.
- **Open Graph / Twitter:** Not explicitly defined; falls back to root metadata.
- **Robots:** Defaults to `index, follow`.
- **H1 Structure:** Single `<h1>`: `₹499 per month. Everything included.`
- **Internal Links:** Links to `/`, `/pricing`, `/cafe-mocha`, `/contact`, `/login`, `/signup`.
- **Images:** Lucide icons.
- **Schema Markup:** Missing `SoftwareApplication` or `Product` schema with `Offer` (INR 499, GST inclusive, monthly billing). Missing `FAQPage` schema for the 3 FAQ questions on the page.
- **CWV Risks:** Very low. Clean server-rendered HTML.

---

### 2.3 Route: `/contact`
- **File:** `app/contact/page.tsx`
- **Rendering Mode:** Static Pre-rendered (`○ Static`), marked `"use client"` at root.
- **Title:** Missing custom metadata export because the page is a client component (`"use client"`). Falls back to root layout metadata (`Cryemic — Restaurant POS & QR Table Ordering`).
- **Description:** Falls back to root description.
- **Canonical:** Missing.
- **Robots:** Defaults to `index, follow`.
- **H1 Structure:** `<h1>Get in touch with Cryemic</h1>`
- **Internal Links:** Links to `/`, `/pricing`, `/contact`, `/login`, `/cafe-mocha/dashboard`.
  - *Critique:* Link to `/cafe-mocha/dashboard` directs public visitors to an internal dashboard route.
- **Schema Markup:** Missing `ContactPage` and `Organization` contactPoint schema.
- **CWV Risks:** Entire page is a client component rather than server-rendered with a localized form component.

---

### 2.4 Route: `/privacy`
- **File:** `app/privacy/page.tsx`
- **Rendering Mode:** Static Pre-rendered (`○ Static`)
- **Title:** `Privacy Policy — Cryemic`
- **Description:** `Privacy Policy for Cryemic SaaS POS and QR ordering platform in India.`
- **Canonical:** Missing.
- **Robots:** Currently indexed.
- **H1 Structure:** Single `<h1>Privacy Policy</h1>`. Good H2 structure covering DPDP Act 2023, data retention, non-custodial payment architecture.
- **Schema Markup:** Missing.

---

### 2.5 Route: `/terms`
- **File:** `app/terms/page.tsx`
- **Rendering Mode:** Static Pre-rendered (`○ Static`)
- **Title:** `Terms of Service — Cryemic`
- **Description:** `Terms of Service for Cryemic Restaurant POS & QR Ordering platform.`
- **Canonical:** Missing.
- **Robots:** Currently indexed.
- **H1 Structure:** Single `<h1>Terms of Service</h1>`. Strong legal sections for non-custodial UPI, FSSAI compliance, Indian jurisdiction.
- **Schema Markup:** Missing.

---

### 2.6 Route: `/refund`
- **File:** `app/refund/page.tsx`
- **Rendering Mode:** Static Pre-rendered (`○ Static`)
- **Title:** `Cancellation & Refund Policy — Cryemic`
- **Description:** `Subscription cancellation, renewal terms, and refund policy for Cryemic SaaS.`
- **Canonical:** Missing.
- **Robots:** Currently indexed.
- **H1 Structure:** Single `<h1>Cancellation & Refund Policy</h1>`.
- **Schema Markup:** Missing.

---

### 2.7 Route: `/login`
- **File:** `app/login/page.tsx`
- **Rendering Mode:** Dynamic (`ƒ Dynamic` due to `searchParams: returnUrl, error`)
- **Title:** Missing page metadata export; inherits root metadata.
- **Robots:** Unspecified (should be strictly `noindex, nofollow`).
- **H1 Structure:** No `<h1>`. The form uses a `<CardTitle>` rendered as `<h3>` or `<div>`.
- **Internal Links:** Links to `/`, `/signup`, `mailto:support@cryemic.in`.
- **Schema:** None.

---

### 2.8 Route: `/signup`
- **File:** `app/signup/page.tsx`
- **Rendering Mode:** Static (`○ Static`)
- **Title:** `Register Your Restaurant — Cryemic`
- **Description:** `Create your restaurant account, configure tables and QR codes, and start serving diners.`
- **Robots:** Unspecified (should be `noindex, nofollow` to prevent thin registration doorway indexing).
- **H1 Structure:** No semantic `<h1>`.
- **Internal Links:** Links to `/`, `/login`, `/terms`, `/privacy`.
- **Schema:** None.

---

### 2.9 Route: `/[slug]` (Public Tenant Menu e.g. `/cafe-mocha`)
- **File:** `app/[slug]/page.tsx`
- **Rendering Mode:** Dynamic (`ƒ Dynamic`)
- **Title:** `${restaurant.name} — Full Menu & Prices | Cryemic`
- **Description:** Dynamic description with cuisine, location, and pricing.
- **Canonical:** Missing explicit canonical tag.
- **Robots:** Not explicitly declared.
  - *Critical Vulnerability:* Any registered tenant menu is currently crawlable and indexed by default. Only the demo `/cafe-mocha` should have `index, follow`; all other tenants should receive `noindex, nofollow` or `noindex, follow` to protect tenant isolation and avoid thin/duplicate content penalties.
- **H1 Structure:** Single `<h1>` with restaurant name. H2s for category names.
- **Internal Links:** Links to `/${slug}/table-1`, and footer link to `/`.
  - *Hardcoded Flag:* Hardcodes `/${slug}/table-1`.
- **Images:** Food mark SVGs.
- **Schema Markup:** Injects custom `Restaurant` schema with `PostalAddress` and nested `Menu`/`MenuSection`/`MenuItem`. Uses safe serializer `safeJsonLd`.
  - *Critique:* Missing linked `@id` graph referencing `https://cryemic.in/#organization`.

---

### 2.10 Route: `/[slug]/[table]` (Diner QR Table Ordering)
- **File:** `app/[slug]/[table]/page.tsx`
- **Rendering Mode:** Dynamic (`ƒ Dynamic`)
- **Title:** Missing page metadata.
- **Robots:** Must be strictly `noindex, nofollow`. (Currently blocked in `robots.ts` via `/*/*`, but lacks page-level `robots: { index: false, follow: false }` metadata).
- **CWV Risks:** Highly interactive client components (`CustomerOrderingView`, cart drawer, modifier modal).

---

### 2.11 Route: `/[slug]/bill/[token]` (Public Digital Receipt / Bill)
- **File:** `app/[slug]/bill/[token]/page.tsx`
- **Rendering Mode:** Dynamic (`ƒ Dynamic`)
- **Title:** `Tax Invoice Receipt | Cryemic`
- **Robots:** Correctly set: `robots: { index: false, follow: false }`.
- **Canonical:** Missing.

---

### 2.12 Route: `/[slug]/offers` (VIP Offers Opt-in)
- **File:** `app/[slug]/offers/page.tsx`
- **Rendering Mode:** Dynamic (`ƒ Dynamic`)
- **Title:** `VIP Offers & Discounts — ${restaurant.name} | Cryemic`
- **Robots:** Unspecified (should be `noindex, follow` unless specifically designated for public indexing).

---

### 2.13 Staff Dashboard Routes: `/[slug]/dashboard/*` (17 Routes)
- **Routes:**
  - `/[slug]/dashboard` (Overview)
  - `/[slug]/dashboard/pos` (Live Point of Sale)
  - `/[slug]/dashboard/billing` (Order Settlement & Invoices)
  - `/[slug]/dashboard/customers` (CRM & Guest Records)
  - `/[slug]/dashboard/inventory` (Raw Materials & Wastage)
  - `/[slug]/dashboard/marketing` (Campaigns & Web Push Broadcasts)
  - `/[slug]/dashboard/marketing/tent` (Table Tent Printables)
  - `/[slug]/dashboard/menu` (Dish & Category Management)
  - `/[slug]/dashboard/menu/import` (AI Menu Digitization Wizard)
  - `/[slug]/dashboard/qr` (QR Generation)
  - `/[slug]/dashboard/qr/print` (Thermal & A4 QR Printing)
  - `/[slug]/dashboard/reports` (IST Sales & GST Breakdown)
  - `/[slug]/dashboard/settings` (Business Profile, GSTIN, UPI ID)
  - `/[slug]/dashboard/staff` (Team Access & Roles)
  - `/[slug]/dashboard/subscription` (Razorpay Billing & Invoices)
  - `/[slug]/dashboard/tables` (Floor Plan & Table Setup)
  - `/[slug]/dashboard/unauthorized` (Auth Error View)
- **Rendering Mode:** Dynamic (`ƒ Dynamic`)
- **Robots:** Disallowed in `robots.ts`, but currently lack explicit `<meta name="robots" content="noindex, nofollow" />` in layout metadata. Must add layout-level `robots: { index: false, follow: false }`.

---

### 2.14 Platform Administration Routes: `/admin/*` (4 Routes)
- **Routes:** `/admin`, `/admin/restaurants/[id]`, `/admin/stats`, `/admin/subscriptions`
- **Rendering Mode:** Dynamic (`ƒ Dynamic`)
- **Robots:** Disallowed in `robots.ts`. Must enforce layout-level `robots: { index: false, follow: false }`.

---

### 2.15 System & API Routes: `/api/*`
- **Routes:**
  - `/api/cron/auto-lock`
  - `/api/cron/campaigns`
  - `/api/health`
  - `/api/health/deep`
  - `/api/track/push-click`
  - `/api/webhooks/razorpay`
- **Robots:** Disallowed in `robots.ts`. Return JSON; not HTML indexable.

---

### 2.16 Special & Configuration Files
- **`app/robots.ts`:**
  - Currently contains basic allow/disallow rules.
  - Lacks dedicated rules for AI user-agents (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, `Applebot-Extended`).
  - Allows public menus (`/*`), which inadvertently exposes all private tenant menus to search engines.
- **`app/sitemap.ts`:**
  - Queries `restaurants` table and outputs all active tenant URLs.
  - Lacks all marketing/feature/comparison/tool/blog routes.
- **`app/not-found.tsx`:**
  - Renders custom 404 page. Lacks explicit `noindex` metadata and breadcrumbs.

---

## 3. Stale Content & Placeholder Data Audit

The following hardcoded items and placeholders exist in the codebase. As instructed, these are flagged for review and not arbitrarily replaced:

| Location | Item / String | Current State | Risk / Impact |
| :--- | :--- | :--- | :--- |
| `app/page.tsx` (L168-169) | Mockup Lockscreen Date & Time | `"Friday, 20 November"`, `"16:42"` | Stale hardcoded date in hero graphic. Signals outdated product mockup if frozen. |
| `app/page.tsx` (L180) | Mockup Café Name | `"Cafe Mocha · Indiranagar"` | Tied to sample demo data rather than dynamic or generic customer example. |
| `app/contact/page.tsx` (L92) | Support Phone Number | `"+91 98765 43210"` | Non-functional placeholder phone number on public contact page. |
| `features/marketing/components/testimonial-slot.tsx` (L24) | Founder Contact Email | `mailto:satyajit@cryemic.in?subject=Founding...` | Disagrees with `support@cryemic.in` configured in `lib/config.ts`. |
| `app/privacy/page.tsx` (L42) | Legal Entity & GSTIN Placeholder | `[TODO: confirm legal entity name, registered office address, and GSTIN with legal counsel]` | Unresolved legal placeholder exposed on public production URL. |
| `app/terms/page.tsx` (L42) | Legal Entity & GSTIN Placeholder | `[TODO: confirm legal entity name, registered office address, and GSTIN with legal counsel]` | Unresolved legal placeholder exposed on public production URL. |
| `app/refund/page.tsx` (L42) | Legal Entity & GSTIN Placeholder | `[TODO: confirm legal entity name, registered office address, and GSTIN with legal counsel]` | Unresolved legal placeholder exposed on public production URL. |
| `app/page.tsx` (L99, L129) | Plan Offer Copy | `"Start 14-Day Free Trial"`, `"No credit card required to start"` | Inconsistency with prompt decision ("No free trial. A new restaurant starts in a new pending status and must subscribe via Razorpay to go live.") |
| `app/pricing/page.tsx` (L11, L70, L77, L151) | Plan Offer Copy | `"14-day free trial"`, `"No credit card required to start"` | Inconsistency with subscription architecture (`pending` status). |
| `app/[slug]/page.tsx` (L219) | Hardcoded Table Link | `<Link href={'/${slug}/table-1'}>` | Assumes every café has a table slug `table-1`. |

---

## 4. Competitive Search Landscape & Keyword Gap Analysis (India)

### 4.1 Target Search Verticals & Primary Queries
1. **Café / Restaurant QR Code Ordering:**
   - *Primary Intent:* "restaurant qr ordering system india", "qr code menu for cafe bangalore", "digital table ordering without app".
   - *Current Status:* Zero dedicated feature landing pages. Only home and demo menu exist.
2. **Indian Statutory GST Restaurant Billing:**
   - *Primary Intent:* "restaurant gst billing software india", "5% vs 18% gst restaurant bill calculator", "cgst sgst cafe bill invoice format".
   - *Current Status:* No educational content, no online calculator, no dedicated feature page.
3. **Dynamic NPCI UPI QR Billing:**
   - *Primary Intent:* "upi qr code billing for restaurant 0% commission", "dynamic upi qr on bill pos india", "gpay phonepe direct to bank cafe pos".
   - *Current Status:* Core product capability exists in code, but lacks any discoverable marketing or informational pages.
4. **Web Push vs WhatsApp Marketing:**
   - *Primary Intent:* "whatsapp marketing cost for restaurant india", "whatsapp business message pricing 2026", "web push notifications vs whatsapp for cafes", "browser push notification marketing ios safari".
   - *Current Status:* Strong positioning on homepage, but lacks in-depth comparison tables, calculation tools, and authoritative citations required for AI Engine indexing.

---

## 5. Technical Action Plan by Phase

- **Phase 2 (Technical SEO):**
  - Implement Next.js Metadata API universally: `metadataBase`, title templates (`%s | Cryemic`), canonical tags, Open Graph `en_IN`, Twitter cards, and dynamic `opengraph-image.tsx`.
  - Rewrite `app/robots.ts` to allow specific AI search bots (`GPTBot`, `PerplexityBot`, `ClaudeBot`, etc.) and disallow admin, dashboard, auth, and private tenant URLs.
  - Rewrite `app/sitemap.ts` to strictly include indexable canonical routes and the single demo menu `/cafe-mocha`.
  - Implement permanent 301 redirects in `next.config.ts` or `proxy.ts` for `cafe-gray-ten.vercel.app` and `www.cryemic.in` → `https://cryemic.in`.
  - Add security and cache control headers.
  - Implement accessible semantic landmarks and dynamic breadcrumbs with `BreadcrumbList`.

- **Phase 3 (Structured Data):**
  - Create `lib/seo/schema.ts` with typed schema builders for `Organization`, `WebSite`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`, `HowTo`, and `BlogPosting`.
  - Build `<JsonLd />` component integrating `safeJsonLd` from `lib/html.ts`.
  - Integrate linked `@id` entities across all indexable routes.

- **Phase 4 (AEO - Answer Engine Optimization):**
  - Format landing and content sections answer-first: question-style H2s followed by 40–60 word direct factual answers.
  - Expand FAQ on homepage and pricing to 15–20 real operator questions (iOS push support, WhatsApp pricing, DPDP compliance, GST rules, thermal printers, UPI settlement).
  - Add semantic comparison table: Web Push vs WhatsApp vs SMS vs Email with verified sources.
  - Create `/glossary` with concise definitions for key Indian F&B and tech terms.

- **Phase 5 (GEO - Generative Engine Optimization):**
  - Build `/llms.txt` and `/llms-full.txt` route handlers.
  - Author `/about` page with founder bio and clear entity declarations.
  - Add visible "Last updated" timestamps on content and policy pages.

- **Phase 6 (Content Engine):**
  - Create feature pages under `/features/*` (web-push, qr-ordering, gst-billing, upi-qr, kds, inventory).
  - Create comparison guides under `/compare/*` (web-push-vs-whatsapp-marketing, cryemic-vs-aggregators).
  - Create persona pages under `/for/*` (cafes, bakeries, restaurants, cloud-kitchens).
  - Create high-value interactive tools under `/tools/*` (WhatsApp vs Push cost calculator, GST calculator, UPI QR generator, Table Tent generator).
  - Author 10 starter blog articles under `/blog/*`.

- **Phase 7 (Analytics):**
  - Implement consent-aware GA4 / Plausible integration with Search Console verification tags.

- **Phase 8 (Verification):**
  - Execute full test suite, linter, and build verification.
  - Generate `SEO_CHANGELOG.md`, route table, and manual TODO checklist.
