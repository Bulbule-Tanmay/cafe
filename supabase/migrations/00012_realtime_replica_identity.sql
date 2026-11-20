-- Migration 00012: Ensure REPLICA IDENTITY FULL for Supabase Realtime
-- Enables PostgreSQL logical replication to include all column values on UPDATE / DELETE,
-- which is required for row-level security policy checks and column filters (restaurant_id) in Supabase Realtime.

alter table public.orders replica identity full;
alter table public.order_items replica identity full;
alter table public.call_waiter_requests replica identity full;

-- Ensure tables are registered in the supabase_realtime publication
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'order_items'
  ) then
    alter publication supabase_realtime add table public.order_items;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'call_waiter_requests'
  ) then
    alter publication supabase_realtime add table public.call_waiter_requests;
  end if;
end $$;
