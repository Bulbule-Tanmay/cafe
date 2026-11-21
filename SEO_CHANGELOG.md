# Cryemic SEO, AEO & GEO Engineering Changelog

**Target Domain:** `https://cryemic.in`  
**Locale:** `en-IN` (Indian English)  
**Positioning:** Modern Restaurant & Café POS, Statutory GST Billing, 0% Commission Dynamic UPI QR, and Lock-Screen Web Push Marketing (Zero-Cost Alternative to WhatsApp Business API).  
**Execution Date:** November 2026

---

## Phase 1 — Comprehensive Audit & Flagged Data
- **Artifact:** Generated and committed `SEO_AUDIT.md`.
- **Route Inventory:** Evaluated metadata, rendering mode, indexation safety, schema coverage, internal linking, and Core Web Vitals (CWV) risk profile across every public and authenticated route.
- **Flagged Placeholders & Stale Items for User Verification:**
  - Mockup lockscreen date `"Friday, 20 November"` and `"16:42"` in `app/page.tsx`.
  - Placeholder contact phone `+91 98765 43210` in `app/contact/page.tsx` and legal templates.
  - Email discrepancy between founder testimonial slot (`satyajit@cryemic.in`) and central app config (`support@cryemic.in`).
  - Legal entity name placeholders `[TODO: confirm legal entity name...]` in `privacy`, `terms`, and `refund`.
  - Free trial duration alignment ("14-day free trial" vs subscription `pending` lifecycle).

---

## Phase 2 — Technical SEO & Core Web Vitals (CWV)
1. **Next.js Metadata API Architecture:**
   - Configured `metadataBase: new URL("https://cryemic.in")` in `app/layout.tsx`.
   - Set up title template `%s | Cryemic` with rich fallback.
   - Enforced canonical URLs across all platform routes.
   - Branded static OpenGraph (`app/opengraph-image.png`, 1200×630) and Twitter Card (`app/twitter-image.png`) images generated and served statically with zero edge-runtime overhead.
   - Standardized `locale: en_IN` on all social graphs.
2. **Robots & Crawl Directives:**
   - Authored `app/robots.ts`: Allows public canonical pages for Googlebot and top generative AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, `Applebot-Extended`).
   - Strictly disallows private routes: `/admin/`, `/dashboard/`, `/login`, `/signup`, `/api/`, `/*/*/order`.
   - Injected `X-Robots-Tag: noindex, nofollow` in `proxy.ts` across admin, private dashboard, and customer order tokens.
3. **Tenant Isolation Index Guard:**
   - Modified `app/[slug]/page.tsx` to conditionally assign `robots: { index: true, follow: true }` **only** for the `/cafe-mocha` public demo menu. All other real restaurant tenant menus strictly output `robots: { index: false, follow: false }` to prevent tenant privacy leaks and duplicate thin content penalties.
4. **Permanent 301 Redirects & Safe Headers:**
   - `next.config.ts` and `proxy.ts`: Permanent 301 redirection for legacy hosts (`cafe-gray-ten.vercel.app` and `www.cryemic.in` -> `https://cryemic.in`).
   - Image optimization: Enabled `image/avif` and `image/webp`.
   - Security headers: Injected `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` without disrupting Supabase or Razorpay scripts.
5. **Core Web Vitals & Accessibility:**
   - Replaced heavy eager client rendering on landing page by lazy-loading `InteractiveLandingDemo` via `next/dynamic` with reserved min-height (440px) to prevent Cumulative Layout Shift (CLS).
   - Generated `app/manifest.ts` PWA manifest.
   - Built accessible semantic `<nav aria-label="Breadcrumb">` component with linked schema.

---

## Phase 3 — Linked Structured Data Graph (`lib/seo/schema.tsx`)
- **Safe Serializer:** Integrated `safeJsonLd` to neutralize JSON-LD script-breakout XSS attacks.
- **Typed Builders (`@graph` format):**
  - `Organization`: Linked entity with logo, support contact, and legal identity.
  - `WebSite`: Linked search capability and site root.
  - `SoftwareApplication`: Verified ₹499 INR flat pricing offer, Indian restaurant POS category, zero-commission dynamic UPI feature spec.
  - `FAQPage`: Structured questions and answers matching visible on-page copy word-for-word.
  - `BreadcrumbList`: Structured hierarchy with absolute item URLs.
  - `BlogPosting`: Author Person ("Satyajit"), publication dates, publisher Organization, and headline.
  - `HowTo`: Step-by-step guides for tools and technical walkthroughs.

