-- =====================================================================
-- 00019_takeaway_ordering.sql
-- Cryemic Phase 6B: Takeaway Ordering (Pay at Pickup)
-- =====================================================================

-- 1. ADD TAKEAWAY COLUMNS TO ORDERS TABLE
alter table public.orders
  add column if not exists pickup_code text check (pickup_code is null or pickup_code ~ '^[0-9]{4}$'),
  add column if not exists pickup_estimated_at timestamptz,
  add column if not exists cancellation_deadline timestamptz,
  add column if not exists is_no_show boolean not null default false,
  add column if not exists no_show_at timestamptz;

create index if not exists idx_orders_pickup_code
  on public.orders(restaurant_id, pickup_code)
  where pickup_code is not null;

create index if not exists idx_orders_takeaway_status
  on public.orders(restaurant_id, order_type, status, created_at);

-- 2. BLOCKED CUSTOMERS TABLE (Abuse & No-Show Protection)
create table if not exists public.blocked_customers (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  phone text not null,
  reason text,
  blocked_at timestamptz not null default now(),
  blocked_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint uq_restaurant_blocked_phone unique (restaurant_id, phone)
);

create index if not exists idx_blocked_customers_lookup
  on public.blocked_customers(restaurant_id, phone);

alter table public.blocked_customers enable row level security;

