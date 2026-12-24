-- Migration 00028: Include push_cashback in wallet liability & void RPCs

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

  if v_orig.type in ('roundup_credit', 'push_cashback') then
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
    coalesce(sum(amount) filter (where type in ('roundup_credit', 'push_cashback')), 0.00),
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
