-- =====================================================================
-- 00008_marketing_and_whatsapp.sql
-- Cryemic Phase 2 & 3: Web Push Marketing, Coupons & WhatsApp Bill Sharing
-- =====================================================================

-- 1. EXTEND CUSTOMERS CRM TABLE
alter table public.customers
  add column if not exists first_seen_at timestamptz not null default now(),
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists marketing_consent_at timestamptz;

-- 2. PUSH SUBSCRIPTIONS TABLE
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  is_active boolean not null default true,
  last_success_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_push_subs_restaurant_active
  on public.push_subscriptions(restaurant_id, is_active);

alter table public.push_subscriptions enable row level security;

create policy "Staff can view subscriptions for their restaurant"
  on public.push_subscriptions for select
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.push_subscriptions.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

create policy "Staff can manage subscriptions for their restaurant"
  on public.push_subscriptions for all
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.push_subscriptions.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 3. MARKETING CAMPAIGNS TABLE
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  title text not null,
  message text not null,
  image_url text,
  deep_link text,
  audience text not null default 'all' check (audience in ('all', 'recent_30', 'recent_60', 'vip')),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'sending', 'sent', 'failed')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipients_count integer not null default 0,
  delivered_count integer not null default 0,
  failed_count integer not null default 0,
  clicks_count integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_campaigns_restaurant_status
  on public.campaigns(restaurant_id, status, scheduled_at);

alter table public.campaigns enable row level security;

create policy "Staff can view and manage campaigns for their restaurant"
  on public.campaigns for all
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.campaigns.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 4. OFFERS AND COUPONS TABLE
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  code text not null,
  title text,
  description text,
  type text not null check (type in ('percentage', 'flat')),
  value numeric(10,2) not null check (value > 0),
  min_order_amount numeric(10,2) not null default 0,
  max_discount_cap numeric(10,2),
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  usage_limit integer,
  usage_per_customer integer not null default 1,
  auto_apply boolean not null default false,
  active_days integer[] default '{0,1,2,3,4,5,6}',
  start_hour integer default 0 check (start_hour >= 0 and start_hour <= 23),
  end_hour integer default 24 check (end_hour >= 0 and end_hour <= 24),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_restaurant_coupon_code unique (restaurant_id, code)
);

create index if not exists idx_coupons_restaurant_active
  on public.coupons(restaurant_id, is_active, valid_from, valid_until);

alter table public.coupons enable row level security;

create policy "Public can view active coupons for their restaurant menu"
  on public.coupons for select
  using (is_active = true);

create policy "Staff can manage coupons for their restaurant"
  on public.coupons for all
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.coupons.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 5. COUPON REDEMPTIONS TABLE
create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  customer_phone text,
  discount_amount numeric(10,2) not null check (discount_amount >= 0),
  redeemed_at timestamptz not null default now()
);

create index if not exists idx_coupon_redemptions_lookup
  on public.coupon_redemptions(coupon_id, customer_phone);

alter table public.coupon_redemptions enable row level security;

create policy "Staff can view redemptions for their restaurant"
  on public.coupon_redemptions for select
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.coupon_redemptions.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 6. EXTEND ORDERS TABLE FOR WHATSAPP SHARING & COUPONS
alter table public.orders
  add column if not exists coupon_id uuid references public.coupons(id) on delete set null,
  add column if not exists coupon_code text,
  add column if not exists whatsapp_sent_at timestamptz,
  add column if not exists whatsapp_sent_by uuid references auth.users(id) on delete set null;

-- Ensure public token index exists for fast receipt lookups
create index if not exists idx_orders_public_token_lookup
  on public.orders(public_token);
