-- =========================================================================
-- CRYEMIC - MIGRATION 00015: 7-DAY FREE TRIAL & AUTOPAY MANDATE
-- Adds 'trialing' plan status, mandate tracking, anti-repeat trial claims,
-- and atomic sequential per-fiscal-year SaaS invoice numbering.
-- =========================================================================

-- 1. UPDATE RESTAURANTS PLAN_STATUS CONSTRAINT
alter table public.restaurants drop constraint if exists restaurants_plan_status_check;
alter table public.restaurants add constraint restaurants_plan_status_check
  check (plan_status in ('pending', 'trialing', 'active', 'past_due', 'expired', 'suspended'));

-- Ensure trial columns on restaurants
alter table public.restaurants add column if not exists trial_started_at timestamptz;
alter table public.restaurants add column if not exists trial_ends_at timestamptz;

-- 2. UPDATE RESTAURANT CRITICAL FIELDS INTEGRITY TRIGGER
create or replace function public.protect_restaurant_critical_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_svc boolean := false;
  is_admin boolean := false;
begin
  -- Check if executed by service role or internal postgres
  if auth.jwt() ->> 'role' = 'service_role' or current_user = 'postgres' then
    return new;
  end if;

  -- Check if super_admin
  is_admin := public.is_super_admin(auth.uid());
  if is_admin then
    return new;
  end if;

  -- Block any non-superadmin alteration of subscription status or administrative columns
  if (new.plan_status is distinct from old.plan_status) then
    raise exception 'Permission denied: Cannot modify plan_status directly.';
  end if;

  if (new.active_until is distinct from old.active_until) then
    raise exception 'Permission denied: Cannot modify active_until directly.';
  end if;

  if (new.trial_ends_at is distinct from old.trial_ends_at) then
    raise exception 'Permission denied: Cannot modify trial_ends_at directly.';
  end if;

  if (new.trial_started_at is distinct from old.trial_started_at) then
    raise exception 'Permission denied: Cannot modify trial_started_at directly.';
  end if;

  if (new.notes_internal is distinct from old.notes_internal) then
    raise exception 'Permission denied: Cannot modify notes_internal.';
  end if;

  return new;
end;
$$;

-- 3. SUBSCRIPTIONS TABLE ENHANCEMENTS
alter table public.subscriptions add column if not exists trial_end_at timestamptz;
alter table public.subscriptions add column if not exists mandate_status text default 'pending'
  check (mandate_status in ('pending', 'authenticated', 'active', 'failed', 'halted', 'cancelled'));
alter table public.subscriptions add column if not exists next_charge_at timestamptz;
alter table public.subscriptions add column if not exists cancelled_at timestamptz;
alter table public.subscriptions add column if not exists cancel_reason text;

create index if not exists idx_subscriptions_mandate_status on public.subscriptions (mandate_status);
create index if not exists idx_subscriptions_next_charge on public.subscriptions (next_charge_at);

-- 4. TRIAL CLAIMS TABLE (PREVENTS REPEAT FREE TRIALS)
create table if not exists public.trial_claims (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  owner_email_hash text not null,
  phone_hash text,
  gstin text,
  created_at timestamptz not null default now(),
  constraint uq_trial_claims_restaurant unique (restaurant_id),
  constraint uq_trial_claims_email unique (owner_email_hash)
);

create unique index if not exists idx_trial_claims_phone
  on public.trial_claims (phone_hash)
  where phone_hash is not null and phone_hash <> '';

create unique index if not exists idx_trial_claims_gstin
  on public.trial_claims (lower(trim(gstin)))
  where gstin is not null and trim(gstin) <> '';

alter table public.trial_claims enable row level security;

-- Super admin can view and audit all trial claims
create policy "Super admin can view trial claims"
  on public.trial_claims for all
  using (public.is_super_admin(auth.uid()));

-- Staff can view their own restaurant's trial claim record
create policy "Staff can view their restaurant trial claim"
  on public.trial_claims for select
  using (public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid()));

-- 5. ATOMIC SEQUENTIAL PLATFORM INVOICE GENERATOR (INDIAN FISCAL YEAR)
create table if not exists public.invoice_counters (
  fiscal_year text primary key,
  next_val integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.invoice_counters enable row level security;

create policy "Super admin can view invoice counters"
  on public.invoice_counters for select
  using (public.is_super_admin(auth.uid()));

create or replace function public.get_next_platform_invoice_no(p_issued_at timestamptz default now())
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year integer;
  v_month integer;
  v_fy text;
  v_seq integer;
begin
  -- Indian Fiscal Year runs from 1 April of year Y to 31 March of year Y+1
  v_year := extract(year from (p_issued_at at time zone 'Asia/Kolkata'));
  v_month := extract(month from (p_issued_at at time zone 'Asia/Kolkata'));

  if v_month >= 4 then
    -- E.g. November 2026 -> FY 2026-27 => '2627'
    v_fy := to_char(v_year % 100, 'fm00') || to_char((v_year + 1) % 100, 'fm00');
  else
    -- E.g. February 2027 -> FY 2026-27 => '2627'
    v_fy := to_char((v_year - 1) % 100, 'fm00') || to_char(v_year % 100, 'fm00');
  end if;

  -- Thread-safe atomic counter increment with row-level lock
  insert into public.invoice_counters (fiscal_year, next_val, updated_at)
  values (v_fy, 2, now())
  on conflict (fiscal_year) do update
  set next_val = public.invoice_counters.next_val + 1,
      updated_at = now()
  returning public.invoice_counters.next_val - 1 into v_seq;

  -- GST-compliant format: CRY-2627-0001 (13 chars, <= 16 chars GST statutory cap)
  return 'CRY-' || v_fy || '-' || lpad(v_seq::text, 4, '0');
end;
$$;
