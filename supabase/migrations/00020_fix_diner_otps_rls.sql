-- =====================================================================
-- 00020_fix_diner_otps_rls.sql
-- Security Fix: Lock down public.diner_otps to service_role only.
-- Previously 00019_takeaway_ordering.sql created an open policy:
--   using (true) with check (true)
-- exposing OTP codes to anon/authenticated callers.
-- sendDinerOtpAction & verifyDinerOtpAction already use createAdminClient().
-- =====================================================================

alter table public.diner_otps enable row level security;

drop policy if exists "Service role and secure RPCs manage diner otps" on public.diner_otps;
drop policy if exists "Service role manages diner otps" on public.diner_otps;

-- Block direct table access from anon and authenticated clients
revoke all on table public.diner_otps from anon, authenticated;
grant all on table public.diner_otps to service_role;

create policy "Service role manages diner otps"
  on public.diner_otps for all
  to service_role
  using (true)
  with check (true);
