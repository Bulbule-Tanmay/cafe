-- =========================================================================
-- CRYEMIC (formerly DineFlow) - MIGRATION 00005: SUBSCRIPTIONS RLS POLICIES
-- Adds INSERT and UPDATE policies on public.subscriptions for restaurant owners
-- =========================================================================

-- 1. Allow owners to record new subscription initialization
create policy "Owners can create restaurant subscriptions"
  on public.subscriptions for insert
  with check (public.has_restaurant_role(restaurant_id, array['owner'], auth.uid()));

-- 2. Allow owners to update cancellation status of their restaurant subscriptions
create policy "Owners can update restaurant subscriptions"
  on public.subscriptions for update
  using (public.has_restaurant_role(restaurant_id, array['owner'], auth.uid()))
  with check (public.has_restaurant_role(restaurant_id, array['owner'], auth.uid()));

-- 3. Super admin full access on subscriptions
create policy "Super admin can manage subscriptions"
  on public.subscriptions for all
  using (public.is_super_admin(auth.uid()));

-- 4. Update default Starter plan with active Razorpay plan ID if unset
update public.plans
set razorpay_plan_id = 'plan_U24OfcaAJ9UfPW'
where code = 'starter' and (razorpay_plan_id is null or razorpay_plan_id = 'plan_starter_monthly');
