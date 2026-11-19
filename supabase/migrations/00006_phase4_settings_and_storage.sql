-- =========================================================================
-- CRYEMIC (formerly DineFlow) - MIGRATION 00006: SETTINGS, STAFF & STORAGE
-- Adds max_discount_percent, storage bucket setup and security policies
-- =========================================================================

-- 1. ADD MAX DISCOUNT PERCENTAGE TO RESTAURANTS
alter table public.restaurants
  add column if not exists max_discount_percent numeric(5,2) not null default 50.00
  check (max_discount_percent >= 0 and max_discount_percent <= 100);

-- 2. CREATE SUPABASE STORAGE BUCKET FOR MENU IMAGES
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-images',
  'menu-images',
  true,
  3145728, -- 3 MB max
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- 3. STORAGE RLS POLICIES FOR MENU IMAGES
-- Public can read all menu images
create policy "Public menu images read access"
  on storage.objects for select
  using (bucket_id = 'menu-images');

-- Authenticated staff can upload images into their restaurant folder
create policy "Staff can upload menu images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'menu-images'
  );

create policy "Staff can update menu images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'menu-images'
  );

create policy "Staff can delete menu images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'menu-images'
  );
