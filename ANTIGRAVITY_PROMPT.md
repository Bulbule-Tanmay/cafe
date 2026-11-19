# Cryemic: Production Launch Build Prompt (for Antigravity)

Paste everything below into Antigravity as the task. Edit the **DECISIONS** block first.

---

## 0. ROLE AND GOAL

You are a senior full-stack engineer taking an existing, working-but-insecure prototype (Cryemic, previously named DineFlow, a multi-tenant cafe/restaurant POS + QR ordering SaaS for India) to a **paid, production-ready product**. The owner wants to sell it to cafes on a **monthly subscription via Razorpay**, with real authentication, a solid launch feature set, and a codebase that is safe to extend later.

Work in phases (Section 6). At the end of each phase: run lint, type-check and tests, summarize what changed, list anything you could not finish, and **stop for my review**. Do not start the next phase until I say so.

## 1. DECISIONS (owner: edit these; if blank, use the default and tell me which you assumed)

- Pricing: one plan "Starter" at **₹499/month** (GST handling per Section 5.3; decide whether ₹499 is GST-inclusive or exclusive and say which you assumed, default: inclusive). Plus a "Pro" placeholder plan, disabled in the UI.
- **No free trial.** A new restaurant starts in a new `pending` status and must subscribe via Razorpay to go live. Default for `pending`: the owner may complete setup (profile, GST/UPI, menu, tables, QR preview) but **POS, live orders, QR ordering for customers, and billing are locked until the first successful payment**. Existing `trial` status and `trial_ends_at` are retired (see Section 5.2).
- **Product name: Cryemic** (previously "DineFlow"). **Production domain: `cryemic.in`.** Restaurant menu URLs stay path-based: `https://cryemic.in/<slug>` and `https://cryemic.in/<slug>/<table>`. See Section 5.8 for the full rebrand checklist.
- Auth: **email + password only.** No phone OTP, no social login, no magic links.
- Signup: self-serve (default). Super admin can still create restaurants manually.
- Email provider: Resend (default). Wire through one `lib/email.ts` abstraction.
- Error tracking: Sentry (default).
- Razorpay: use **test mode** keys only until I say go live.

## 2. REPO FACTS (already verified in an audit)

- Stack: Next.js 16.4 (App Router, `proxy.ts` instead of `middleware.ts`), React 19, Supabase (`@supabase/ssr`, `supabase-js`), Zod 4, Tailwind 4, pnpm. Tests are plain `tsx` scripts in `test/`.
- **`AGENTS.md` says this Next.js version has breaking changes. Before writing Next.js code, read the relevant guides in `node_modules/next/dist/docs/` after `pnpm install`.** Heed deprecation notices.
- Structure: `app/` routes, `features/<domain>/{actions,queries,validations,types,components}`, `lib/` (auth, money, audit, slug, supabase clients), `supabase/migrations/00001_initial_schema.sql`.
- Public routes: `/[slug]` (public menu), `/[slug]/[table]` (QR ordering). Staff: `/[slug]/dashboard/*`. Platform admin: `/admin/*`.
- Existing roles: `super_admin | owner | manager | cashier | waiter`. Existing `plan_status`: `trial | active | expired | suspended` (target: `pending | active | past_due | expired | suspended`, no trial).

## 3. KNOWN PROBLEMS YOU MUST FIX (from the audit)

**Critical**
1. **No authentication is enforced.** `requireRestaurantAccess` / `requireSuperAdminAccess` in `lib/auth.ts` are never called. `/admin` and all `/[slug]/dashboard/*` pages are public. There is no `/api/auth/login` route although `app/login/page.tsx` posts to it. Sign-out is just a link to `/login`. Layouts hardcode "Super Administrator / admin@dineflow.in" and "Counter Staff".
2. **Every server action uses the service-role client with no auth or ownership checks** (all of `features/*/actions.ts`). Anyone can settle bills, cancel orders, change prices, delete categories/tables/inventory, extend subscriptions, suspend restaurants, edit restaurant settings. `createRestaurantAction` checks `if (user && !isSuperAdmin)`, so logged-out users pass.
3. **RLS is too open** (`00001_initial_schema.sql`):
   - `memberships` owner policy has no role limit: an owner can insert `role='super_admin'` for themselves.
   - Owner `update` on `restaurants` covers all columns, including `plan_status`, `active_until`, `trial_ends_at`.
   - `orders`, `order_items`, `restaurants` use `select using (true)`: any anon key holder can read every tenant's orders, customer phones, `notes_internal`, `gstin`, `upi_id`.
   - `order_items` insert `with check (true)`; `orders` insert only checks `source='qr'`: anyone can forge orders with arbitrary totals.
   - `audit_log` insert allows any authenticated user to write rows for any restaurant.
   - `SECURITY DEFINER` functions have no `set search_path`.
4. **`/api/cron/auto-lock` has no auth.**

**High**
5. Stored XSS: `app/[slug]/page.tsx` renders `JSON.stringify(jsonLd)` via `dangerouslySetInnerHTML` without escaping `<`.
6. Order numbers (`next_daily_order_no`) and bill numbers (`settleBillAction`) use `count(*)+1`: race conditions and duplicate GST invoice numbers; no unique constraint; random fallback.
7. `settleBillAction` is non-atomic (order marked paid before payments insert, failure only logged), doesn't check order status (cancelled orders can be billed), doesn't clamp discounts sensibly.
8. `placeOrderAction`: `order_items` insert result unchecked; modifier IDs not validated against the item/restaurant; `required/min_select/max_select` never enforced; customer upsert is read-modify-write; rate limit is per table only; `callWaiterAction` doesn't verify table belongs to restaurant and has no rate limit.
9. `scripts/seed.ts` and `supabase/seed.sql` use invalid UUIDs (`m1000000-…`, `g1000000-…`, `t1000000-…`, `mod00000-…`, `inv00000-…`); Postgres rejects them and `seed.ts` hides the errors.

**Medium / Low**
10. Reports use server-local (UTC) time for "today" and day buckets; no pagination (PostgREST 1000-row cap silently truncates); top-item revenue ignores modifiers/discounts.
11. Inventory: read-modify-write races; wastage clamps at 0 but logs the full change; `recipes` and `'sale'` movements are never used (no deduction on sale).
12. No indexes on FK / `created_at` columns. Placeholder fallback Supabase URL/keys hide misconfiguration. No `.env.example` (`.gitignore` has `.env*`).
13. POS orders are saved with `source:'qr'` (never `'staff'`); takeaway is attached to `tables[0]`.
14. Order status transitions are unvalidated; status update doesn't verify the order belongs to the restaurant.
15. Customer order-status page exposes full order (incl. phone) to anyone with the order UUID.
16. Hardcoded UI: "3" badge, "14-Day Free Trial" label, `/table-1` link, `dineflow.in` URL in metadata; `/[slug]/dashboard/unauthorized` redirect target doesn't exist; Settings and Staff pages are empty placeholders.
17. CSV export doesn't neutralize cells starting with `= + - @`.
18. `README.md` is boilerplate; `DEPLOYMENT.md` disagrees with `vercel.json` (health cron schedule) and miscounts tables.
19. Tests only cover Zod schemas and `lib/money.ts`.

## 4. NON-NEGOTIABLE ENGINEERING RULES

- **Never edit `00001_initial_schema.sql`.** Add new numbered migrations (`00002_…`, `00003_…`). Each migration must be idempotent-safe and reviewable.
- **Tenant isolation is enforced twice:** (a) server-side auth guards that resolve `restaurant_id` from the authenticated session + slug (never trust IDs from the client), and (b) RLS in the database. Neither alone is enough.
- **Stop using the service-role client for ordinary dashboard reads/writes.** Use the user-scoped Supabase client so RLS applies. The admin client is allowed only for: Razorpay webhooks, cron, signup provisioning, super-admin actions (after verifying super_admin), and narrowly-scoped public ordering paths.
- Create a single guard helper (e.g. `withRestaurantAuth(slug, allowedRoles, handler)`) and use it in **every** server action and dashboard page. Add a lint-style test that fails if a `"use server"` file exports an action without going through a guard (allow-list the public ones explicitly).
- Money is `numeric` in DB and integers-in-paise or `round2` in code; never floats in comparisons. Server recomputes every total; the client is never trusted.
- Validate all input with Zod; return typed `ActionResult`. Never leak raw DB error messages to the client.
- No secrets in the repo. Provide `.env.example` (and remove `.env*` ignore for that one file). Fail fast at startup if required env vars are missing (remove the `placeholder` fallbacks).
- Small, reviewable commits with clear messages. Do not rewrite unrelated code or restyle the UI.
- If a requirement is ambiguous or a decision is irreversible, ask me instead of guessing.

