# Cryemic — Multi-Tenant Restaurant POS & QR Table Ordering

**Cryemic** is an independent, production-ready SaaS platform built for Indian cafés, bakeries, and restaurants. It enables diners to scan QR codes and order directly on mobile, while giving counter and kitchen staff a real-time POS dashboard for live kitchen tickets, GST billing, thermal receipts, and inventory tracking.

---

## Key Features

- **AI-Assisted Bulk Menu Import**: Multi-step menu digitization wizard that extracts dishes, categories, and modifier groups from AI prompts (ChatGPT/Claude/Gemini) with tolerant JSON parsing, duplicate detection, and atomic Postgres RPC commit.
- **Web Push Marketing & Promotions**: Native browser push notifications using VAPID keys, compliant soft opt-in diner prompt, automated scheduled broadcasts via `/api/cron/campaigns`, click-tracking redirect, and per-tenant PWA manifest for iOS 16.4+ home-screen support.
- **Indian GST Offers & Coupons**: Percentage and flat discount coupons computed before GST with CGST/SGST split and round-off integration, happy-hour rules, customer usage caps, and live diner cart validation.
- **WhatsApp Bill Sharing & Public Digital Receipts**: Instant one-tap `wa.me` bill dispatching with Indian mobile number normalization (`91XXXXXXXXXX`), tamper-evident unguessable token-based public receipt links (`/[slug]/bill/[token]`), dynamic UPI QR codes, and staff audit logging.
- **Customer QR Ordering**: Diners scan table-specific QR codes to browse the menu, customize items with modifiers, and order without app downloads.
- **Counter POS & Kitchen Display (KDS)**: Real-time orders board with web audio chimes and status transitions (Pending → Preparing → Ready → Served → Paid).
- **Indian Statutory GST & Billing**: Built-in CGST (50%) and SGST (50%) calculations, fiscal year sequential invoice numbering, and automatic round-off.
- **Dynamic UPI QR Receipts**: Dynamic NPCI UPI QR code generation on bills (GPay, PhonePe, Paytm, BHIM) for 0% commission direct-to-bank settlement.
- **Thermal Printing**: Formatted for standard 80mm thermal receipt printers with one-click browser print and PDF export.
- **Inventory & Wastage Tracking**: Raw materials management with low-stock alerts and movement logs.
- **Razorpay Monthly Subscriptions**: Automated recurring subscription billing (Starter Plan at ₹499/month).
- **Two-Layer Tenant Isolation**: Enforced via server-side session guards (`withRestaurantAuth`) and PostgreSQL Row-Level Security (RLS).
- **Order Abuse Protection**: Optional dine-in geofence guard with staff confirmation (`awaiting_confirmation`), QR pause toggle, Cloudflare Turnstile, Supabase-backed rate limits, and idempotency keys.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router with `proxy.ts` routing)
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide React
- **Database & Auth**: Supabase Postgres with `@supabase/ssr` & Row-Level Security
- **Validation**: Zod 4
- **Subscriptions**: Razorpay API
- **Testing**: `tsx` test runners for automated unit and integration tests

---

## Project Structure

```
cafe/
├── app/                  # Next.js App Router (Pages, Layouts, API Routes)
│   ├── [slug]/           # Tenant public menu and dashboard routes
│   │   ├── [table]/      # Diner QR ordering interface
│   │   └── dashboard/    # Staff POS, KDS, tables, menu, inventory, billing
│   ├── admin/            # Super-admin platform portal
│   ├── api/              # Cron jobs (/api/cron/auto-lock) and health routes
│   └── (marketing)/      # Home, pricing, signup, login, legal pages
├── features/             # Domain modules (actions, queries, validations, components)
│   ├── admin/            # Platform tenant management & subscriptions
│   ├── auth/             # Login, signup, password recovery actions & forms
│   ├── billing/          # Order settlement, GST computation, UPI QR
│   ├── inventory/        # Stock movements and low-stock alerts
│   ├── menu/             # Categories, menu items, modifier groups
│   ├── orders/           # QR order placement, KDS live board, audio chimes
│   └── tables/           # Floor tables management, A4 printable sheets
├── lib/                  # Shared foundations
│   ├── auth.ts           # Route and Server Action guards (withRestaurantAuth)
│   ├── config.ts         # Brand, domain, and canonical URLs
│   ├── html.ts           # Safe JSON-LD serialization (XSS prevention)
│   ├── money.ts          # Deterministic currency calculations & GST splits
│   ├── slug.ts           # URL slugification & reserved keyword check
│   └── supabase/         # Server, browser, and admin Supabase clients
├── supabase/
│   ├── migrations/       # Numbered SQL migrations (00001, 00002, ...)
│   └── seed.sql          # Cafe Mocha demo restaurant seeds
├── test/                 # Automated test suites
└── proxy.ts              # Next.js 16 proxy / session middleware
```

---

## Getting Started

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your Supabase project keys:
```bash
cp .env.example .env
```

### 3. Run Database Migrations
Apply migrations in sequence in your Supabase SQL editor:
1. `supabase/migrations/00001_initial_schema.sql`
2. `supabase/migrations/00002_auth_security_foundation.sql`
3. `supabase/migrations/00003_core_correctness.sql`
4. `supabase/migrations/00004_razorpay_subscriptions.sql`
5. `supabase/migrations/00005_subscriptions_rls.sql`
6. `supabase/migrations/00006_phase4_settings_and_storage.sql`
7. `supabase/migrations/00007_bulk_menu_import.sql`
8. `supabase/migrations/00008_marketing_and_whatsapp.sql`
9. `supabase/migrations/00009_performance_indexes.sql`
10. `supabase/migrations/00010_push_marketing_enhancements.sql`
11. `supabase/migrations/00011_performance_aggregations.sql`
12. `supabase/migrations/00012_realtime_replica_identity.sql`

### 4. Seed Demo Café
```bash
pnpm tsx scripts/seed.ts
```

### 5. Start Development Server
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) to view the landing page, or visit [http://localhost:3000/cafe-mocha](http://localhost:3000/cafe-mocha) to test the live demo café menu.

---

## Verification & Testing

Run all test suites:
```bash
pnpm test
```

Run linter:
```bash
pnpm lint
```

Build production bundle:
```bash
pnpm build
```

---

## Author & Contact

Built and maintained in Pune, India by **Tanmay Bulbule** ([LinkedIn](https://www.linkedin.com/in/tanmaybulbule/) · [GitHub](https://github.com/Bulbule-Tanmay)).

- Support: support@cryemic.in · +91 75886 44771
- Cryemic is an independent product and is not yet a registered company.
- Brand, founder and contact details live in one place: `lib/config.ts` (`APP_CONFIG`).
