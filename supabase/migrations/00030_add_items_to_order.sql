-- Migration 00030: add items to (and remove items from) an existing unpaid order.
-- Run this BEFORE deploying the app code, which reads orders.addon_since.

-- Items created at or after this moment are shown as NEW while the kitchen works on them.
alter table public.orders add column if not exists addon_since timestamptz;
-- One id per "add" tap, so a retry or double tap cannot add the same food twice.
alter table public.order_items add column if not exists add_request_id uuid;
create index if not exists idx_order_items_add_request
  on public.order_items (order_id, add_request_id) where add_request_id is not null;

-- Recalculate stored totals from the order's items, keeping any discount already on the order.
create or replace function public.recalc_order_totals(p_order_id uuid)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_restaurant record;
  v_raw numeric(10,2);
  v_base numeric(10,2);
  v_tax numeric(10,2) := 0;
  v_due numeric(10,2);
  v_grand numeric(10,2);
begin
  select * into v_order from public.orders where id = p_order_id;
  select * into v_restaurant from public.restaurants where id = v_order.restaurant_id;

  select coalesce(sum(round((oi.price_snapshot + coalesce((
      select sum((m->>'extra_price')::numeric)
      from jsonb_array_elements(oi.modifiers_snapshot) m
    ), 0)) * oi.qty, 2)), 0)
  into v_raw
  from public.order_items oi
  where oi.order_id = p_order_id;

  if v_restaurant.gst_enabled and v_restaurant.prices_include_gst and coalesce(v_restaurant.gst_rate, 5) > 0 then
    v_base := round(v_raw / (1 + (v_restaurant.gst_rate / 100)), 2);
  else
    v_base := v_raw;
  end if;

  if v_restaurant.gst_enabled and coalesce(v_restaurant.gst_rate, 0) > 0 then
    v_tax := round((v_base * v_restaurant.gst_rate) / 100, 2);
  end if;

  v_due := greatest(v_base + v_tax - coalesce(v_order.discount_total, 0), 0);
  v_grand := round(v_due);

  update public.orders
  set subtotal = v_base,
      tax_total = v_tax,
      round_off = v_grand - v_due,
      grand_total = v_grand
  where id = p_order_id;

  return v_grand;
end;
$$;

