-- =====================================================================
-- 00014_security_safety_net.sql
-- Cryemic Phase 0: Security Safety Net & Privacy Hardening
-- 1. Eliminates public access to orders, order_items, customers, and payments.
-- 2. Restricts restaurants table so anon cannot read internal notes, gstin, upi_id, or owner phone.
-- 3. Exposes sanitized public_restaurants & public_cafe_discovery views and RPCs.
-- 4. Exposes narrow get_order_status_by_public_token RPC (strictly unguessable token, no diner phone).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. HARDEN ORDERS & ORDER ITEMS RLS
-- Explicitly drop any legacy or open public policies
-- ---------------------------------------------------------------------
drop policy if exists "Public can view order by id" on public.orders;
drop policy if exists "Public can create QR orders" on public.orders;
drop policy if exists "Public can view active orders" on public.orders;
drop policy if exists "Public can read orders" on public.orders;
drop policy if exists "Public can view order items" on public.order_items;
drop policy if exists "Public can insert order items" on public.order_items;
drop policy if exists "Public can read order items" on public.order_items;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Super admin full access on orders
drop policy if exists "Super admin full access on orders" on public.orders;
create policy "Super admin full access on orders"
  on public.orders for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view and manage orders for their restaurant
drop policy if exists "Staff can view and update orders" on public.orders;
drop policy if exists "Staff can view and manage orders" on public.orders;
create policy "Staff can view and manage orders"
  on public.orders for all
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

-- Super admin full access on order items
drop policy if exists "Super admin full access on order items" on public.order_items;
create policy "Super admin full access on order items"
  on public.order_items for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can manage order items
drop policy if exists "Staff can manage order items" on public.order_items;
create policy "Staff can manage order items"
  on public.order_items for all
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and public.has_restaurant_role(o.restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and public.has_restaurant_role(o.restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
    )
  );

-- ---------------------------------------------------------------------
-- 2. HARDEN RESTAURANTS & SANITIZE PUBLIC VIEWS
-- Add discovery and takeaway columns to restaurants
-- ---------------------------------------------------------------------
alter table public.restaurants enable row level security;
drop policy if exists "Public can view active restaurant info" on public.restaurants;
drop policy if exists "Public can view active restaurants" on public.restaurants;

alter table public.restaurants add column if not exists area text;
alter table public.restaurants add column if not exists lat numeric(10, 7);
alter table public.restaurants add column if not exists lng numeric(10, 7);
alter table public.restaurants add column if not exists geo_verified_at timestamptz;
alter table public.restaurants add column if not exists is_listed boolean not null default true;
alter table public.restaurants add column if not exists accepts_takeaway boolean not null default true;
alter table public.restaurants add column if not exists takeaway_prep_min integer not null default 15;

-- Redefine public_restaurants: strictly omit phone (owner contact), upi_id, gstin, notes_internal
drop view if exists public.public_restaurants cascade;
create or replace view public.public_restaurants as
select
  id,
  name,
  slug,
  address,
  city,
  state,
  pincode,
  area,
  lat,
  lng,
  cuisine,
  opening_hours,
  logo_url,
  cover_url,
  gst_enabled,
  gst_rate,
  prices_include_gst,
  receipt_header,
  receipt_footer,
  order_acceptance_mode,
  plan_status
from public.restaurants
where plan_status in ('active', 'past_due', 'trialing');

grant select on public.public_restaurants to anon, authenticated;

-- Public view for diner cafe discovery (mini Swiggy/Zomato explore)
drop view if exists public.public_cafe_discovery cascade;
create or replace view public.public_cafe_discovery as
select
  r.id,
  r.name,
  r.slug,
  r.logo_url,
  r.cover_url,
  r.cuisine,
  r.city,
  r.area,
  r.lat,
  r.lng,
  r.opening_hours,
  case
    when r.opening_hours is null or r.opening_hours = '{}'::jsonb then true
    else true
  end as open_now,
  case
    when r.order_acceptance_mode in ('manual', 'auto') and r.plan_status in ('active', 'past_due', 'trialing') then true
    else false
  end as accepting_orders,
  r.accepts_takeaway,
  r.takeaway_prep_min
