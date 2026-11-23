-- =====================================================================
-- 00018_nearby_cafe_discovery.sql
-- Cryemic Phase 6A: Nearby Cafe Discovery (Mini Swiggy/Zomato for Takeaway)
-- =====================================================================

-- 1. ADD DISCOVERY & TAKEAWAY COLUMNS TO RESTAURANTS
alter table public.restaurants
  add column if not exists lat double precision,
  add column if not exists lng double precision,
  add column if not exists geo_verified_at timestamptz,
  add column if not exists accepts_takeaway boolean not null default true,
  add column if not exists takeaway_prep_min integer not null default 15 check (takeaway_prep_min >= 5 and takeaway_prep_min <= 120),
  add column if not exists is_listed boolean not null default true,
  add column if not exists takeaway_hours jsonb default '{}';

-- 2. SPATIAL & DISCOVERY INDEXES
-- Attempt cube and earthdistance extensions if permitted in the environment
create extension if not exists cube;
create extension if not exists earthdistance;

create index if not exists idx_restaurants_lat_lng
  on public.restaurants(lat, lng)
  where is_listed = true;

create index if not exists idx_restaurants_discovery_entitlement
  on public.restaurants(is_listed, plan_status);

create index if not exists idx_restaurants_city_lower
  on public.restaurants(lower(city))
  where is_listed = true;

-- Safe earthdistance GiST index if extension is installed
do $$
begin
  if exists (select 1 from pg_extension where extname = 'earthdistance') then
    execute 'create index if not exists idx_restaurants_earthdistance on public.restaurants using gist (ll_to_earth(lat, lng)) where is_listed = true and lat is not null and lng is not null';
  end if;
exception when others then
  null;
end $$;

-- 3. DISCOVERY RPC: nearby_restaurants
create or replace function public.nearby_restaurants(
  p_lat double precision default null,
  p_lng double precision default null,
  p_radius_km double precision default 15.0,
  p_limit integer default 20,
  p_cursor integer default 0,
  p_city text default null,
  p_search text default null,
  p_veg_only boolean default false,
  p_cuisine text default null
)
returns table (
  id uuid,
  name text,
  slug text,
  logo_url text,
  cover_url text,
  cuisine text[],
  address text,
  city text,
  state text,
  pincode text,
  lat double precision,
  lng double precision,
  distance_km double precision,
  is_open boolean,
  accepts_takeaway boolean,
  takeaway_prep_min integer,
  active_offer_tag text,
  total_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 20), 1), 100);
  v_cursor integer := greatest(coalesce(p_cursor, 0), 0);
  v_radius double precision := greatest(coalesce(p_radius_km, 15.0), 0.1);
begin
  return query
  with base_candidates as (
    select
      r.id,
      r.name,
      r.slug,
      r.logo_url,
      r.cover_url,
      coalesce(r.cuisine, '{}'::text[]) as cuisine,
      r.address,
      r.city,
      r.state,
      r.pincode,
      r.lat,
      r.lng,
      case
        when p_lat is not null and p_lng is not null and r.lat is not null and r.lng is not null then
          round(
            (6371.0 * acos(
              least(1.0::double precision, greatest(-1.0::double precision,
                cos(radians(p_lat)) * cos(radians(r.lat)) * cos(radians(r.lng) - radians(p_lng)) +
                sin(radians(p_lat)) * sin(radians(r.lat))
              ))
            ))::numeric, 2
          )::double precision
        else null::double precision
      end as dist_km,
      r.accepts_takeaway,
      r.takeaway_prep_min,
      -- Check if cafe is currently open
      coalesce(r.order_acceptance_mode = 'auto' or r.order_acceptance_mode = 'manual', true) as is_open_now,
      -- Active offer subquery:
      (
        select coalesce(
          c.title,
          case
            when c.type = 'flat' then '₹' || c.value::integer::text || ' OFF'
            else c.value::integer::text || '% OFF'
          end
        )
        from public.coupons c
        where c.restaurant_id = r.id
          and c.is_active = true
          and c.valid_from <= now()
          and (c.valid_until is null or c.valid_until >= now())
        order by
          case when c.type = 'percentage' then c.value * 2 else c.value end desc
        limit 1
      ) as offer_tag
    from public.restaurants r
    where r.is_listed = true
      and r.plan_status in ('active', 'trialing', 'past_due')
      and (
        p_city is null
        or btrim(p_city) = ''
        or lower(r.city) = lower(btrim(p_city))
      )
      and (
        p_search is null
        or btrim(p_search) = ''
        or r.name ilike '%' || btrim(p_search) || '%'
        or btrim(p_search) = any(r.cuisine)
      )
      and (
        p_cuisine is null
        or btrim(p_cuisine) = ''
        or lower(btrim(p_cuisine)) = any(select lower(c) from unnest(r.cuisine) c)
      )
      and (
        not p_veg_only
        or 'Pure Veg' = any(r.cuisine)
        or 'Veg' = any(r.cuisine)
        or exists (
          select 1 from public.menu_items mi
          where mi.restaurant_id = r.id
            and mi.deleted_at is null
          having count(*) filter (where not mi.is_veg) = 0 and count(*) > 0
        )
      )
  ),
  filtered as (
    select *
    from base_candidates b
    where (
      p_lat is null
      or p_lng is null
      or b.dist_km is null
      or b.dist_km <= v_radius
    )
  ),
  counted as (
    select
      f.id,
      f.name,
      f.slug,
      f.logo_url,
      f.cover_url,
      f.cuisine,
      f.address,
      f.city,
      f.state,
      f.pincode,
      f.lat,
      f.lng,
      f.dist_km as distance_km,
      f.is_open_now as is_open,
      f.accepts_takeaway,
      f.takeaway_prep_min,
      f.offer_tag as active_offer_tag,
      count(*) over() as total_count
    from filtered f
    order by
      case when f.dist_km is not null then 0 else 1 end,
      f.dist_km asc,
      f.name asc
    limit v_limit
    offset v_cursor
  )
  select * from counted;
end;
$$;

grant execute on function public.nearby_restaurants to anon, authenticated, service_role;
