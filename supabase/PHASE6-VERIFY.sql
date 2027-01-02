-- FRNXUP ADS PHASE 6 — READ-ONLY VERIFICATION
-- Run after applying 20270102000002_frnxup_ads_campaign_budget_lifecycle.sql.
-- All financial amounts are minor units: NGN=kobo, USD=cents.

-- 1) Platform switches and CPM rates. CPM billing must remain OFF until separately approved.
SELECT
  ads_enabled,
  ads_cpm_billing_enabled,
  cpm_rate_ngn_kobo_per_1000,
  cpm_rate_usd_cents_per_1000
FROM public.ad_platform_settings
WHERE id = true;

-- 2) Budget, confirmed funding, spending and available balance by campaign.
SELECT
  c.id AS campaign_id,
  c.campaign_name,
  c.currency_code,
  c.total_budget_kobo AS budget_minor,
  COALESCE(f.funded_minor, 0) AS confirmed_funding_minor,
  COALESCE(s.spent_minor, 0) AS spent_minor,
  COALESCE(b.available_minor, 0) AS available_balance_minor,
  c.status,
  c.pause_reason,
  CASE
    WHEN COALESCE(f.funded_minor, 0) < c.total_budget_kobo THEN 'FUNDING BELOW BUDGET'
    WHEN COALESCE(b.available_minor, 0) <= 0 THEN 'NO AVAILABLE FUNDS'
    WHEN COALESCE(s.spent_minor, 0) >= c.total_budget_kobo THEN 'BUDGET SPENT'
    ELSE 'FUNDED'
  END AS budget_check
FROM public.ad_campaigns c
LEFT JOIN LATERAL (
  SELECT SUM(CASE
    WHEN l.entry_type = 'funding' THEN l.amount_kobo
    WHEN l.entry_type = 'adjustment' AND l.amount_kobo > 0 THEN l.amount_kobo
    ELSE 0 END) AS funded_minor
  FROM public.ad_budget_ledger l
  WHERE l.campaign_id = c.id
    AND l.currency_code = COALESCE(c.currency_code, 'NGN')
    AND l.entry_type IN ('funding', 'adjustment')
) f ON true
LEFT JOIN LATERAL (
  SELECT SUM(-l.amount_kobo) AS spent_minor
  FROM public.ad_budget_ledger l
  WHERE l.campaign_id = c.id
    AND l.currency_code = COALESCE(c.currency_code, 'NGN')
    AND l.entry_type = 'spend'
) s ON true
LEFT JOIN LATERAL (
  SELECT SUM(l.amount_kobo) AS available_minor
  FROM public.ad_budget_ledger l
  WHERE l.campaign_id = c.id
    AND l.currency_code = COALESCE(c.currency_code, 'NGN')
) b ON true
ORDER BY c.created_at DESC;

-- 3) Confirm the advertiser-approved historical top-up was applied exactly once.
SELECT
  p.id AS payment_id,
  p.campaign_id,
  c.campaign_name,
  p.amount_kobo AS payment_minor,
  p.budget_increase_minor,
  p.currency_code,
  p.status AS payment_status,
  c.total_budget_kobo AS current_campaign_budget_minor,
  (SELECT COUNT(*) FROM public.ad_campaign_budget_events e
    WHERE e.payment_id = p.id AND e.event_type = 'budget_increased') AS budget_increase_event_count
FROM public.ad_campaign_payments p
JOIN public.ad_campaigns c ON c.id = p.campaign_id
WHERE p.id = '49f285c3-57f6-41a1-9495-e666eea67f24'::uuid;

-- 4) Budget lifecycle audit trail (latest 50 entries).
SELECT
  e.created_at,
  c.campaign_name,
  e.event_type,
  e.previous_status,
  e.new_status,
  e.previous_budget_minor,
  e.new_budget_minor,
  e.amount_minor,
  e.currency_code,
  e.payment_id,
  e.details
FROM public.ad_campaign_budget_events e
JOIN public.ad_campaigns c ON c.id = e.campaign_id
ORDER BY e.created_at DESC
LIMIT 50;

-- 5) Duplicate funding ledger references must return no rows.
SELECT payment_id, COUNT(*) AS funding_rows
FROM public.ad_budget_ledger
WHERE entry_type = 'funding' AND payment_id IS NOT NULL
GROUP BY payment_id
HAVING COUNT(*) > 1;

-- 6) Duplicate CPM spend references must return no rows.
SELECT source_impression_id, COUNT(*) AS spend_rows
FROM public.ad_budget_ledger
WHERE entry_type = 'spend' AND source_impression_id IS NOT NULL
GROUP BY source_impression_id
HAVING COUNT(*) > 1;

-- 7) Required Phase 6 columns and routines must exist.
SELECT
  to_regprocedure('public.frnxup_ads_sync_campaign_budget_state(uuid)') IS NOT NULL AS budget_state_sync_ready,
  to_regprocedure('public.frnxup_ads_prepare_campaign_checkout(uuid,bigint,boolean,text,text,text)') IS NOT NULL AS campaign_topup_checkout_ready,
  to_regprocedure('public.frnxup_payment_confirm_campaign(uuid,text,text)') IS NOT NULL AS provider_settlement_ready,
  to_regprocedure('public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid)') IS NOT NULL AS viewable_impression_billing_ready,
  to_regprocedure('public.frnxup_ads_business_billing_summary()') IS NOT NULL AS advertiser_budget_dashboard_ready;

SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND ((table_name = 'ad_campaigns' AND column_name IN ('pause_reason','budget_resume_status','budget_exhausted_at'))
    OR (table_name = 'ad_campaign_payments' AND column_name = 'budget_increase_minor'))
ORDER BY table_name, column_name;
