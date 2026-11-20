# Cryemic — Production Deployment Guide (Vercel & Supabase)

This document provides the complete, step-by-step checklist to deploy **Cryemic** (formerly DineFlow) to production on **Vercel** connected to **Supabase** with **Razorpay Subscriptions**.

---

## 1. Domain & DNS Configuration (`cryemic.in`)

1. **Vercel Domains**:
   - Add `cryemic.in` (Production Apex) and `www.cryemic.in`.
   - Configure `www.cryemic.in` to redirect automatically to `cryemic.in`.
2. **Supabase Auth Site URL & Redirects**:
   - Site URL: `https://cryemic.in`
   - Redirect URLs Allowlist:
     - `https://cryemic.in/**`
     - `https://cryemic.in/login`
     - `https://cryemic.in/auth/callback`
     - `http://localhost:3000/**` (for local development)
3. **Razorpay Webhooks**:
   - Webhook URL: `https://cryemic.in/api/webhooks/razorpay`
   - Events subscribed: `subscription.activated`, `subscription.charged`, `subscription.halted`, `subscription.cancelled`, `payment.failed`, `payment.captured`.
4. **Email Authentication (Resend)**:
   - Configure DNS records for `cryemic.in` (SPF, DKIM, DMARC, MX) in your DNS provider (Cloudflare/Route53).
   - Sending identity: `no-reply@cryemic.in`.

---

## 2. Supabase Database Setup & Migrations

### Step 2.1: Run Database Migrations in Sequence
1. Go to your Supabase Dashboard → **SQL Editor**.
2. Run [`supabase/migrations/00001_initial_schema.sql`](./supabase/migrations/00001_initial_schema.sql).
3. Run [`supabase/migrations/00002_auth_security_foundation.sql`](./supabase/migrations/00002_auth_security_foundation.sql).
4. Verify created tables (19 tables & views total):
   - `restaurants`, `public_restaurants` (safe public view), `memberships`, `categories`, `modifier_groups`, `modifiers`, `menu_items`, `menu_item_modifier_groups`, `dining_tables`, `orders`, `order_items`, `payments`, `inventory_items`, `stock_movements`, `recipes`, `customers`, `subscription_log`, `audit_log`, `call_waiter_requests`, `order_counters`, `bill_counters`.

### Step 2.2: Verify Realtime Publications
Realtime replication must be enabled for staff live boards:
- `orders`
- `order_items`
- `call_waiter_requests`

Verify in **Database → Publications → supabase_realtime**.

### Step 2.3: Seed Initial Demo Café
Run the demo seeding script to populate "Cafe Mocha" (Indiranagar):
```bash
pnpm tsx scripts/seed.ts
```

---

## 3. Environment Variables Reference

Configure the following environment variables in Vercel (**Settings → Environment Variables**):

| Variable Name | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous publishable API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-Only | **Strictly Secret**. Service-role key for administrative provisioning, webhooks, and cron tasks. |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical public URL: `https://cryemic.in` (or `http://localhost:3000` in local dev) |
| `NEXT_PUBLIC_APP_NAME` | Public | Brand display name: `Cryemic` |
| `CRON_SECRET` | Server-Only | High-entropy bearer secret authorizing `/api/cron/auto-lock` |
| `RAZORPAY_KEY_ID` | Server-Only | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | Server-Only | Razorpay Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Server-Only | Razorpay webhook secret for signature verification |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public | Razorpay Key ID for client-side checkout |
| `RESEND_API_KEY` | Server-Only | Resend API key for transactional emails |
| `SENTRY_DSN` | Server & Client | Sentry error tracking DSN |

---

## 4. Vercel Serverless Function Region & Database Colocation

> [!IMPORTANT]
> **Match Function Region to Database Region**:
> Set your Vercel Serverless Function region in **Vercel Project Settings → Functions → Function Region** (or by adding `"regions": ["<region>"]` to `vercel.json`) to match your Supabase database region:
> - **Mumbai (India)**: `bom1` (recommended if Supabase is deployed in AWS Mumbai `ap-south-1`)
> - **Singapore**: `sin1` (if Supabase is deployed in AWS Singapore `ap-southeast-1`)
> 
> Colocating Vercel Serverless Functions in the same physical region as your Supabase database eliminates cross-continent latency, dropping round-trip query time from ~150–250ms down to ~5–15ms per query.

---

## 5. Background Scheduled Tasks (`vercel.json`)

Cron schedules configured in [`vercel.json`](./vercel.json):

1. **Auto-Lock Expired Subscriptions**:
   - Route: `/api/cron/auto-lock`
   - Schedule: `0 0 * * *` (Daily at midnight UTC / 05:30 IST)
   - Function: Scans restaurants with `active_until < now()` and transitions `plan_status` to `'expired'`.
2. **Keep-Alive Heartbeat**:
   - Route: `/api/health`
   - Schedule: `0 5 * * *` (Daily at 05:00 UTC / 10:30 IST)
   - Note on Vercel Hobby tier: Cron jobs are limited to once per day. The health ping runs daily to prevent database pause.
3. **Scheduled Marketing Push Campaigns**:
   - Route: `/api/cron/campaigns`
   - Schedule: `0 6 * * *` (Daily at 06:00 UTC / 11:30 IST)
   - Function: Processes queued push campaigns and triggers scheduled campaigns that have reached their target time.
   - **Vercel Hobby vs Alternatives**:
     - *Vercel Hobby*: Allows at most daily cron executions (e.g. `0 6 * * *`). Broadcasts triggered via the "Broadcast Now" button in the dashboard send immediately through the active worker queue.
     - *Frequent Scheduling Alternative 1 (Supabase pg_cron + pg_net)*:
       For automated every-5-minute checks on Supabase, enable `pg_cron` and `pg_net` in Supabase Database Extensions, and schedule:
       ```sql
       select cron.schedule(
         'process-marketing-campaigns',
         '*/5 * * * *',
         $$
         select net.http_get(
           url := 'https://cryemic.in/api/cron/campaigns',
           headers := jsonb_build_object(
             'Authorization', 'Bearer ' || '<YOUR_CRON_SECRET>'
           )
         );
         $$
       );
       ```
     - *Frequent Scheduling Alternative 2 (External HTTP Pinger)*:
       Use a free external cron service such as [cron-job.org](https://cron-job.org) or [Upstash QStash](https://upstash.com/docs/qstash):
       - Target URL: `https://cryemic.in/api/cron/campaigns`
       - Method: `GET`
       - Header: `Authorization: Bearer <CRON_SECRET>`
       - Schedule: Every 5 or 10 minutes (09:00 - 21:00 IST).

---

## 6. Security & Architecture Checklist

- **Two-Layer Tenant Isolation**: Every server action validates session and role with `withRestaurantAuth(slug, allowedRoles, ...)`. Database tables enforce PostgreSQL Row-Level Security (RLS).
- **Public Ordering Safeguards**: The public menu exposes only the safe `public_restaurants` view. Customer orders generate an unguessable `public_token` (UUIDv4) for tracking without exposing customer phone numbers.
- **Stored XSS Neutralization**: JSON-LD structured data is serialized using `safeJsonLd()` to escape HTML-breaking tokens (`<`, `>`, `&`, `\u2028`, `\u2029`).
- **No Float Money Errors**: All financial operations use deterministic rounding (`lib/money.ts`). GST splits (CGST 50% / SGST 50%) and invoice totals are calculated strictly server-side.
