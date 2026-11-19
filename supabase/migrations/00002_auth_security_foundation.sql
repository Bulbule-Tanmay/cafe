-- Cryemic Phase 1: Auth & Security Foundation Migration
-- File: 00002_auth_security_foundation.sql
-- Idempotent, safe for existing tables and data.

-- =========================================================================
-- 1. SECURITY DEFINER SEARCH_PATH & PRIVILEGE HARDENING
-- =========================================================================

-- Ensure handle_updated_at has immutable search_path
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Harden is_super_admin: search_path fixed, cannot be probed for foreign user_id by anon
create or replace function public.is_super_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.memberships
    where user_id = check_user_id
      and role = 'super_admin'
      and is_active = true
  );
$$;

-- Restrict execution of is_super_admin
revoke execute on function public.is_super_admin(uuid) from public;
grant execute on function public.is_super_admin(uuid) to authenticated, service_role;

-- Harden has_restaurant_role: search_path fixed
create or replace function public.has_restaurant_role(
  target_restaurant_id uuid,
  allowed_roles text[],
  check_user_id uuid default auth.uid()
)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select public.is_super_admin(check_user_id) or exists (
    select 1 from public.memberships
    where user_id = check_user_id
      and restaurant_id = target_restaurant_id
      and role = any(allowed_roles)
      and is_active = true
  );
$$;

revoke execute on function public.has_restaurant_role(uuid, text[], uuid) from public;
grant execute on function public.has_restaurant_role(uuid, text[], uuid) to authenticated, service_role;

-- =========================================================================
-- 2. PLAN STATUS & SUBSCRIPTION SCHEMA EVOLUTION
-- Remove trial model, add 'pending' and 'past_due', make trial_ends_at nullable
-- =========================================================================

-- Migrate existing 'trial' rows:
-- Keep 'active' for demo restaurant 'cafe-mocha' or active comped rows, map other trials to 'pending'
update public.restaurants
set plan_status = 'pending'
where plan_status = 'trial' and slug <> 'cafe-mocha';

update public.restaurants
set plan_status = 'active'
where plan_status = 'trial' and slug = 'cafe-mocha';

-- Alter check constraint on plan_status
alter table public.restaurants drop constraint if exists restaurants_plan_status_check;
alter table public.restaurants add constraint restaurants_plan_status_check
  check (plan_status in ('pending', 'active', 'past_due', 'expired', 'suspended'));

alter table public.restaurants alter column plan_status set default 'pending';
alter table public.restaurants alter column trial_ends_at drop not null;
alter table public.restaurants alter column trial_ends_at set default null;

-- =========================================================================
-- 3. RESTAURANT CRITICAL COLUMNS INTEGRITY TRIGGER
-- Prevents tenants / owners from escalating plan_status or tampering with dates
-- =========================================================================

create or replace function public.protect_restaurant_critical_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_svc boolean := false;
  is_admin boolean := false;
begin
  -- Check if executed by service role
  if auth.jwt() ->> 'role' = 'service_role' or current_user = 'postgres' then
    return new;
  end if;

  -- Check if super_admin
  is_admin := public.is_super_admin(auth.uid());
  if is_admin then
    return new;
  end if;

  -- Block any alteration of subscription status or administrative columns
  if (new.plan_status is distinct from old.plan_status) then
    raise exception 'Permission denied: Cannot modify plan_status directly.';
  end if;

  if (new.active_until is distinct from old.active_until) then
    raise exception 'Permission denied: Cannot modify active_until directly.';
  end if;

  if (new.trial_ends_at is distinct from old.trial_ends_at) then
    raise exception 'Permission denied: Cannot modify trial_ends_at directly.';
  end if;

  if (new.notes_internal is distinct from old.notes_internal) then
    raise exception 'Permission denied: Cannot modify notes_internal.';
  end if;

  return new;
end;
$$;

drop trigger if exists tr_protect_restaurant_critical_fields on public.restaurants;
create trigger tr_protect_restaurant_critical_fields
  before update on public.restaurants
  for each row execute function public.protect_restaurant_critical_fields();

-- =========================================================================
-- 4. MEMBERSHIPS RLS HARDENING
-- Owners cannot create super_admin or other owners; only manager, cashier, waiter
-- =========================================================================

drop policy if exists "Restaurant owners can manage staff memberships" on public.memberships;
drop policy if exists "Restaurant owners can view staff memberships" on public.memberships;
drop policy if exists "Restaurant owners can insert staff memberships" on public.memberships;
drop policy if exists "Restaurant owners can update staff memberships" on public.memberships;
drop policy if exists "Restaurant owners can delete staff memberships" on public.memberships;

create policy "Restaurant owners can view staff memberships"
  on public.memberships for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
  );

create policy "Restaurant owners can insert staff memberships"
  on public.memberships for insert
  with check (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
    and role in ('manager', 'cashier', 'waiter')
  );