## 5. TARGET ARCHITECTURE

### 5.1 Authentication and authorization
- Supabase Auth: email + password signup/login, email verification, password reset ("Forgot?" link is currently dead), change password. Email + password is the only method; do not add phone OTP or any other login type.
- Replace the nonexistent `/api/auth/login` with server actions (or a route handler) for login, logout (real `signOut`), signup, password reset. Preserve a **safe** `returnUrl` (same-origin relative paths only; reject open redirects).
- `proxy.ts`: refresh session, redirect unauthenticated users away from `/admin` and `/[slug]/dashboard/*` to `/login?returnUrl=…`. Page-level guards still required (defense in depth).
- Role matrix (document it in `docs/roles.md` and enforce it): owner everything in own restaurant incl. staff, settings, billing/subscription; manager menu/tables/inventory/reports/orders/billing; cashier POS, orders, billing; waiter view/update orders and waiter calls only. Reports/inventory/settings/staff pages must check roles, not just membership.
- Staff management (real page): owner invites by email (Supabase `inviteUserByEmail` via admin client, server-side only), assigns role, deactivates/reactivates. Owners can never create or modify `super_admin`. Last owner can't be removed. Optional: 4–6 digit counter PIN for fast cashier switching (design it, implement only if time permits, flag it).
- Super admin: only creatable by direct DB/service-role seeding, never through a user-facing policy. Impersonation keeps the cookie + audit log but must verify super_admin on **start** and on every request; signed/short-lived; visible banner.
- Replace hardcoded identities in layouts with the real user/role/restaurant.

### 5.2 Database and RLS (new migrations)
- Restrict `memberships` writes: owners can insert/update only roles in (`manager`,`cashier`,`waiter`) (and `owner` only if you decide to allow co-owners; default no), only for their own restaurant, with proper `WITH CHECK`. `super_admin` rows can only be written by service role.
- Block non-service-role changes to `restaurants.plan_status`, `active_until`, `notes_internal` (trigger or column-level privileges). Owners may update only profile/tax/UPI/receipt fields.
- **Remove the trial concept:** migrate the `plan_status` check constraint to `pending | active | past_due | expired | suspended`; map existing `trial` rows to `pending` (or `active` for comped demo restaurants such as the seeded Cafe Mocha); make `trial_ends_at` nullable and stop using it (drop it in a later migration once nothing reads it). New restaurants default to `pending`, not `trial`. Update `features/admin/*`, `lib/auth.ts` types, the dashboard layout, the cron route and `createRestaurantAction` accordingly.
- Remove the public `select using (true)` policies on `orders`, `order_items`, `restaurants`. Replace with: a `public_restaurants` view exposing only safe columns (name, slug, phone, address, city, state, pincode, cuisine, opening_hours, logo/cover, gst display flags if needed); staff-only access to full rows; customer order tracking via an unguessable per-order `public_token` (add column) fetched through a server action/RPC that returns only non-sensitive fields (no phone).
- Public order creation goes through a `SECURITY DEFINER` RPC `place_order(...)` (or a server action using the admin client) that validates restaurant active, table belongs to restaurant and is active, item availability, modifier membership/min/max/required, recomputes totals, and inserts order + items **in one transaction**. Remove public insert policies on `orders`/`order_items`/`call_waiter_requests`.
- `audit_log`: insert only via service role / SECURITY DEFINER function that stamps `auth.uid()`; staff can read own-restaurant logs per role.
- Add `set search_path = public` to all `SECURITY DEFINER` functions; revoke execute from `anon` where not needed (`is_super_admin(uuid)` must not be callable with arbitrary user IDs by anon).
- Atomic numbering: `order_counters(restaurant_id, order_date_ist, last_no)` and `bill_counters(restaurant_id, fiscal_year, last_no)` updated with `insert … on conflict do update … returning`. Add `unique (restaurant_id, bill_number)` and `unique (restaurant_id, order_date_ist, order_no)`. Fiscal year computed in **Asia/Kolkata**. Sequence resets per FY (decide and document). Remove the random fallback.
- `settle_bill(...)` RPC: one transaction that locks the order row, checks status/payment state, recomputes totals server-side, validates payments sum, allocates the bill number, writes order + payments + inventory deductions + waiter-call resolution + audit entry. Reject cancelled/unfinished orders. Cap discount (percentage ≤ configured max, flat ≤ subtotal) and make max discount a per-restaurant setting; require owner/manager for discounts above a threshold.
- Add `orders.order_type` (`dine_in | takeaway`), make `table_id` nullable for takeaway, and use `source = 'staff'` for POS orders. Add an order status transition table/function and enforce it (no `completed → pending`).
- Indexes: `restaurant_id`, `(restaurant_id, created_at desc)`, `order_id`, `table_id`, `status` partials for live orders, `memberships(user_id, restaurant_id)`, etc.
- Inventory: atomic stock updates via RPC (`update … set current_qty = current_qty + $delta`), ledger entry in the same transaction, allow negative-stock policy to be configurable, and **deduct recipe quantities on settle** (`'sale'` movements). Wastage logs the actual applied change.
- Realtime: dashboard uses the authenticated client; verify RLS-filtered realtime works for staff and that anon can no longer subscribe to anything sensitive.
- Fix `supabase/seed.sql` and `scripts/seed.ts` with valid UUIDs (use `gen_random_uuid()` or real hex); make `seed.ts` check every error and exit non-zero on failure.

