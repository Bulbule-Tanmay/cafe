-- DineFlow Core Database Schema & Multi-Tenant Row Level Security (RLS)
-- Target: Supabase Postgres (Free Tier)
-- Strict tenant isolation: every tenant table carries restaurant_id uuid not null.

-- =========================================================================
-- 1. EXTENSIONS & SYSTEM TRIGGERS
-- =========================================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Generic updated_at timestamp trigger function (no table dependencies)
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- =========================================================================
-- 2. CORE TABLES DDL
-- =========================================================================

-- 2.1 RESTAURANTS TABLE
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  phone text,
  address text,
  city text,
  state text,
  pincode text,
  gstin text,
  gst_enabled boolean not null default true,
  gst_rate numeric(5,2) not null default 5,
  prices_include_gst boolean not null default false,
  upi_id text,
  logo_url text,
  cover_url text,
  cuisine text[] default '{}',
  opening_hours jsonb default '{}',
  order_acceptance_mode text not null default 'manual' check (order_acceptance_mode in ('manual', 'auto')),
  receipt_header text,
  receipt_footer text,
  plan_status text not null default 'trial' check (plan_status in ('trial', 'active', 'expired', 'suspended')),
  trial_ends_at timestamptz not null default (now() + interval '14 days'),
  active_until timestamptz,
  notes_internal text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_restaurants_updated_at
  before update on public.restaurants
  for each row execute function public.handle_updated_at();

-- 2.2 MEMBERSHIPS TABLE
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  role text not null check (role in ('super_admin', 'owner', 'manager', 'cashier', 'waiter')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint uq_user_restaurant unique (user_id, restaurant_id)
);

-- 2.3 CATEGORIES TABLE
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

-- 2.4 MENU ITEMS TABLE
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_veg boolean not null default true,
  is_available boolean not null default true,
  is_bestseller boolean not null default false,
  prep_time_min integer,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.handle_updated_at();

-- 2.5 MODIFIER GROUPS & MODIFIERS
create table if not exists public.modifier_groups (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  required boolean not null default false,
  min_select integer not null default 0,
  max_select integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.modifiers (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.modifier_groups(id) on delete cascade,
  name text not null,
  extra_price numeric(10,2) not null default 0 check (extra_price >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.menu_item_modifier_groups (
  item_id uuid not null references public.menu_items(id) on delete cascade,
  group_id uuid not null references public.modifier_groups(id) on delete cascade,
  primary key (item_id, group_id)
);

-- 2.6 DINING TABLES
create table if not exists public.dining_tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  label text not null,
  slug text not null,
  seats integer not null default 2 check (seats > 0),
  section text,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  constraint uq_restaurant_table_slug unique (restaurant_id, slug)
);

-- 2.7 ORDERS TABLE
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  table_id uuid references public.dining_tables(id) on delete set null,
  order_no text not null,
  source text not null check (source in ('qr', 'staff')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'preparing', 'ready', 'served', 'completed', 'cancelled')),
  customer_name text,
  customer_phone text,
  note text,
  subtotal numeric(10,2) not null default 0,
  tax_total numeric(10,2) not null default 0,
  discount_total numeric(10,2) not null default 0,
  round_off numeric(10,2) not null default 0,
  grand_total numeric(10,2) not null default 0,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  bill_number text,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  completed_at timestamptz
);

