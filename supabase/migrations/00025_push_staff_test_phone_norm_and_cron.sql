-- =====================================================================
-- 00025_push_staff_test_phone_norm_and_cron.sql
-- Phase 2 Web Push E2E:
--   1. Staff test device flag on push_subscriptions (excluded from diner counts & campaigns)
--   2. public.normalize_indian_phone(text) matching lib/phone.ts -> 91XXXXXXXXXX
--   3. Safe merge of duplicate customer rows (including wallet balances & FKs)
--   4. Phone normalization triggers on customers, orders, blocked_customers,
--      coupon_redemptions, and diner_otps
--   5. pg_cron + pg_net 5-minute campaign worker schedule (secret stored in Vault)
-- =====================================================================

-- 1. Staff test device flag
alter table public.push_subscriptions
  add column if not exists is_staff_test boolean not null default false;

create index if not exists idx_push_subs_audience_eligible
  on public.push_subscriptions(restaurant_id, is_active, marketing_consent, is_staff_test);

-- 2. Canonical Indian mobile normalization (matches lib/phone.ts)
create or replace function public.normalize_indian_phone(p_input text)
returns text
language plpgsql
immutable
as $$
declare
  v_digits text;
  v_mobile10 text;
begin
  if p_input is null then
    return null;
  end if;

  v_digits := regexp_replace(trim(p_input), '\D', '', 'g');

  if length(v_digits) = 13 and left(v_digits, 3) = '091' then
    v_digits := substr(v_digits, 2);
  elsif length(v_digits) = 11 and left(v_digits, 1) = '0' then
    v_digits := substr(v_digits, 2);
  end if;

  if length(v_digits) = 12 and left(v_digits, 2) = '91' then
    v_mobile10 := substr(v_digits, 3);
    if v_mobile10 ~ '^[6-9][0-9]{9}$' then
      return v_digits;
    end if;
    return null;
  end if;

  if length(v_digits) = 10 then
    if v_digits ~ '^[6-9][0-9]{9}$' then
      return '91' || v_digits;
    end if;
    return null;
  end if;

  return null;
end;
$$;

-- 3. Safely merge duplicate customers per (restaurant_id, normalize_indian_phone(phone))
do $$
declare
  v_group record;
  v_dup record;
  v_keeper_wallet_id uuid;
  v_dup_wallet record;
begin
  for v_group in
    select
      c.restaurant_id,
      public.normalize_indian_phone(c.phone) as norm_phone,
      (array_agg(c.id order by c.created_at asc, c.id asc))[1] as keeper_id,
      count(*) as cnt
    from public.customers c
    where public.normalize_indian_phone(c.phone) is not null
    group by c.restaurant_id, public.normalize_indian_phone(c.phone)
    having count(*) > 1
  loop
    for v_dup in
      select *
      from public.customers c
      where c.restaurant_id = v_group.restaurant_id
        and public.normalize_indian_phone(c.phone) = v_group.norm_phone
        and c.id <> v_group.keeper_id
    loop
      -- Repoint push subscriptions and coupon redemptions
      update public.push_subscriptions
      set customer_id = v_group.keeper_id,
          updated_at = now()
      where customer_id = v_dup.id;

      update public.coupon_redemptions
      set customer_id = v_group.keeper_id
      where customer_id = v_dup.id;

      -- Merge wallet accounts & repoint wallet transactions
      select * into v_dup_wallet
      from public.wallet_accounts
      where restaurant_id = v_group.restaurant_id
        and customer_id = v_dup.id;

      if v_dup_wallet.id is not null then
        select id into v_keeper_wallet_id
        from public.wallet_accounts
        where restaurant_id = v_group.restaurant_id
          and customer_id = v_group.keeper_id;

        if v_keeper_wallet_id is null then
          insert into public.wallet_accounts (restaurant_id, customer_id, balance)
          values (v_group.restaurant_id, v_group.keeper_id, 0)
          returning id into v_keeper_wallet_id;
        end if;

        update public.wallet_transactions
        set customer_id = v_group.keeper_id,
            wallet_id = v_keeper_wallet_id
        where wallet_id = v_dup_wallet.id;

        update public.wallet_accounts
        set balance = balance + v_dup_wallet.balance,
            updated_at = now()
        where id = v_keeper_wallet_id;

        delete from public.wallet_accounts where id = v_dup_wallet.id;
      end if;

      -- Ensure no orphaned wallet transactions remain pointing to v_dup.id
      update public.wallet_transactions
      set customer_id = v_group.keeper_id
      where customer_id = v_dup.id;

      -- Aggregate CRM stats onto keeper row
      update public.customers
      set
        name = coalesce(name, v_dup.name),
        visits = visits + v_dup.visits,
        total_spent = total_spent + v_dup.total_spent,
        last_visit = greatest(last_visit, v_dup.last_visit),
        first_seen_at = least(first_seen_at, v_dup.first_seen_at)
      where id = v_group.keeper_id;

      delete from public.customers where id = v_dup.id;
    end loop;

    update public.customers
    set phone = v_group.norm_phone
    where id = v_group.keeper_id
      and phone is distinct from v_group.norm_phone;
  end loop;

  -- Normalize remaining non-duplicate customer phone numbers
  update public.customers
  set phone = public.normalize_indian_phone(phone)
  where public.normalize_indian_phone(phone) is not null
    and phone <> public.normalize_indian_phone(phone);

  -- Normalize orders.customer_phone
  update public.orders
  set customer_phone = public.normalize_indian_phone(customer_phone)
  where customer_phone is not null
    and public.normalize_indian_phone(customer_phone) is not null
    and customer_phone <> public.normalize_indian_phone(customer_phone);

  -- Normalize coupon_redemptions.customer_phone
  update public.coupon_redemptions
  set customer_phone = public.normalize_indian_phone(customer_phone)
  where customer_phone is not null
    and public.normalize_indian_phone(customer_phone) is not null
    and customer_phone <> public.normalize_indian_phone(customer_phone);

  -- Normalize diner_otps.phone
  update public.diner_otps
  set phone = public.normalize_indian_phone(phone)
  where public.normalize_indian_phone(phone) is not null
    and phone <> public.normalize_indian_phone(phone);

  -- Deduplicate and normalize blocked_customers.phone
  delete from public.blocked_customers bc
  using public.blocked_customers bc_keep
  where bc.restaurant_id = bc_keep.restaurant_id
    and public.normalize_indian_phone(bc.phone) is not null
    and public.normalize_indian_phone(bc.phone) = public.normalize_indian_phone(bc_keep.phone)
    and bc.id > bc_keep.id;

  update public.blocked_customers
  set phone = public.normalize_indian_phone(phone)
  where public.normalize_indian_phone(phone) is not null
    and phone <> public.normalize_indian_phone(phone);