create policy "Staff can manage blocked customers for their restaurant"
  on public.blocked_customers for all
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.blocked_customers.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 3. DINER OTPS TABLE (Online Wallet Redemption Verification)
create table if not exists public.diner_otps (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  code text not null,
  expires_at timestamptz not null,
  verified_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_diner_otps_lookup
  on public.diner_otps(phone, expires_at);

alter table public.diner_otps enable row level security;

create policy "Service role and secure RPCs manage diner otps"
  on public.diner_otps for all
  using (true)
  with check (true);

-- 4. UPDATE ATOMIC ORDER PLACEMENT RPC (place_order) FOR TAKEAWAY
create or replace function public.place_order(
  p_restaurant_id uuid,
  p_table_id uuid default null,
  p_source text default 'qr',
  p_order_type text default 'dine_in',
  p_customer_name text default null,
  p_customer_phone text default null,
  p_note text default null,
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_restaurant record;
  v_table record;
  v_cart_item jsonb;
  v_item record;
  v_group record;
  v_mod record;
  v_mod_ids jsonb;
  v_mod_count integer;
  v_item_mods_price numeric(10,2);
  v_item_mods_snapshot jsonb;

  v_raw_subtotal numeric(10,2) := 0;
  v_base_subtotal numeric(10,2) := 0;
  v_gst_amt numeric(10,2) := 0;
  v_unrounded_total numeric(10,2) := 0;
  v_grand_total numeric(10,2) := 0;
  v_round_off numeric(10,2) := 0;

  v_order_no text;
  v_initial_status text;
  v_order_id uuid;
  v_public_token uuid;

  -- Takeaway specific fields
  v_pickup_code text := null;
  v_pickup_estimated_at timestamptz := null;
  v_cancellation_deadline timestamptz := null;
  v_open_takeaway_count integer := 0;
  v_clean_phone text;
begin
  -- 1. Verify restaurant & subscription status
  select * into v_restaurant
  from public.restaurants
  where id = p_restaurant_id;

  if not found then
    raise exception 'Restaurant not found.';
  end if;

  if v_restaurant.plan_status not in ('active', 'trialing', 'past_due') then
    raise exception 'Ordering is unavailable. Restaurant setup or subscription is pending.';
  end if;

  -- 2. Takeaway vs Dine-In validation
  if p_order_type = 'takeaway' then
    -- Check if cafe is currently accepting takeaway
    if not coalesce(v_restaurant.accepts_takeaway, true) then
      raise exception 'Takeaway orders are temporarily paused at this cafe.';
    end if;

    -- Phone number is strictly mandatory for takeaway orders
    v_clean_phone := regexp_replace(coalesce(p_customer_phone, ''), '\D', '', 'g');
    if length(v_clean_phone) < 10 then
      raise exception 'A valid 10-digit mobile number is required for takeaway orders.';
    end if;

    -- Check if customer phone is blocked by cafe owner
    if exists (
      select 1 from public.blocked_customers bc
      where bc.restaurant_id = p_restaurant_id
        and bc.phone = trim(p_customer_phone)
    ) then
      raise exception 'Unable to place order. Please contact cafe staff directly.';
    end if;

    -- Anti-abuse rate limit: Max 2 active open takeaway orders per phone
    select count(*) into v_open_takeaway_count
    from public.orders o
    where o.restaurant_id = p_restaurant_id
      and o.customer_phone = trim(p_customer_phone)
      and o.order_type = 'takeaway'
      and o.status in ('pending', 'accepted', 'preparing', 'ready');

    if v_open_takeaway_count >= 2 then
      raise exception 'You already have open takeaway orders in progress. Please collect your pending order before placing a new one.';
    end if;

    -- Generate random 4-digit pickup code
    v_pickup_code := lpad((floor(random() * 9000) + 1000)::text, 4, '0');
    -- Calculate estimated pickup time
    v_pickup_estimated_at := now() + (coalesce(v_restaurant.takeaway_prep_min, 15) || ' minutes')::interval;
    -- Set 2-minute cancellation window
    v_cancellation_deadline := now() + interval '2 minutes';

  elsif p_order_type = 'dine_in' then
    if p_table_id is null then
      raise exception 'A valid table is required for dine-in orders.';
    end if;

    select * into v_table
    from public.dining_tables
    where id = p_table_id and restaurant_id = p_restaurant_id and is_active = true;

    if not found then
      raise exception 'Table not found or is currently inactive.';
    end if;
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  -- 3. Validate items and modifier group rules
  for v_cart_item in select * from jsonb_array_elements(p_items) loop
    select * into v_item
    from public.menu_items
    where id = (v_cart_item->>'menu_item_id')::uuid
      and restaurant_id = p_restaurant_id
      and deleted_at is null;

    if not found then
      raise exception 'One or more items are no longer available on the menu.';
    end if;

    if not v_item.is_available then
      raise exception 'Item "%" is currently out of stock (86''d).', v_item.name;
    end if;

    v_mod_ids := coalesce(v_cart_item->'modifier_ids', '[]'::jsonb);

    -- Enforce modifier group rules attached to this item
    for v_group in
      select mg.id, mg.name, mg.required, mg.min_select, mg.max_select
      from public.modifier_groups mg
      join public.menu_item_modifier_groups mimg on mimg.group_id = mg.id
      where mimg.item_id = v_item.id
    loop
      select count(*) into v_mod_count
      from public.modifiers m
      where m.group_id = v_group.id
        and m.id::text in (select jsonb_array_elements_text(v_mod_ids));

      if (v_group.required or v_group.min_select > 0) and v_mod_count < greatest(v_group.min_select, case when v_group.required then 1 else 0 end) then
        raise exception 'Please select required option for group "%" on item "%".', v_group.name, v_item.name;
      end if;

      if v_group.max_select > 0 and v_mod_count > v_group.max_select then
        raise exception 'You can select at most % option(s) for "%" on item "%".', v_group.max_select, v_group.name, v_item.name;
      end if;
    end loop;

    -- Calculate modifiers price
    v_item_mods_price := 0;
    for v_mod in
      select m.name, m.extra_price
      from public.modifiers m
      where m.id::text in (select jsonb_array_elements_text(v_mod_ids))
    loop
      v_item_mods_price := v_item_mods_price + v_mod.extra_price;
    end loop;

    v_raw_subtotal := v_raw_subtotal + round((v_item.price + v_item_mods_price) * (v_cart_item->>'qty')::integer, 2);
  end loop;

  -- 4. Calculate Bill Total & Taxes
  if v_restaurant.gst_enabled and v_restaurant.prices_include_gst and coalesce(v_restaurant.gst_rate, 5) > 0 then
    v_base_subtotal := round(v_raw_subtotal / (1 + (v_restaurant.gst_rate / 100)), 2);
  else
    v_base_subtotal := v_raw_subtotal;
  end if;

  if v_restaurant.gst_enabled and coalesce(v_restaurant.gst_rate, 0) > 0 then
    v_gst_amt := round((v_base_subtotal * v_restaurant.gst_rate) / 100, 2);
  else
    v_gst_amt := 0;
  end if;

  v_unrounded_total := v_base_subtotal + v_gst_amt;
  v_grand_total := round(v_unrounded_total);
  v_round_off := round(v_grand_total - v_unrounded_total, 2);

  -- 5. Generate daily order number
  v_order_no := public.next_daily_order_no(p_restaurant_id);

  if p_source = 'staff' then
    v_initial_status := 'preparing';
  else
    v_initial_status := case when v_restaurant.order_acceptance_mode = 'auto' then 'preparing' else 'pending' end;
  end if;

  -- 6. Insert Order
  insert into public.orders (
    restaurant_id,
    table_id,
    order_no,
    source,
    order_type,
    status,
    customer_name,
    customer_phone,
    note,
    subtotal,
    tax_total,
    discount_total,
    round_off,
    grand_total,
    payment_status,
    accepted_at,
    order_date_ist,
    pickup_code,
    pickup_estimated_at,
    cancellation_deadline
  ) values (
    p_restaurant_id,
    p_table_id,
    v_order_no,
    p_source,
    p_order_type,
    v_initial_status,
    nullif(trim(p_customer_name), ''),
    nullif(trim(p_customer_phone), ''),
    nullif(trim(p_note), ''),
    v_base_subtotal,
    v_gst_amt,
    0,
    v_round_off,
    v_grand_total,
    'unpaid',
    case when v_initial_status = 'preparing' then now() else null end,
    (now() at time zone 'Asia/Kolkata')::date,
    v_pickup_code,
    v_pickup_estimated_at,
    v_cancellation_deadline
  ) returning id, public_token into v_order_id, v_public_token;

  -- 7. Insert Order Items
  for v_cart_item in select * from jsonb_array_elements(p_items) loop
    select * into v_item
    from public.menu_items
    where id = (v_cart_item->>'menu_item_id')::uuid;

    v_mod_ids := coalesce(v_cart_item->'modifier_ids', '[]'::jsonb);

    select coalesce(jsonb_agg(jsonb_build_object(
      'group_name', mg.name,
      'name', m.name,
      'extra_price', m.extra_price
    )), '[]'::jsonb) into v_item_mods_snapshot
    from public.modifiers m
    join public.modifier_groups mg on mg.id = m.group_id
    where m.id::text in (select jsonb_array_elements_text(v_mod_ids));

    insert into public.order_items (
      order_id,
      menu_item_id,
      name_snapshot,
      price_snapshot,
      qty,
      modifiers_snapshot,
      item_note,
      status
    ) values (
      v_order_id,
      v_item.id,
      v_item.name,
      v_item.price,
      (v_cart_item->>'qty')::integer,
      v_item_mods_snapshot,
      nullif(trim(v_cart_item->>'item_note'), ''),
      'pending'
    );
  end loop;

  -- 8. Customer CRM upsert
  if p_customer_phone is not null and length(trim(p_customer_phone)) >= 10 then
    insert into public.customers (
      restaurant_id,
      phone,
      name,
      visits,
      total_spent,
      last_visit
    ) values (
      p_restaurant_id,
      trim(p_customer_phone),
      nullif(trim(p_customer_name), ''),
      1,
      0,
      now()
    )
    on conflict (restaurant_id, phone)
    do update set
      last_visit = now(),
      name = coalesce(excluded.name, public.customers.name);
  end if;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_no', v_order_no,
    'public_token', v_public_token,
    'grand_total', v_grand_total,
    'status', v_initial_status,
    'order_type', p_order_type,
    'pickup_code', v_pickup_code,
    'pickup_estimated_at', v_pickup_estimated_at,
    'cancellation_deadline', v_cancellation_deadline
  );
end;
$$;

-- 5. CANCEL TAKEAWAY ORDER RPC (Diner Self-Cancellation within 2-min window)
create or replace function public.cancel_takeaway_order(
  p_public_token uuid,
  p_reason text default 'Customer cancelled takeaway order'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
begin
  select * into v_order
  from public.orders
  where public_token = p_public_token;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_order.order_type != 'takeaway' then
    raise exception 'Only takeaway orders can be cancelled online.';
  end if;

  if v_order.status in ('completed', 'served', 'cancelled') then
    raise exception 'Order is already % and cannot be cancelled.', v_order.status;
  end if;

  -- Check cancellation deadline (2 minutes)
  if v_order.cancellation_deadline is not null and now() > v_order.cancellation_deadline then
    raise exception 'Cancellation window (2 minutes) has expired. The kitchen may have already started preparation.';
  end if;

  -- Update order status to cancelled
  update public.orders
  set
    status = 'cancelled',
    rejection_reason = coalesce(p_reason, 'Cancelled by customer within 2-minute window'),
    updated_at = now()
  where id = v_order.id;

  return jsonb_build_object(
    'success', true,
    'order_id', v_order.id,
    'status', 'cancelled'
  );
end;
$$;

-- 6. MARK NO-SHOW RPC (Staff action for uncollected orders)
create or replace function public.mark_order_no_show(
  p_order_id uuid,
  p_reason text default 'Customer did not pick up order'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
begin
  select * into v_order
  from public.orders
  where id = p_order_id;

  if not found then
    raise exception 'Order not found.';
  end if;

  update public.orders
  set
    is_no_show = true,
    no_show_at = now(),
    status = case when status in ('completed', 'served') then status else 'cancelled' end,
    rejection_reason = p_reason,
    updated_at = now()
  where id = p_order_id;

  return jsonb_build_object(
    'success', true,
    'order_id', p_order_id,
    'is_no_show', true
  );
end;
$$;

grant execute on function public.place_order(uuid, uuid, text, text, text, text, text, jsonb) to anon, authenticated, service_role;
grant execute on function public.cancel_takeaway_order(uuid, text) to anon, authenticated, service_role;
grant execute on function public.mark_order_no_show(uuid, text) to anon, authenticated, service_role;