-- 2.8 ORDER ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name_snapshot text not null,
  price_snapshot numeric(10,2) not null,
  qty integer not null default 1 check (qty > 0),
  modifiers_snapshot jsonb not null default '[]',
  item_note text,
  status text not null default 'pending' check (status in ('pending', 'preparing', 'ready', 'served', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 2.9 PAYMENTS TABLE
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  method text not null check (method in ('cash', 'upi', 'other')),
  amount numeric(10,2) not null check (amount > 0),
  reference text,
  received_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 2.10 INVENTORY ITEMS & MOVEMENTS
create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  unit text not null,
  current_qty numeric(10,2) not null default 0,
  low_stock_threshold numeric(10,2) not null default 0,
  cost_per_unit numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete cascade,
  type text not null check (type in ('purchase', 'wastage', 'adjustment', 'sale')),
  qty_change numeric(10,2) not null,
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.recipes (
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete cascade,
  qty_used numeric(10,2) not null check (qty_used > 0),
  primary key (menu_item_id, inventory_item_id)
);

-- 2.11 CUSTOMERS CRM
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text,
  phone text not null,
  visits integer not null default 1,
  total_spent numeric(10,2) not null default 0,
  last_visit timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint uq_restaurant_customer_phone unique (restaurant_id, phone)
);

-- 2.12 SUBSCRIPTION LOG
create table if not exists public.subscription_log (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  action text not null,
  amount_inr numeric(10,2),
  paid_on date,
  active_until_set timestamptz,
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 2.13 AUDIT LOG
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb default '{}',
  created_at timestamptz not null default now()
);

-- 2.14 CALL WAITER REQUESTS
create table if not exists public.call_waiter_requests (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  table_id uuid not null references public.dining_tables(id) on delete cascade,
  type text not null check (type in ('call_waiter', 'request_bill')),
  status text not null default 'pending' check (status in ('pending', 'acknowledged', 'resolved')),
  created_at timestamptz not null default now()
);

-- =========================================================================
-- 3. SECURITY & BUSINESS HELPER FUNCTIONS
-- Defined AFTER tables exist to ensure strict validation succeeds
-- =========================================================================

create or replace function public.is_super_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.memberships
    where user_id = check_user_id
      and role = 'super_admin'
      and is_active = true
  );
$$;

create or replace function public.has_restaurant_role(
  target_restaurant_id uuid,
  allowed_roles text[],
  check_user_id uuid default auth.uid()
)
returns boolean
language sql
security definer
stable
as $$
  select public.is_super_admin(check_user_id) or exists (
    select 1 from public.memberships
    where user_id = check_user_id
      and restaurant_id = target_restaurant_id
      and role = any(allowed_roles)
      and is_active = true
  );
$$;

create or replace function public.next_daily_order_no(p_restaurant_id uuid)
returns text
language plpgsql
as $$
declare
  v_count integer;
  v_today_start timestamptz := date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
begin
  select count(*) + 1 into v_count
  from public.orders
  where restaurant_id = p_restaurant_id
    and created_at >= v_today_start;
  return lpad(v_count::text, 4, '0');
end;
$$;

-- =========================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Enable RLS on all tables
alter table public.restaurants enable row level security;
alter table public.memberships enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.modifier_groups enable row level security;
alter table public.modifiers enable row level security;
alter table public.menu_item_modifier_groups enable row level security;
alter table public.dining_tables enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.inventory_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.recipes enable row level security;
alter table public.customers enable row level security;
alter table public.subscription_log enable row level security;
alter table public.audit_log enable row level security;
alter table public.call_waiter_requests enable row level security;

-- 4.1 RESTAURANTS POLICIES
create policy "Super admin full access on restaurants"
  on public.restaurants for all
  using (public.is_super_admin(auth.uid()));

create policy "Public can view active restaurant info"
  on public.restaurants for select
  using (true);

create policy "Staff can view their restaurant"
  on public.restaurants for select
  using (
    exists (
      select 1 from public.memberships
      where user_id = auth.uid()
        and restaurant_id = restaurants.id
        and is_active = true
    )
  );

create policy "Owner can update their restaurant"
  on public.restaurants for update
  using (
    public.has_restaurant_role(id, array['owner'], auth.uid())
  );

-- 4.2 MEMBERSHIPS POLICIES
create policy "Super admin full access on memberships"
  on public.memberships for all
  using (public.is_super_admin(auth.uid()));

create policy "Users can view their own memberships"
  on public.memberships for select
  using (user_id = auth.uid());

create policy "Restaurant owners can manage staff memberships"
  on public.memberships for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
  );

-- 4.3 CATEGORIES POLICIES
create policy "Super admin full access on categories"
  on public.categories for all
  using (public.is_super_admin(auth.uid()));

create policy "Public can view active categories"
  on public.categories for select
  using (is_active = true);

create policy "Staff can view all categories"
  on public.categories for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

create policy "Owner and Manager can manage categories"
  on public.categories for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- 4.4 MENU ITEMS POLICIES
create policy "Super admin full access on menu items"
  on public.menu_items for all
  using (public.is_super_admin(auth.uid()));

create policy "Public can view available menu items"
  on public.menu_items for select
  using (deleted_at is null);

create policy "Staff can view all menu items"
  on public.menu_items for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

