-- ============================================================================
-- Mercian Wealth — Supabase RLS & Security Advisor Hardening (2026-12-13)
-- Fixes:
--   1. Enables RLS on public.instagram_leads (admin-only access)
--   2. Removes unused PostGIS extension (eliminates public.spatial_ref_sys RLS error)
--   3. Removes wide-open public SELECT/INSERT policies on invoices, quotes,
--      quote_items, user_notifications, and portfolio_requests
--   4. Locks search_path on all custom functions (eliminates mutable search_path)
--   5. Revokes anon/authenticated RPC EXECUTE on SECURITY DEFINER trigger functions
-- ============================================================================

-- 1. Lock down public.instagram_leads (was RLS OFF -> public!)
ALTER TABLE IF EXISTS public.instagram_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage instagram_leads" ON public.instagram_leads;
CREATE POLICY "Admins manage instagram_leads"
  ON public.instagram_leads
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 2. Remove unused PostGIS extension safely (RESTRICT refuses if any column depends on it)
DROP EXTENSION IF EXISTS postgis RESTRICT;

-- 3. Remove overly permissive public SELECT/INSERT policies
--    (Public quote/invoice links & portfolio requests use server-side supabaseAdmin)
DROP POLICY IF EXISTS "Public link read access on invoices" ON public.invoices;
DROP POLICY IF EXISTS "Public token read access on quotes" ON public.quotes;
DROP POLICY IF EXISTS "Public read on quote_items" ON public.quote_items;

DROP POLICY IF EXISTS "Client view own quote_items" ON public.quote_items;
CREATE POLICY "Client view own quote_items"
  ON public.quote_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.quotes q
      WHERE q.id = quote_items.quote_id
        AND q.client_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "System and users can insert notifications" ON public.user_notifications;
DROP POLICY IF EXISTS "Authenticated users insert own notifications" ON public.user_notifications;
CREATE POLICY "Authenticated users insert own notifications"
  ON public.user_notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Allow anonymous inserts to portfolio_requests" ON public.portfolio_requests;
DROP POLICY IF EXISTS "Admins manage portfolio_requests" ON public.portfolio_requests;
CREATE POLICY "Admins manage portfolio_requests"
  ON public.portfolio_requests
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. Lock function search_path to public, pg_temp (fixes all function_search_path_mutable warnings)
ALTER FUNCTION public.handle_project_status_update() SET search_path = public, pg_temp;
ALTER FUNCTION public.handle_new_project_approval() SET search_path = public, pg_temp;
ALTER FUNCTION public.log_activity_changes() SET search_path = public, pg_temp;
ALTER FUNCTION public.handle_new_message() SET search_path = public, pg_temp;
ALTER FUNCTION public.set_current_timestamp_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.auto_provision_new_project() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_supabase_url() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_project_amount_paid() SET search_path = public, pg_temp;
ALTER FUNCTION public.log_action_request_activity() SET search_path = public, pg_temp;
ALTER FUNCTION public.handle_admin_notifications() SET search_path = public, pg_temp;
ALTER FUNCTION public.convert_lead_to_quote(uuid, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.log_activity_trigger() SET search_path = public, pg_temp;

-- 5. Revoke direct RPC EXECUTE from anon & authenticated on SECURITY DEFINER trigger/internal functions
--    (Postgres triggers still fire internally; service_role retains full execute)
REVOKE EXECUTE ON FUNCTION public.auto_provision_new_project() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_client_role_conversion() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.convert_lead_to_quote(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_supabase_url() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_admin_notifications() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_message() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_project_approval() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_project_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_project_status_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_action_request_activity() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_activity_changes() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_activity_trigger() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_admin_on_lead_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_admin_on_message_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_admin_on_session_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_client_on_action_request() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_client_on_notification_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_project_amount_paid() FROM PUBLIC, anon, authenticated;

-- Keep is_admin() callable by authenticated (needed for RLS policies), revoke from anon/PUBLIC
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- 6. Scope all auth/admin policies from TO public -> TO authenticated so anon never evaluates is_admin()
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND 'public' = ANY(roles)
      AND (
        coalesce(qual, '') ILIKE '%is_admin%'
        OR coalesce(with_check, '') ILIKE '%is_admin%'
        OR coalesce(qual, '') ILIKE '%profiles%'
        OR coalesce(with_check, '') ILIKE '%profiles%'
        OR coalesce(qual, '') ILIKE '%auth.uid()%'
        OR coalesce(with_check, '') ILIKE '%auth.uid()%'
      )
  LOOP
    EXECUTE format('ALTER POLICY %I ON public.%I TO authenticated', pol.policyname, pol.tablename);
  END LOOP;
END $$;
