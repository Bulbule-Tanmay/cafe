-- =====================================================================
-- 00026_push_engine_and_unique_clicks.sql
-- Phase 3 & 4 Web Push E2E:
--   1. Atomic recipient claiming (FOR UPDATE SKIP LOCKED + expiring lease)
--   2. Expiring campaign lease so timed-out sends resume within minutes
--   3. One-click-per-recipient tracking (clicked_at + record_recipient_click RPC)
-- =====================================================================

-- 1. Extend campaign_recipients with processing state, lease, attempts, and click timestamp
alter table public.campaign_recipients
  drop constraint if exists campaign_recipients_status_check;

alter table public.campaign_recipients
  add constraint campaign_recipients_status_check
  check (status in ('pending', 'processing', 'delivered', 'failed'));

alter table public.campaign_recipients
  add column if not exists lease_until timestamptz,
  add column if not exists attempts integer not null default 0,
  add column if not exists clicked_at timestamptz;

create index if not exists idx_campaign_recipients_claim
  on public.campaign_recipients(campaign_id, status, lease_until);

-- 2. Expiring lease on campaigns for safe multi-worker claiming & timeout recovery
alter table public.campaigns
  add column if not exists lease_until timestamptz;

-- 3. Replace claim_next_campaign_for_processing with lease-aware atomic claim
create or replace function public.claim_next_campaign_for_processing()
returns table (
  id uuid,
  restaurant_id uuid,
  title text,
  message text,
  image_url text,
  deep_link text,
  audience text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_camp record;
begin
  select c.id, c.restaurant_id, c.title, c.message, c.image_url, c.deep_link, c.audience
  into v_camp
  from public.campaigns c
  where c.status = 'queued'
     or (c.status = 'sending' and (c.lease_until is null or c.lease_until < now()))
     or (c.status = 'scheduled' and c.scheduled_at <= now())
  order by c.created_at asc
  limit 1
  for update skip locked;

  if v_camp.id is not null then
    update public.campaigns
    set status = 'sending',
        lease_until = now() + interval '2 minutes',
        updated_at = now()
    where public.campaigns.id = v_camp.id;

    return query
    select v_camp.id, v_camp.restaurant_id, v_camp.title, v_camp.message, v_camp.image_url, v_camp.deep_link, v_camp.audience;
  end if;
end;
$$;

-- 4. Atomic recipient batch claim (FOR UPDATE SKIP LOCKED + expiring lease)
create or replace function public.claim_campaign_recipients(
  p_campaign_id uuid,
  p_batch_size integer default 15,
  p_lease_seconds integer default 120
)
returns table (
  id uuid,
  subscription_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  with picked as (
    select cr.id
    from public.campaign_recipients cr
    where cr.campaign_id = p_campaign_id
      and (
        cr.status = 'pending'
        or (cr.status = 'processing' and (cr.lease_until is null or cr.lease_until < now()))
      )
    order by cr.created_at asc
    limit p_batch_size
    for update skip locked
  )
  update public.campaign_recipients cr
  set status = 'processing',
      lease_until = now() + make_interval(secs => p_lease_seconds),
      attempts = cr.attempts + 1,
      updated_at = now()
  from picked
  where cr.id = picked.id
  returning cr.id, cr.subscription_id;
end;
$$;

-- 5. Count at most one click per recipient
create or replace function public.record_recipient_click(
  p_campaign_id uuid,
  p_recipient_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  update public.campaign_recipients
  set clicked_at = now(),
      updated_at = now()
  where id = p_recipient_id
    and campaign_id = p_campaign_id
    and clicked_at is null;

  get diagnostics v_updated = row_count;

  if v_updated > 0 then
    update public.campaigns
    set clicks_count = clicks_count + 1,
        updated_at = now()
    where id = p_campaign_id;
    return true;
  end if;

  return false;
end;
$$;