### 5.3 Razorpay monthly subscriptions
Use Razorpay **Subscriptions** (plans + subscriptions API) in **test mode**. Verify everything against the current official Razorpay docs before coding (mandate rules, UPI Autopay limits, event names, API shapes). Do not guess API fields.

- Tables: `plans` (id, code, name, price_inr, razorpay_plan_id, interval, active), `subscriptions` (restaurant_id, plan_id, razorpay_subscription_id, status, current_period_start/end, cancel_at_period_end, last_payment_at, failure_count), `razorpay_events` (event_id unique, type, payload, processed_at, status) for idempotency, `invoices` (restaurant_id, razorpay_payment_id, amount, gst breakdown, invoice_no, pdf/url, issued_at).
- Flow: **no trial.** Signup creates the restaurant as `pending`; the owner is sent straight to subscribe (the setup wizard can run in parallel, see Section 1 for what is locked). Owner picks a plan on `/[slug]/dashboard/billing/subscription` (rename to avoid clashing with the existing customer-bill "billing" feature, e.g. `/dashboard/subscription`) → server action creates the Razorpay subscription → Razorpay Checkout in the browser → on success show "processing" and wait for the **webhook** (never mark paid from the browser callback).
- Webhook `POST /api/webhooks/razorpay`: read the **raw body**, verify `X-Razorpay-Signature` (HMAC-SHA256 with the webhook secret, constant-time compare), dedupe by event id, handle at least: subscription authenticated/activated/charged/pending/halted/cancelled/completed, payment captured/failed. Map to `plan_status`: active on first successful charge and each renewal (set `active_until` from Razorpay period end); grace period (default 3 days, configurable) after a failed charge before `expired`; `halted/cancelled` → `expired` at period end. Return 200 only after durable processing; make handlers idempotent; log failures to Sentry.
- Owner UI: current plan, status, next charge date, payment method info available from Razorpay, invoice list/download, cancel (at period end), resume, change plan. Replace the hardcoded "14-Day Free Trial" header label with the real plan status (Pending payment / Active / Payment overdue / Expired).
- Enforcement: a single `getRestaurantEntitlement(restaurantId)` helper decides what's allowed (`pending` = setup only, POS/orders/billing locked; `active` = full; `past_due` (grace period) = full with warning banner; `expired` = read-only dashboard + QR ordering paused; `suspended` = locked). Use it in guards, `place_order`, `settle_bill`, and the public QR page. The existing banners in the dashboard layout should read real state.
- Keep `/api/cron/auto-lock` as a **safety net** only (secured with `CRON_SECRET` bearer check; Vercel cron sends it). Add a reconciliation cron that compares local subscription state with Razorpay for active subs.
- Super admin screens: view subscription/payment history, manually extend/comp with a reason (audited), suspend. Remove the unauthenticated versions.
- GST invoices for Cryemic's own fees: generate an invoice record per successful charge with your company GSTIN, SAC code, CGST/SGST or IGST by state, sequential invoice numbers (atomic counter per FY). Leave company details in env/config and mark clearly **TODO: confirm with accountant**.
- Env vars: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`. Secrets are server-only.

### 5.4 Self-serve signup and onboarding
- `/signup`: owner email + password + restaurant name; slug generation with reserved-slug and uniqueness checks (use `lib/slug.ts`); one transaction creates user → restaurant (`pending`, no trial) → owner membership → sample category + table, then redirects the owner to subscribe. Handle partial failure cleanly (no orphan users/restaurants).
- Onboarding wizard (first login): restaurant profile, GST settings (GSTIN, rate, inclusive/exclusive), UPI ID, add first categories/items (or import a CSV template), create tables and print QR codes. Progress checklist on the dashboard until done.
- Remove the "Quick Demo Access" shortcuts from the login page in production builds.
- Email: welcome, verify email, "finish subscribing" reminder for `pending` accounts (day 1 and day 3), payment failed, renewal upcoming, subscription activated/cancelled, staff invite. All through `lib/email.ts`.

### 5.5 Launch feature set (v1)
Must have:
- Working **Settings** page (owner-only): business profile, GST, UPI, receipt header/footer, opening hours, order acceptance mode, discount limits. Validate GSTIN format and UPI ID format.
- Working **Staff** page (see 5.1).
- Menu **image upload** to Supabase Storage using the existing client-side compressor: bucket per environment, per-restaurant folder, size/type limits, storage RLS so only that restaurant's staff can write, public read for menu images only.
- POS: takeaway as a first-class order type, `source='staff'`, hold/resume orders if simple, quick-settle flow validated against `settle_bill`.
- Receipts: 80mm thermal print CSS verified; WhatsApp/share link for the bill (public tokenized receipt page, no PII beyond the bill).
- Customer QR flow: order tracking by `public_token`, callable waiter/bill request with rate limiting, sold-out handling, clear error messages.
- Reports in **IST**, with SQL-side aggregation (RPC or views), pagination/limits, correct revenue incl. modifiers/discounts, CSV export with formula-injection protection (prefix `'` for cells starting with `= + - @`).
- Inventory with recipe-based deduction, low-stock alerts on the dashboard.
- Customers (CRM) read-only page: visits, spend, last visit, CSV export; respect privacy (owner/manager only).
- Legal pages (terms, privacy, refund/cancellation for subscriptions, data deletion contact) updated for the subscription model. Mark clearly that a lawyer must review them.

