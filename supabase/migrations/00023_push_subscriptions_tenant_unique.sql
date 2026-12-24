-- =====================================================================
-- 00023_push_subscriptions_tenant_unique.sql
-- Scope push_subscriptions uniqueness per restaurant so one cafe never
-- overwrites another cafe's subscription on the shared diner origin.
-- =====================================================================

do $$
declare
  v_constraint_name text;
begin
  -- Drop any existing single-column UNIQUE constraint on push_subscriptions(endpoint)
  for v_constraint_name in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    join pg_attribute a on a.attrelid = t.oid and a.attnum = any(c.conkey)
    where n.nspname = 'public'
      and t.relname = 'push_subscriptions'
      and c.contype = 'u'
      and array_length(c.conkey, 1) = 1
      and a.attname = 'endpoint'
  loop
    execute format('alter table public.push_subscriptions drop constraint %I', v_constraint_name);
  end loop;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'push_subscriptions'
      and c.conname = 'uq_push_subscriptions_restaurant_endpoint'
  ) then
    alter table public.push_subscriptions
      add constraint uq_push_subscriptions_restaurant_endpoint
      unique (restaurant_id, endpoint);
  end if;
end $$;
