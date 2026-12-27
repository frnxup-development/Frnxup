-- FRNXUP MONETIZATION PHASE 15
-- Integration verification, source-ledger reconciliation, webhook health,
-- end-to-end database checks, recovery triage and production reporting.
-- Read-only against financial source tables. The only writes are test evidence,
-- administrator review notes and audit records. It never changes balances,
-- payments, creator earnings, subscriptions, campaigns or payouts.

begin;

do $$
declare
  v_missing_columns text;
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'Phase 15 prerequisite missing: public.is_admin()';
  end if;
  if to_regprocedure('public.frnxup_phase13_admin_operations_snapshot(text,timestamptz,timestamptz,integer)') is null then
    raise exception 'Phase 15 prerequisite missing: install Phase 13 successfully before Phase 15';
  end if;
  if to_regprocedure('public.frnxup_phase14_admin_launch_snapshot(text)') is null then
    raise exception 'Phase 15 prerequisite missing: install Phase 14 successfully before Phase 15';
  end if;
  if to_regclass('public.frnxup_payment_transactions') is null
     or to_regclass('public.frnxup_payment_webhook_events') is null
     or to_regclass('public.frnxup_monetization_earnings_ledger') is null
     or to_regclass('public.frnxup_monetization_payouts_v7') is null
     or to_regclass('public.frnxup_monetization_payout_events_v7') is null
     or to_regclass('public.frnxup_wallet_balances') is null
     or to_regclass('public.frnxup_wallet_ledger') is null
     or to_regclass('public.frnxup_wallet_topup_orders') is null
     or to_regclass('public.frnxup_live_gift_events') is null
     or to_regclass('public.frnxup_creator_membership_subscriptions') is null
     or to_regclass('public.frnxup_digital_product_purchases') is null
     or to_regclass('public.frnxup_partnership_settlements') is null
     or to_regclass('public.ad_campaign_payments') is null
     or to_regclass('public.ad_budget_ledger') is null
     or to_regclass('public.ad_campaigns') is null
     or to_regclass('public.ad_impressions') is null
     or to_regclass('public.ad_clicks') is null
     or to_regclass('public.frnxup_monetization_operations_audit') is null
     or to_regclass('public.frnxup_monetization_phase14_verifications') is null then
    raise exception 'Phase 15 prerequisites missing: apply the Phase 7–14 migrations first. Run supabase/phase15-preflight.sql for the missing-object report.';
  end if;

  select string_agg(c.table_name||'.'||c.column_name, ', ' order by c.table_name,c.column_name)
    into v_missing_columns
  from (values
    ('frnxup_payment_transactions','id'),('frnxup_payment_transactions','wallet_topup_order_id'),
    ('frnxup_payment_transactions','campaign_payment_id'),('frnxup_payment_transactions','status'),
    ('frnxup_payment_transactions','paid_at'),('frnxup_payment_transactions','created_at'),
    ('frnxup_payment_transactions','provider'),('frnxup_payment_transactions','merchant_reference'),
    ('frnxup_payment_transactions','provider_reference'),
    ('frnxup_payment_webhook_events','id'),('frnxup_payment_webhook_events','provider'),
    ('frnxup_payment_webhook_events','processing_status'),('frnxup_payment_webhook_events','received_at'),
    ('frnxup_monetization_earnings_ledger','id'),('frnxup_monetization_earnings_ledger','currency_code'),
    ('frnxup_monetization_earnings_ledger','amount_usd_cents'),('frnxup_monetization_earnings_ledger','amount_kobo'),
    ('frnxup_monetization_earnings_ledger','source_live_gift_id'),
    ('frnxup_monetization_earnings_ledger','source_payment_transaction_id'),
    ('frnxup_monetization_earnings_ledger','source_partnership_deal_id'),
    ('frnxup_monetization_payouts_v7','id'),('frnxup_monetization_payouts_v7','owner_user_id'),
    ('frnxup_monetization_payouts_v7','page_id'),('frnxup_monetization_payouts_v7','idempotency_key'),
    ('frnxup_monetization_payouts_v7','status'),('frnxup_monetization_payouts_v7','provider_code'),
    ('frnxup_monetization_payouts_v7','created_at'),
    ('frnxup_wallet_balances','user_id'),('frnxup_wallet_balances','wallet_type'),
    ('frnxup_wallet_balances','cash_credits'),('frnxup_wallet_balances','promotional_credits'),
    ('frnxup_wallet_ledger','user_id'),('frnxup_wallet_ledger','wallet_type'),
    ('frnxup_wallet_ledger','credit_class'),('frnxup_wallet_ledger','amount_credits'),
    ('frnxup_wallet_ledger','source_topup_order_id'),('frnxup_wallet_ledger','created_at'),
    ('frnxup_wallet_topup_orders','id'),('frnxup_wallet_topup_orders','status'),
    ('frnxup_wallet_topup_orders','created_at'),
    ('frnxup_live_gift_events','id'),('frnxup_live_gift_events','status'),
    ('frnxup_live_gift_events','creator_share_usd_cents'),('frnxup_live_gift_events','created_at'),
    ('frnxup_creator_membership_subscriptions','id'),('frnxup_creator_membership_subscriptions','status'),
    ('frnxup_creator_membership_subscriptions','latest_transaction_id'),
    ('frnxup_digital_product_purchases','id'),('frnxup_digital_product_purchases','status'),
    ('frnxup_digital_product_purchases','transaction_id'),('frnxup_digital_product_purchases','creator_net_usd_cents'),
    ('frnxup_digital_product_purchases','created_at'),
    ('frnxup_partnership_settlements','id'),('frnxup_partnership_settlements','status'),
    ('frnxup_partnership_settlements','earnings_ledger_id'),('frnxup_partnership_settlements','created_at'),
    ('ad_campaign_payments','id'),('ad_campaign_payments','status'),('ad_campaign_payments','payment_method'),
    ('ad_campaign_payments','created_at'),
    ('ad_budget_ledger','id'),('ad_budget_ledger','payment_id'),('ad_budget_ledger','entry_type'),
    ('ad_budget_ledger','created_at'),
    ('ad_campaigns','created_at'),('ad_impressions','created_at'),('ad_clicks','created_at')
  ) as c(table_name,column_name)
  where not exists (
    select 1 from information_schema.columns i
    where i.table_schema='public' and i.table_name=c.table_name and i.column_name=c.column_name
  );

  if v_missing_columns is not null then
    raise exception 'Phase 15 required columns are missing: %. Complete the earlier phase migrations before retrying.',v_missing_columns;
  end if;