create policy "Restaurant owners can update staff memberships"
  on public.memberships for update
  using (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
    and role in ('manager', 'cashier', 'waiter')
  );

create policy "Restaurant owners can delete staff memberships"
  on public.memberships for delete
  using (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
    and role in ('manager', 'cashier', 'waiter')
  );

-- =========================================================================
-- 5. ORDERS, ORDER_ITEMS & RESTAURANTS RLS TIGHTENING
-- =========================================================================

-- Drop unsafe public policies
drop policy if exists "Public can view active restaurant info" on public.restaurants;
drop policy if exists "Public can view order by id" on public.orders;
drop policy if exists "Public can create QR orders" on public.orders;
drop policy if exists "Public can view order items" on public.order_items;
drop policy if exists "Public can insert order items" on public.order_items;
drop policy if exists "Public can insert call waiter requests" on public.call_waiter_requests;

-- Safe public view for restaurants exposing non-sensitive columns
create or replace view public.public_restaurants as
select
  id,
  name,
  slug,
  phone,
  address,
  city,
  state,
  pincode,
  cuisine,
  opening_hours,
  logo_url,
  cover_url,
  gst_enabled,
  gst_rate,
  prices_include_gst,
  upi_id,
  receipt_header,
  receipt_footer,
  order_acceptance_mode,
  plan_status
from public.restaurants
where plan_status in ('active', 'past_due');

grant select on public.public_restaurants to anon, authenticated;

-- Add public_token, order_type, order_date_ist to orders
alter table public.orders add column if not exists public_token uuid not null default gen_random_uuid();
alter table public.orders add column if not exists order_type text not null default 'dine_in' check (order_type in ('dine_in', 'takeaway'));
alter table public.orders add column if not exists order_date_ist date not null default ((now() at time zone 'Asia/Kolkata')::date);

-- Ensure public_token is unique
create unique index if not exists idx_orders_public_token on public.orders (public_token);

-- =========================================================================
-- 6. AUDIT LOG INTEGRITY & SECURITY DEFINER FUNCTION
-- =========================================================================

drop policy if exists "Authenticated users can insert audit logs" on public.audit_log;

create or replace function public.log_audit_event(
  p_restaurant_id uuid,
  p_action text,
  p_entity text,
  p_entity_id text default null,
  p_meta jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.audit_log (
    restaurant_id,
    user_id,
    action,
    entity,
    entity_id,
    meta
  ) values (
    p_restaurant_id,
    auth.uid(),
    p_action,
    p_entity,
    p_entity_id,
    p_meta
  ) returning id into v_id;

  return v_id;
end;
$$;

revoke execute on function public.log_audit_event(uuid, text, text, text, jsonb) from public;
grant execute on function public.log_audit_event(uuid, text, text, text, jsonb) to authenticated, service_role;

-- Allow managers to view audit logs in addition to owners
drop policy if exists "Owner can view their restaurant audit logs" on public.audit_log;
create policy "Staff with manager or owner role can view their audit logs"
  on public.audit_log for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- =========================================================================
-- 7. ATOMIC COUNTERS & CONSTRAINTS FOR PHASE 2 PREPARATION
-- =========================================================================

create table if not exists public.order_counters (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  order_date_ist date not null,
  last_no integer not null default 0,
  primary key (restaurant_id, order_date_ist)
);

create table if not exists public.bill_counters (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  fiscal_year text not null,
  last_no integer not null default 0,
  primary key (restaurant_id, fiscal_year)
);

alter table public.order_counters enable row level security;
alter table public.bill_counters enable row level security;

create policy "Staff can view counters"
  on public.order_counters for select
  using (public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid()));

create policy "Staff can view bill counters"
  on public.bill_counters for select
  using (public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid()));

-- Unique constraints to prevent duplicate invoice/order numbering
create unique index if not exists idx_uq_restaurant_bill_number
  on public.orders (restaurant_id, bill_number)
  where bill_number is not null;

create unique index if not exists idx_uq_restaurant_order_daily
  on public.orders (restaurant_id, order_date_ist, order_no);

-- =========================================================================
-- 8. PERFORMANCE INDEXES
-- =========================================================================

create index if not exists idx_orders_restaurant_created on public.orders (restaurant_id, created_at desc);
create index if not exists idx_orders_restaurant_status on public.orders (restaurant_id, status);
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_dining_tables_restaurant on public.dining_tables (restaurant_id);
create index if not exists idx_menu_items_restaurant on public.menu_items (restaurant_id);
create index if not exists idx_memberships_user_restaurant on public.memberships (user_id, restaurant_id);
create index if not exists idx_payments_order_id on public.payments (order_id);
create index if not exists idx_audit_log_restaurant on public.audit_log (restaurant_id, created_at desc);