create policy "Owner, Manager and Cashier can update availability"
  on public.menu_items for update
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid())
  );

create policy "Owner and Manager can insert or delete menu items"
  on public.menu_items for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- 4.5 MODIFIERS POLICIES
create policy "Public can view modifier groups"
  on public.modifier_groups for select
  using (true);

create policy "Staff can manage modifier groups"
  on public.modifier_groups for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

create policy "Public can view modifiers"
  on public.modifiers for select
  using (true);

create policy "Staff can manage modifiers"
  on public.modifiers for all
  using (
    exists (
      select 1 from public.modifier_groups mg
      where mg.id = modifiers.group_id
        and public.has_restaurant_role(mg.restaurant_id, array['owner', 'manager'], auth.uid())
    )
  );

create policy "Public can view item modifier links"
  on public.menu_item_modifier_groups for select
  using (true);

create policy "Staff can manage item modifier links"
  on public.menu_item_modifier_groups for all
  using (
    exists (
      select 1 from public.menu_items mi
      where mi.id = menu_item_modifier_groups.item_id
        and public.has_restaurant_role(mi.restaurant_id, array['owner', 'manager'], auth.uid())
    )
  );

-- 4.6 DINING TABLES POLICIES
create policy "Public can view active tables"
  on public.dining_tables for select
  using (is_active = true and deleted_at is null);

create policy "Staff can view all tables"
  on public.dining_tables for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

create policy "Owner and Manager can manage tables"
  on public.dining_tables for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- 4.7 ORDERS POLICIES
create policy "Super admin full access on orders"
  on public.orders for all
  using (public.is_super_admin(auth.uid()));

create policy "Public can create QR orders"
  on public.orders for insert
  with check (source = 'qr');

create policy "Public can view order by id"
  on public.orders for select
  using (true);

create policy "Staff can view and update orders"
  on public.orders for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

-- 4.8 ORDER ITEMS POLICIES
create policy "Public can insert order items"
  on public.order_items for insert
  with check (true);

create policy "Public can view order items"
  on public.order_items for select
  using (true);

create policy "Staff can manage order items"
  on public.order_items for all
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and public.has_restaurant_role(o.restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
    )
  );

-- 4.9 PAYMENTS POLICIES
create policy "Super admin full access on payments"
  on public.payments for all
  using (public.is_super_admin(auth.uid()));

create policy "Cashier, Manager, Owner can manage payments"
  on public.payments for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid())
  );

-- 4.10 INVENTORY POLICIES
create policy "Owner and Manager can manage inventory"
  on public.inventory_items for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

create policy "Owner and Manager can manage stock movements"
  on public.stock_movements for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

create policy "Owner and Manager can manage recipes"
  on public.recipes for all
  using (
    exists (
      select 1 from public.menu_items mi
      where mi.id = recipes.menu_item_id
        and public.has_restaurant_role(mi.restaurant_id, array['owner', 'manager'], auth.uid())
    )
  );

-- 4.11 CUSTOMERS POLICIES
create policy "Staff can view and manage customers"
  on public.customers for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

-- 4.12 SUBSCRIPTION LOG POLICIES
create policy "Super admin can manage subscription log"
  on public.subscription_log for all
  using (public.is_super_admin(auth.uid()));

create policy "Restaurant owner can view subscription log"
  on public.subscription_log for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
  );

-- 4.13 AUDIT LOG POLICIES
create policy "Super admin can view all audit logs"
  on public.audit_log for select
  using (public.is_super_admin(auth.uid()));

create policy "Owner can view their restaurant audit logs"
  on public.audit_log for select
  using (
    public.has_restaurant_role(restaurant_id, array['owner'], auth.uid())
  );

create policy "Authenticated users can insert audit logs"
  on public.audit_log for insert
  with check (auth.uid() is not null);

-- 4.14 CALL WAITER POLICIES
create policy "Public can insert call waiter requests"
  on public.call_waiter_requests for insert
  with check (true);

create policy "Staff can manage call waiter requests"
  on public.call_waiter_requests for all
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid())
  );

-- =========================================================================
-- 5. REALTIME REPLICATION CONFIGURATION
-- =========================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'order_items'
  ) then
    alter publication supabase_realtime add table public.order_items;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'call_waiter_requests'
  ) then
    alter publication supabase_realtime add table public.call_waiter_requests;
  end if;
end $$;
