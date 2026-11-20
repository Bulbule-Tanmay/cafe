-- =====================================================================
-- 00013_fix_rls_policies.sql
-- Cryemic Security & Correctness: Fix RLS Policies Across Coupons,
-- Campaigns, Push Subscriptions, Redemptions, Audit Logs, Invoices & Storage
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. FIX COUPONS POLICIES
-- Removes schema-qualified column bug (public.coupons.restaurant_id)
-- Adds Super Admin bypass and enforces owner/manager authorization
-- ---------------------------------------------------------------------
drop policy if exists "Staff can manage coupons for their restaurant" on public.coupons;
drop policy if exists "Super admin full access on coupons" on public.coupons;
drop policy if exists "Staff can view coupons for their restaurant" on public.coupons;
drop policy if exists "Owner and Manager can insert coupons" on public.coupons;
drop policy if exists "Owner and Manager can update coupons" on public.coupons;
drop policy if exists "Owner and Manager can delete coupons" on public.coupons;

-- Super admin full access
create policy "Super admin full access on coupons"
  on public.coupons for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view all coupons (active/inactive) for their restaurant
create policy "Staff can view coupons for their restaurant"
  on public.coupons for select
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid())
  );

-- Owner and Manager can insert coupons
create policy "Owner and Manager can insert coupons"
  on public.coupons for insert
  to authenticated
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Owner and Manager can update coupons
create policy "Owner and Manager can update coupons"
  on public.coupons for update
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Owner and Manager can delete coupons
create policy "Owner and Manager can delete coupons"
  on public.coupons for delete
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 2. FIX CAMPAIGNS POLICIES
-- Removes schema-qualified column bug (public.campaigns.restaurant_id)
-- Adds Super Admin bypass and separates commands with WITH CHECK
-- ---------------------------------------------------------------------
drop policy if exists "Staff can view and manage campaigns for their restaurant" on public.campaigns;
drop policy if exists "Super admin full access on campaigns" on public.campaigns;
drop policy if exists "Staff can view campaigns for their restaurant" on public.campaigns;
drop policy if exists "Owner and Manager can insert campaigns" on public.campaigns;
drop policy if exists "Owner and Manager can update campaigns" on public.campaigns;
drop policy if exists "Owner and Manager can delete campaigns" on public.campaigns;

-- Super admin full access
create policy "Super admin full access on campaigns"
  on public.campaigns for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view campaigns for their restaurant
create policy "Staff can view campaigns for their restaurant"
  on public.campaigns for select
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Owner and Manager can insert campaigns
create policy "Owner and Manager can insert campaigns"
  on public.campaigns for insert
  to authenticated
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Owner and Manager can update campaigns
create policy "Owner and Manager can update campaigns"
  on public.campaigns for update
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Owner and Manager can delete campaigns
create policy "Owner and Manager can delete campaigns"
  on public.campaigns for delete
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 3. FIX PUSH SUBSCRIPTIONS POLICIES
-- Removes schema-qualified column bug (public.push_subscriptions.restaurant_id)
-- Adds Super Admin bypass and allows staff management
-- ---------------------------------------------------------------------
drop policy if exists "Staff can view subscriptions for their restaurant" on public.push_subscriptions;
drop policy if exists "Staff can manage subscriptions for their restaurant" on public.push_subscriptions;
drop policy if exists "Super admin full access on push subscriptions" on public.push_subscriptions;
drop policy if exists "Staff can view push subscriptions for their restaurant" on public.push_subscriptions;
drop policy if exists "Staff can manage push subscriptions for their restaurant" on public.push_subscriptions;

-- Super admin full access
create policy "Super admin full access on push subscriptions"
  on public.push_subscriptions for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view push subscriptions
create policy "Staff can view push subscriptions for their restaurant"
  on public.push_subscriptions for select
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Staff can manage push subscriptions
create policy "Staff can manage push subscriptions for their restaurant"
  on public.push_subscriptions for all
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 4. FIX COUPON REDEMPTIONS POLICIES
-- Adds missing INSERT policy, Super Admin bypass and fixes schema-qualification
-- ---------------------------------------------------------------------
drop policy if exists "Staff can view redemptions for their restaurant" on public.coupon_redemptions;
drop policy if exists "Super admin full access on coupon redemptions" on public.coupon_redemptions;
drop policy if exists "Staff can view coupon redemptions for their restaurant" on public.coupon_redemptions;
drop policy if exists "Staff can insert coupon redemptions for their restaurant" on public.coupon_redemptions;

