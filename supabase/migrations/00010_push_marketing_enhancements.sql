-- =====================================================================
-- 00010_push_marketing_enhancements.sql
-- Cryemic Phase 1: Robust Push Marketing Engine, Queue, Attribution & Atomic Clicks
-- =====================================================================

-- 1. UPDATE CAMPAIGNS STATUS CONSTRAINT TO INCLUDE 'queued'
alter table public.campaigns
  drop constraint if exists campaigns_status_check;

alter table public.campaigns
  add constraint campaigns_status_check
  check (status in ('draft', 'scheduled', 'queued', 'sending', 'sent', 'failed'));

-- 2. CREATE PER-RECIPIENT TRACKING TABLE FOR RETRIES & STATUS
create table if not exists public.campaign_recipients (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'delivered', 'failed')),
  error_message text,
  status_code integer,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_campaign_recipient unique (campaign_id, subscription_id)
);

create index if not exists idx_campaign_recipients_lookup
  on public.campaign_recipients(campaign_id, status);

create index if not exists idx_campaign_recipients_restaurant
  on public.campaign_recipients(restaurant_id, created_at desc);

alter table public.campaign_recipients enable row level security;

create policy "Staff can view campaign recipients for their restaurant"
  on public.campaign_recipients for select
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.campaign_recipients.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

create policy "Staff can manage campaign recipients for their restaurant"
  on public.campaign_recipients for all
  using (
    exists (
      select 1 from public.memberships m
      where m.restaurant_id = public.campaign_recipients.restaurant_id
        and m.user_id = auth.uid()
        and m.is_active = true
    )
  );

-- 3. ATTRIBUTION: STORE CAMPAIGN ID ON ORDERS
alter table public.orders
  add column if not exists campaign_id uuid references public.campaigns(id) on delete set null;

create index if not exists idx_orders_campaign_id
  on public.orders(campaign_id);

-- 4. ATOMIC CLICK TRACKING RPC (REPLACES READ-THEN-WRITE)
create or replace function public.increment_campaign_clicks(p_campaign_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.campaigns
  set clicks_count = clicks_count + 1,
      updated_at = now()
  where id = p_campaign_id;
end;
$$;

-- 5. ATOMIC CAMPAIGN CLAIM FUNCTION FOR WORKERS & CRONS (PREVENTS DOUBLE-SENDING)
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
  where c.status in ('queued', 'sending')
     or (c.status = 'scheduled' and c.scheduled_at <= now())
  order by c.created_at asc
  limit 1
  for update skip locked;

  if v_camp.id is not null then
    update public.campaigns
    set status = 'sending',
        updated_at = now()
    where public.campaigns.id = v_camp.id;

    return query
    select v_camp.id, v_camp.restaurant_id, v_camp.title, v_camp.message, v_camp.image_url, v_camp.deep_link, v_camp.audience;
  end if;
end;
$$;

-- 6. STORAGE BUCKET FOR MARKETING BANNER IMAGES
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'marketing',
  'marketing',
  true,
  3145728, -- 3 MB max
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "Public marketing images read access"
  on storage.objects for select
  using (bucket_id = 'marketing');

create policy "Staff can upload marketing images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'marketing'
  );

create policy "Staff can update marketing images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'marketing'
  );

create policy "Staff can delete marketing images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'marketing'
  );