Later (design extension points, do not build now): loyalty/coupons, multi-outlet under one owner, Zomato/Swiggy sync, delivery, printer integrations (ESC/POS), advanced analytics, API/webhooks for customers, localization (Hindi/Kannada/Marathi menus).

### 5.6 Security hardening checklist
- Escape JSON-LD (`<` → `<`, also `>` and `&`, U+2028/2029) or use a safe serializer; audit every `dangerouslySetInnerHTML`.
- Security headers via `next.config.ts` (CSP with nonces if feasible, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS in prod, `frame-ancestors`).
- Rate limiting on: login, signup, password reset, public order placement, waiter calls, webhook endpoint (by IP). Use a durable store (Upstash Redis or a Supabase table); the in-memory option is not acceptable on serverless. Per-IP **and** per-table limits for orders.
- Server actions: CSRF is handled by Next for same-origin actions; confirm no cross-origin allowances were added. Validate `Origin` for any custom POST route handlers.
- Never return raw DB errors; map to safe messages and log details to Sentry.
- Audit log every sensitive action (price changes, discounts, cancellations, refunds, role changes, subscription changes, impersonation start/end) with `auth.uid()`.
- Dependency hygiene: `pnpm audit`, pin versions, Dependabot/Renovate config.

### 5.7 Observability and operations
- Sentry (server + client), request IDs in logs, structured logging.
- `/api/health`: lightweight, no tenant counts exposed publicly (don't leak `restaurantsRegistered`); separate `/api/health/deep` secured by secret for uptime monitors.
- Supabase: document backup + point-in-time restore plan; migration workflow with the Supabase CLI; staging project separate from production.
- CI (GitHub Actions): install, lint, type-check, unit tests, **integration tests against a local Supabase** (`supabase start`), build. Block merges on failure.
- `.env.example`, real `README.md` (setup, scripts, architecture, env vars), update `DEPLOYMENT.md` (correct cron schedules; note Vercel Hobby cron limits; staging vs prod; Razorpay webhook URL setup; go-live checklist).

### 5.8 Rebrand to Cryemic and domain cryemic.in
Rename the product everywhere users can see it, and make the domain configurable, not hardcoded.

- **Visible text:** replace "DineFlow" (about 66 occurrences) with "Cryemic" in: `app/layout.tsx` and `app/[slug]/page.tsx` metadata/titles, `app/page.tsx` (landing), `app/pricing/page.tsx`, `app/contact/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/login/page.tsx`, `app/error.tsx`, `app/not-found.tsx`, both dashboard/admin layouts ("DineFlow POS" → "Cryemic POS"), receipt and UPI modals, printable QR/A4 sheet, customer ordering view, health route text, sound-effects/lib comments, `DEPLOYMENT.md`, `README.md`, SQL file headers, and test banners. Search case-insensitively for `dineflow` and `dine flow` and review every hit.
- **Domain and emails:** replace `dineflow.in` with `cryemic.in`. Use one config source: `NEXT_PUBLIC_APP_URL=https://cryemic.in` (and `NEXT_PUBLIC_APP_NAME=Cryemic`) read through a single `lib/config.ts`. Metadata, OpenGraph URLs, canonical tags, `robots.ts`, `sitemap.ts`, JSON-LD, QR code URLs, receipt share links and email links must all derive from it; no hardcoded domains. Contact addresses: `support@cryemic.in`, `privacy@cryemic.in`; the super-admin display identity comes from the real logged-in user, not a hardcoded `admin@…`.
- **Internal identifiers:** rename the impersonation cookie `dineflow_impersonate_restaurant_id` → `cryemic_impersonate_restaurant_id`, the cart `localStorage` key prefix `dineflow_cart_` → `cryemic_cart_` (read the old key once and migrate or discard it), and the print window id `dineflow-printable-receipt`. Bill-number fallback prefix `DF` → `CR`. Do **not** rename database tables or columns for branding reasons.
- **Domain setup (document in `DEPLOYMENT.md`, do not assume it's done):** add `cryemic.in` and `www.cryemic.in` in Vercel with `www` redirecting to the apex; set Supabase Auth **Site URL** to `https://cryemic.in` and allow-list the redirect URLs (email verification, password reset, staff invite links, localhost for dev, preview URLs if used); Razorpay webhook URL `https://cryemic.in/api/webhooks/razorpay`; email sender domain on `cryemic.in` with SPF, DKIM and DMARC (Resend instructions), sending from e.g. `no-reply@cryemic.in`; set the Razorpay checkout display name to "Cryemic".
- **Legal pages:** update the Terms/Privacy/Refund pages to use the Cryemic name and the legal entity details (leave `TODO: legal entity name, address, GSTIN` placeholders; do not invent them).
- **Search/SEO hygiene:** metadata titles like "<Restaurant> — Full Menu & Prices | Cryemic", correct `metadataBase`, and make sure no page still links to or mentions the old name or domain. Finish with a repo-wide grep that must return zero `dineflow` hits outside the audit-history section of `AUDIT_RESULTS.md`.

## 6. PHASES (stop for review after each)

**Phase 1: Auth and security foundation**
Migrations for RLS/role fixes, `public_restaurants` view, `public_token`, counters, indexes, `search_path` fixes. Real auth flows, `proxy.ts` protection, `withRestaurantAuth` guard on every action/page, remove service-role usage from ordinary paths, cron secret, JSON-LD escape, fix seeds, `.env.example`, env validation, and the Cryemic rebrand and `lib/config.ts` domain config from Section 5.8 (do this early so auth redirect URLs and emails use `cryemic.in`).
*Acceptance:* the attack tests in Section 7 all fail to succeed; unauthenticated users cannot reach `/admin` or any dashboard page or action; owner cannot escalate to super_admin; anon cannot read orders/restaurant internals.

**Phase 2: Core correctness**
`place_order` and `settle_bill` RPCs (transactional), atomic order/bill numbering, status-transition rules, takeaway/`source='staff'`, inventory deduction, IST reports with aggregation and pagination, modifier validation, rate limiting, CSV hardening.
*Acceptance:* concurrency tests (parallel 50 orders/bills) produce unique, gapless-per-sequence numbers; a failed payment insert can never leave a paid order; reports match raw SQL totals.

**Phase 3: Razorpay subscriptions**
Everything in 5.3. Test mode end-to-end with Razorpay test cards/UPI, including failed-charge and cancellation paths, using webhook replay and idempotency tests.
*Acceptance:* signup (`pending`) → first payment → renewal → failed charge → grace (`past_due`) → expired → resubscribed all work and are reflected in the UI and in entitlements without manual DB edits.

**Phase 4: Self-serve signup, onboarding, Settings, Staff, emails, image upload, customers page, legal pages**

**Phase 5: Hardening and launch readiness**
Security headers, Sentry, CI with integration tests, backup/restore doc, README/DEPLOYMENT rewrite, accessibility and mobile pass on the QR ordering and POS screens, performance pass (indexes verified with `EXPLAIN`), final full audit against Section 3 (mark each item Fixed/Won't fix with reason).

## 7. REQUIRED TESTS (write them; they must run in CI)

Security (negative tests; each should be **denied**):
- Logged-out call to every server action and every dashboard/admin page.
- User of restaurant A calling any action with restaurant B's IDs (orders, menu items, tables, inventory, categories, settings).
- Cashier/waiter calling owner/manager-only actions.
- Owner inserting a `super_admin` membership; owner updating `plan_status`/`active_until`.
- Anon reading `orders`, `order_items`, `memberships`, `audit_log`, `payments`, restaurant internals; anon inserting orders/items directly.
- Forged Razorpay webhook (bad signature) and replayed webhook (same event id).
- Unauthenticated hit to the cron route; open-redirect via `returnUrl`.
- XSS payload in menu item name/description/restaurant name renders inertly on all public pages.

Correctness:
- Money: GST inclusive/exclusive, discounts, service charge, rounding, per-FY bill numbering boundary (31 Mar / 1 Apr IST), midnight IST order-number reset.
- Concurrency: parallel order placement and bill settlement; double-settle same order.
- Settle rules: cancelled order, mismatched payments, over-discount.
- Inventory deduction from recipes; negative-stock policy.
- Modifier rules (required/min/max, foreign-restaurant modifier rejected).
- Subscription state machine for all webhook events and the grace period.
- Reports vs raw SQL totals, IST boundaries, >1000 orders.

## 8. DELIVERABLES

- Code + migrations (`00002…`) + tests + CI workflow.
- `docs/roles.md`, `docs/subscription-flow.md`, `docs/rls.md` (policy-by-policy explanation), updated `README.md`, `DEPLOYMENT.md`, `.env.example`.
- A final `AUDIT_RESULTS.md` mapping every item in Section 3 to its fix (file/migration) and listing residual risks and follow-ups.
- A **go-live checklist** (switch Razorpay to live keys, webhook URL, domain/SSL, Supabase prod project, backups, Sentry DSN, email domain SPF/DKIM, legal review, GST invoice review).

## 9. HOW TO REPORT

After each phase: (1) what changed, by file/migration; (2) how to run and verify it; (3) test results; (4) open questions or assumptions; (5) the exact next phase you propose. Do not claim something works unless you ran it. If a test or build fails, show the failure and fix it rather than hiding it.

Start now with **Phase 1**: first install dependencies, read the Next.js docs mentioned in `AGENTS.md`, run the existing build and tests to capture a baseline, then post a short plan for Phase 1 and proceed.
