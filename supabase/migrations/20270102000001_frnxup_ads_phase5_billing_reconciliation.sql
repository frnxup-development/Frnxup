-- FRNXUP ADS PHASE 5: read-only CPM billing and budget reconciliation.
-- This migration does not enable billing, change balances, or rewrite historical rows.
begin;

-- Fail early with a useful message if the Phase 3/4 billing schema is incomplete.
do $$
begin
  if to_regclass('public.ad_impressions') is null
     or to_regclass('public.ad_budget_ledger') is null
     or to_regclass('public.ad_campaigns') is null then
    raise exception 'Frnxup Ads Phase 5 requires the Phase 3/4 ad tables and billing migrations.';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_impressions' and column_name='billing_status')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_impressions' and column_name='billed_amount_minor')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_impressions' and column_name='billing_rate_minor_per_1000')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_impressions' and column_name='billed_at')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_budget_ledger' and column_name='source_impression_id')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_budget_ledger' and column_name='currency_code')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_budget_ledger' and column_name='entry_type')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_budget_ledger' and column_name='amount_kobo')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_budget_ledger' and column_name='campaign_id')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_budget_ledger' and column_name='created_at')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_campaigns' and column_name='currency_code')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_campaigns' and column_name='campaign_name')
     or not exists (select 1 from information_schema.columns where table_schema='public' and table_name='ad_campaigns' and column_name='total_budget_kobo') then
    raise exception 'Frnxup Ads Phase 5 requires the complete Phase 3/4 CPM billing and dual-currency schema. Apply the earlier Ads billing and currency migrations first.';
  end if;
end $$;

