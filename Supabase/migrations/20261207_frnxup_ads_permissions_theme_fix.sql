-- FRNXUP ADS HOTFIX: grant authenticated PostgREST table privileges.
-- Existing RLS policies remain in force and continue to restrict row access.
-- This is safe to run more than once.
grant usage on schema public to authenticated;
grant select, insert, update on public.ad_business_accounts to authenticated;
grant select, insert, update, delete on public.ad_campaigns to authenticated;
grant select, insert, update on public.ad_creatives to authenticated;
grant select, insert on public.ad_campaign_payments to authenticated;
grant select on public.ad_budget_ledger, public.ad_impressions, public.ad_clicks, public.ad_admin_logs to authenticated;
grant select, update on public.ad_platform_settings to authenticated;
