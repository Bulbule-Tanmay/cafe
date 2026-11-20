-- Performance indexes for slow queries
-- Missing composite indexes for common query patterns

-- orders: payment_status + restaurant_id (billing queries filter by unpaid)
create index if not exists idx_orders_restaurant_payment_status
  on public.orders (restaurant_id, payment_status);

-- orders: completed_at for settled bills sort
create index if not exists idx_orders_restaurant_completed_at
  on public.orders (restaurant_id, completed_at desc);

-- customers: restaurant_id + last_visit for CRM page sort
create index if not exists idx_customers_restaurant_last_visit
  on public.customers (restaurant_id, last_visit desc);

-- inventory_items: restaurant_id + name for inventory page sort
create index if not exists idx_inventory_items_restaurant
  on public.inventory_items (restaurant_id);

-- stock_movements: restaurant_id + created_at for movement log
create index if not exists idx_stock_movements_restaurant_created
  on public.stock_movements (restaurant_id, created_at desc);

-- categories: restaurant_id + sort_order for menu queries
create index if not exists idx_categories_restaurant_sort
  on public.categories (restaurant_id, sort_order);

-- call_waiter_requests: restaurant_id + status for dashboard
create index if not exists idx_call_waiter_restaurant_status
  on public.call_waiter_requests (restaurant_id, status);

-- menu_item_modifier_groups: fast join for menu queries
create index if not exists idx_menu_item_mod_groups_item
  on public.menu_item_modifier_groups (menu_item_id);

create index if not exists idx_menu_item_mod_groups_group
  on public.menu_item_modifier_groups (group_id);

-- restaurants: slug lookup (the most critical query)
create unique index if not exists idx_restaurants_slug
  on public.restaurants (slug);

-- orders: restaurant_id + status for live orders IN filter
create index if not exists idx_orders_restaurant_status_created
  on public.orders (restaurant_id, status, created_at);
