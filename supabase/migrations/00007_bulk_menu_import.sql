-- =====================================================================
-- 00007_bulk_menu_import.sql
-- Cryemic Phase 1: AI-Assisted Bulk Menu Import
-- =====================================================================

-- 1. MENU IMPORT LOGS TABLE
create table if not exists public.menu_import_logs (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  imported_by uuid references auth.users(id) on delete set null,
  mode text not null check (mode in ('add_only_new', 'update_prices', 'skip')),
  items_created integer not null default 0,
  items_updated integer not null default 0,
  items_skipped integer not null default 0,
  categories_created integer not null default 0,
  raw_payload_preview text,
  created_at timestamptz not null default now()
);

-- Index for tenant lookups
create index if not exists idx_menu_import_logs_restaurant 
  on public.menu_import_logs(restaurant_id, created_at desc);

-- RLS
alter table public.menu_import_logs enable row level security;

create policy "Staff can view import logs for their restaurant"
  on public.menu_import_logs for select
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.menu_import_logs.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 2. ATOMIC BULK MENU IMPORT RPC
create or replace function public.bulk_import_menu(
  p_restaurant_id uuid,
  p_user_id uuid,
  p_mode text,
  p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_staff boolean := false;
  v_category_record jsonb;
  v_item_record jsonb;
  v_mod_group_record jsonb;
  v_mod_record jsonb;

  v_category_id uuid;
  v_category_name text;
  v_category_sort integer := 0;
  v_item_id uuid;
  v_item_name text;
  v_item_price numeric(10,2);
  v_item_desc text;
  v_item_is_veg boolean;
  v_item_sort integer := 0;

  v_mod_group_id uuid;
  v_mod_group_name text;
  v_mod_required boolean;
  v_mod_min integer;
  v_mod_max integer;

  v_mod_name text;
  v_mod_price numeric(10,2);

  v_categories_created integer := 0;
  v_items_created integer := 0;
  v_items_updated integer := 0;
  v_items_skipped integer := 0;

  v_existing_item_id uuid;
  v_existing_cat_id uuid;
  v_max_cat_sort integer := 0;
  v_max_item_sort integer := 0;
begin
  -- 1. Authorization check: must be owner, manager, or super_admin
  select exists (
    select 1 from public.memberships
    where user_id = p_user_id
      and (
        (restaurant_id = p_restaurant_id and role in ('owner', 'manager') and is_active = true)
        or (role = 'super_admin' and is_active = true)
      )
  ) into v_is_staff;

  if not v_is_staff then
    raise exception 'Unauthorized: User does not have manager/owner permissions for this restaurant.';
  end if;

  if p_mode not in ('add_only_new', 'update_prices', 'skip') then
    raise exception 'Invalid import mode: %', p_mode;
  end if;

  -- Get current max sort orders
  select coalesce(max(sort_order), 0) into v_max_cat_sort
  from public.categories
  where restaurant_id = p_restaurant_id;

  select coalesce(max(sort_order), 0) into v_max_item_sort
  from public.menu_items
  where restaurant_id = p_restaurant_id;

  -- 2. Process Categories and Items
  for v_category_record in select * from jsonb_array_elements(p_payload->'categories') loop
    v_category_name := trim(v_category_record->>'name');
    if v_category_name is null or length(v_category_name) = 0 then
      continue;
    end if;

    -- Find or create category (case-insensitive name match)
    select id into v_existing_cat_id
    from public.categories
    where restaurant_id = p_restaurant_id
      and lower(trim(name)) = lower(v_category_name)
    limit 1;

    if v_existing_cat_id is not null then
      v_category_id := v_existing_cat_id;
    else
      v_max_cat_sort := v_max_cat_sort + 10;
      insert into public.categories (
        restaurant_id,
        name,
        sort_order,
        is_active
      ) values (
        p_restaurant_id,
        v_category_name,
        v_max_cat_sort,
        true
      )
      returning id into v_category_id;

      v_categories_created := v_categories_created + 1;
    end if;

    -- Process items within category
    for v_item_record in select * from jsonb_array_elements(v_category_record->'items') loop
      v_item_name := trim(v_item_record->>'name');
      if v_item_name is null or length(v_item_name) = 0 then
        continue;
      end if;

      v_item_price := coalesce((v_item_record->>'price')::numeric, 0);
      v_item_desc := nullif(trim(v_item_record->>'description'), '');
      v_item_is_veg := coalesce((v_item_record->>'is_veg')::boolean, true);

      -- Check for existing active item under this category (case-insensitive)
      select id into v_existing_item_id
      from public.menu_items
      where restaurant_id = p_restaurant_id
        and category_id = v_category_id
        and lower(trim(name)) = lower(v_item_name)
        and deleted_at is null
      limit 1;

      if v_existing_item_id is not null then
        if p_mode = 'update_prices' then
          update public.menu_items
          set price = v_item_price,
              description = coalesce(v_item_desc, description),
              is_veg = coalesce(v_item_is_veg, is_veg),
              updated_at = now()
          where id = v_existing_item_id;

          v_items_updated := v_items_updated + 1;
          v_item_id := v_existing_item_id;
        elsif p_mode = 'skip' then
          v_items_skipped := v_items_skipped + 1;
          continue;
        else
          -- add_only_new: Skip existing item without updating
          v_items_skipped := v_items_skipped + 1;
          continue;
        end if;
      else
        v_max_item_sort := v_max_item_sort + 10;
        insert into public.menu_items (
          restaurant_id,
          category_id,
          name,
          description,
          price,
          is_veg,
          is_available,
          sort_order
        ) values (
          p_restaurant_id,
          v_category_id,
          v_item_name,
          v_item_desc,
          v_item_price,
          v_item_is_veg,
          true,
          v_max_item_sort
        )
        returning id into v_item_id;

        v_items_created := v_items_created + 1;
      end if;

      -- Process Modifier Groups for new or updated items
      if v_item_record ? 'modifier_groups' and jsonb_typeof(v_item_record->'modifier_groups') = 'array' then
        for v_mod_group_record in select * from jsonb_array_elements(v_item_record->'modifier_groups') loop
          v_mod_group_name := trim(v_mod_group_record->>'name');
          if v_mod_group_name is null or length(v_mod_group_name) = 0 then
            continue;
          end if;

          v_mod_required := coalesce((v_mod_group_record->>'required')::boolean, false);
          v_mod_min := coalesce((v_mod_group_record->>'min')::integer, (v_mod_group_record->>'min_select')::integer, 0);
          v_mod_max := coalesce((v_mod_group_record->>'max')::integer, (v_mod_group_record->>'max_select')::integer, 1);

          -- Find or create modifier group for restaurant
          select id into v_mod_group_id
          from public.modifier_groups
          where restaurant_id = p_restaurant_id
            and lower(trim(name)) = lower(v_mod_group_name)
          limit 1;

          if v_mod_group_id is null then
            insert into public.modifier_groups (
              restaurant_id,
              name,
              required,
              min_select,
              max_select
            ) values (
              p_restaurant_id,
              v_mod_group_name,
              v_mod_required,
              v_mod_min,
              v_mod_max
            )
            returning id into v_mod_group_id;
          end if;

          -- Link modifier group to item if not already linked
          insert into public.menu_item_modifier_groups (item_id, group_id)
          values (v_item_id, v_mod_group_id)
          on conflict do nothing;

          -- Process modifiers / options inside this group
          if (v_mod_group_record ? 'options' and jsonb_typeof(v_mod_group_record->'options') = 'array') or
             (v_mod_group_record ? 'modifiers' and jsonb_typeof(v_mod_group_record->'modifiers') = 'array') then
            
            for v_mod_record in select * from jsonb_array_elements(
              coalesce(v_mod_group_record->'options', v_mod_group_record->'modifiers')
            ) loop
              v_mod_name := trim(v_mod_record->>'name');
              if v_mod_name is null or length(v_mod_name) = 0 then
                continue;
              end if;

              v_mod_price := coalesce(
                (v_mod_record->>'price_delta')::numeric,
                (v_mod_record->>'extra_price')::numeric,
                0
              );

              -- Insert modifier into group if not already present
              insert into public.modifiers (group_id, name, extra_price)
              select v_mod_group_id, v_mod_name, v_mod_price
              where not exists (
                select 1 from public.modifiers
                where group_id = v_mod_group_id
                  and lower(trim(name)) = lower(v_mod_name)
              );
            end loop;
          end if;
        end loop;
      end if;

    end loop; -- end items loop
  end loop; -- end categories loop

  -- 3. Record import log
  insert into public.menu_import_logs (
    restaurant_id,
    imported_by,
    mode,
    items_created,
    items_updated,
    items_skipped,
    categories_created,
    raw_payload_preview
  ) values (
    p_restaurant_id,
    p_user_id,
    p_mode,
    v_items_created,
    v_items_updated,
    v_items_skipped,
    v_categories_created,
    left(p_payload::text, 2000)
  );

  -- 4. Record audit log
  insert into public.audit_log (
    restaurant_id,
    user_id,
    action,
    entity,
    entity_id,
    meta
  ) values (
    p_restaurant_id,
    p_user_id,
    'menu.bulk_import',
    'restaurants',
    p_restaurant_id,
    jsonb_build_object(
      'mode', p_mode,
      'categories_created', v_categories_created,
      'items_created', v_items_created,
      'items_updated', v_items_updated,
      'items_skipped', v_items_skipped
    )
  );

  return jsonb_build_object(
    'categories_created', v_categories_created,
    'items_created', v_items_created,
    'items_updated', v_items_updated,
    'items_skipped', v_items_skipped
  );
end;
$$;
