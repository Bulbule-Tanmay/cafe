-- ============================================================================
-- Cryemic Migration 00017: Super-Admin Metrics, Telemetry & Performance Indexes
-- ============================================================================

-- 1. PERFORMANCE INDEXES FOR HIGH-THROUGHPUT QUERIES & ANALYTICS

-- Orders table: optimized for restaurant history, status breakdown, and time-series aggregation
create index if not exists idx_orders_restaurant_created_at
  on public.orders (restaurant_id, created_at desc);

create index if not exists idx_orders_created_at_status
  on public.orders (created_at desc, status);

create index if not exists idx_orders_status_grand_total
  on public.orders (status, grand_total);

-- Subscriptions table: optimized for status filters, billing schedules, and health checks
create index if not exists idx_subscriptions_plan_status
  on public.subscriptions (plan_status);

create index if not exists idx_subscriptions_period_end
  on public.subscriptions (current_period_end);

create index if not exists idx_subscriptions_mandate_status
  on public.subscriptions (mandate_status);

-- Razorpay Events table: optimized for webhook telemetry and failure monitoring
create index if not exists idx_razorpay_events_status_created
  on public.razorpay_events (status, created_at desc);

-- Audit Log table: optimized for actor search, restaurant timeline, and action type
create index if not exists idx_audit_log_user_id_created
  on public.audit_log (user_id, created_at desc);

create index if not exists idx_audit_log_action_created
  on public.audit_log (action, created_at desc);

-- Push Subscriptions table: optimized for restaurant subscriber counts
create index if not exists idx_push_subscriptions_restaurant
  on public.push_subscriptions (restaurant_id);

-- Wallet Ledger table: optimized for restaurant liability aggregation
create index if not exists idx_wallet_transactions_restaurant_type
  on public.wallet_transactions (restaurant_id, type);

create index if not exists idx_wallet_accounts_balance
  on public.wallet_accounts (restaurant_id, balance);

