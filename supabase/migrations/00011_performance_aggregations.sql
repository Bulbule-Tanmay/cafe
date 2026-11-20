-- Migration 00011_performance_aggregations.sql
-- Optimizes sales reporting aggregations and onboarding count queries via database RPCs.

-- 1. Index optimization for sales report queries
create index if not exists idx_orders_reports_covering 
on public.orders (restaurant_id, payment_status, created_at)
include (subtotal, tax_total, discount_total, grand_total, order_date_ist);

create index if not exists idx_order_items_order_qty_price
on public.order_items (order_id)
include (name_snapshot, price_snapshot, qty, modifiers_snapshot);

create index if not exists idx_payments_order_method_amount
on public.payments (order_id, method, amount);

-- 2. Consolidated Onboarding Counts Function
create or replace function public.get_restaurant_onboarding_counts(p_restaurant_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_categories_count int;
  v_items_count int;
  v_tables_count int;
  v_subscribers_count int;
begin
  select count(*) into v_categories_count 
  from public.categories 
  where restaurant_id = p_restaurant_id;

  select count(*) into v_items_count 
  from public.menu_items 
  where restaurant_id = p_restaurant_id and is_available = true;

  select count(*) into v_tables_count 
  from public.dining_tables 
  where restaurant_id = p_restaurant_id and deleted_at is null;

  select count(*) into v_subscribers_count 
  from public.push_subscriptions 
  where restaurant_id = p_restaurant_id and is_active = true;

  return jsonb_build_object(
    'categories_count', coalesce(v_categories_count, 0),
    'items_count', coalesce(v_items_count, 0),
    'tables_count', coalesce(v_tables_count, 0),
    'subscribers_count', coalesce(v_subscribers_count, 0)
  );
end;
$$;

grant execute on function public.get_restaurant_onboarding_counts(uuid) to authenticated, service_role, anon;

-- 3. High-Performance Sales Report Aggregation Function
create or replace function public.get_sales_report_aggregates(
  p_restaurant_id uuid,
  p_start_date timestamptz
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_gross_sales numeric := 0;
  v_orders_count bigint := 0;
  v_taxable_sales numeric := 0;
  v_total_gst numeric := 0;
  v_total_discount numeric := 0;
  v_aov numeric := 0;
  v_daily_trend jsonb := '[]'::jsonb;
  v_top_items jsonb := '[]'::jsonb;
  v_payment_split jsonb := '[]'::jsonb;
begin
  -- A. Summary Metrics
  select
    coalesce(sum(grand_total), 0),
    count(*),
    coalesce(sum(subtotal), 0),
    coalesce(sum(tax_total), 0),
    coalesce(sum(discount_total), 0)
  into
    v_gross_sales,
    v_orders_count,
    v_taxable_sales,
    v_total_gst,
    v_total_discount
  from public.orders
  where restaurant_id = p_restaurant_id
    and payment_status = 'paid'
    and created_at >= p_start_date;

  if v_orders_count > 0 then
    v_aov := round(v_gross_sales / v_orders_count);
  end if;

  -- B. Daily Trend in Indian Standard Time (Asia/Kolkata)
  with daily as (
    select
      coalesce(
        order_date_ist,
        to_char(created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD')
      ) as d_date,
      sum(grand_total) as d_sales,
      count(*) as d_orders,
      sum(subtotal) as d_taxable,
      sum(tax_total) as d_gst
    from public.orders
    where restaurant_id = p_restaurant_id
      and payment_status = 'paid'
      and created_at >= p_start_date
    group by 1
    order by 1 asc
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'date', d_date,
        'sales', d_sales,
        'orders', d_orders,
        'aov', case when d_orders > 0 then round(d_sales / d_orders) else 0 end,
        'taxable', d_taxable,
        'gst', d_gst
      )
    ),
    '[]'::jsonb
  ) into v_daily_trend
  from daily;

  -- C. Top 10 Selling Dishes (including modifiers extra prices)
  with items_agg as (
    select
      oi.name_snapshot as item_name,
      sum(oi.qty) as total_qty,
      sum(
        (
          oi.price_snapshot + coalesce(
            (
              select sum((m->>'extra_price')::numeric)
              from jsonb_array_elements(
                case 
                  when jsonb_typeof(oi.modifiers_snapshot) = 'array' then oi.modifiers_snapshot 
                  else '[]'::jsonb 
                end
              ) m
            ),
            0
          )
        ) * oi.qty
      ) as total_revenue
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.restaurant_id = p_restaurant_id
      and o.payment_status = 'paid'
      and o.created_at >= p_start_date
    group by oi.name_snapshot
    order by total_revenue desc
    limit 10
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'name', item_name,
        'qty', total_qty,
        'revenue', total_revenue
      )
    ),
    '[]'::jsonb
  ) into v_top_items
  from items_agg;

  -- D. Payment Methods Split
  with payments_agg as (
    select
      lower(p.method) as pay_method,
      sum(p.amount) as total_amount,
      count(*) as tx_count
    from public.payments p
    join public.orders o on o.id = p.order_id
    where o.restaurant_id = p_restaurant_id
      and o.payment_status = 'paid'
      and o.created_at >= p_start_date
    group by lower(p.method)
  ),
  total_pay as (
    select coalesce(sum(total_amount), 0) as grand_pay_sum from payments_agg
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'method', pay_method,
        'amount', total_amount,
        'count', tx_count,
        'percentage', case 
          when (select grand_pay_sum from total_pay) > 0 
          then round((total_amount / (select grand_pay_sum from total_pay)) * 100) 
          else 0 
        end
      )
    ),
    '[]'::jsonb
  ) into v_payment_split
  from payments_agg;

  return jsonb_build_object(
    'metrics', jsonb_build_object(
      'grossSales', v_gross_sales,
      'ordersCount', v_orders_count,
      'averageOrderValue', v_aov,
      'taxableSales', v_taxable_sales,
      'cgstCollected', round(v_total_gst / 2, 2),
      'sgstCollected', round(v_total_gst / 2, 2),
      'totalGst', v_total_gst,
      'totalDiscount', v_total_discount
    ),
    'dailyTrend', v_daily_trend,
    'topItems', v_top_items,
    'paymentSplit', v_payment_split
  );
end;
$$;

grant execute on function public.get_sales_report_aggregates(uuid, timestamptz) to authenticated, service_role;