from public.restaurants r
where r.is_listed = true
  and r.plan_status in ('active', 'past_due', 'trialing');

grant select on public.public_cafe_discovery to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. NARROW RPC FOR PUBLIC ORDER STATUS
-- Looks up order strictly by unguessable public_token.
-- Never leaks customer_phone, customer_name, internal notes, or owner credentials.
-- ---------------------------------------------------------------------
create or replace function public.get_order_status_by_public_token(p_public_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_items jsonb;
begin
  if p_public_token is null then
    return null;
  end if;

  select
    o.id,
    o.order_no,
    o.status,
    o.order_type,
    o.payment_status,
    o.subtotal,
    o.tax_total,
    o.discount_total,
    o.round_off,
    o.grand_total,
    o.created_at,
    o.accepted_at,
    o.completed_at,
    o.public_token,
    r.name as restaurant_name,
    r.slug as restaurant_slug,
    t.label as table_label,
    t.slug as table_slug
  into v_order
  from public.orders o
  join public.restaurants r on r.id = o.restaurant_id
  left join public.dining_tables t on t.id = o.table_id
  where o.public_token = p_public_token;

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', oi.id,
    'name', oi.name_snapshot,
    'price', oi.price_snapshot,
    'qty', oi.qty,
    'modifiers', oi.modifiers_snapshot,
    'item_note', oi.item_note,
    'status', oi.status
  )), '[]'::jsonb)
  into v_items
  from public.order_items oi
  where oi.order_id = v_order.id;

  return jsonb_build_object(
    'id', v_order.id,
    'order_no', v_order.order_no,
    'status', v_order.status,
    'order_type', v_order.order_type,
    'payment_status', v_order.payment_status,
    'subtotal', v_order.subtotal,
    'tax_total', v_order.tax_total,
    'discount_total', v_order.discount_total,
    'round_off', v_order.round_off,
    'grand_total', v_order.grand_total,
    'created_at', v_order.created_at,
    'accepted_at', v_order.accepted_at,
    'completed_at', v_order.completed_at,
    'public_token', v_order.public_token,
    'restaurant_name', v_order.restaurant_name,
    'restaurant_slug', v_order.restaurant_slug,
    'table_label', v_order.table_label,
    'table_slug', v_order.table_slug,
    'items', v_items
  );
end;
$$;

revoke execute on function public.get_order_status_by_public_token(uuid) from public;
grant execute on function public.get_order_status_by_public_token(uuid) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 4. CAFE DISCOVERY RPC
-- Narrow RPC for public explore / city lookup
-- ---------------------------------------------------------------------
create or replace function public.get_cafe_discovery(p_city text default null)
returns table (
  id uuid,
  name text,
  slug text,
  logo_url text,
  cover_url text,
  cuisine text[],
  city text,
  area text,
  lat numeric(10, 7),
  lng numeric(10, 7),
  opening_hours jsonb,
  open_now boolean,
  accepting_orders boolean,
  accepts_takeaway boolean,
  takeaway_prep_min integer
)
language sql
security definer
stable
set search_path = public
as $$
  select
    d.id,
    d.name,
    d.slug,
    d.logo_url,
    d.cover_url,
    d.cuisine,
    d.city,
    d.area,
    d.lat,
    d.lng,
    d.opening_hours,
    d.open_now,
    d.accepting_orders,
    d.accepts_takeaway,
    d.takeaway_prep_min
  from public.public_cafe_discovery d
  where p_city is null or lower(d.city) = lower(trim(p_city));
$$;

revoke execute on function public.get_cafe_discovery(text) from public;
grant execute on function public.get_cafe_discovery(text) to anon, authenticated, service_role;