end;
$$;

create table if not exists public.frnxup_monetization_phase15_runs (
  id uuid primary key default gen_random_uuid(),
  scope text not null default 'all',
  run_status text not null default 'running' check (run_status in ('running','completed','failed')),
  started_by uuid references public.profiles(id) on delete set null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  passed_count integer not null default 0 check (passed_count>=0),
  warning_count integer not null default 0 check (warning_count>=0),
  failed_count integer not null default 0 check (failed_count>=0),
  summary jsonb not null default '{}'::jsonb
);
create index if not exists frnxup_phase15_runs_started_idx
  on public.frnxup_monetization_phase15_runs(started_at desc);

create table if not exists public.frnxup_monetization_phase15_findings (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.frnxup_monetization_phase15_runs(id) on delete cascade,
  check_key text not null,
  area text not null check (area in ('integration','payments','wallets','earnings','payouts','webhooks','memberships','products','ads','partnerships','security','recovery')),
  title text not null,
  status text not null check (status in ('passed','warning','failed','skipped')),
  severity text not null check (severity in ('info','low','medium','high','critical')),
  detail text not null default '',
  observed_value text,
  expected_value text,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(run_id,check_key)
);
create index if not exists frnxup_phase15_findings_run_idx
  on public.frnxup_monetization_phase15_findings(run_id,status,area);

