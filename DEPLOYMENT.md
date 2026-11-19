# DineFlow — Production Deployment Guide (Vercel & Supabase Free Tiers)

This document provides the complete, step-by-step checklist to deploy **DineFlow** to production on the **Vercel Free Tier** connected to a **Supabase Free Tier** project.

---

## 1. Prerequisites
- A [Vercel](https://vercel.com) account.
- A [Supabase](https://supabase.com) account with a new project created (Region: `ap-south-1` Mumbai recommended for Indian latency < 35ms).
- Node.js `v20+` and `pnpm`.

---

## 2. Supabase Database Setup

### Step 2.1: Run DDL Migration
1. Go to your Supabase Dashboard → **SQL Editor**.
2. Open [`supabase/migrations/00001_initial_schema.sql`](./supabase/migrations/00001_initial_schema.sql) in this repository.
3. Paste the complete SQL and click **Run**.
4. Verify that all 14 tables, helper security functions, and RLS policies are created:
   - `restaurants`, `categories`, `modifier_groups`, `modifiers`, `menu_items`, `menu_item_modifier_groups`, `dining_tables`, `orders`, `order_items`, `payments`, `inventory_items`, `stock_movements`, `recipes`, `customers`, `subscription_log`, `audit_log`, `call_waiter_requests`.

### Step 2.2: Verify Supabase Realtime Replication
Ensure realtime replication is active on the following tables (configured automatically by migration Section 5):
- `orders`
- `order_items`
- `call_waiter_requests`

You can verify in **Database → Publications → supabase_realtime**.

### Step 2.3: Seed Demo Restaurant (Optional)
Run the automated seed script to populate a flagship demo café ("Cafe Mocha", Indiranagar):
```bash
pnpm tsx --env-file=.env scripts/seed.ts
```

---

## 3. Environment Variables

Configure the following environment variables in your Vercel Project Settings (**Settings → Environment Variables**):

| Variable Name | Environment | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production & Preview | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production & Preview | Supabase anonymous public publishable API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production Only (Server) | **Strictly Secret**. Supabase service-role key for admin actions and crons. Never expose to client. |
| `NEXT_PUBLIC_APP_URL` | Production | Canonical public URL (e.g. `https://dineflow.in` or `https://<app>.vercel.app`) |

---

## 4. Background Cron Jobs (`vercel.json`)

DineFlow uses standard Vercel Cron syntax configured in [`vercel.json`](./vercel.json):

1. **Auto-Lock Expired Subscriptions**:
   - Route: `/api/cron/auto-lock`
   - Schedule: `0 0 * * *` (Daily at midnight UTC / 05:30 IST)
   - Function: Scans restaurants with `active_until < now()` or expired trials, and marks `plan_status = 'expired'`.
2. **Keep-Alive Heartbeat**:
   - Route: `/api/health`
   - Schedule: `*/10 * * * *` (Every 10 minutes)
   - Function: Pings the database with a lightweight select to keep the Supabase free tier database warm and awake.

---

## 5. Deployment to Vercel

### Deploy via Vercel CLI
```bash
# 1. Login to Vercel
pnpm dlx vercel login

# 2. Link project
pnpm dlx vercel link

# 3. Deploy to production
pnpm dlx vercel --prod
```

### Deploy via GitHub
1. Push your repository to GitHub.
2. In Vercel, click **"Add New Project"** and select your repository.
3. Framework Preset: **Next.js**.
4. Root Directory: `./`.
5. Build Command: `next build` (or `pnpm build`).
6. Add the 4 environment variables from Section 3.
7. Click **Deploy**.

---

## 6. Pre-Flight Verification Checklist

Before opening the software to restaurant owners:

- [x] **Unit Tests**: Run `pnpm test` (all test suites must pass).
- [x] **Production Build**: Run `pnpm build` with zero TypeScript warnings or errors.
- [x] **Public Menu**: Visit `https://<domain>/cafe-mocha` (verify Schema.org JSON-LD and read-only menu).
- [x] **Customer QR Ordering**: Visit `https://<domain>/cafe-mocha/table-1` on a mobile browser or mobile emulation. Place a test order.
- [x] **Live Orders KDS**: In another browser window, open `https://<domain>/cafe-mocha/dashboard`. Verify the audio bell chime rings and the new order appears on the board.
- [x] **Billing & UPI QR**: Open `https://<domain>/cafe-mocha/dashboard/billing`, click "Show UPI QR", verify that scanning opens your UPI app with the exact amount, and click "Settle & Print".
- [x] **Thermal Receipt**: Verify that "Print Bill" triggers browser print styling (80mm width standard).
- [x] **Inventory**: Visit `https://<domain>/cafe-mocha/dashboard/inventory`, test adding stock and logging wastage.
- [x] **Reports**: Visit `https://<domain>/cafe-mocha/dashboard/reports`, test date range filters and click "Export CSV".
- [x] **SEO**: Verify `https://<domain>/robots.txt` and `https://<domain>/sitemap.xml`.
- [x] **Admin Controls**: Visit `https://<domain>/admin`, test restaurant creation, trial extension, and "View as Restaurant" support impersonation.

---

## 7. Security & Non-Custodial Architecture Notes

- **0% Commission Guarantee**: DineFlow does not act as a payment gateway. Diners pay cash or scan the restaurant's own UPI QR code. Funds transfer directly to the restaurant's bank account with zero middleman holding.
- **Row-Level Security (RLS)**: Enforced directly on PostgreSQL. Users from restaurant A cannot query or mutate data belonging to restaurant B.
- **Bot & Abuse Protection**: Customer QR ordering features server-side price validation, item availability checks, a honeypot bot trap, and a 1-minute rate limiter per table.
