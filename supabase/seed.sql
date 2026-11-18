-- DineFlow Seed Script
-- Populates 1 demo restaurant ("Cafe Mocha"), 5 tables, categories, menu items, modifier groups, and inventory.

-- 1. DEMO RESTAURANT
insert into public.restaurants (
  id,
  name,
  slug,
  phone,
  address,
  city,
  state,
  pincode,
  gstin,
  gst_enabled,
  gst_rate,
  prices_include_gst,
  upi_id,
  cuisine,
  opening_hours,
  order_acceptance_mode,
  receipt_header,
  receipt_footer,
  plan_status,
  trial_ends_at,
  active_until,
  notes_internal
) values (
  'd1eef100-0000-0000-0000-000000000001',
  'Cafe Mocha',
  'cafe-mocha',
  '+91 98765 43210',
  '12, 100 Feet Road, Indiranagar',
  'Bengaluru',
  'Karnataka',
  '560038',
  '29AAAAA0000A1Z5',
  true,
  5.00,
  false,
  'cafemocha@okaxis',
  array['Artisanal Coffee', 'Gourmet Sandwiches', 'Fresh Bakes', 'Breakfast'],
  '{"monday": "08:00 - 23:00", "tuesday": "08:00 - 23:00", "wednesday": "08:00 - 23:00", "thursday": "08:00 - 23:00", "friday": "08:00 - 23:30", "saturday": "08:00 - 23:30", "sunday": "08:00 - 23:00"}'::jsonb,
  'manual',
  'Cafe Mocha — Indiranagar\nFreshly brewed everyday',
  'Thank you for dining with us!\nGSTIN: 29AAAAA0000A1Z5 | FSSAI: 11223344556677\nVisit again!',
  'active',
  now() + interval '30 days',
  now() + interval '365 days',
  'Demo flagship café for onboarding showcases'
) on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug;

-- 2. CATEGORIES
insert into public.categories (id, restaurant_id, name, sort_order, is_active) values
  ('c1000000-0000-0000-0000-000000000001', 'd1eef100-0000-0000-0000-000000000001', 'Hot Brews & Espresso', 1, true),
  ('c1000000-0000-0000-0000-000000000002', 'd1eef100-0000-0000-0000-000000000001', 'Cold Brews & Iced', 2, true),
  ('c1000000-0000-0000-0000-000000000003', 'd1eef100-0000-0000-0000-000000000001', 'Gourmet Sandwiches & Toasties', 3, true),
  ('c1000000-0000-0000-0000-000000000004', 'd1eef100-0000-0000-0000-000000000001', 'Fresh Bakery & Desserts', 4, true),
  ('c1000000-0000-0000-0000-000000000005', 'd1eef100-0000-0000-0000-000000000001', 'Artisan Teas & Coolers', 5, true)
on conflict (id) do nothing;