-- 2. SUPER-ADMIN PLATFORM METRICS AGGREGATION RPC
-- Computes real-time SaaS metrics (MRR, ARR, conversion %, GMV, orders, wallet liability)
create or replace function public.get_super_admin_platform_metrics(
  p_start_date timestamptz default null,
  p_end_date timestamptz default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_admin boolean;
  v_result jsonb;
  v_now timestamptz := now();
  v_today_ist timestamptz := date_trunc('day', v_now at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
  v_week_ist timestamptz := date_trunc('week', v_now at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
  v_month_ist timestamptz := date_trunc('month', v_now at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
  v_total_restaurants int := 0;
  v_active_restaurants int := 0;
  v_trialing_restaurants int := 0;
  v_past_due_restaurants int := 0;
  v_expired_restaurants int := 0;
  v_suspended_restaurants int := 0;
  v_pending_restaurants int := 0;
  v_mrr numeric(12,2) := 0.00;
  v_arr numeric(12,2) := 0.00;
  v_arpa numeric(12,2) := 0.00;
  v_trials_ended_count int := 0;
  v_trials_converted_count int := 0;
  v_conversion_rate numeric(5,2) := 0.00;
  v_orders_today int := 0;
  v_orders_week int := 0;
  v_orders_month int := 0;
  v_orders_total int := 0;
  v_gmv_today numeric(12,2) := 0.00;
  v_gmv_week numeric(12,2) := 0.00;
  v_gmv_month numeric(12,2) := 0.00;
  v_gmv_total numeric(12,2) := 0.00;
  v_push_subscribers int := 0;
  v_wallet_liability numeric(12,2) := 0.00;
begin
  -- Enforce super-admin security
  v_is_admin := public.is_super_admin(auth.uid());
  if not v_is_admin then
    raise exception 'Access denied: super-admin privileges required.';
  end if;

  -- 1. Restaurant Plan Status Counts
  select
    count(*),
    count(*) filter (where plan_status = 'active'),
    count(*) filter (where plan_status = 'trialing'),
    count(*) filter (where plan_status = 'past_due'),
    count(*) filter (where plan_status = 'expired'),
    count(*) filter (where plan_status = 'suspended'),
    count(*) filter (where plan_status = 'pending')
  into
    v_total_restaurants,
    v_active_restaurants,
    v_trialing_restaurants,
    v_past_due_restaurants,
    v_expired_restaurants,
    v_suspended_restaurants,
    v_pending_restaurants
  from public.restaurants;

  -- 2. MRR / ARR from Active Subscriptions joined with Plans table
  select coalesce(sum(p.price_inr), 0.00)
  into v_mrr
  from public.subscriptions s
  join public.plans p on s.plan_id = p.id
  where s.status in ('active', 'authenticated');

  v_arr := round(v_mrr * 12.00, 2);

  if v_active_restaurants > 0 then
    v_arpa := round(v_mrr / v_active_restaurants, 2);
  else
    v_arpa := 0.00;
  end if;

  -- 3. Trial-to-Paid Conversion Rate
  select
    count(*) filter (where plan_status in ('active', 'past_due', 'expired')),
    count(*) filter (where plan_status in ('active', 'past_due'))
  into
    v_trials_ended_count,
    v_trials_converted_count
  from public.restaurants
  where trial_started_at is not null or trial_ends_at is not null;

  if v_trials_ended_count > 0 then
    v_conversion_rate := round((v_trials_converted_count::numeric / v_trials_ended_count::numeric) * 100.0, 2);
  else
    v_conversion_rate := 0.00;
  end if;

  -- 4. Order Metrics (Volumes & GMV)
  select
    count(*) filter (where created_at >= v_today_ist),
    count(*) filter (where created_at >= v_week_ist),
    count(*) filter (where created_at >= v_month_ist),
    count(*),
    coalesce(sum(grand_total) filter (where created_at >= v_today_ist and status != 'cancelled'), 0.00),
    coalesce(sum(grand_total) filter (where created_at >= v_week_ist and status != 'cancelled'), 0.00),
    coalesce(sum(grand_total) filter (where created_at >= v_month_ist and status != 'cancelled'), 0.00),
    coalesce(sum(grand_total) filter (where status != 'cancelled'), 0.00)
  into
    v_orders_today,
    v_orders_week,
    v_orders_month,
    v_orders_total,
    v_gmv_today,
    v_gmv_week,
    v_gmv_month,
    v_gmv_total
  from public.orders;

  -- 5. Push Notification Subscribers
  select count(*) into v_push_subscribers from public.push_subscriptions;

  -- 6. Total Outstanding Round-Up Wallet Liability
  select coalesce(sum(balance), 0.00) into v_wallet_liability from public.wallet_accounts;

  -- Return comprehensive JSON object
  v_result := jsonb_build_object(
    'cafes', jsonb_build_object(
      'total', v_total_restaurants,
      'active', v_active_restaurants,
      'trialing', v_trialing_restaurants,
      'past_due', v_past_due_restaurants,
      'expired', v_expired_restaurants,
      'suspended', v_suspended_restaurants,
      'pending', v_pending_restaurants
    ),
    'revenue', jsonb_build_object(
      'mrr', v_mrr,
      'arr', v_arr,
      'arpa', v_arpa,
      'trials_ended', v_trials_ended_count,
      'trials_converted', v_trials_converted_count,
      'conversion_rate_pct', v_conversion_rate
    ),
    'orders', jsonb_build_object(
      'today', v_orders_today,
      'this_week', v_orders_week,
      'this_month', v_orders_month,
      'total', v_orders_total
    ),
    'gmv', jsonb_build_object(
      'today', v_gmv_today,
      'this_week', v_gmv_week,
      'this_month', v_gmv_month,
      'total', v_gmv_total
    ),
    'growth', jsonb_build_object(
      'push_subscribers_total', v_push_subscribers,
      'wallet_liability_total', v_wallet_liability
    ),
    'timestamp', v_now
  );

  return v_result;
end;
$$;

-- Grant execution to authenticated users (auth guard checks is_super_admin internally)
grant execute on function public.get_super_admin_platform_metrics(timestamptz, timestamptz) to authenticated;