-- Super admin full access
create policy "Super admin full access on coupon redemptions"
  on public.coupon_redemptions for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view redemptions
create policy "Staff can view coupon redemptions for their restaurant"
  on public.coupon_redemptions for select
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid())
  );

-- Staff can insert redemptions
create policy "Staff can insert coupon redemptions for their restaurant"
  on public.coupon_redemptions for insert
  to authenticated
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 5. FIX CAMPAIGN RECIPIENTS POLICIES
-- Removes schema-qualified column bug (public.campaign_recipients.restaurant_id)
-- Adds Super Admin bypass
-- ---------------------------------------------------------------------
drop policy if exists "Staff can view campaign recipients for their restaurant" on public.campaign_recipients;
drop policy if exists "Staff can manage campaign recipients for their restaurant" on public.campaign_recipients;
drop policy if exists "Super admin full access on campaign recipients" on public.campaign_recipients;
drop policy if exists "Staff can view campaign recipients for their restaurant" on public.campaign_recipients;
drop policy if exists "Staff can manage campaign recipients for their restaurant" on public.campaign_recipients;

-- Super admin full access
create policy "Super admin full access on campaign recipients"
  on public.campaign_recipients for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view campaign recipients
create policy "Staff can view campaign recipients for their restaurant"
  on public.campaign_recipients for select
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Staff can manage campaign recipients
create policy "Staff can manage campaign recipients for their restaurant"
  on public.campaign_recipients for all
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 6. FIX AUDIT LOG POLICIES
-- Restores missing INSERT policy for authenticated staff and super admins
-- ---------------------------------------------------------------------
drop policy if exists "Authenticated users can insert audit logs for their restaurant" on public.audit_log;

create policy "Authenticated users can insert audit logs for their restaurant"
  on public.audit_log for insert
  to authenticated
  with check (
    public.is_super_admin(auth.uid()) or
    (restaurant_id is not null and public.has_restaurant_role(restaurant_id, array['owner', 'manager', 'cashier', 'waiter'], auth.uid()))
  );

-- ---------------------------------------------------------------------
-- 7. FIX MENU IMPORT LOGS POLICIES
-- Adds missing INSERT policy, Super Admin bypass and fixes schema-qualification
-- ---------------------------------------------------------------------
drop policy if exists "Staff can view import logs for their restaurant" on public.menu_import_logs;
drop policy if exists "Super admin full access on menu import logs" on public.menu_import_logs;
drop policy if exists "Staff can view import logs for their restaurant" on public.menu_import_logs;
drop policy if exists "Staff can insert import logs for their restaurant" on public.menu_import_logs;

-- Super admin full access
create policy "Super admin full access on menu import logs"
  on public.menu_import_logs for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can view import logs
create policy "Staff can view import logs for their restaurant"
  on public.menu_import_logs for select
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- Staff can insert import logs
create policy "Staff can insert import logs for their restaurant"
  on public.menu_import_logs for insert
  to authenticated
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 8. FIX INVOICES POLICIES
-- Adds Super Admin bypass and owner/manager management policy
-- ---------------------------------------------------------------------
drop policy if exists "Super admin full access on invoices" on public.invoices;
drop policy if exists "Staff can manage invoices for their restaurant" on public.invoices;

-- Super admin full access
create policy "Super admin full access on invoices"
  on public.invoices for all
  to authenticated
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- Staff can manage invoices
create policy "Staff can manage invoices for their restaurant"
  on public.invoices for all
  to authenticated
  using (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  )
  with check (
    public.has_restaurant_role(restaurant_id, array['owner', 'manager'], auth.uid())
  );

-- ---------------------------------------------------------------------
-- 9. FIX STORAGE OBJECTS POLICIES (DEPRECATIONS & WITH CHECK)
-- ---------------------------------------------------------------------
drop policy if exists "Staff can upload menu images" on storage.objects;
drop policy if exists "Staff can update menu images" on storage.objects;
drop policy if exists "Staff can delete menu images" on storage.objects;

create policy "Staff can upload menu images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'menu-images');

create policy "Staff can update menu images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'menu-images')
  with check (bucket_id = 'menu-images');

create policy "Staff can delete menu images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'menu-images');

-- Ensure marketing bucket update policy has WITH CHECK
drop policy if exists "Staff can update marketing images" on storage.objects;

create policy "Staff can update marketing images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'marketing')
  with check (bucket_id = 'marketing');
