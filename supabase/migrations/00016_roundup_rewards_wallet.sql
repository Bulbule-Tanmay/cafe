-- Migration 00016: Round-Up Rewards, Diner Wallet Ledger & Atomic Settlement
-- Enables voluntary cash round-up (max ₹9 per purchase) credited to customer's cafe-specific reward wallet.
-- Enforces append-only transaction ledger, DB-level CHECK constraints (amount <= 9), and atomic bill settlement.

-- 1. Restaurant Settings for Round-Up
alter table public.restaurants add column if not exists roundup_enabled boolean not null default true;
alter table public.restaurants add column if not exists roundup_max_inr numeric(4, 2) not null default 9.00;
alter table public.restaurants drop constraint if exists check_roundup_max_cap;
alter table public.restaurants add constraint check_roundup_max_cap check (roundup_max_inr >= 1.00 and roundup_max_inr <= 9.00);

alter table public.restaurants add column if not exists roundup_expiry_days integer not null default 90;
alter table public.restaurants drop constraint if exists check_roundup_expiry_range;
alter table public.restaurants add constraint check_roundup_expiry_range check (roundup_expiry_days between 1 and 365);

alter table public.restaurants add column if not exists roundup_daily_limit_per_phone numeric(6, 2) not null default 30.00;
alter table public.restaurants drop constraint if exists check_roundup_daily_limit_range;
alter table public.restaurants add constraint check_roundup_daily_limit_range check (roundup_daily_limit_per_phone between 5.00 and 100.00);

-- 2. Update Payments & Orders for Wallet & Tender Details
alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check check (method in ('cash', 'upi', 'wallet', 'other'));

alter table public.payments add column if not exists amount_received numeric(10, 2);
alter table public.payments add column if not exists change_returned numeric(10, 2);
alter table public.payments add column if not exists roundup_credit numeric(10, 2) default 0.00;

alter table public.orders add column if not exists roundup_credit numeric(10, 2) default 0.00;
alter table public.orders add column if not exists wallet_redeemed numeric(10, 2) default 0.00;

-- 3. Wallet Accounts (One per Customer per Restaurant)
create table if not exists public.wallet_accounts (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  balance numeric(10, 2) not null default 0.00 check (balance >= 0.00),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_wallet_restaurant_customer unique (restaurant_id, customer_id)
);

-- 4. Append-Only Wallet Transactions Ledger
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  wallet_id uuid not null references public.wallet_accounts(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  type text not null check (type in ('roundup_credit', 'redeem', 'expiry', 'adjustment')),
  amount numeric(10, 2) not null check (amount > 0.00),
  balance_after numeric(10, 2) not null check (balance_after >= 0.00),
  expires_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  idempotency_key text unique,
  notes text,
  created_at timestamptz not null default now(),
  constraint check_roundup_credit_max check (type != 'roundup_credit' or amount <= 9.00)
);

create index if not exists idx_wallet_accounts_rest_cust on public.wallet_accounts(restaurant_id, customer_id);
create index if not exists idx_wallet_tx_wallet on public.wallet_transactions(wallet_id);
create index if not exists idx_wallet_tx_rest_created on public.wallet_transactions(restaurant_id, created_at desc);
create index if not exists idx_wallet_tx_order on public.wallet_transactions(order_id);

-- 5. Row Level Security on Wallet Tables
alter table public.wallet_accounts enable row level security;
alter table public.wallet_transactions enable row level security;

-- Super Admin bypass
drop policy if exists "Super admin can manage all wallet accounts" on public.wallet_accounts;
create policy "Super admin can manage all wallet accounts"
  on public.wallet_accounts for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

drop policy if exists "Super admin can manage all wallet transactions" on public.wallet_transactions;
create policy "Super admin can manage all wallet transactions"
  on public.wallet_transactions for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));
-- Staff policies (owner, manager, cashier)
create policy "Staff can view wallet accounts for their restaurant"
  on public.wallet_accounts for select
  using (
    exists (
      select 1 from public.memberships
      where memberships.restaurant_id = wallet_accounts.restaurant_id
        and memberships.user_id = auth.uid()
        and memberships.role in ('owner', 'manager', 'cashier')
    )
  );

create policy "Staff can view wallet transactions for their restaurant"
  on public.wallet_transactions for select
  using (
    exists (
      select 1 from public.memberships
      where memberships.restaurant_id = wallet_transactions.restaurant_id
        and memberships.user_id = auth.uid()
        and memberships.role in ('owner', 'manager', 'cashier')
    )
  );

grant select on public.wallet_accounts to authenticated;
grant select on public.wallet_transactions to authenticated;

