-- FRNXUP ADS PHASE 6.1 VERIFICATION
-- Read-only checks. Run after applying migration 20270102000003.

-- 1) CPM billing must remain disabled unless separately authorised.
SELECT
  ads_enabled,
  ads_cpm_billing_enabled,
  cpm_rate_ngn_kobo_per_1000,
  cpm_rate_usd_cents_per_1000
FROM public.ad_platform_settings
WHERE id = true;

-- 2) Confirm feed delivery is wired to the budget helper, and the helper
-- synchronises the budget state before allowing delivery.
SELECT
  position('frnxup_ads_campaign_has_budget(c.id)' IN lower(feed_def)) > 0
    AS feed_calls_budget_helper,
  position('frnxup_ads_sync_campaign_budget_state(p_campaign_id)' IN lower(helper_def)) > 0
    AS helper_calls_budget_sync
FROM (
  SELECT pg_get_functiondef('public.frnxup_ads_get_feed(integer,text)'::regprocedure) AS feed_def
) f
CROSS JOIN (
  SELECT pg_get_functiondef('public.frnxup_ads_campaign_has_budget(uuid)'::regprocedure) AS helper_def
) h;

-- 3) Confirm the verified-impression function performs a final sync after
-- its billing/ledger logic and before returning success.
WITH fn AS (
  SELECT lower(pg_get_functiondef(
    'public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid)'::regprocedure
  )) AS def
), marker AS (
  SELECT def,
    position('-- final budget-state reconciliation' IN def) AS marker_pos
  FROM fn
)
SELECT
  marker_pos > 0 AS final_sync_comment_present,
  position('perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);'
    IN substring(def FROM marker_pos)) > 0 AS final_sync_call_after_comment,
  position('perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);'
    IN substring(def FROM marker_pos))
    < position('return true;' IN substring(def FROM marker_pos)) AS final_sync_before_success_return
FROM marker;

-- 4) Check the five Phase 6 lifecycle routines still exist.
SELECT
  to_regprocedure('public.frnxup_ads_sync_campaign_budget_state(uuid)') IS NOT NULL
    AS budget_sync_function,
  to_regprocedure('public.frnxup_ads_prepare_campaign_checkout(uuid,bigint,boolean,text,text,text)') IS NOT NULL
    AS topup_checkout_function,
  to_regprocedure('public.frnxup_payment_confirm_campaign(uuid,text,text)') IS NOT NULL
    AS payment_confirmation_function,
  to_regprocedure('public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid)') IS NOT NULL
    AS viewable_impression_function,
  to_regprocedure('public.frnxup_ads_business_billing_summary()') IS NOT NULL
    AS billing_summary_function;

-- 5) Current budget state for the two campaigns previously audited.
SELECT
  c.campaign_name,
  c.status,
  c.pause_reason,
  c.total_budget_kobo,
  COALESCE(SUM(l.amount_kobo), 0) AS available_balance_kobo
FROM public.ad_campaigns c
LEFT JOIN public.ad_budget_ledger l
  ON l.campaign_id = c.id
 AND l.currency_code = COALESCE(c.currency_code, 'NGN')
WHERE c.id IN (
  '14cfa8f7-2188-4d1c-8083-5c3a1d8cd99c',
  '989c6b02-d9c1-41ae-b3e7-bc04f8bb298d'
)
GROUP BY c.id, c.campaign_name, c.status, c.pause_reason, c.total_budget_kobo
ORDER BY c.campaign_name;
