-- =====================================================================
-- 00022_spam_protection.sql
-- Phase 2: Rate Limits, Idempotency Keys & Revoke Anon place_order
-- =====================================================================

-- 1. RATE LIMIT EVENTS TABLE (service_role only)
create table if not exists public.rate_limit_events (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_rate_limit_events_key_created
  on public.rate_limit_events (key, created_at desc);

alter table public.rate_limit_events enable row level security;

revoke all on table public.rate_limit_events from anon, authenticated;
grant all on table public.rate_limit_events to service_role;

drop policy if exists "Service role manages rate limit events" on public.rate_limit_events;
create policy "Service role manages rate limit events"
  on public.rate_limit_events for all
  to service_role
  using (true)
  with check (true);

-- 2. ATOMIC RATE LIMIT CHECK RPC
-- Serializes checks per key with pg_advisory_xact_lock to eliminate race conditions.
create or replace function public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window_start timestamptz := now() - make_interval(secs => greatest(p_window_seconds, 1));
  v_count integer;
  v_oldest timestamptz;
  v_retry_after integer := 0;
begin
  if p_key is null or length(trim(p_key)) = 0 then
    raise exception 'Rate limit key is required';
  end if;

  if p_limit is null or p_limit <= 0 then
    return jsonb_build_object('allowed', false, 'count', 0, 'retry_after_seconds', greatest(p_window_seconds, 1));
  end if;

  perform pg_advisory_xact_lock(hashtext(p_key));

  select count(*)::integer, min(created_at)
  into v_count, v_oldest
  from public.rate_limit_events
  where key = p_key
    and created_at >= v_window_start;

  if v_count >= p_limit then
    if v_oldest is not null then
      v_retry_after := greatest(1, ceil(extract(epoch from (v_oldest + make_interval(secs => p_window_seconds) - now())))::integer);
    else
      v_retry_after := greatest(1, p_window_seconds);
    end if;

    return jsonb_build_object(
      'allowed', false,
      'count', v_count,
      'retry_after_seconds', v_retry_after
    );
  end if;

  insert into public.rate_limit_events (key, created_at)
  values (p_key, now());

  return jsonb_build_object(
    'allowed', true,
    'count', v_count + 1,
    'retry_after_seconds', 0
  );
end;
$$;

revoke execute on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

-- 3. IDEMPOTENCY KEY ON ORDERS (prevents double-taps & replays)
alter table public.orders
  add column if not exists idempotency_key text;

create unique index if not exists uq_orders_restaurant_idempotency
  on public.orders (restaurant_id, idempotency_key)
  where idempotency_key is not null;

-- 4. REVOKE ANON EXECUTE ON place_order
-- Prevents scripts from bypassing Server Action Turnstile, geofence, and rate limits
-- via direct Supabase REST RPC calls.
-- placeOrderAction uses createAdminClient() (service_role); createStaffOrderAction uses authenticated.
revoke execute on function public.place_order(uuid, uuid, text, text, text, text, text, jsonb) from public, anon;
grant execute on function public.place_order(uuid, uuid, text, text, text, text, text, jsonb) to authenticated, service_role;