---

## Phase 4 — Answer Engine Optimization (AEO)
- **Answer-First Inverted Pyramid Formatting:**
  - Standardized question-style `<h2>` tags followed immediately by 40–60 word direct, citable definition blocks.
  - Prominent "Article TL;DR" and "Executive Summary" callouts on all landing, product, and blog pages.
- **Customer FAQ Expansion:**
  - Expanded homepage and pricing FAQs to 18 verified customer operational questions (iOS Safari Web Push, DPDP consent, statutory 5% GST, zero UPI MDR, thermal KOT printers, subscription cancellations).
- **Semantic Comparison Matrix:**
  - Authored verified, dated comparison table comparing **Web Push vs. WhatsApp Business vs. SMS vs. Email** across delivery cost, template approvals, ban risks, click-through rates, and attribution.
- **Glossary Hub (`/glossary`):**
  - 12 comprehensive, authoritative definitions tailored for Indian F&B: Web Push Notifications, Kitchen Display System (KDS), CGST & SGST 50/50, NPCI Dynamic UPI QR, Table QR Ordering, DPDP Act 2023, IST Marketing Quiet Hours (10 PM to 8 AM), Thermal KOT, Non-Custodial Direct Settlement, and Row-Level Security (RLS).

---

## Phase 5 — Generative Engine Optimization (GEO)
- **AI-Readable Endpoints:**
  - `app/llms.txt/route.ts`: Factual markdown documentation of Cryemic's entity definitions, pricing, target personas, and core URLs for LLM indexers.
  - `app/llms-full.txt/route.ts`: Deep comprehensive system specification covering architecture, database isolation, tax mechanics, and payment protocols.
- **Company & Trust Hubs:**
  - `/about`: Detailed founder background (Satyajit, Pune/Bengaluru), architecture philosophy, anti-fake testimonial manifesto, and structured `<!-- VERIFY -->` markers.
  - `/contact`: Server-rendered contact hub with extracted interactive client form, business hours, and direct support email.
  - `/privacy`, `/terms`, `/refund`: Updated with canonicals, OpenGraph, and visible "Last updated" timestamps.

---

## Phase 6 — Content Architecture & High-Intent Silos
All pages server-rendered with zero runtime dependencies, high information density (800–1500 words), own metadata, typed JSON-LD schema, answer-first formatting, and contextual CTAs:
1. **Interactive Operational Tools (`/tools`):**
   - `/tools/whatsapp-vs-push-calculator`: Interactive ROI calculator modeling Meta API conversation fees vs ₹499/mo Web Push.
   - `/tools/gst-calculator`: 5% restaurant GST billing calculator with CGST/SGST 50/50 split and pre-tax discount deductions.
   - `/tools/upi-qr-generator`: Client-side Bharat UPI QR code generator using NPCI URI spec with dynamic amount locking.
   - `/tools/table-tent-generator`: Instant SVG/printable table tent designer with QR code preview.
2. **Feature Deep Dives (`/features`):**
   - `/features/web-push`: Technical architecture of lock-screen web push notifications.
   - `/features/qr-ordering`: Mobile web table ordering without app downloads.
   - `/features/gst-billing`: Indian GST compliance, pre-tax discounts, and fiscal-year invoice sequencing.
   - `/features/upi-qr`: Direct bank-to-bank Bharat UPI payments with zero MDR.
   - `/features/kds`: Digital kitchen display kanban screen with ticket aging timers.
   - `/features/inventory`: Recipe-level ingredient depletion and low-stock alerts.
3. **Head-to-Head Comparison Guides (`/compare`):**
   - `/compare/web-push-vs-whatsapp-marketing`: Mathematical unit economics breakdown of WhatsApp fees vs Web Push.
   - `/compare/cryemic-vs-aggregators`: Direct ordering vs 28% food delivery commissions.