create table if not exists public.frnxup_monetization_phase15_recovery_reviews (
  id uuid primary key default gen_random_uuid(),
  candidate_type text not null check (candidate_type in ('payment_webhook','payment_transaction','creator_payout')),
  candidate_id uuid not null,
  action text not null check (action in ('reviewed','hold','escalated','resolved_externally')),
  reason text not null check (char_length(trim(reason)) between 10 and 2000),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_phase15_recovery_reviews_candidate_idx
  on public.frnxup_monetization_phase15_recovery_reviews(candidate_type,candidate_id,created_at desc);

create table if not exists public.frnxup_monetization_phase15_audit (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  action text not null check (action in ('checks_run','report_exported','recovery_reviewed')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_phase15_audit_created_idx
  on public.frnxup_monetization_phase15_audit(created_at desc);

alter table public.frnxup_monetization_phase15_runs enable row level security;
alter table public.frnxup_monetization_phase15_findings enable row level security;
alter table public.frnxup_monetization_phase15_recovery_reviews enable row level security;
alter table public.frnxup_monetization_phase15_audit enable row level security;
revoke all on public.frnxup_monetization_phase15_runs,
  public.frnxup_monetization_phase15_findings,
  public.frnxup_monetization_phase15_recovery_reviews,
  public.frnxup_monetization_phase15_audit from public,anon,authenticated;
grant all on public.frnxup_monetization_phase15_runs,
  public.frnxup_monetization_phase15_findings,
  public.frnxup_monetization_phase15_recovery_reviews,
  public.frnxup_monetization_phase15_audit to service_role;

create or replace function public.frnxup_phase15_private_add_finding(
  p_run_id uuid,
  p_check_key text,
  p_area text,
  p_title text,
  p_status text,
  p_severity text,
  p_detail text,
  p_observed text default null,
  p_expected text default null,
  p_evidence jsonb default '{}'::jsonb
) returns void
language plpgsql
security definer
set search_path=public,pg_temp
as $$
begin
  insert into public.frnxup_monetization_phase15_findings(
    run_id,check_key,area,title,status,severity,detail,observed_value,expected_value,evidence
  ) values (
    p_run_id,p_check_key,p_area,p_title,p_status,p_severity,
    left(coalesce(p_detail,''),2000),p_observed,p_expected,coalesce(p_evidence,'{}'::jsonb)
  ) on conflict(run_id,check_key) do update set
    area=excluded.area,title=excluded.title,status=excluded.status,severity=excluded.severity,
    detail=excluded.detail,observed_value=excluded.observed_value,
    expected_value=excluded.expected_value,evidence=excluded.evidence,created_at=now();
end;
$$;
revoke all on function public.frnxup_phase15_private_add_finding(uuid,text,text,text,text,text,text,text,text,jsonb) from public,anon,authenticated;

create or replace function public.frnxup_phase15_admin_run_checks(
  p_scope text default 'all'
) returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_scope text := lower(trim(coalesce(p_scope,'all')));
  v_run_id uuid := gen_random_uuid();
  v_ok boolean;
  v_count bigint;
  v_passed integer := 0;
  v_warnings integer := 0;
  v_failed integer := 0;
  v_summary jsonb;
  v_phase14 jsonb;
  v_phase14_ready boolean := false;
  r record;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if v_scope not in ('all','integration','payments','wallets','earnings','payouts','webhooks','memberships','products','ads','partnerships','security','recovery') then
    raise exception 'Unsupported Phase 15 test scope';
  end if;

  insert into public.frnxup_monetization_phase15_runs(id,scope,started_by)
  values(v_run_id,v_scope,auth.uid());

  -- Schema and protected-RPC integration checks.
  for r in
    select * from (values
      ('table_payment_transactions','integration','Payment Hub transactions','table','frnxup_payment_transactions'),
      ('table_payment_webhooks','webhooks','Payment webhook event log','table','frnxup_payment_webhook_events'),
      ('table_creator_usd_ledger','earnings','Creator earnings ledger','table','frnxup_monetization_earnings_ledger'),
      ('table_creator_payouts','payouts','Phase 7 USD payout queue','table','frnxup_monetization_payouts_v7'),
      ('table_payout_events','payouts','Phase 7 payout event history','table','frnxup_monetization_payout_events_v7'),
      ('table_wallet_balances','wallets','Gift and Promotion wallet balances','table','frnxup_wallet_balances'),
      ('table_wallet_ledger','wallets','Gift and Promotion wallet ledger','table','frnxup_wallet_ledger'),
      ('table_wallet_topups','wallets','Wallet top-up orders','table','frnxup_wallet_topup_orders'),
      ('table_live_gifts','earnings','Live gift events','table','frnxup_live_gift_events'),
      ('table_memberships','memberships','Creator membership subscriptions','table','frnxup_creator_membership_subscriptions'),
      ('table_digital_products','products','Digital product purchases','table','frnxup_digital_product_purchases'),
      ('table_partnerships','partnerships','Partnership settlements','table','frnxup_partnership_settlements'),
      ('table_ad_campaign_payments','ads','Advertising campaign payments','table','ad_campaign_payments'),
      ('table_ad_budget_ledger','ads','Advertising budget ledger','table','ad_budget_ledger'),
      ('table_phase13_audit','integration','Phase 13 operations audit','table','frnxup_monetization_operations_audit'),
      ('table_phase14_verifications','integration','Phase 14 verification evidence','table','frnxup_monetization_phase14_verifications'),
      ('rpc_admin_guard','security','Administrator authorization function','function','public.is_admin()'),
      ('rpc_phase13_operations','integration','Phase 13 operations snapshot RPC','function','public.frnxup_phase13_admin_operations_snapshot(text,timestamptz,timestamptz,integer)'),
      ('rpc_phase14_launch','integration','Phase 14 launch-readiness snapshot RPC','function','public.frnxup_phase14_admin_launch_snapshot(text)')
    ) as checks(check_key,area,title,object_type,object_name)
  loop
    if r.object_type='table' then
      v_ok := to_regclass('public.'||r.object_name) is not null;
    else
      v_ok := to_regprocedure(r.object_name) is not null;
    end if;
    perform public.frnxup_phase15_private_add_finding(
      v_run_id,r.check_key,r.area,r.title,
      case when v_ok then 'passed' else 'failed' end,
      case when v_ok then 'info' else 'critical' end,
      case when v_ok then 'Required database object is present.' else 'Required database object is missing. Apply the corresponding earlier phase migration.' end,
      case when v_ok then 'present' else 'missing' end,'present',jsonb_build_object('object_type',r.object_type,'object_name',r.object_name)
    );
  end loop;

  -- Sensitive source tables must have row-level security enabled.
  for r in
    select * from (values
      ('rls_payment_transactions','payments','Payment transactions RLS','frnxup_payment_transactions'),
      ('rls_webhook_events','webhooks','Webhook events RLS','frnxup_payment_webhook_events'),
      ('rls_creator_ledger','earnings','Creator earnings ledger RLS','frnxup_monetization_earnings_ledger'),
      ('rls_payouts','payouts','Creator payout records RLS','frnxup_monetization_payouts_v7'),
      ('rls_wallet_balances','wallets','Wallet balances RLS','frnxup_wallet_balances'),
      ('rls_wallet_ledger','wallets','Wallet ledger RLS','frnxup_wallet_ledger')
    ) as checks(check_key,area,title,table_name)
  loop
    select coalesce(c.relrowsecurity,false) into v_ok
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname=r.table_name and c.relkind in ('r','p');
    v_ok := coalesce(v_ok,false);
    perform public.frnxup_phase15_private_add_finding(
      v_run_id,r.check_key,r.area,r.title,
      case when v_ok then 'passed' else 'failed' end,
      case when v_ok then 'info' else 'critical' end,
      case when v_ok then 'Row-level security is enabled.' else 'RLS is missing or the source table is unavailable.' end,
      case when v_ok then 'enabled' else 'disabled_or_missing' end,'enabled',jsonb_build_object('table_name',r.table_name)
    );
  end loop;

  -- Idempotency constraints prevent duplicate webhook application and payment creation.
  for r in
    select * from (values
      ('unique_webhook_event','webhooks','Unique provider/event webhook key','frnxup_payment_webhook_events','(provider, event_key)'),
      ('unique_payment_merchant_reference','payments','Unique merchant payment reference','frnxup_payment_transactions','(merchant_reference)'),
      ('unique_payment_provider_reference','payments','Unique provider transaction reference','frnxup_payment_transactions','(provider, provider_reference)'),
      ('unique_payout_idempotency','payouts','Unique creator payout idempotency key','frnxup_monetization_payouts_v7','(owner_user_id, page_id, idempotency_key)'),
      ('unique_gift_earning_source','earnings','Unique live-gift earnings source','frnxup_monetization_earnings_ledger','(source_live_gift_id)'),
      ('unique_payment_earning_source','earnings','Unique Payment Hub creator-earning source','frnxup_monetization_earnings_ledger','(source_payment_transaction_id)'),
      ('unique_partnership_earning_source','earnings','Unique partnership creator-earning source','frnxup_monetization_earnings_ledger','(source_partnership_deal_id)'),
      ('unique_wallet_topup_ledger','wallets','Unique wallet top-up ledger source','frnxup_wallet_ledger','(source_topup_order_id, credit_class)'),
      ('unique_wallet_topup_payment','wallets','Unique payment per wallet top-up order','frnxup_payment_transactions','(wallet_topup_order_id)'),
      ('unique_ad_funding_ledger','ads','Unique advertising funding ledger payment reference','ad_budget_ledger','(payment_id)')
    ) as checks(check_key,area,title,table_name,index_columns)
  loop
    select exists(
      select 1 from pg_index i
      join pg_class t on t.oid=i.indrelid
      join pg_namespace n on n.oid=t.relnamespace
      where n.nspname='public' and t.relname=r.table_name and i.indisunique
        and replace(pg_get_indexdef(i.indexrelid),' ','') ilike '%'||replace(r.index_columns,' ','')||'%'
    ) into v_ok;
    perform public.frnxup_phase15_private_add_finding(
      v_run_id,r.check_key,r.area,r.title,
      case when v_ok then 'passed' else 'failed' end,
      case when v_ok then 'info' else 'high' end,
      case when v_ok then 'A matching unique index or constraint is present.' else 'Required idempotency/uniqueness index was not found. Do not enable automatic retries until this is fixed.' end,
      case when v_ok then 'present' else 'missing' end,'present',jsonb_build_object('table_name',r.table_name,'index_columns',r.index_columns)
    );
  end loop;

  -- Wallet ledger to balance reconciliation: credits are never treated as cash revenue.
  execute $q$
    with ledger_totals as (
      select user_id,wallet_type,
        sum(case when credit_class='cash' then amount_credits else 0 end)::bigint as cash_total,
        sum(case when credit_class='promotional' then amount_credits else 0 end)::bigint as promo_total
      from public.frnxup_wallet_ledger group by user_id,wallet_type
    ), combined as (
      select coalesce(l.user_id,b.user_id) as user_id,
        coalesce(l.wallet_type,b.wallet_type) as wallet_type,
        coalesce(l.cash_total,0)::bigint as ledger_cash,
        coalesce(l.promo_total,0)::bigint as ledger_promo,
        coalesce(b.cash_credits,0)::bigint as balance_cash,
        coalesce(b.promotional_credits,0)::bigint as balance_promo
      from ledger_totals l full join public.frnxup_wallet_balances b
        on b.user_id=l.user_id and b.wallet_type=l.wallet_type
    )
    select count(*) from combined
    where ledger_cash<>balance_cash or ledger_promo<>balance_promo
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'wallet_ledger_balance_match','wallets','Wallet ledger versus current balances',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Current Gift and Promotion balances match the signed wallet ledger totals.' else 'One or more wallet balances differ from the signed ledger totals. Investigate; this check does not change balances.' end,
    v_count::text,'0',jsonb_build_object('mismatched_user_wallet_pairs',v_count,'wallets_are_internal_credits_not_cash',true)
  );

  execute $q$
    select count(*) from public.frnxup_wallet_topup_orders o
    left join public.frnxup_payment_transactions t on t.wallet_topup_order_id=o.id
    where o.status='paid' and (t.id is null or t.status<>'successful')
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'paid_topup_payment_link','wallets','Paid wallet top-ups linked to verified payments',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'critical' end,
    case when v_count=0 then 'Every paid wallet top-up has a successful Payment Hub transaction.' else 'Paid top-up records without a successful linked payment were found. Review before any wallet adjustment.' end,
    v_count::text,'0',jsonb_build_object('unmatched_paid_topups',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_payment_transactions t
    left join public.frnxup_wallet_topup_orders o on o.id=t.wallet_topup_order_id
    where t.product_type='wallet_topup' and t.status='successful'
      and (o.id is null or o.status<>'paid')
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'successful_topup_payment_order_link','wallets','Successful top-up payments have paid wallet orders',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'critical' end,
    case when v_count=0 then 'Every successful wallet top-up payment has a corresponding paid top-up order.' else 'Successful wallet top-up payments without a paid order were found. Verify the provider settlement and wallet credit record before correction.' end,
    v_count::text,'0',jsonb_build_object('successful_payments_without_paid_topup_order',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_monetization_earnings_ledger
    where currency_code='USD' and (amount_usd_cents is null or amount_usd_cents<>amount_kobo)
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'creator_usd_ledger_mirror','earnings','USD creator ledger amount consistency',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'USD cents and the legacy compatibility amount field agree for all USD entries.' else 'USD ledger rows with missing or mismatched cents were found. Do not hand-edit the ledger.' end,
    v_count::text,'0',jsonb_build_object('mismatched_usd_ledger_rows',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_payment_transactions
    where status='successful' and paid_at is null
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'successful_payment_paid_at','payments','Successful payments have a paid timestamp',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'medium' end,
    case when v_count=0 then 'No successful Payment Hub rows are missing paid_at.' else 'Successful payment records without paid_at were found.' end,
    v_count::text,'0',jsonb_build_object('successful_without_paid_at',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_payment_webhook_events
    where processing_status='failed'
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'webhook_failed_events','webhooks','Failed payment webhook events',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'No webhook events are currently marked failed.' else 'Failed webhook events exist. Reconcile with provider records before replaying or changing payment state.' end,
    v_count::text,'0',jsonb_build_object('failed_webhook_events',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_payment_webhook_events
    where processing_status='received' and received_at<now()-interval '15 minutes'
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'webhook_stale_received','webhooks','Webhook events awaiting processing',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'medium' end,
    case when v_count=0 then 'No webhook event has remained in received state for more than 15 minutes.' else 'Webhook events remain unprocessed for over 15 minutes. Inspect Edge Function logs and provider delivery state.' end,
    v_count::text,'0',jsonb_build_object('stale_received_events',v_count,'threshold_minutes',15)
  );

  execute $q$
    select count(*) from public.frnxup_payment_transactions
    where status in ('pending','under_review') and created_at<now()-interval '30 minutes'
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'payment_stale_pending','payments','Payment transactions awaiting confirmation',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'medium' end,
    case when v_count=0 then 'No pending transaction is older than 30 minutes.' else 'Old pending transactions exist. Verify the provider status before marking them paid or retrying checkout.' end,
    v_count::text,'0',jsonb_build_object('stale_pending_transactions',v_count,'threshold_minutes',30)
  );

  execute $q$
    select count(*) from public.frnxup_monetization_payouts_v7
    where status in ('failed','reversed','requires_action','awaiting_confirmation')
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'payout_exceptions','payouts','Creator payout exceptions require review',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'No payout records are in a failed, reversed or action-required state.' else 'Payout exceptions exist. Use the Phase 7 payout reconciliation workflow; do not dispatch a duplicate transfer.' end,
    v_count::text,'0',jsonb_build_object('payout_exception_records',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_monetization_payouts_v7
    where status='paid' and settled_at is null
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'paid_payout_settlement_timestamp','payouts','Paid creator payouts have settlement timestamps',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Every payout marked paid has a recorded settlement timestamp.' else 'Paid payouts missing settled_at require provider statement and Phase 7 event-history reconciliation.' end,
    v_count::text,'0',jsonb_build_object('paid_payouts_missing_settled_at',v_count)
  );

  execute $q$
    select count(*) from public.ad_campaign_payments ap
    left join public.frnxup_payment_transactions t on t.campaign_payment_id=ap.id
    where ap.status='confirmed' and ap.payment_method in ('payment_hub','paystack','flutterwave','monnify','opay','palmpay')
      and (t.id is null or t.status<>'successful')
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'ads_payment_link','ads','Confirmed advertising payments linked to successful Payment Hub transactions',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Confirmed ad campaign payment records link to successful Payment Hub transactions.' else 'Confirmed ad payment records without a successful linked transaction were found.' end,
    v_count::text,'0',jsonb_build_object('ad_payment_link_issues',v_count)
  );

  execute $q$
    select count(*) from public.ad_campaign_payments ap
    left join public.ad_budget_ledger l on l.payment_id=ap.id and l.entry_type='funding'
    where ap.status='confirmed' and (l.id is null or l.amount_kobo is distinct from ap.amount_kobo
      or l.currency_code is distinct from ap.currency_code)
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'ads_funding_ledger_link','ads','Confirmed advertising payments reconcile to budget funding entries',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'critical' end,
    case when v_count=0 then 'Confirmed advertiser payments match their funding ledger amount and currency.' else 'Confirmed advertiser payments with missing or mismatched funding amount/currency ledger entries were found.' end,
    v_count::text,'0',jsonb_build_object('confirmed_ad_payment_funding_mismatches',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_live_gift_events g
    left join public.frnxup_monetization_earnings_ledger l on l.source_live_gift_id=g.id
    where g.status='settled' and g.creator_share_usd_cents>0 and l.id is null
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'gift_earning_ledger_link','earnings','Settled live gifts linked to creator USD earnings',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Settled gifts with a positive creator share have a corresponding creator earnings ledger entry.' else 'Settled gifts with creator share but no linked USD earnings entry were found.' end,
    v_count::text,'0',jsonb_build_object('settled_gifts_without_creator_ledger',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_live_gift_events g
    join public.frnxup_monetization_earnings_ledger l on l.source_live_gift_id=g.id
    where g.status='settled' and g.creator_share_usd_cents>0
      and (l.entry_type<>'earning' or l.currency_code<>'USD' or l.amount_usd_cents is distinct from g.creator_share_usd_cents)
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'gift_earning_amount_match','earnings','Live gift creator shares match USD ledger entries',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'critical' end,
    case when v_count=0 then 'Settled live gift creator shares match their linked USD earnings ledger amounts.' else 'One or more live gift creator share amounts differ from the linked USD earnings entry.' end,
    v_count::text,'0',jsonb_build_object('gift_creator_share_amount_mismatches',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_digital_product_purchases p
    left join public.frnxup_monetization_earnings_ledger l on l.source_payment_transaction_id=p.transaction_id
    where p.status='paid' and coalesce(p.creator_net_usd_cents,0)>0 and l.id is null
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'product_earning_ledger_link','earnings','Paid digital products linked to creator USD earnings',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Paid product purchases with creator net proceeds have a matching source payment ledger entry.' else 'Paid product purchases with creator proceeds but no linked creator ledger entry were found.' end,
    v_count::text,'0',jsonb_build_object('paid_products_without_creator_ledger',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_digital_product_purchases p
    join public.frnxup_monetization_earnings_ledger l on l.source_payment_transaction_id=p.transaction_id
    where p.status='paid' and coalesce(p.creator_net_usd_cents,0)>0
      and (l.entry_type<>'earning' or l.currency_code<>'USD' or l.amount_usd_cents is distinct from p.creator_net_usd_cents)
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'product_earning_amount_match','earnings','Digital product creator proceeds match USD ledger entries',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'critical' end,
    case when v_count=0 then 'Paid digital product creator net proceeds match their linked USD ledger entries.' else 'One or more digital product creator net amounts differ from their linked USD earnings entries.' end,
    v_count::text,'0',jsonb_build_object('product_creator_amount_mismatches',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_creator_membership_subscriptions s
    left join public.frnxup_monetization_earnings_ledger l on l.source_payment_transaction_id=s.latest_transaction_id
    where s.status='active' and s.latest_transaction_id is not null and l.id is null
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'membership_earning_ledger_link','earnings','Active memberships linked to creator USD earnings',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'medium' end,
    case when v_count=0 then 'Active memberships with a latest transaction reference have a corresponding creator ledger source entry.' else 'Active subscriptions with no matching creator ledger source entry were found.' end,
    v_count::text,'0',jsonb_build_object('active_memberships_without_creator_ledger',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_creator_membership_subscriptions s
    left join public.frnxup_payment_transactions t on t.id=s.latest_transaction_id
    where s.status='active' and s.latest_transaction_id is not null
      and (t.id is null or t.status<>'successful')
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'membership_payment_link','memberships','Active memberships linked to successful payment',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Active subscriptions with a recorded latest transaction link to successful Payment Hub transactions.' else 'Active subscriptions with missing or non-successful latest transaction links were found.' end,
    v_count::text,'0',jsonb_build_object('membership_payment_link_issues',v_count)
  );

  execute $q$
    select count(*) from public.frnxup_digital_product_purchases p
    join public.frnxup_payment_transactions t on t.id=p.transaction_id
    where p.status='paid' and t.status<>'successful'
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'product_payment_link','products','Paid digital purchases linked to successful payments',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'high' end,
    case when v_count=0 then 'Paid product purchases link to successful Payment Hub transactions.' else 'Paid product purchases linked to a non-successful payment were found.' end,
    v_count::text,'0',jsonb_build_object('product_payment_link_issues',v_count)
  );

  -- Count source revenue independently. Do not add these values to the creator ledger total.
  execute $q$
    select count(*) from public.frnxup_partnership_settlements s
    left join public.frnxup_monetization_earnings_ledger l on l.id=s.earnings_ledger_id
    where s.status='posted' and (
      l.id is null or l.source_partnership_deal_id is distinct from s.deal_id
      or l.entry_type<>'earning' or l.currency_code<>'USD'
      or l.amount_usd_cents is distinct from s.creator_net_usd_cents
    )
  $q$ into v_count;
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'partnership_settlement_ledger_link','partnerships','Posted partnership settlements reconcile to creator USD ledger',
    case when v_count=0 then 'passed' else 'warning' end,
    case when v_count=0 then 'info' else 'critical' end,
    case when v_count=0 then 'Posted partnership settlements match their linked deal source and creator net USD ledger amount.' else 'Posted partnership settlements with a missing, mismatched or non-USD creator ledger entry were found.' end,
    v_count::text,'0',jsonb_build_object('posted_settlement_ledger_mismatches',v_count)
  );

  -- Bring the evidence-gated Phase 14 release result into the Phase 15 test run.
  v_phase14 := public.frnxup_phase14_admin_launch_snapshot('production');
  v_phase14_ready := coalesce((v_phase14 #>> '{gate,ready}')::boolean,false);
  perform public.frnxup_phase15_private_add_finding(
    v_run_id,'phase14_production_evidence','integration','Phase 14 production evidence gate',
    case when v_phase14_ready then 'passed' else 'warning' end,
    case when v_phase14_ready then 'info' else 'high' end,
    coalesce(v_phase14 #>> '{gate,note}','Phase 14 production verification evidence is not yet complete.'),
    coalesce(v_phase14 #>> '{gate,decision}','NO-GO'),'GO ELIGIBLE',
    jsonb_build_object('automatic_blockers',v_phase14 #>> '{gate,automatic_blockers}',
      'manual_required',v_phase14 #>> '{gate,manual_required}',
      'manual_passed',v_phase14 #>> '{gate,manual_passed}')
  );

  select count(*) filter (where status='passed')::integer,
         count(*) filter (where status='warning')::integer,
         count(*) filter (where status='failed')::integer
    into v_passed,v_warnings,v_failed
  from public.frnxup_monetization_phase15_findings where run_id=v_run_id;
  v_summary := jsonb_build_object('passed',v_passed,'warnings',v_warnings,'failed',v_failed,
    'decision',case when v_failed>0 then 'BLOCKED' when v_warnings>0 then 'REVIEW REQUIRED' else 'CHECKS PASSED' end,
    'note','These are database and record-link checks. They do not prove provider credentials, external settlement, a successful live charge or payout.');
  update public.frnxup_monetization_phase15_runs
    set run_status='completed',completed_at=now(),passed_count=v_passed,warning_count=v_warnings,failed_count=v_failed,summary=v_summary
    where id=v_run_id;
  insert into public.frnxup_monetization_phase15_audit(actor_user_id,action,metadata)
    values(auth.uid(),'checks_run',jsonb_build_object('run_id',v_run_id,'scope',v_scope,'summary',v_summary));
  return jsonb_build_object('ok',true,'run_id',v_run_id,'summary',v_summary,'message','Phase 15 checks completed. Review warnings and failed checks; no financial source records were changed.');
exception when others then
  update public.frnxup_monetization_phase15_runs
    set run_status='failed',completed_at=now(),summary=jsonb_build_object('error',sqlerrm,'sqlstate',sqlstate)
    where id=v_run_id;
  raise;
end;
$$;
revoke all on function public.frnxup_phase15_admin_run_checks(text) from public,anon;
grant execute on function public.frnxup_phase15_admin_run_checks(text) to authenticated;

create or replace function public.frnxup_phase15_admin_snapshot(
  p_area text default 'overview',
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_limit integer default 100
) returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_area text := lower(trim(coalesce(p_area,'overview')));
  v_from timestamptz := coalesce(p_from,coalesce(p_to,now())-interval '30 days');
  v_to timestamptz := coalesce(p_to,now());
  v_limit integer := greatest(10,least(coalesce(p_limit,100),500));
  v_counts jsonb;
  v_latest jsonb := '{}'::jsonb;
  v_findings jsonb := '[]'::jsonb;
  v_recovery jsonb := '[]'::jsonb;
  v_reviews jsonb := '[]'::jsonb;
  v_phase14 jsonb := '{}'::jsonb;
  v_wallet_mismatches bigint := 0;
  v_topup_mismatches bigint := 0;
  v_usd_mismatches bigint := 0;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if v_area not in ('overview','integration','reconciliation','ledger','webhooks','tests','recovery','report') then
    raise exception 'Unsupported Phase 15 dashboard area';
  end if;
  if v_from>v_to then raise exception 'The start date must be before the end date'; end if;

  execute $q$
    with ledger_totals as (
      select user_id,wallet_type,
        sum(case when credit_class='cash' then amount_credits else 0 end)::bigint as cash_total,
        sum(case when credit_class='promotional' then amount_credits else 0 end)::bigint as promo_total
      from public.frnxup_wallet_ledger group by user_id,wallet_type
    ), combined as (
      select coalesce(l.user_id,b.user_id) as user_id,
        coalesce(l.wallet_type,b.wallet_type) as wallet_type,
        coalesce(l.cash_total,0)::bigint as ledger_cash,
        coalesce(l.promo_total,0)::bigint as ledger_promo,
        coalesce(b.cash_credits,0)::bigint as balance_cash,
        coalesce(b.promotional_credits,0)::bigint as balance_promo
      from ledger_totals l full join public.frnxup_wallet_balances b
        on b.user_id=l.user_id and b.wallet_type=l.wallet_type
    ) select count(*) from combined
      where ledger_cash<>balance_cash or ledger_promo<>balance_promo
  $q$ into v_wallet_mismatches;
  execute $q$
    select count(*) from public.frnxup_wallet_topup_orders o
    left join public.frnxup_payment_transactions t on t.wallet_topup_order_id=o.id
    where o.status='paid' and (t.id is null or t.status<>'successful')
  $q$ into v_topup_mismatches;
  execute $q$
    select count(*) from public.frnxup_monetization_earnings_ledger
    where currency_code='USD' and (amount_usd_cents is null or amount_usd_cents<>amount_kobo)
  $q$ into v_usd_mismatches;

  select jsonb_build_object(
    'payment_transactions',(select count(*) from public.frnxup_payment_transactions where created_at between v_from and v_to),
    'payment_successful',(select count(*) from public.frnxup_payment_transactions where status='successful' and created_at between v_from and v_to),
    'payment_pending',(select count(*) from public.frnxup_payment_transactions where status in ('pending','under_review') and created_at between v_from and v_to),
    'payment_failed',(select count(*) from public.frnxup_payment_transactions where status in ('failed','expired') and created_at between v_from and v_to),
    'webhook_events',(select count(*) from public.frnxup_payment_webhook_events where received_at between v_from and v_to),
    'webhook_failed',(select count(*) from public.frnxup_payment_webhook_events where processing_status='failed' and received_at between v_from and v_to),
    'webhook_stale',(select count(*) from public.frnxup_payment_webhook_events where processing_status='received' and received_at<now()-interval '15 minutes' and received_at between v_from and v_to),
    'wallet_balances',(select count(*) from public.frnxup_wallet_balances),
    'wallet_ledger_entries',(select count(*) from public.frnxup_wallet_ledger where created_at between v_from and v_to),
    'wallet_balance_ledger_mismatches',v_wallet_mismatches,
    'paid_topup_payment_mismatches',v_topup_mismatches,
    'creator_usd_ledger_rows',(select count(*) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to),
    'creator_usd_ledger_cents',(select coalesce(sum(amount_usd_cents),0) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to),
    'creator_usd_ledger_mismatches',v_usd_mismatches,
    'payouts_in_progress',(select count(*) from public.frnxup_monetization_payouts_v7 where status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action')),
    'payouts_exceptions',(select count(*) from public.frnxup_monetization_payouts_v7 where status in ('failed','reversed','requires_action','awaiting_confirmation')),
    'active_memberships',(select count(*) from public.frnxup_creator_membership_subscriptions where status='active'),
    'paid_product_purchases',(select count(*) from public.frnxup_digital_product_purchases where status='paid' and created_at between v_from and v_to),
    'posted_partnership_settlements',(select count(*) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),
    'ad_campaigns',(select count(*) from public.ad_campaigns where created_at between v_from and v_to),
    'confirmed_ad_payments',(select count(*) from public.ad_campaign_payments where status='confirmed' and created_at between v_from and v_to),
    'ad_impressions',(select count(*) from public.ad_impressions where created_at between v_from and v_to),
    'ad_clicks',(select count(*) from public.ad_clicks where created_at between v_from and v_to),
    'ad_budget_entries',(select count(*) from public.ad_budget_ledger where created_at between v_from and v_to)
  ) into v_counts;

  select coalesce(jsonb_build_object(
    'id',id,'scope',scope,'run_status',run_status,'started_at',started_at,'completed_at',completed_at,
    'passed_count',passed_count,'warning_count',warning_count,'failed_count',failed_count,'summary',summary
  ),'{}'::jsonb) into v_latest
  from public.frnxup_monetization_phase15_runs order by started_at desc limit 1;

  select coalesce(jsonb_agg(jsonb_build_object(
    'check_key',f.check_key,'area',f.area,'title',f.title,'status',f.status,
    'severity',f.severity,'detail',f.detail,'observed_value',f.observed_value,
    'expected_value',f.expected_value,'evidence',f.evidence,'created_at',f.created_at
  ) order by f.created_at desc),'[]'::jsonb) into v_findings
  from (
    select f.* from public.frnxup_monetization_phase15_findings f
    where f.run_id=(select id from public.frnxup_monetization_phase15_runs order by started_at desc limit 1)
    order by f.created_at desc limit v_limit
  ) f;

  select coalesce(jsonb_agg(x.item order by x.sort_at desc),'[]'::jsonb) into v_recovery
  from (
    select q.item,q.sort_at from (
      select jsonb_build_object('candidate_type','payment_webhook','candidate_id',id,'status',processing_status,
        'provider',provider,'created_at',received_at,'reason','Failed or unprocessed webhook event') as item,received_at as sort_at
      from public.frnxup_payment_webhook_events
      where (processing_status='failed' or (processing_status='received' and received_at<now()-interval '15 minutes'))
        and received_at between v_from and v_to
      union all
      select jsonb_build_object('candidate_type','payment_transaction','candidate_id',id,'status',status,
        'provider',provider,'created_at',created_at,'reason','Failed or long-pending payment; provider status must be verified') ,created_at
      from public.frnxup_payment_transactions
      where status in ('failed','pending','under_review')
        and (status='failed' or created_at<now()-interval '30 minutes') and created_at between v_from and v_to
      union all
      select jsonb_build_object('candidate_type','creator_payout','candidate_id',id,'status',status,
        'provider',provider_code,'created_at',created_at,'reason','Payout exception; use the Phase 7 reconciliation workflow') ,created_at
      from public.frnxup_monetization_payouts_v7
      where status in ('failed','reversed','requires_action','awaiting_confirmation') and created_at between v_from and v_to
    ) q order by q.sort_at desc limit v_limit
  ) x;

  select coalesce(jsonb_agg(jsonb_build_object(
    'candidate_type',candidate_type,'candidate_id',candidate_id,'action',action,'reason',reason,
    'reviewed_by',reviewed_by,'created_at',created_at
  ) order by created_at desc),'[]'::jsonb) into v_reviews
  from (select * from public.frnxup_monetization_phase15_recovery_reviews order by created_at desc limit 50) r;

  begin
    v_phase14 := public.frnxup_phase14_admin_launch_snapshot('production');
  exception when others then
    v_phase14 := jsonb_build_object('ok',false,'message','Phase 14 launch snapshot unavailable');
  end;

  return jsonb_build_object(
    'ok',true,'generated_at',now(),'area',v_area,'range_from',v_from,'range_to',v_to,
    'counts',v_counts,'latest_run',v_latest,'findings',v_findings,
    'recovery_candidates',v_recovery,'recovery_reviews',v_reviews,'phase14_production_gate',v_phase14,
    'safety_note','Source totals are reported separately. Wallet credits are internal units, not cash revenue. Creator USD ledger entries are authoritative for creator earnings. This page does not execute payment, payout or wallet mutations.'
  );
end;
$$;
revoke all on function public.frnxup_phase15_admin_snapshot(text,timestamptz,timestamptz,integer) from public,anon;
grant execute on function public.frnxup_phase15_admin_snapshot(text,timestamptz,timestamptz,integer) to authenticated;

create or replace function public.frnxup_phase15_admin_record_recovery_review(
  p_candidate_type text,
  p_candidate_id uuid,
  p_action text,
  p_reason text
) returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_type text := lower(trim(coalesce(p_candidate_type,'')));
  v_action text := lower(trim(coalesce(p_action,'')));
  v_reason text := trim(coalesce(p_reason,''));
  v_exists boolean := false;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if v_type not in ('payment_webhook','payment_transaction','creator_payout') then raise exception 'Unsupported recovery candidate type'; end if;
  if v_action not in ('reviewed','hold','escalated','resolved_externally') then raise exception 'Unsupported recovery review action'; end if;
  if p_candidate_id is null then raise exception 'A recovery candidate ID is required'; end if;
  if char_length(v_reason) not between 10 and 2000 then raise exception 'Enter a review reason between 10 and 2000 characters'; end if;
  if v_type='payment_webhook' then
    select exists(select 1 from public.frnxup_payment_webhook_events where id=p_candidate_id) into v_exists;
  elsif v_type='payment_transaction' then
    select exists(select 1 from public.frnxup_payment_transactions where id=p_candidate_id) into v_exists;
  else
    select exists(select 1 from public.frnxup_monetization_payouts_v7 where id=p_candidate_id) into v_exists;
  end if;
  if not v_exists then raise exception 'The selected recovery record no longer exists'; end if;
  insert into public.frnxup_monetization_phase15_recovery_reviews(candidate_type,candidate_id,action,reason,reviewed_by)
  values(v_type,p_candidate_id,v_action,v_reason,auth.uid());
  insert into public.frnxup_monetization_phase15_audit(actor_user_id,action,metadata)
  values(auth.uid(),'recovery_reviewed',jsonb_build_object('candidate_type',v_type,'candidate_id',p_candidate_id,'action',v_action));
  return jsonb_build_object('ok',true,'message','Recovery review recorded. No transaction, wallet, ledger or payout record was changed.');
end;
$$;
revoke all on function public.frnxup_phase15_admin_record_recovery_review(text,uuid,text,text) from public,anon;
grant execute on function public.frnxup_phase15_admin_record_recovery_review(text,uuid,text,text) to authenticated;

create or replace function public.frnxup_phase15_admin_record_export(p_metadata jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if jsonb_typeof(coalesce(p_metadata,'{}'::jsonb))<>'object' or octet_length(coalesce(p_metadata,'{}'::jsonb)::text)>2000 then
    raise exception 'Invalid or oversized export metadata';
  end if;
  insert into public.frnxup_monetization_phase15_audit(actor_user_id,action,metadata)
  values(auth.uid(),'report_exported',coalesce(p_metadata,'{}'::jsonb));
  return jsonb_build_object('ok',true,'message','Report export was recorded in the Phase 15 audit history.');
end;
$$;
revoke all on function public.frnxup_phase15_admin_record_export(jsonb) from public,anon;
grant execute on function public.frnxup_phase15_admin_record_export(jsonb) to authenticated;

commit;