end $$;

-- 4. Triggers to keep phones normalized on every future insert/update (all RPCs & actions)
create or replace function public.trg_normalize_phone_column()
returns trigger
language plpgsql
as $$
declare
  v_norm text;
begin
  v_norm := public.normalize_indian_phone(new.phone);
  if v_norm is not null then
    new.phone := v_norm;
  end if;
  return new;
end;
$$;

create or replace function public.trg_normalize_customer_phone_column()
returns trigger
language plpgsql
as $$
declare
  v_norm text;
begin
  if new.customer_phone is not null then
    v_norm := public.normalize_indian_phone(new.customer_phone);
    if v_norm is not null then
      new.customer_phone := v_norm;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists normalize_customers_phone on public.customers;
create trigger normalize_customers_phone
  before insert or update of phone on public.customers
  for each row execute function public.trg_normalize_phone_column();

drop trigger if exists normalize_blocked_customers_phone on public.blocked_customers;
create trigger normalize_blocked_customers_phone
  before insert or update of phone on public.blocked_customers
  for each row execute function public.trg_normalize_phone_column();

drop trigger if exists normalize_diner_otps_phone on public.diner_otps;
create trigger normalize_diner_otps_phone
  before insert or update of phone on public.diner_otps
  for each row execute function public.trg_normalize_phone_column();

drop trigger if exists normalize_orders_customer_phone on public.orders;
create trigger normalize_orders_customer_phone
  before insert or update of customer_phone on public.orders
  for each row execute function public.trg_normalize_customer_phone_column();

drop trigger if exists normalize_coupon_redemptions_customer_phone on public.coupon_redemptions;
create trigger normalize_coupon_redemptions_customer_phone
  before insert or update of customer_phone on public.coupon_redemptions
  for each row execute function public.trg_normalize_customer_phone_column();

-- 5. Schedule campaign worker every 5 minutes via pg_cron + pg_net using Vault secrets.
-- Required Vault secrets in Supabase Dashboard -> Project Settings -> Vault:
--   cryemic_app_url      (e.g. https://cryemic.in)
--   cryemic_cron_secret  (must match CRON_SECRET env var)
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron')
     and exists (select 1 from pg_extension where extname = 'pg_net')
  then
    -- Unschedule previous job if re-running
    perform cron.unschedule('cryemic-campaign-worker')
    where exists (select 1 from cron.job where jobname = 'cryemic-campaign-worker');

    perform cron.schedule(
      'cryemic-campaign-worker',
      '*/5 * * * *',
      $cron$
        select net.http_get(
          url := (select decrypted_secret from vault.decrypted_secrets where name = 'cryemic_app_url') || '/api/cron/campaigns',
          headers := jsonb_build_object(
            'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cryemic_cron_secret')
          )
        )
        where exists (select 1 from vault.decrypted_secrets where name = 'cryemic_app_url')
          and exists (select 1 from vault.decrypted_secrets where name = 'cryemic_cron_secret');
      $cron$
    );
  end if;
exception
  when others then
    raise notice 'Skipping pg_cron schedule setup: %', sqlerrm;
end $$;
