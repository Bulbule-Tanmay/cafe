-- =====================================================================
-- 00024_push_order_links_and_optin_events.sql
-- Phase 1 Web Push E2E:
--   1. Per-subscription explicit offer consent columns on push_subscriptions
--   2. order_push_subscriptions join table (links order public_token -> device)
--   3. push_opt_in_events table (per-café opt-in funnel tracking)
-- =====================================================================

-- 1. Explicit marketing consent per subscription (defaults false; never inferred)
alter table public.push_subscriptions
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists marketing_consent_at timestamptz;

-- 2. Order <-> Push Subscription link table
-- Works for dine-in orders with no phone number, and supports multiple devices per order.
create table if not exists public.order_push_subscriptions (
  order_id uuid not null references public.orders(id) on delete cascade,
  subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (order_id, subscription_id)
);

create index if not exists idx_order_push_subs_order
  on public.order_push_subscriptions(order_id);

create index if not exists idx_order_push_subs_restaurant
  on public.order_push_subscriptions(restaurant_id, created_at desc);

alter table public.order_push_subscriptions enable row level security;

create policy "Staff can view order push links for their restaurant"
  on public.order_push_subscriptions for select
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.order_push_subscriptions.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 3. Opt-in funnel events per café
create table if not exists public.push_opt_in_events (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  event_type text not null check (
    event_type in ('card_shown', 'button_tapped', 'granted', 'denied', 'saved')
  ),
  created_at timestamptz not null default now()
);

create index if not exists idx_push_opt_in_events_restaurant_type
  on public.push_opt_in_events(restaurant_id, event_type, created_at desc);

alter table public.push_opt_in_events enable row level security;

create policy "Staff can view opt-in events for their restaurant"
  on public.push_opt_in_events for select
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.push_opt_in_events.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );
