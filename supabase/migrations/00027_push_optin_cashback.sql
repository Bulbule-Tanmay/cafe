-- Migration 00027: Optional Push Notification Opt-In Cashback
-- Lets restaurant owners optionally offer X% wallet cashback when a diner approves notifications on an order.

alter table public.restaurants
  add column if not exists push_cashback_enabled boolean not null default false;

alter table public.restaurants
  add column if not exists push_cashback_percent numeric(5, 2) not null default 0.00;

alter table public.restaurants
  drop constraint if exists check_push_cashback_percent_range;

alter table public.restaurants
  add constraint check_push_cashback_percent_range
  check (push_cashback_percent >= 0.00 and push_cashback_percent <= 50.00);

-- Reuse existing diner wallet ledger with a dedicated transaction type.
alter table public.wallet_transactions
  drop constraint if exists wallet_transactions_type_check;

alter table public.wallet_transactions
  add constraint wallet_transactions_type_check
  check (type in ('roundup_credit', 'push_cashback', 'redeem', 'expiry', 'adjustment'));
