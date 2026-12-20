-- =====================================================================
-- 00021_geofence_and_staff_confirm.sql
-- Phase 1: Dine-in Geofence, QR Ordering Pause & Staff Confirmation
-- Reuses existing public.restaurants.lat and public.restaurants.lng columns.
-- =====================================================================

-- 1. RESTAURANTS GEOFENCE & QR PAUSE COLUMNS
alter table public.restaurants
  add column if not exists geofence_radius_m integer not null default 120
    check (geofence_radius_m >= 30 and geofence_radius_m <= 500),
  add column if not exists geofence_enabled boolean not null default false,
  add column if not exists qr_ordering_paused boolean not null default false;

-- Guard: geofence can only be enabled when lat and lng are saved
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_restaurants_geofence_requires_coords'
  ) then
    alter table public.restaurants
      add constraint chk_restaurants_geofence_requires_coords
      check (not geofence_enabled or (lat is not null and lng is not null));
  end if;
end $$;

-- 2. ORDERS LOCATION AUDIT & STATUS COLUMNS
-- Do NOT store raw diner coordinates; store only the check result and distance in meters.
alter table public.orders
  add column if not exists location_status text not null default 'not_checked'
    check (location_status in ('verified', 'outside', 'uncertain', 'not_checked')),
  add column if not exists location_distance_m integer
    check (location_distance_m is null or location_distance_m >= 0),
  add column if not exists rejection_reason text;

-- 3. EXTEND ORDERS.STATUS CHECK CONSTRAINT WITH awaiting_confirmation AND pending_payment
do $$
declare
  v_constraint_name text;
begin
  for v_constraint_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'orders'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) like '%status%'
      and pg_get_constraintdef(con.oid) not like '%payment_status%'
      and pg_get_constraintdef(con.oid) not like '%location_status%'
  loop
    execute format('alter table public.orders drop constraint %I', v_constraint_name);
  end loop;
end $$;

alter table public.orders
  add constraint orders_status_check
  check (status in (
    'awaiting_confirmation',
    'pending_payment',
    'pending',
    'accepted',
    'preparing',
    'ready',
    'served',
    'completed',
    'cancelled'
  ));

-- Index for fast lookup of awaiting_confirmation / pending_payment orders per restaurant
create index if not exists idx_orders_restaurant_special_status
  on public.orders(restaurant_id, status, created_at desc)
  where status in ('awaiting_confirmation', 'pending_payment');

-- 4. REFRESH public_restaurants VIEW (strictly omits phone, upi_id, gstin, notes_internal)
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
  plan_status,
  geofence_enabled,
  qr_ordering_paused
from public.restaurants
where plan_status in ('active', 'past_due', 'trialing');

grant select on public.public_restaurants to anon, authenticated;
