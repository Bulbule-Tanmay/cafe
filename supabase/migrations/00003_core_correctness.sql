-- =========================================================================
-- CRYEMIC (formerly DineFlow) - MIGRATION 00003: CORE CORRECTNESS
-- Transactions, Atomic Concurrency Counters, Money & Recipe Deductions
-- =========================================================================

-- =========================================================================
-- 1. INDIAN FINANCIAL YEAR HELPER (Asia/Kolkata timezone)
-- Indian FY runs from April 1 to March 31. Example: Nov 2026 -> '2026-27'
-- =========================================================================

create or replace function public.get_current_fiscal_year(p_at timestamptz default now())
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  v_date date := (p_at at time zone 'Asia/Kolkata')::date;
  v_year integer := extract(year from v_date)::integer;
  v_month integer := extract(month from v_date)::integer;
begin
  if v_month >= 4 then
    return v_year::text || '-' || lpad(((v_year + 1) % 100)::text, 2, '0');
  else
    return (v_year - 1)::text || '-' || lpad((v_year % 100)::text, 2, '0');
  end if;
end;
$$;

grant execute on function public.get_current_fiscal_year(timestamptz) to anon, authenticated, service_role;

-- =========================================================================
-- 2. ATOMIC DAILY ORDER NUMBER GENERATION
-- Replaces old count(*)+1 with row-locked atomic increment on order_counters
-- Strictly resets per restaurant per day at midnight IST (Asia/Kolkata).
-- =========================================================================