-- 6. Updated Atomic Settle Bill RPC
-- Supports:
-- - Plan status including 'trialing'
-- - Wallet redemption payment ('wallet')
-- - Voluntary cash round-up credit (max ₹9)
-- - Idempotency & atomic commit with bill, payments, inventory, CRM, and wallet ledger
create or replace function public.settle_bill(
  p_order_id uuid,
  p_restaurant_id uuid,
  p_user_id uuid,
  p_discount_type text default 'none',
  p_discount_value numeric default 0,
  p_service_charge_percent numeric default 0,
  p_payments jsonb default '[]'::jsonb,
  p_bill_prefix text default 'CRY',
  p_roundup_credit numeric default 0,
  p_amount_received numeric default null,
  p_customer_phone text default null,
  p_wallet_redeemed numeric default 0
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

  -- Wallet and Customer variables
  v_customer_phone text;
  v_customer_id uuid;
  v_wallet_id uuid;
  v_current_wallet_balance numeric(10,2) := 0;
  v_new_wallet_balance numeric(10,2) := 0;
  v_today_credits numeric(10,2) := 0;
  v_effective_roundup_cap numeric(4,2) := 9.00;
  v_change_returned numeric(10,2) := 0;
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

  if v_restaurant.plan_status not in ('active', 'past_due', 'trialing') then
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

  -- Determine customer phone (from checkout parameter or order)
  v_customer_phone := nullif(trim(coalesce(p_customer_phone, v_order.customer_phone, '')), '');

  -- 5. Handle Customer Record & Wallet Redemption / Round-up
  if v_customer_phone is not null and length(v_customer_phone) >= 10 then
    -- Ensure customer CRM row exists
    insert into public.customers (
      restaurant_id,
      phone,
      name,
      visits,
      total_spent,
      last_visit
    ) values (
      p_restaurant_id,
      v_customer_phone,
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
      name = coalesce(excluded.name, public.customers.name)
    returning id into v_customer_id;

    -- Ensure wallet account exists with FOR UPDATE lock
    insert into public.wallet_accounts (
      restaurant_id,
      customer_id,
      balance,
      updated_at
    ) values (
      p_restaurant_id,
      v_customer_id,
      0.00,
      now()
    )
    on conflict (restaurant_id, customer_id)
    do update set updated_at = now()
    returning id, balance into v_wallet_id, v_current_wallet_balance;

    -- Re-lock existing wallet row for strict concurrency safety
    select balance into v_current_wallet_balance
    from public.wallet_accounts
    where id = v_wallet_id
    for update;

    -- Case 5A: Wallet Redemption
    if p_wallet_redeemed > 0 then
      if p_wallet_redeemed > v_current_wallet_balance then
        raise exception 'Insufficient wallet reward balance (Available: ₹%, Requested: ₹%).',
          v_current_wallet_balance, p_wallet_redeemed;
      end if;

      v_new_wallet_balance := v_current_wallet_balance - p_wallet_redeemed;

      update public.wallet_accounts
      set balance = v_new_wallet_balance, updated_at = now()
      where id = v_wallet_id;

      insert into public.wallet_transactions (
        restaurant_id,
        wallet_id,
        customer_id,
        order_id,
        type,
        amount,
        balance_after,
        created_by,
        idempotency_key,
        notes
      ) values (
        p_restaurant_id,
        v_wallet_id,
        v_customer_id,
        p_order_id,
        'redeem',
        p_wallet_redeemed,
        v_new_wallet_balance,
        p_user_id,
        'redeem_' || p_order_id,
        'Redeemed towards bill'
      );

      v_current_wallet_balance := v_new_wallet_balance;
    end if;

    -- Case 5B: Voluntary Round-Up Credit (Max ₹9)
    if p_roundup_credit > 0 then
      if not coalesce(v_restaurant.roundup_enabled, true) then
        raise exception 'Round-up rewards are disabled for this restaurant.';
      end if;

      v_effective_roundup_cap := least(coalesce(v_restaurant.roundup_max_inr, 9.00), 9.00);
      if p_roundup_credit > v_effective_roundup_cap then
        raise exception 'Round-up reward credit ₹% exceeds the maximum limit of ₹%.',
          p_roundup_credit, v_effective_roundup_cap;
      end if;

      -- Check anti-abuse daily limit per phone
      select coalesce(sum(amount), 0.00) into v_today_credits
      from public.wallet_transactions
      where customer_id = v_customer_id
        and type = 'roundup_credit'
        and created_at >= (now() at time zone 'Asia/Kolkata')::date;

      if v_today_credits + p_roundup_credit > coalesce(v_restaurant.roundup_daily_limit_per_phone, 30.00) then
        raise exception 'Daily round-up reward limit of ₹% reached for this customer.',
          coalesce(v_restaurant.roundup_daily_limit_per_phone, 30.00);
      end if;

      v_new_wallet_balance := v_current_wallet_balance + p_roundup_credit;

      update public.wallet_accounts
      set balance = v_new_wallet_balance, updated_at = now()
      where id = v_wallet_id;

      insert into public.wallet_transactions (
        restaurant_id,
        wallet_id,
        customer_id,
        order_id,
        type,
        amount,
        balance_after,
        expires_at,
        created_by,
        idempotency_key,
        notes
      ) values (
        p_restaurant_id,
        v_wallet_id,
        v_customer_id,
        p_order_id,
        'roundup_credit',
        p_roundup_credit,
        v_new_wallet_balance,
        now() + (coalesce(v_restaurant.roundup_expiry_days, 90) || ' days')::interval,
        p_user_id,
        'roundup_' || p_order_id,
        'Voluntary change round-up reward'
      );
    end if;
  else
    if p_roundup_credit > 0 then
      raise exception 'Customer mobile number is required to credit round-up rewards.';
    end if;
    if p_wallet_redeemed > 0 then
      raise exception 'Customer mobile number is required to redeem wallet rewards.';
    end if;
  end if;

  -- 6. Generate consecutive sequential bill number
  v_bill_number := public.next_bill_number(p_restaurant_id, p_bill_prefix);

  -- 7. Insert payments
  for v_payment in select * from jsonb_array_elements(p_payments) loop
    if p_amount_received is not null and (v_payment->>'method') = 'cash' then
      v_change_returned := greatest(p_amount_received - coalesce((v_payment->>'amount')::numeric, 0) - coalesce(p_roundup_credit, 0), 0);
    else
      v_change_returned := 0;
    end if;

    insert into public.payments (
      restaurant_id,
      order_id,
      method,
      amount,
      reference,
      received_by,
      amount_received,
      change_returned,
      roundup_credit
    ) values (
      p_restaurant_id,
      p_order_id,
      v_payment->>'method',
      (v_payment->>'amount')::numeric,
      v_payment->>'reference',
      p_user_id,
      case when (v_payment->>'method') = 'cash' then p_amount_received else null end,
      case when (v_payment->>'method') = 'cash' then v_change_returned else null end,
      case when (v_payment->>'method') = 'cash' then coalesce(p_roundup_credit, 0) else 0 end
    );
  end loop;

  -- 8. Deduct inventory ingredients based on recipes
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

      update public.inventory_items
      set current_qty = current_qty - v_deduct_qty
      where id = v_recipe.inventory_item_id and restaurant_id = p_restaurant_id;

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

  -- 9. Update order to completed and paid with wallet fields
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
    roundup_credit = coalesce(p_roundup_credit, 0),
    wallet_redeemed = coalesce(p_wallet_redeemed, 0),
    customer_phone = coalesce(v_customer_phone, v_order.customer_phone),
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
    'roundup_credit', coalesce(p_roundup_credit, 0),
    'wallet_redeemed', coalesce(p_wallet_redeemed, 0),
    'wallet_balance', v_new_wallet_balance,
    'payment_status', 'paid'
  );
end;
$$;

revoke execute on function public.settle_bill(uuid, uuid, uuid, text, numeric, numeric, jsonb, text, numeric, numeric, text, numeric) from public;
grant execute on function public.settle_bill(uuid, uuid, uuid, text, numeric, numeric, jsonb, text, numeric, numeric, text, numeric) to authenticated, service_role;

-- 7. Helper RPC: Lookup Wallet Balance by Phone
create or replace function public.get_wallet_balance_by_phone(
  p_restaurant_id uuid,
  p_phone text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_phone text;
  v_res record;
begin
  v_clean_phone := trim(p_phone);

  select
    c.id as customer_id,
    c.name as customer_name,
    coalesce(w.balance, 0.00) as balance,
    w.updated_at as last_activity
  into v_res
  from public.customers c
  left join public.wallet_accounts w
    on w.customer_id = c.id and w.restaurant_id = p_restaurant_id
  where c.restaurant_id = p_restaurant_id
    and c.phone = v_clean_phone
  limit 1;

  if not found then
    return jsonb_build_object(
      'found', false,
      'balance', 0.00
    );
  end if;

  return jsonb_build_object(
    'found', true,
    'customer_id', v_res.customer_id,
    'customer_name', v_res.customer_name,
    'balance', v_res.balance,
    'last_activity', v_res.last_activity
  );
end;
$$;

grant execute on function public.get_wallet_balance_by_phone(uuid, text) to authenticated, service_role;

-- 8. Manager Void RPC (Reversing Ledger Row, Never Deletes)
create or replace function public.void_wallet_transaction(
  p_restaurant_id uuid,
  p_transaction_id uuid,
  p_user_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_orig record;
  v_wallet record;
  v_reverse_amount numeric(10,2);
  v_new_balance numeric(10,2);
begin
  select * into v_orig
  from public.wallet_transactions
  where id = p_transaction_id and restaurant_id = p_restaurant_id
  for update;

  if not found then
    raise exception 'Transaction % not found.', p_transaction_id;
  end if;

  select * into v_wallet
  from public.wallet_accounts
  where id = v_orig.wallet_id
  for update;

  if v_orig.type = 'roundup_credit' then
    if v_wallet.balance < v_orig.amount then
      raise exception 'Cannot void transaction: diner has already spent part of this credit.';
    end if;
    v_new_balance := v_wallet.balance - v_orig.amount;
  elsif v_orig.type = 'redeem' then
    v_new_balance := v_wallet.balance + v_orig.amount;
  else
    raise exception 'Cannot void transaction of type %.', v_orig.type;
  end if;

  update public.wallet_accounts
  set balance = v_new_balance, updated_at = now()
  where id = v_wallet.id;

  insert into public.wallet_transactions (
    restaurant_id,
    wallet_id,
    customer_id,
    order_id,
    type,
    amount,
    balance_after,
    created_by,
    idempotency_key,
    notes
  ) values (
    p_restaurant_id,
    v_wallet.id,
    v_orig.customer_id,
    v_orig.order_id,
    'adjustment',
    v_orig.amount,
    v_new_balance,
    p_user_id,
    'void_' || p_transaction_id,
    'Void: ' || coalesce(p_reason, 'Manager reversal')
  );

  return jsonb_build_object(
    'success', true,
    'voided_tx_id', p_transaction_id,
    'new_balance', v_new_balance
  );
end;
$$;

grant execute on function public.void_wallet_transaction(uuid, uuid, uuid, text) to authenticated, service_role;

-- 9. Wallet Expiry Background RPC
create or replace function public.expire_stale_wallets(p_batch_size integer default 100)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rec record;
  v_count integer := 0;
begin
  for v_rec in
    select w.id as wallet_id, w.restaurant_id, w.customer_id, w.balance, r.roundup_expiry_days
    from public.wallet_accounts w
    join public.restaurants r on r.id = w.restaurant_id
    where w.balance > 0.00
      and w.updated_at < (now() - (coalesce(r.roundup_expiry_days, 90) || ' days')::interval)
    limit p_batch_size
    for update skip locked
  loop
    update public.wallet_accounts
    set balance = 0.00, updated_at = now()
    where id = v_rec.wallet_id;

    insert into public.wallet_transactions (
      restaurant_id,
      wallet_id,
      customer_id,
      type,
      amount,
      balance_after,
      notes
    ) values (
      v_rec.restaurant_id,
      v_rec.wallet_id,
      v_rec.customer_id,
      'expiry',
      v_rec.balance,
      0.00,
      'Expired after 90 days of inactivity'
    );

    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

grant execute on function public.expire_stale_wallets(integer) to service_role;

-- 10. Outstanding Liability Report RPC
create or replace function public.get_restaurant_wallet_liability(p_restaurant_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_liability numeric(10,2) := 0;
  v_total_issued numeric(10,2) := 0;
  v_total_redeemed numeric(10,2) := 0;
  v_total_expired numeric(10,2) := 0;
  v_active_wallets integer := 0;
begin
  select
    coalesce(sum(balance), 0.00),
    count(*) filter (where balance > 0)
  into v_total_liability, v_active_wallets
  from public.wallet_accounts
  where restaurant_id = p_restaurant_id;

  select
    coalesce(sum(amount) filter (where type = 'roundup_credit'), 0.00),
    coalesce(sum(amount) filter (where type = 'redeem'), 0.00),
    coalesce(sum(amount) filter (where type = 'expiry'), 0.00)
  into v_total_issued, v_total_redeemed, v_total_expired
  from public.wallet_transactions
  where restaurant_id = p_restaurant_id;

  return jsonb_build_object(
    'total_liability', v_total_liability,
    'active_wallets', v_active_wallets,
    'total_issued', v_total_issued,
    'total_redeemed', v_total_redeemed,
    'total_expired', v_total_expired
  );
end;
$$;

grant execute on function public.get_restaurant_wallet_liability(uuid) to authenticated, service_role;