create or replace function public.add_order_items(
  p_restaurant_id uuid,
  p_order_id uuid,
  p_items jsonb,
  p_request_id uuid,
  p_by_customer boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_restaurant record;
  v_cart_item jsonb;
  v_item record;
  v_group record;
  v_mod_ids text[];
  v_mod_count integer;
  v_qty integer;
  v_mods jsonb;
  v_grand numeric(10,2);
begin
  -- Lock the order so billing and other adds wait for this one
  select * into v_order from public.orders
  where id = p_order_id and restaurant_id = p_restaurant_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if exists (select 1 from public.order_items where order_id = p_order_id and add_request_id = p_request_id) then
    return jsonb_build_object('order_id', v_order.id, 'grand_total', v_order.grand_total, 'duplicate', true);
  end if;

  if v_order.payment_status = 'paid' then
    raise exception 'This order is already paid. Please place a new order.';
  end if;
  if v_order.status = 'cancelled' then
    raise exception 'This order was cancelled. Please place a new order.';
  end if;
  if v_order.order_type = 'takeaway' then
    raise exception 'Items cannot be added to takeaway orders.';
  end if;

  select * into v_restaurant from public.restaurants where id = p_restaurant_id;
  if v_restaurant.plan_status not in ('active', 'trialing', 'past_due') then
    raise exception 'Ordering is unavailable right now.';
  end if;

  if p_by_customer then
    -- An old tracking link must not be able to send food to the kitchen
    if v_order.status = 'completed' or v_order.created_at < now() - interval '6 hours' then
      raise exception 'This order is closed. Please place a new order.';
    end if;
    if not exists (select 1 from public.dining_tables where id = v_order.table_id and is_active = true and deleted_at is null) then
      raise exception 'This table is not active for ordering.';
    end if;
    if (select count(distinct add_request_id) from public.order_items
        where order_id = p_order_id and add_request_id is not null
          and created_at > now() - interval '1 minute') >= 3 then
      raise exception 'Too many requests. Please wait a moment.';
    end if;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 40 then
    raise exception 'Choose at least one item.';
  end if;

  for v_cart_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_cart_item->>'qty')::integer;
    if v_qty is null or v_qty not between 1 and 20 then
      raise exception 'Quantity must be between 1 and 20.';
    end if;

    select * into v_item from public.menu_items
    where id = (v_cart_item->>'menu_item_id')::uuid
      and restaurant_id = p_restaurant_id
      and deleted_at is null;

    if not found then
      raise exception 'One or more items are no longer available on the menu.';
    end if;
    if not v_item.is_available then
      raise exception 'Item "%" is currently out of stock.', v_item.name;
    end if;

    select coalesce(array_agg(value), '{}') into v_mod_ids
    from jsonb_array_elements_text(coalesce(v_cart_item->'modifier_ids', '[]'::jsonb));

    for v_group in
      select mg.id, mg.name, mg.required, mg.min_select, mg.max_select
      from public.modifier_groups mg
      join public.menu_item_modifier_groups l on l.group_id = mg.id
      where l.item_id = v_item.id
    loop
      select count(*) into v_mod_count from public.modifiers m
      where m.group_id = v_group.id and m.id::text = any (v_mod_ids);

      if v_mod_count < greatest(v_group.min_select, case when v_group.required then 1 else 0 end) then
        raise exception 'Please select a required option for "%" on "%".', v_group.name, v_item.name;
      end if;
      if v_group.max_select > 0 and v_mod_count > v_group.max_select then
        raise exception 'Too many options selected for "%" on "%".', v_group.name, v_item.name;
      end if;
    end loop;

    -- Only options that belong to this item are accepted
    select coalesce(jsonb_agg(jsonb_build_object(
      'group_name', mg.name, 'name', m.name, 'extra_price', m.extra_price
    )), '[]'::jsonb) into v_mods
    from public.modifiers m
    join public.modifier_groups mg on mg.id = m.group_id
    join public.menu_item_modifier_groups l on l.group_id = mg.id and l.item_id = v_item.id
    where m.id::text = any (v_mod_ids);

    insert into public.order_items (
      order_id, menu_item_id, name_snapshot, price_snapshot, qty,
      modifiers_snapshot, item_note, status, add_request_id
    ) values (
      p_order_id, v_item.id, v_item.name, v_item.price, v_qty,
      v_mods, nullif(left(trim(v_cart_item->>'item_note'), 100), ''), 'pending', p_request_id
    );
  end loop;

  -- A ready or served order goes back to the kitchen
  update public.orders
  set addon_since = case
        when status in ('ready', 'served', 'completed') or addon_since is null then now()
        else addon_since
      end,
      status = case when status in ('ready', 'served', 'completed') then 'preparing' else status end,
      completed_at = null
  where id = p_order_id;

  v_grand := public.recalc_order_totals(p_order_id);

  return jsonb_build_object('order_id', v_order.id, 'grand_total', v_grand, 'duplicate', false);
end;
$$;

-- Removes ONE unit of a line. The last item cannot be removed (cancel the order instead).
create or replace function public.remove_order_item(
  p_restaurant_id uuid,
  p_order_item_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_line record;
  v_grand numeric(10,2);
begin
  select o.* into v_order from public.orders o
  where o.id = (select order_id from public.order_items where id = p_order_item_id)
    and o.restaurant_id = p_restaurant_id
  for update;

  if not found then
    raise exception 'Item not found.';
  end if;
  if v_order.payment_status = 'paid' or v_order.status = 'cancelled' then
    raise exception 'This order can no longer be changed.';
  end if;

  select * into v_line from public.order_items where id = p_order_item_id;
  if not found then
    raise exception 'Item not found.';
  end if;

  if (select coalesce(sum(qty), 0) from public.order_items where order_id = v_order.id) <= 1 then
    raise exception 'This is the only item. Cancel the order instead.';
  end if;

  if v_line.qty > 1 then
    update public.order_items set qty = qty - 1 where id = v_line.id;
  else
    delete from public.order_items where id = v_line.id;
  end if;

  v_grand := public.recalc_order_totals(v_order.id);

  return jsonb_build_object('order_id', v_order.id, 'item_name', v_line.name_snapshot, 'grand_total', v_grand);
end;
$$;

-- Only the server (service role) may call these; the app checks who is asking first.
revoke execute on function public.recalc_order_totals(uuid) from public, anon, authenticated;
revoke execute on function public.add_order_items(uuid, uuid, jsonb, uuid, boolean) from public, anon, authenticated;
revoke execute on function public.remove_order_item(uuid, uuid) from public, anon, authenticated;
grant execute on function public.add_order_items(uuid, uuid, jsonb, uuid, boolean) to service_role;
grant execute on function public.remove_order_item(uuid, uuid) to service_role;
