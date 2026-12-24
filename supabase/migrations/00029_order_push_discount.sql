-- Migration 00029: Track notification opt-in discount applied directly to the same order
alter table public.orders
  add column if not exists push_discount_amount numeric(10, 2) not null default 0.00;
