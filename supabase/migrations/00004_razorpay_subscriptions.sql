-- =========================================================================
-- CRYEMIC (formerly DineFlow) - MIGRATION 00004: RAZORPAY SUBSCRIPTIONS
-- Plans, Subscriptions, Idempotent Events, Platform Invoices
-- =========================================================================

-- 1. PLANS TABLE
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text,
  price_inr numeric(10,2) not null check (price_inr >= 0),
  razorpay_plan_id text,
  interval text not null default 'monthly' check (interval in ('monthly', 'yearly')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. SUBSCRIPTIONS TABLE
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  razorpay_subscription_id text unique not null,
  status text not null check (status in ('created', 'authenticated', 'active', 'pending', 'halted', 'cancelled', 'completed', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  last_payment_at timestamptz,
  failure_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. RAZORPAY WEBHOOK EVENTS (Idempotency Table)
create table if not exists public.razorpay_events (
  id uuid primary key default gen_random_uuid(),
  event_id text unique not null,
  type text not null,
  payload jsonb not null,
  status text not null default 'processed' check (status in ('processed', 'failed', 'ignored')),
  processed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 4. PLATFORM INVOICES TABLE (SaaS B2B Invoices for Cafes)
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  razorpay_payment_id text,
  razorpay_invoice_id text,
  amount numeric(10,2) not null check (amount > 0),
  base_amount numeric(10,2) not null check (base_amount >= 0),
  gst_rate numeric(5,2) not null default 18.00,
  cgst numeric(10,2) not null default 0,
  sgst numeric(10,2) not null default 0,
  invoice_no text unique not null,
  pdf_url text,
  status text not null check (status in ('paid', 'refunded', 'failed')),
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 5. ENABLE ROW LEVEL SECURITY
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.razorpay_events enable row level security;
alter table public.invoices enable row level security;

-- 6. RLS POLICIES

-- Plans policies: anyone can read active plans
create policy "Anyone can read active plans"
  on public.plans for select
  using (active = true);

create policy "Super admin can manage plans"
  on public.plans for all
  using (public.is_super_admin(auth.uid()));

-- Subscriptions policies: owners and managers can read their restaurant's subscription
create policy "Staff can view their restaurant subscription"
  on public.subscriptions for select
  using (public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid()));

-- Invoices policies: owners and managers can view their invoices
create policy "Staff can view their restaurant invoices"
  on public.invoices for select
  using (public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid()));

-- razorpay_events: no public/authenticated access, service role only

-- 7. PERFORMANCE INDEXES
create index if not exists idx_subscriptions_restaurant on public.subscriptions (restaurant_id);
create index if not exists idx_subscriptions_status on public.subscriptions (status);
create index if not exists idx_invoices_restaurant on public.invoices (restaurant_id, issued_at desc);
create index if not exists idx_razorpay_events_event_id on public.razorpay_events (event_id);

-- 8. SEED INITIAL PLANS
insert into public.plans (code, name, description, price_inr, interval, active)
values
  ('starter', 'Starter Plan', 'Complete multi-tenant restaurant POS, QR table ordering, GST billing, and live kitchen dashboard.', 499.00, 'monthly', true),
  ('pro', 'Pro Plan', 'Multi-location analytics, advanced CRM, loyalty rewards, and automated inventory supplier POs.', 999.00, 'monthly', false)
on conflict (code) do update set
  price_inr = excluded.price_inr,
  name = excluded.name,
  description = excluded.description;