create or replace function public.next_daily_order_no(p_restaurant_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_next_no integer;
begin
  insert into public.order_counters (restaurant_id, order_date_ist, last_no)
  values (p_restaurant_id, v_today, 1)
  on conflict (restaurant_id, order_date_ist)
  do update set last_no = public.order_counters.last_no + 1
  returning last_no into v_next_no;

  return lpad(v_next_no::text, 4, '0');
end;
$$;

revoke execute on function public.next_daily_order_no(uuid) from public;
grant execute on function public.next_daily_order_no(uuid) to anon, authenticated, service_role;

-- =========================================================================
-- 3. ATOMIC GST INVOICE NUMBER GENERATION
-- Sequential invoice numbers per restaurant per Indian Financial Year.
-- Formats: [PREFIX]/[FY]/[000000], e.g., CM/2026-27/000001
-- =========================================================================

create or replace function public.next_bill_number(
  p_restaurant_id uuid,
  p_prefix text default 'CRY'
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_fy text := public.get_current_fiscal_year(now());
  v_clean_prefix text := coalesce(nullif(regexp_replace(upper(trim(p_prefix)), '[^A-Z0-9]', '', 'g'), ''), 'CRY');
  v_next_no integer;
begin
  insert into public.bill_counters (restaurant_id, fiscal_year, last_no)
  values (p_restaurant_id, v_fy, 1)
  on conflict (restaurant_id, fiscal_year)
  do update set last_no = public.bill_counters.last_no + 1
  returning last_no into v_next_no;

  return v_clean_prefix || '/' || v_fy || '/' || lpad(v_next_no::text, 6, '0');
end;
$$;

revoke execute on function public.next_bill_number(uuid, text) from public;
grant execute on function public.next_bill_number(uuid, text) to authenticated, service_role;

-- =========================================================================
-- 4. ATOMIC STOCK MOVEMENT WITH ACCURATE WASTAGE CLAMPING
-- Prevents read-modify-write races with SELECT FOR UPDATE.
-- Clamps wastage so stock never goes below zero and the recorded qty_change
-- accurately reflects the exact amount deducted from inventory.
-- =========================================================================

create or replace function public.record_stock_movement(
  p_restaurant_id uuid,
  p_inventory_item_id uuid,
  p_type text,
  p_qty numeric,
  p_note text default null,
  p_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item record;
  v_actual_change numeric;
  v_new_qty numeric;
  v_movement_id uuid;
begin
  select id, current_qty, name into v_item
  from public.inventory_items
  where id = p_inventory_item_id and restaurant_id = p_restaurant_id
  for update;

  if not found then
    raise exception 'Inventory item not found or does not belong to restaurant';
  end if;

  if p_type = 'purchase' then
    if p_qty <= 0 then
      raise exception 'Purchase quantity must be greater than zero';
    end if;
    v_actual_change := p_qty;
    v_new_qty := v_item.current_qty + p_qty;
  elsif p_type = 'wastage' then
    if p_qty <= 0 then
      raise exception 'Wastage quantity must be greater than zero';
    end if;
    -- Clamp wastage so stock never drops below 0
    if v_item.current_qty <= 0 then
      v_actual_change := 0;
      v_new_qty := 0;
    elsif p_qty > v_item.current_qty then
      v_actual_change := -v_item.current_qty;
      v_new_qty := 0;
    else
      v_actual_change := -p_qty;
      v_new_qty := v_item.current_qty - p_qty;
    end if;
  elsif p_type = 'adjustment' then
    v_new_qty := greatest(v_item.current_qty + p_qty, 0);
    v_actual_change := v_new_qty - v_item.current_qty;
  else
    raise exception 'Invalid stock movement type: %', p_type;
  end if;

  update public.inventory_items
  set current_qty = v_new_qty
  where id = p_inventory_item_id;

  insert into public.stock_movements (
    restaurant_id,
    inventory_item_id,
    type,
    qty_change,
    note,
    created_by
  ) values (
    p_restaurant_id,
    p_inventory_item_id,
    p_type,
    v_actual_change,
    p_note,
    p_user_id
  ) returning id into v_movement_id;

  return jsonb_build_object(
    'movement_id', v_movement_id,
    'new_qty', v_new_qty,
    'actual_change', v_actual_change
  );
end;
$$;

revoke execute on function public.record_stock_movement(uuid, uuid, text, numeric, text, uuid) from public;
grant execute on function public.record_stock_movement(uuid, uuid, text, numeric, text, uuid) to authenticated, service_role;

-- =========================================================================
-- 5. ATOMIC BILL SETTLEMENT TRANSACTION (settle_bill)
-- Executes in a single database transaction:
--   1. Locks order row (FOR UPDATE) and verifies status and payment eligibility
--   2. Verifies restaurant subscription entitlement
--   3. Calculates authoritative totals, GST, and clamps discounts
--   4. Validates payment amount matches grand total
--   5. Generates consecutive GST bill number
--   6. Inserts payment rows
--   7. Auto-deducts inventory raw materials based on recipes table
--   8. Updates customer CRM record atomically
--   9. Marks order as completed and paid
-- =========================================================================

create or replace function public.settle_bill(
  p_order_id uuid,
  p_restaurant_id uuid,
  p_user_id uuid,
  p_discount_type text default 'none',
  p_discount_value numeric default 0,
  p_service_charge_percent numeric default 0,
  p_payments jsonb default '[]'::jsonb,
  p_bill_prefix text default 'CRY'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_restaurant record;
  v_item record;
  v_recipe record;
  v_payment jsonb;

  v_raw_subtotal numeric(10,2) := 0;
  v_base_subtotal numeric(10,2) := 0;
  v_discount_amt numeric(10,2) := 0;
  v_taxable numeric(10,2) := 0;
  v_service_charge numeric(10,2) := 0;
  v_gst_amt numeric(10,2) := 0;
  v_unrounded_total numeric(10,2) := 0;
  v_grand_total numeric(10,2) := 0;
  v_round_off numeric(10,2) := 0;

  v_total_paid numeric(10,2) := 0;
  v_bill_number text;
  v_deduct_qty numeric(10,2);
  v_item_mods_price numeric(10,2);
  v_mod jsonb;
begin
  -- 1. Lock and fetch order
  select * into v_order
  from public.orders
  where id = p_order_id and restaurant_id = p_restaurant_id
  for update;

  if not found then
    raise exception 'Order % not found for restaurant %', p_order_id, p_restaurant_id;
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'Cannot settle a cancelled order.';
  end if;

  if v_order.payment_status = 'paid' and v_order.bill_number is not null then
    raise exception 'Order has already been billed as %.', v_order.bill_number;
  end if;

  -- 2. Verify restaurant plan status & tax settings
  select * into v_restaurant
  from public.restaurants
  where id = p_restaurant_id;

  if not found then
    raise exception 'Restaurant not found.';
  end if;

  if v_restaurant.plan_status not in ('active', 'past_due') then
    raise exception 'Billing is locked. An active subscription is required to settle bills.';
  end if;

  -- 3. Calculate authoritative bill breakdown from order items
  for v_item in
    select id, menu_item_id, price_snapshot, qty, modifiers_snapshot
    from public.order_items
    where order_id = p_order_id
  loop
    v_item_mods_price := 0;
    if v_item.modifiers_snapshot is not null and jsonb_typeof(v_item.modifiers_snapshot) = 'array' then
      for v_mod in select * from jsonb_array_elements(v_item.modifiers_snapshot) loop
        v_item_mods_price := v_item_mods_price + coalesce((v_mod->>'extra_price')::numeric, 0);
      end loop;
    end if;

    v_raw_subtotal := v_raw_subtotal + round((v_item.price_snapshot + v_item_mods_price) * v_item.qty, 2);
  end loop;

  -- Handle inclusive vs exclusive GST
  if v_restaurant.gst_enabled and v_restaurant.prices_include_gst and coalesce(v_restaurant.gst_rate, 5) > 0 then
    v_base_subtotal := round(v_raw_subtotal / (1 + (v_restaurant.gst_rate / 100)), 2);
  else
    v_base_subtotal := v_raw_subtotal;
  end if;

  -- Clamp discount
  if p_discount_type = 'percentage' and p_discount_value > 0 then
    v_discount_amt := round((v_base_subtotal * least(greatest(p_discount_value, 0), 100)) / 100, 2);
  elsif p_discount_type = 'flat' and p_discount_value > 0 then
    v_discount_amt := round(least(greatest(p_discount_value, 0), v_base_subtotal), 2);
  else
    v_discount_amt := 0;
  end if;

  v_taxable := greatest(v_base_subtotal - v_discount_amt, 0);

  -- Service charge
  if p_service_charge_percent > 0 then
    v_service_charge := round((v_taxable * least(greatest(p_service_charge_percent, 0), 30)) / 100, 2);
  else
    v_service_charge := 0;
  end if;

  -- GST calculation
  if v_restaurant.gst_enabled and coalesce(v_restaurant.gst_rate, 0) > 0 then
    v_gst_amt := round(((v_taxable + v_service_charge) * v_restaurant.gst_rate) / 100, 2);
  else
    v_gst_amt := 0;
  end if;

  v_unrounded_total := v_taxable + v_service_charge + v_gst_amt;
  v_grand_total := round(v_unrounded_total);
  v_round_off := round(v_grand_total - v_unrounded_total, 2);

  -- 4. Verify payments match grand total
  for v_payment in select * from jsonb_array_elements(p_payments) loop
    v_total_paid := v_total_paid + coalesce((v_payment->>'amount')::numeric, 0);
  end loop;

  if abs(v_total_paid - v_grand_total) > 0.05 then
    raise exception 'Payment amount (₹%) does not match the bill total (₹%).', v_total_paid, v_grand_total;
  end if;

  -- 5. Generate consecutive sequential bill number
  v_bill_number := public.next_bill_number(p_restaurant_id, p_bill_prefix);

  -- 6. Insert payments
  for v_payment in select * from jsonb_array_elements(p_payments) loop
    insert into public.payments (
      restaurant_id,
      order_id,
      method,
      amount,
      reference,
      received_by
    ) values (
      p_restaurant_id,
      p_order_id,
      v_payment->>'method',
      (v_payment->>'amount')::numeric,
      v_payment->>'reference',
      p_user_id
    );
  end loop;

  -- 7. Deduct inventory ingredients based on recipes
  for v_item in
    select menu_item_id, qty
    from public.order_items
    where order_id = p_order_id and menu_item_id is not null
  loop
    for v_recipe in
      select inventory_item_id, qty_used
      from public.recipes
      where menu_item_id = v_item.menu_item_id
    loop
      v_deduct_qty := round(v_recipe.qty_used * v_item.qty, 2);

      -- Deduct quantity in inventory
      update public.inventory_items
      set current_qty = current_qty - v_deduct_qty
      where id = v_recipe.inventory_item_id and restaurant_id = p_restaurant_id;

      -- Log 'sale' movement
      insert into public.stock_movements (
        restaurant_id,
        inventory_item_id,
        type,
        qty_change,
        note,
        created_by
      ) values (
        p_restaurant_id,
        v_recipe.inventory_item_id,
        'sale',
        -v_deduct_qty,
        'Auto-deducted on Bill ' || v_bill_number || ' (Order #' || v_order.order_no || ')',
        p_user_id
      );
    end loop;
  end loop;

  -- 8. Customer CRM atomic update
  if v_order.customer_phone is not null and length(trim(v_order.customer_phone)) >= 10 then
    insert into public.customers (
      restaurant_id,
      phone,
      name,
      visits,
      total_spent,
      last_visit
    ) values (
      p_restaurant_id,
      trim(v_order.customer_phone),
      v_order.customer_name,
      1,
      v_grand_total,
      now()
    )
    on conflict (restaurant_id, phone)
    do update set
      visits = public.customers.visits + 1,
      total_spent = public.customers.total_spent + v_grand_total,
      last_visit = now(),
      name = coalesce(excluded.name, public.customers.name);
  end if;

  -- 9. Update order to completed and paid
  update public.orders
  set
    status = 'completed',
    payment_status = 'paid',
    subtotal = v_base_subtotal,
    tax_total = v_gst_amt,
    discount_total = v_discount_amt,
    round_off = v_round_off,
    grand_total = v_grand_total,
    bill_number = v_bill_number,
    completed_at = now()
  where id = p_order_id;

  return jsonb_build_object(
    'order_id', p_order_id,
    'bill_number', v_bill_number,
    'subtotal', v_base_subtotal,
    'tax_total', v_gst_amt,
    'discount_total', v_discount_amt,
    'round_off', v_round_off,
    'grand_total', v_grand_total,
    'payment_status', 'paid'
  );
end;
$$;

revoke execute on function public.settle_bill(uuid, uuid, uuid, text, numeric, numeric, jsonb, text) from public;
grant execute on function public.settle_bill(uuid, uuid, uuid, text, numeric, numeric, jsonb, text) to authenticated, service_role;

-- =========================================================================
-- 6. ATOMIC ORDER PLACEMENT TRANSACTION (place_order)
-- Validates menu items, enforces modifier group rules (required, min, max),
-- calculates server-side totals, generates atomic order_no, and creates order
-- and order items in a single transaction.
-- =========================================================================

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
  v_mod_id text;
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
begin
  -- 1. Verify restaurant plan status
  select * into v_restaurant
  from public.restaurants
  where id = p_restaurant_id;

  if not found then
    raise exception 'Restaurant not found.';
  end if;

  if v_restaurant.plan_status not in ('active', 'past_due') then
    raise exception 'Ordering is unavailable. Restaurant setup or subscription is pending.';
  end if;

  -- 2. Verify table if dine_in
  if p_order_type = 'dine_in' then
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
      -- Count how many selected modifiers belong to this group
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
      select m.name, m.extra_price, mg.name as group_name
      from public.modifiers m
      join public.modifier_groups mg on mg.id = m.group_id
      where m.id::text in (select jsonb_array_elements_text(v_mod_ids))
    loop
      v_item_mods_price := v_item_mods_price + v_mod.extra_price;
    end loop;

    v_raw_subtotal := v_raw_subtotal + round((v_item.price + v_item_mods_price) * (v_cart_item->>'qty')::integer, 2);
  end loop;

  -- 4. Calculate Bill Total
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
    order_date_ist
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
    (now() at time zone 'Asia/Kolkata')::date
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

  -- 8. Customer CRM upsert (if phone provided)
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
      0, -- total_spent is updated when bill is settled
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
    'status', v_initial_status
  );
end;
$$;

revoke execute on function public.place_order(uuid, uuid, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(uuid, uuid, text, text, text, text, text, jsonb) to anon, authenticated, service_role;
