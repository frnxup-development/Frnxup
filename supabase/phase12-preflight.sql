-- Frnxup Phase 12 prerequisite check. Read-only; safe to run before migration.
with required_objects(object_name, object_type) as (
  values
    ('public.profiles','table'),
    ('public.frnxup_pages','table'),
    ('public.ad_business_accounts','table'),
    ('public.frnxup_monetization_accounts','table'),
    ('public.frnxup_monetization_risk_flags','table'),
    ('public.frnxup_monetization_earnings_ledger','table'),
    ('public.frnxup_monetization_fx_rates','table'),
    ('public.frnxup_payment_provider_settings','table'),
    ('public.frnxup_payment_transactions','table'),
    ('public.frnxup_wallet_topup_orders','table')
)
select object_name, object_type,
       case when to_regclass(object_name) is null then 'MISSING' else 'ready' end as status
from required_objects
order by object_name;

-- Phase 11 webhook compatibility columns should already exist before Phase 12.
select column_name,
       case when exists (
         select 1 from information_schema.columns c
         where c.table_schema='public'
           and c.table_name='frnxup_payment_transactions'
           and c.column_name=required.column_name
       ) then 'ready' else 'MISSING' end as status
from (values ('wallet_topup_order_id')) as required(column_name);

-- Active NGN FX rate and enabled gateway count. No values are changed.
select
  (select count(*) from public.frnxup_monetization_fx_rates
   where target_currency_code='NGN' and status='active'
     and valid_from<=now() and expires_at>now()) as active_ngn_fx_rate_count,
  (select count(*) from public.frnxup_payment_provider_settings where enabled=true) as enabled_payment_provider_count;