create or replace function public.frnxup_ads_admin_billing_reconciliation()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_result jsonb;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Administrator access required' using errcode='42501';
  end if;

  with issues as (
    -- A positive billed impression must have exactly one matching spend ledger row.
    select
      'billed_impression_missing_spend'::text as issue_code,
      'critical'::text as severity,
      i.campaign_id,
      i.id as impression_id,
      null::uuid as ledger_id,
      jsonb_build_object('billed_amount_minor',i.billed_amount_minor,'currency_code',coalesce(c.currency_code,'NGN'),'billed_at',i.billed_at) as details
    from public.ad_impressions i
    join public.ad_campaigns c on c.id=i.campaign_id
    where i.billing_status='billed'
      and coalesce(i.billed_amount_minor,0)>0
      and not exists (
        select 1 from public.ad_budget_ledger l
        where l.source_impression_id=i.id and l.entry_type='spend'
      )

    union all

    -- Spend rows must point to an impression that was actually billed.
    select
      'spend_without_billed_impression', 'critical', l.campaign_id,
      l.source_impression_id, l.id,
      jsonb_build_object('amount_minor',l.amount_kobo,'currency_code',l.currency_code,'created_at',l.created_at)
    from public.ad_budget_ledger l
    left join public.ad_impressions i on i.id=l.source_impression_id
    where l.entry_type='spend'
      and l.source_impression_id is not null
      and (i.id is null or i.billing_status<>'billed')

    union all

    -- The impression's billed amount and its spend-ledger debit must agree.
    select
      'spend_amount_mismatch', 'critical', i.campaign_id, i.id, l.id,
      jsonb_build_object('impression_amount_minor',i.billed_amount_minor,'ledger_amount_minor',l.amount_kobo,'currency_code',l.currency_code)
    from public.ad_impressions i
    join public.ad_budget_ledger l on l.source_impression_id=i.id and l.entry_type='spend'
    where i.billing_status='billed'
      and l.amount_kobo <> -coalesce(i.billed_amount_minor,0)

    union all

    -- A spend entry must belong to the same campaign as its source impression.
    select
      'spend_campaign_mismatch', 'critical', l.campaign_id, i.id, l.id,
      jsonb_build_object('impression_campaign_id',i.campaign_id,'ledger_campaign_id',l.campaign_id,'amount_minor',l.amount_kobo)
    from public.ad_budget_ledger l
    join public.ad_impressions i on i.id=l.source_impression_id
    where l.entry_type='spend'
      and i.billing_status='billed'
      and l.campaign_id is distinct from i.campaign_id

    union all

    -- The unique spend reference index should allow only one spend row per impression.
    select
      'duplicate_spend_reference', 'critical', i.campaign_id, i.id, null::uuid,
      jsonb_build_object('spend_rows',count(*))
    from public.ad_budget_ledger l
    join public.ad_impressions i on i.id=l.source_impression_id
    where l.entry_type='spend'
    group by i.campaign_id,i.id
    having count(*)>1

    union all

    -- A billed impression must retain the exact CPM rate and billing timestamp.
    select
      'billed_impression_missing_rate_or_time', 'critical', i.campaign_id, i.id, null::uuid,
      jsonb_build_object('billing_rate_minor_per_1000',i.billing_rate_minor_per_1000,'billed_at',i.billed_at)
    from public.ad_impressions i
    where i.billing_status='billed'
      and (i.billing_rate_minor_per_1000 is null or i.billing_rate_minor_per_1000<=0 or i.billed_at is null)

    union all

    -- Spend rows must have a source impression to be auditable.
    select
      'spend_missing_source_impression', 'warning', l.campaign_id, null::uuid, l.id,
      jsonb_build_object('amount_minor',l.amount_kobo,'currency_code',l.currency_code,'created_at',l.created_at)
    from public.ad_budget_ledger l
    where l.entry_type='spend' and l.source_impression_id is null

    union all

    -- Campaign ledger rows must use the campaign's currency.
    select
      'ledger_currency_mismatch', 'critical', l.campaign_id, l.source_impression_id, l.id,
      jsonb_build_object('ledger_currency',l.currency_code,'campaign_currency',coalesce(c.currency_code,'NGN'),'entry_type',l.entry_type,'amount_minor',l.amount_kobo)
    from public.ad_budget_ledger l
    join public.ad_campaigns c on c.id=l.campaign_id
    where l.currency_code is distinct from coalesce(c.currency_code,'NGN')

    union all

    -- Net available balance may not become negative.
    select
      'negative_campaign_balance', 'critical', c.id, null::uuid, null::uuid,
      jsonb_build_object('currency_code',coalesce(c.currency_code,'NGN'),'available_minor',sum(l.amount_kobo))
    from public.ad_campaigns c
    join public.ad_budget_ledger l on l.campaign_id=c.id and l.currency_code=coalesce(c.currency_code,'NGN')
    group by c.id,c.currency_code
    having sum(l.amount_kobo)<0

    union all

    -- Cumulative CPM spend may not exceed the campaign's approved total budget.
    select
      'campaign_spend_exceeds_budget', 'critical', c.id, null::uuid, null::uuid,
      jsonb_build_object('currency_code',coalesce(c.currency_code,'NGN'),'spent_minor',sum(-l.amount_kobo),'total_budget_minor',c.total_budget_kobo)
    from public.ad_campaigns c
    join public.ad_budget_ledger l on l.campaign_id=c.id
      and l.currency_code=coalesce(c.currency_code,'NGN') and l.entry_type='spend'
    group by c.id,c.currency_code,c.total_budget_kobo
    having sum(-l.amount_kobo)>c.total_budget_kobo
  ), totals as (
    select count(*)::integer as issue_count,
      count(*) filter (where severity='critical')::integer as critical_count,
      count(*) filter (where severity='warning')::integer as warning_count
    from issues
  )
  select jsonb_build_object(
    'generated_at',now(),
    'status',case when t.issue_count=0 then 'healthy' else 'attention_required' end,
    'issue_count',t.issue_count,
    'critical_count',t.critical_count,
    'warning_count',t.warning_count,
    'issues',coalesce((
      select jsonb_agg(jsonb_build_object(
        'issue_code',q.issue_code,
        'severity',q.severity,
        'campaign_id',q.campaign_id,
        'impression_id',q.impression_id,
        'ledger_id',q.ledger_id,
        'details',q.details
      ) order by case q.severity when 'critical' then 0 else 1 end,q.issue_code)
      from (select * from issues order by case severity when 'critical' then 0 else 1 end,issue_code limit 500) q
    ),'[]'::jsonb)
  ) into v_result
  from totals t;

  return v_result;
end;
$$;

revoke all on function public.frnxup_ads_admin_billing_reconciliation() from public, anon;
grant execute on function public.frnxup_ads_admin_billing_reconciliation() to authenticated;
comment on function public.frnxup_ads_admin_billing_reconciliation() is
  'Read-only administrator audit of CPM impression-to-ledger integrity, campaign currency, balances and budget limits. Does not mutate financial records.';

commit;
