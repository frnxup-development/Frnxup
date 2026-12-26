-- Run before the Phase 10 migration. Every *_ready value must be true.
-- This checks the shared Payment Hub, Phase 8 memberships, USD ledger and secure storage.
with required_columns as (
  select count(*) as present
  from information_schema.columns
  where table_schema='public'
    and (table_name,column_name) in (
      ('frnxup_payment_transactions','user_id'),
      ('frnxup_payment_transactions','product_type'),
      ('frnxup_payment_transactions','campaign_id'),
      ('frnxup_payment_transactions','campaign_payment_id'),
      ('frnxup_payment_transactions','provider'),
      ('frnxup_payment_transactions','payment_method'),
      ('frnxup_payment_transactions','amount_minor'),
      ('frnxup_payment_transactions','currency_code'),
      ('frnxup_payment_transactions','merchant_reference'),
      ('frnxup_payment_transactions','provider_reference'),
      ('frnxup_payment_transactions','status'),
      ('frnxup_payment_transactions','provider_status'),
      ('frnxup_payment_transactions','checkout_url'),
      ('frnxup_payment_transactions','metadata'),
      ('frnxup_payment_transactions','failure_reason'),
      ('frnxup_payment_transactions','paid_at'),
      ('frnxup_payment_transactions','membership_plan_id'),
      ('frnxup_payment_transactions','membership_subscription_id'),
      ('frnxup_payment_transactions','membership_period_months'),
      ('frnxup_payment_transactions','membership_fx_units_per_usd'),
      ('frnxup_payment_transactions','membership_platform_fee_bps'),
      ('frnxup_monetization_earnings_ledger','amount_usd_cents'),
      ('frnxup_monetization_earnings_ledger','currency_code'),
      ('frnxup_monetization_earnings_ledger','qualified_ad_impressions'),
      ('frnxup_monetization_earnings_ledger','source_payment_transaction_id')
    )
)
select
  to_regclass('public.frnxup_payment_transactions') is not null as payment_transactions_ready,
  to_regclass('public.frnxup_payment_provider_settings') is not null as payment_provider_settings_ready,
  to_regclass('public.frnxup_creator_membership_plans') is not null as phase8_membership_plans_ready,
  to_regclass('public.frnxup_creator_membership_subscriptions') is not null as phase8_membership_subscriptions_ready,
  to_regclass('public.frnxup_pages') is not null as creator_pages_ready,
  to_regclass('public.frnxup_monetization_accounts') is not null as creator_monetization_accounts_ready,
  to_regclass('public.frnxup_monetization_fx_rates') is not null as creator_fx_rates_ready,
  to_regclass('public.frnxup_monetization_risk_flags') is not null as creator_risk_flags_ready,
  to_regclass('public.frnxup_monetization_audit_log') is not null as creator_audit_log_ready,
  to_regclass('public.frnxup_payment_webhook_events') is not null as payment_webhook_events_ready,
  to_regclass('public.frnxup_monetization_earnings_ledger') is not null as creator_usd_ledger_ready,
  to_regprocedure('public.frnxup_payment_confirm_membership(uuid,text,text)') is not null as phase8_settlement_ready,
  to_regprocedure('public.frnxup_payment_confirm_campaign(uuid,text,text)') is not null as payment_hub_campaign_settlement_ready,
  to_regprocedure('public.frnxup_payment_admin_overview()') is not null as payment_hub_admin_ready,
  to_regprocedure('public.frnxup_payment_admin_set_provider(text,boolean,integer)') is not null as payment_provider_admin_controls_ready,
  to_regprocedure('public.is_admin()') is not null as admin_authorization_ready,
  (select present=25 from required_columns) as payment_and_ledger_columns_ready,
  to_regclass('storage.buckets') is not null and to_regclass('storage.objects') is not null as private_storage_ready;