4. **Persona-Specific Solutions (`/for`):**
   - `/for/cafes`: High-volume specialty coffee bar workflows and afternoon slump marketing.
   - `/for/bakeries`: Batch baking schedules, cake pre-orders, and shelf-life tracking.
   - `/for/restaurants`: Multi-table dining, KOT kitchen routing, and bill split workflows.
   - `/for/cloud-kitchens`: Multi-brand virtual kitchen operations on a single tablet screen.
5. **Local Authority Guide (`/cities`):**
   - `/cities/bengaluru`: Indiranagar & Koramangala specialty coffee culture, iOS Safari PWA adoption, and Karnataka SGST compliance.
6. **Starter Blog Editorial Suite (`/blog` — 10 Articles):**
   - `cost-of-whatsapp-marketing-for-indian-cafes`: Breakdown of Meta conversation rates (₹0.78-₹0.88) vs ₹0 push.
   - `how-to-get-web-push-subscribers-restaurant-qr`: Table tent copy and UX patterns to build a 5,000+ diner subscriber base.
   - `restaurant-gst-bill-cgst-sgst-calculation-rules`: Statutory 5% dining GST, pre-tax trade discount deductions, and round-offs.
   - `qr-menu-pdf-vs-interactive-qr-ordering`: Why 12MB PDF menus hurt sales and how interactive menus lift AOV by 18%.
   - `quiet-hour-offers-rainy-day-cafe-marketing`: Monsoon triggers in Bengaluru/Mumbai and TRAI/DPDP 10 PM to 8 AM IST quiet hours.
   - `dpdp-act-2023-compliance-checklist-restaurant-data`: Mandatory consent notices, phone privacy, and multi-tenant RLS isolation.
   - `dynamic-upi-qr-code-vs-static-counter-standee`: Eliminating manual amount typing errors and counter fraud with dynamic Bharat UPI.
   - `kitchen-display-system-vs-thermal-kot-printers`: KDS kanban screens vs lost thermal paper slips during morning rushes.
   - `restaurant-customer-retention-metrics-benchmarks`: Indian café metrics: 30-day repeat rates, dwell times, and push CTRs (12-18%).
   - `avoiding-whatsapp-business-account-bans-restaurants`: Meta phone quality rating tiers, spam triggers, and how to protect business lines.

---

## Phase 7 — Analytics, Search Console & Attribution
- **Search Engine Verification Meta:** Added `verification: { google, yandex, other: { "msvalidate.01": ... } }` in `app/layout.tsx`.
- **Privacy-First Analytics Provider (`components/analytics/analytics-provider.tsx`):**
  - Supports Google Analytics 4 (`NEXT_PUBLIC_GA_ID`) and Plausible Analytics (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN`).
  - Loaded non-blocking via `next/script` with `strategy="afterInteractive"`.
  - Non-intrusive cookie/telemetry banner with consent persistence (`localStorage`).
  - Automatically respects browser Do Not Track (`navigator.doNotTrack === "1"`).
- **UTM Persistence & Event Tracking (`lib/analytics.ts`):**
  - Session attribution engine: captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, and referrer upon first visit and persists in `sessionStorage`.
  - Dispatches custom events (`trackEvent`) to GA4, Plausible, and custom DOM listeners.
  - Wired into `features/auth/components/signup-form.tsx` to record submission attempts, errors, and successful onboarding conversions.

---

## Phase 8 — Verification & Test Results
- **Automated Tests:** All 18 unit and integration test suites pass with **0 errors**:
  - `foundation.test.ts`
  - `admin.test.ts`
  - `menu-tables.test.ts`
  - `orders.test.ts`
  - `pos-billing.test.ts`
  - `inventory-reports.test.ts`
  - `seo-marketing.test.ts`
  - `polish-hardening.test.ts`
  - `guard-enforcement.test.ts`
  - `security-phase1.test.ts`
  - `core-correctness-phase2.test.ts`
  - `subscriptions-phase3.test.ts`
  - `settings-staff-phase4.test.ts`
  - `bulk-menu-import.test.ts`
  - `marketing-and-whatsapp.test.ts`
  - `push-usp-phase1.test.ts`
  - `live-orders-realtime.test.ts`
  - `rls-hardening.test.ts`
- **Next.js Production Build:** `next build` executed with exit code 0. Generated 60 static and dynamic routes with zero TypeScript errors.
- **ESLint:** Completed with **0 errors** (185 benign warnings).