-- 3. MENU ITEMS
insert into public.menu_items (
  id, restaurant_id, category_id, name, description, price, is_veg, is_available, is_bestseller, prep_time_min, sort_order
) values
  -- Hot Brews
  ('m1000000-0000-0000-0000-000000000001', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Double Espresso', 'Double shot of single-origin Chikmagalur Arabica with golden crema.', 130.00, true, true, false, 5, 1),
  ('m1000000-0000-0000-0000-000000000002', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Flat White', 'Velvety micro-foamed milk poured over a rich double ristretto.', 180.00, true, true, true, 7, 2),
  ('m1000000-0000-0000-0000-000000000003', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Signature Cafe Mocha', 'Dark Belgian chocolate melted into espresso and silky steamed milk.', 210.00, true, true, true, 8, 3),
  ('m1000000-0000-0000-0000-000000000004', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Classic South Indian Filter Coffee', 'Traditional chicory-infused decoction frothed high with creamy farm milk.', 110.00, true, true, true, 6, 4),

  -- Cold Brews
  ('m1000000-0000-0000-0000-000000000005', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', '18-Hour Steeped Cold Brew', 'Smooth, naturally sweet black cold brew steeped for 18 hours.', 190.00, true, true, false, 3, 1),
  ('m1000000-0000-0000-0000-000000000006', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'Vietnamese Condensed Milk Iced Coffee', 'Bold dark roast cold brew shaken over ice with sweetened condensed milk.', 220.00, true, true, true, 5, 2),
  ('m1000000-0000-0000-0000-000000000007', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'Citrus Tonic Cold Brew', 'Artisan Indian tonic water layered with cold brew and fresh orange peel.', 230.00, true, true, false, 5, 3),

  -- Sandwiches & Toasties
  ('m1000000-0000-0000-0000-000000000008', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'Mumbai Masala Grilled Toastie', 'Spiced potato mash, beetroot, cucumber, mint chutney and Amul cheese.', 195.00, true, true, true, 12, 1),
  ('m1000000-0000-0000-0000-000000000009', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'Smoked Paneer Tikka Focaccia', 'Tandoori-spiced paneer chunks, roasted bell peppers, garlic aioli on herb focaccia.', 245.00, true, true, false, 14, 2),
  ('m1000000-0000-0000-0000-000000000010', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'Roast Chicken & Cheddar Melt', 'Herbed pulled roast chicken, aged English cheddar, caramelized onions on sourdough.', 285.00, false, true, true, 15, 3),

  -- Bakery & Desserts
  ('m1000000-0000-0000-0000-000000000011', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000004', 'French Butter Croissant', 'Flaky, buttery multi-layered croissant baked fresh every morning.', 145.00, true, true, false, 3, 1),
  ('m1000000-0000-0000-0000-000000000012', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000004', 'Dark Chocolate Sea Salt Brownie', 'Fudgy 70% dark chocolate brownie finished with Cornish sea salt flakes.', 175.00, true, true, true, 4, 2),

  -- Refreshers
  ('m1000000-0000-0000-0000-000000000013', 'd1eef100-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000005', 'Kaffir Lime & Lemongrass Iced Tea', 'Brewed Nilgiri black tea infused with fresh crushed kaffir lime and lemongrass.', 160.00, true, true, false, 5, 1)
on conflict (id) do nothing;

-- 4. MODIFIER GROUPS & MODIFIERS
insert into public.modifier_groups (id, restaurant_id, name, required, min_select, max_select) values
  ('g1000000-0000-0000-0000-000000000001', 'd1eef100-0000-0000-0000-000000000001', 'Milk Choice', false, 0, 1),
  ('g1000000-0000-0000-0000-000000000002', 'd1eef100-0000-0000-0000-000000000001', 'Sweetness Level', false, 0, 1),
  ('g1000000-0000-0000-0000-000000000003', 'd1eef100-0000-0000-0000-000000000001', 'Espresso Add-ons', false, 0, 2)
on conflict (id) do nothing;

insert into public.modifiers (id, group_id, name, extra_price) values
  ('mod00000-0000-0000-0000-000000000001', 'g1000000-0000-0000-0000-000000000001', 'Oat Milk', 45.00),
  ('mod00000-0000-0000-0000-000000000002', 'g1000000-0000-0000-0000-000000000001', 'Almond Milk', 55.00),
  ('mod00000-0000-0000-0000-000000000003', 'g1000000-0000-0000-0000-000000000001', 'Lactose-Free Milk', 30.00),

  ('mod00000-0000-0000-0000-000000000004', 'g1000000-0000-0000-0000-000000000002', 'Less Sweet', 0.00),
  ('mod00000-0000-0000-0000-000000000005', 'g1000000-0000-0000-0000-000000000002', 'Sugar-Free Stevia', 10.00),

  ('mod00000-0000-0000-0000-000000000006', 'g1000000-0000-0000-0000-000000000003', 'Extra Espresso Shot', 50.00),
  ('mod00000-0000-0000-0000-000000000007', 'g1000000-0000-0000-0000-000000000003', 'Madagascar Vanilla Syrup', 35.00)
on conflict (id) do nothing;

-- Link modifier groups to coffee items
insert into public.menu_item_modifier_groups (item_id, group_id) values
  ('m1000000-0000-0000-0000-000000000002', 'g1000000-0000-0000-0000-000000000001'),
  ('m1000000-0000-0000-0000-000000000002', 'g1000000-0000-0000-0000-000000000003'),
  ('m1000000-0000-0000-0000-000000000003', 'g1000000-0000-0000-0000-000000000001'),
  ('m1000000-0000-0000-0000-000000000003', 'g1000000-0000-0000-0000-000000000002'),
  ('m1000000-0000-0000-0000-000000000003', 'g1000000-0000-0000-0000-000000000003')
on conflict do nothing;

-- 5. DINING TABLES (5 Tables)
insert into public.dining_tables (id, restaurant_id, label, slug, seats, section, is_active) values
  ('t1000000-0000-0000-0000-000000000001', 'd1eef100-0000-0000-0000-000000000001', 'Table 1', 'table-1', 2, 'Window Seat', true),
  ('t1000000-0000-0000-0000-000000000002', 'd1eef100-0000-0000-0000-000000000001', 'Table 2', 'table-2', 4, 'Main Hall', true),
  ('t1000000-0000-0000-0000-000000000003', 'd1eef100-0000-0000-0000-000000000001', 'Table 3', 'table-3', 4, 'Main Hall', true),
  ('t1000000-0000-0000-0000-000000000004', 'd1eef100-0000-0000-0000-000000000001', 'Table 4', 'table-4', 6, 'Courtyard Garden', true),
  ('t1000000-0000-0000-0000-000000000005', 'd1eef100-0000-0000-0000-000000000001', 'Table 5', 'table-5', 2, 'Verandah', true)
on conflict (id) do nothing;

-- 6. INVENTORY ITEMS
insert into public.inventory_items (id, restaurant_id, name, unit, current_qty, low_stock_threshold, cost_per_unit) values
  ('inv00000-0000-0000-0000-000000000001', 'd1eef100-0000-0000-0000-000000000001', 'Chikmagalur Arabica Beans', 'kg', 18.50, 5.00, 950.00),
  ('inv00000-0000-0000-0000-000000000002', 'd1eef100-0000-0000-0000-000000000001', 'Organic Whole Milk', 'liter', 42.00, 10.00, 68.00),
  ('inv00000-0000-0000-0000-000000000003', 'd1eef100-0000-0000-0000-000000000001', 'Barista Oat Milk', 'liter', 14.00, 4.00, 240.00),
  ('inv00000-0000-0000-0000-000000000004', 'd1eef100-0000-0000-0000-000000000001', 'Belgian Dark Chocolate Callets 70%', 'kg', 7.50, 2.50, 680.00),
  ('inv00000-0000-0000-0000-000000000005', 'd1eef100-0000-0000-0000-000000000001', 'Artisan Sourdough Loaves', 'unit', 10.00, 3.00, 90.00)
on conflict (id) do nothing;
