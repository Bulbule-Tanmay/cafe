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
2. Run database migrations in numerical sequence from `supabase/migrations/`:
   - `00001_initial_schema.sql` through `00013_fix_rls_policies.sql`
   - `00014_security_safety_net.sql` (Privacy hardening, eliminates public reads on `orders`/`order_items`, sanitizes `public_restaurants`, and provisions `public_cafe_discovery` + `get_order_status_by_public_token` RPC).
   - `00015_trial_autopay_mandate.sql` (7-day free trial with Razorpay auto-debit mandate, anti-repeat trial claims table, and atomic sequential Indian fiscal year B2B invoice generator).
   - `00016_roundup_rewards_wallet.sql` through `00019_takeaway_ordering.sql` (round-up rewards, super-admin metrics, nearby café discovery, initial takeaway schema).
   - `00020_fix_diner_otps_rls.sql` (locks `diner_otps` exclusively to `service_role`).
   - `00021_geofence_and_staff_confirm.sql` (dine-in geofence columns reusing `lat`/`lng`, QR pause switch, `location_status`/`location_distance_m`/`rejection_reason` on `orders`, `awaiting_confirmation` & `pending_payment` statuses).
   - `00022_spam_protection.sql` (`rate_limit_events`, atomic `check_rate_limit` RPC, `orders.idempotency_key`, revokes `anon` execute on `place_order`).
3. Verify created tables and views:
   - Tables: `restaurants`, `memberships`, `categories`, `modifier_groups`, `modifiers`, `menu_items`, `menu_item_modifier_groups`, `dining_tables`, `orders`, `order_items`, `payments`, `inventory_items`, `stock_movements`, `recipes`, `customers`, `subscription_log`, `audit_log`, `call_waiter_requests`, `order_counters`, `bill_counters`, `trial_claims`, `invoice_counters`.
   - Views: `public_restaurants` (safe public view with zero sensitive fields), `public_cafe_discovery` (diner explore and nearby listing view).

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
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Cloudflare Turnstile site key for order-submit bot protection |
| `TURNSTILE_SECRET_KEY` | Server-Only | Cloudflare Turnstile secret key verified server-side on order submit |
| `RATE_LIMIT_SECRET` | Server-Only | Secret used to HMAC-hash client IPs before storing in `rate_limit_events` |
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
4. **Cleanup & DPDP Data Retention**:
   - Route: `/api/cron/cleanup`
   - Schedule: `0 3 * * *` (Daily at 03:00 UTC / 08:30 IST)
   - Deletes `rate_limit_events` older than 1 day and anonymizes `orders.customer_phone` / `customer_name` older than 90 days.

---

## 6. Security & Architecture Checklist

- **Two-Layer Tenant Isolation**: Every server action validates session and role with `withRestaurantAuth(slug, allowedRoles, ...)`. Database tables enforce PostgreSQL Row-Level Security (RLS).
- **Public Ordering Safeguards**: The public menu exposes only the safe `public_restaurants` view. Customer orders generate an unguessable `public_token` (UUIDv4) for tracking without exposing customer phone numbers.
- **Stored XSS Neutralization**: JSON-LD structured data is serialized using `safeJsonLd()` to escape HTML-breaking tokens (`<`, `>`, `&`, `\u2028`, `\u2029`).
- **No Float Money Errors**: All financial operations use deterministic rounding (`lib/money.ts`). GST splits (CGST 50% / SGST 50%) and invoice totals are calculated strictly server-side.

---

## 7. 7-Day Free Trial & Razorpay Auto-Debit Walkthrough (Test Mode)

### Step 7.1: Authorizing Mandate in Razorpay Test Mode
1. **Signup & Setup**:
   - Register a new cafe account at `/signup`.
   - The restaurant is initially in `pending` status with setup enabled.
2. **Start 7-Day Free Trial**:
   - Navigate to `/<slug>/dashboard/subscription`.
   - Click **Start 7-Day Free Trial (₹0 Today)**.
   - Razorpay Checkout modal appears:
     - **UPI Autopay**: Enter test VPA `success@razorpay` (or select any mock UPI app).
     - **Credit / Debit Card**: Enter standard test card details (`4111 1111 1111 1111`, any future expiry, OTP `123456`).
3. **Instant Trial Activation**:
   - Razorpay authorizes recurring mandate and triggers `subscription.authenticated`.
   - The restaurant immediately transitions to `trialing` status.
   - Full access is unlocked: POS terminal, live kitchen tickets, customer QR ordering, and GST receipt printing.
   - Non-blocking banner shows days remaining (`trialDaysLeft`).

### Step 7.2: Clock-Advance & Lifecycle Notifications Testing
The daily cron endpoint (`/api/cron/auto-lock`) handles lifecycle notifications and trial expiration:
```bash
curl -X GET https://cryemic.in/api/cron/auto-lock \
  -H "Authorization: Bearer <CRON_SECRET>"
```
- **Day 4 (3 days remaining)**: If trial ends in 24–72 hours, cron dispatches `sendTrialEndingSoonEmail` to the owner.
- **Day 6 (1 day remaining)**: If trial ends in ≤24 hours, cron dispatches `sendTrialPreDebitNoticeEmail` (statutory pre-debit notice before auto-charge).
- **Day 8+ (Trial Expired without Charge)**: If trial end passes without a captured renewal payment, restaurant transitions to `expired` (read-only mode).

### Step 7.3: Day 8 Auto-Charge Simulation
In Razorpay Dashboard (Test Mode):
1. Navigate to **Subscriptions** → select the authorized subscription ID.
2. Trigger the `subscription.charged` webhook or simulate invoice payment.
3. Cryemic processes the webhook:
   - Updates `subscriptions.status` to `active` and `mandate_status` to `active`.
   - Updates `restaurants.plan_status` to `active`.
   - Generates sequential platform tax invoice (format `CRY-YYZZ-XXXX`, e.g. `CRY-2627-0001`).
   - Dispatches `sendSubscriptionActivatedEmail` with tax invoice details to owner.

### Step 7.4: 1-Click Cancellation Testing
1. In `/<slug>/dashboard/subscription`, click **Cancel Trial Auto-Renewal (Zero Charge)**.
2. Subscription renewal is halted on Razorpay.
3. Access remains fully active until the original 7-day trial period concludes.
4. On Day 8, zero charges are debited, and the account transitions cleanly to `expired`.

