-- FRNXUP MONETIZATION OPERATIONS & INTEGRITY MONITORING · PHASE 13
-- Read-only cross-product monitoring. All financial figures remain source-labelled;
-- wallet credits are not cash, and source totals are not added together.
-- Apply only after Phase 10, Phase 11, and Phase 12 migrations are installed.

begin;

-- Fail with a clear prerequisite message rather than partially creating indexes
-- if an earlier monetization phase is not installed in this database.
do $$
begin
  if to_regclass('public.frnxup_payment_transactions') is null
     or to_regclass('public.frnxup_monetization_earnings_ledger') is null
     or to_regclass('public.frnxup_monetization_payouts_v7') is null
     or to_regclass('public.frnxup_monetization_payout_events_v7') is null
     or to_regclass('public.frnxup_wallet_balances') is null
     or to_regclass('public.frnxup_wallet_topup_orders') is null
     or to_regclass('public.frnxup_wallet_ledger') is null
     or to_regclass('public.frnxup_live_gift_events') is null
     or to_regclass('public.frnxup_live_gift_disputes') is null
     or to_regclass('public.frnxup_creator_membership_subscriptions') is null
     or to_regclass('public.frnxup_digital_products') is null
     or to_regclass('public.frnxup_digital_product_purchases') is null
     or to_regclass('public.frnxup_digital_product_refund_requests') is null
     or to_regclass('public.frnxup_digital_product_disputes') is null
     or to_regclass('public.frnxup_partnership_deals') is null
     or to_regclass('public.frnxup_partnership_deal_funds') is null
     or to_regclass('public.frnxup_partnership_settlements') is null
     or to_regclass('public.frnxup_partnership_disputes') is null
     or to_regclass('public.frnxup_partnership_events') is null
     or to_regclass('public.frnxup_monetization_accounts') is null
     or to_regclass('public.frnxup_monetization_applications') is null
     or to_regclass('public.frnxup_monetization_audit_log') is null
     or to_regclass('public.frnxup_monetization_integrity_cases') is null
     or to_regclass('public.frnxup_monetization_integrity_events') is null
     or to_regclass('public.frnxup_monetization_integrity_assessments') is null
     or to_regclass('public.frnxup_monetization_integrity_case_events') is null
     or to_regclass('public.frnxup_monetization_integrity_holds') is null
     or to_regclass('public.ad_campaigns') is null
     or to_regclass('public.ad_impressions') is null
     or to_regclass('public.ad_clicks') is null
     or to_regclass('public.ad_admin_logs') is null then
    raise exception 'Phase 13 prerequisites are missing. Install the existing Phase 7–12 monetization migrations first.';
  end if;
end;
$$;

create table if not exists public.frnxup_monetization_operations_audit (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  action text not null check (action in ('report_exported')),
  section text not null check (section in ('overview','finance','payments','wallets','creators','ads','memberships','products','gifts','partnerships','fraud','audit','reports')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_operations_audit_created_idx
  on public.frnxup_monetization_operations_audit(created_at desc);
alter table public.frnxup_monetization_operations_audit enable row level security;
revoke all on public.frnxup_monetization_operations_audit from public,anon,authenticated;
grant all on public.frnxup_monetization_operations_audit to service_role;

create index if not exists frnxup_phase13_payment_status_created_idx
  on public.frnxup_payment_transactions(status,created_at desc);
create index if not exists frnxup_phase13_wallet_topups_status_created_idx
  on public.frnxup_wallet_topup_orders(status,created_at desc);
create index if not exists frnxup_phase13_live_gift_disputes_status_created_idx
  on public.frnxup_live_gift_disputes(status,created_at desc);
create index if not exists frnxup_phase13_partnership_disputes_status_created_idx
  on public.frnxup_partnership_disputes(status,created_at desc);
create index if not exists frnxup_phase13_product_refunds_status_created_idx
  on public.frnxup_digital_product_refund_requests(status,created_at desc);

create or replace function public.frnxup_phase13_admin_record_event(
  p_action text,
  p_section text,
  p_metadata jsonb default '{}'::jsonb
) returns jsonb
language plpgsql security definer
set search_path=public,auth,pg_temp
as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if coalesce(p_action,'') <> 'report_exported' then raise exception 'Unsupported operations audit action'; end if;
  if p_section not in ('overview','finance','payments','wallets','creators','ads','memberships','products','gifts','partnerships','fraud','audit','reports') then
    raise exception 'Unsupported operations section';
  end if;
  if jsonb_typeof(coalesce(p_metadata,'{}'::jsonb)) <> 'object' or octet_length(coalesce(p_metadata,'{}'::jsonb)::text) > 2000 then
    raise exception 'Invalid or oversized operations audit metadata';
  end if;
  insert into public.frnxup_monetization_operations_audit(actor_user_id,action,section,metadata)
  values(auth.uid(),p_action,p_section,coalesce(p_metadata,'{}'::jsonb));
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.frnxup_phase13_admin_record_event(text,text,jsonb) from public,anon;
grant execute on function public.frnxup_phase13_admin_record_event(text,text,jsonb) to authenticated;

create or replace function public.frnxup_phase13_admin_operations_snapshot(
  p_section text default 'overview',
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_limit integer default 100
) returns jsonb
language plpgsql stable security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_section text := lower(trim(coalesce(p_section,'overview')));
  v_from timestamptz := coalesce(p_from,coalesce(p_to,now())-interval '30 days');
  v_to timestamptz := coalesce(p_to,now());
  v_limit integer := greatest(10,least(coalesce(p_limit,100),500));
  v_cards jsonb := '[]'::jsonb;
  v_rows jsonb := '[]'::jsonb;
  v_alerts jsonb := '[]'::jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if v_section not in ('overview','finance','payments','wallets','creators','ads','memberships','products','gifts','partnerships','fraud','audit','reports') then
    raise exception 'Unsupported operations section';
  end if;
  if v_from > v_to then raise exception 'The start date must be before the end date'; end if;

  if v_section='overview' then
    select jsonb_build_array(
      jsonb_build_object('label','Approved creator accounts','value',(select count(*) from public.frnxup_monetization_accounts where status='approved'),'format','count','note','Existing creator programme accounts'),
      jsonb_build_object('label','Open integrity cases','value',(select count(*) from public.frnxup_monetization_integrity_cases where status in ('open','in_review','awaiting_creator','confirmed_violation')),'format','count','note','Requires integrity review'),
      jsonb_build_object('label','Payment transactions pending review','value',(select count(*) from public.frnxup_payment_transactions where status in ('pending','under_review') and created_at between v_from and v_to),'format','count','note','All monetization product types'),
      jsonb_build_object('label','Wallet top-ups pending review','value',(select count(*) from public.frnxup_wallet_topup_orders where status in ('pending','under_review') and created_at between v_from and v_to),'format','count','note','Gift and Promotion wallets'),
      jsonb_build_object('label','Creator USD payouts in progress','value',(select count(*) from public.frnxup_monetization_payouts_v7 where status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action')),'format','count','note','Phase 7 USD payout workflow'),
      jsonb_build_object('label','Open live-gift disputes','value',(select count(*) from public.frnxup_live_gift_disputes where status in ('open','in_review')),'format','count','note','Existing live-gift dispute queue'),
      jsonb_build_object('label','Open product refund requests','value',(select count(*) from public.frnxup_digital_product_refund_requests where status in ('submitted','in_review','approved_for_manual_processing')),'format','count','note','Manual processing remains separate'),
      jsonb_build_object('label','Open brand partnership disputes','value',(select count(*) from public.frnxup_partnership_disputes where status in ('submitted','in_review','needs_information')),'format','count','note','Existing partnership dispute workflow')
    ) into v_cards;

    select coalesce(jsonb_agg(q.item order by q.sort_at desc),'[]'::jsonb) into v_rows from (
      select * from (
        select jsonb_build_object('queue','Payment transaction','reference',id,'status',status,'product_type',product_type,'provider',provider,'created_at',created_at) item, created_at sort_at
        from public.frnxup_payment_transactions where status in ('pending','under_review') and created_at between v_from and v_to
        union all
        select jsonb_build_object('queue','Wallet top-up','reference',id,'status',status,'product_type',wallet_type,'provider',source_currency_code,'created_at',created_at),created_at
        from public.frnxup_wallet_topup_orders where status in ('pending','under_review') and created_at between v_from and v_to
        union all
        select jsonb_build_object('queue','Live-gift dispute','reference',id,'status',status,'product_type',reason,'provider','—','created_at',created_at),created_at
        from public.frnxup_live_gift_disputes where status in ('open','in_review') and created_at between v_from and v_to
        union all
        select jsonb_build_object('queue','Partnership dispute','reference',id,'status',status,'product_type','brand partnership','provider','—','created_at',created_at),created_at
        from public.frnxup_partnership_disputes where status in ('submitted','in_review','needs_information') and created_at between v_from and v_to
      ) pending_queue order by sort_at desc limit v_limit
    ) q;
    v_alerts := jsonb_build_array(
      'This overview is a monitoring layer; operational decisions remain in the existing protected consoles.',
      'Pending and under-review payments are not counted as settled revenue.',
      'Gift and Promotion wallet credits are internal credits, not withdrawable cash.'
    );

  elsif v_section='finance' then
    select jsonb_build_array(
      jsonb_build_object('label','Creator USD ledger net entries','value',coalesce((select sum(amount_usd_cents) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to),0),'format','usd_cents','note','Ledger entries may include earnings, adjustments and reversals'),
      jsonb_build_object('label','Paid creator withdrawals','value',coalesce((select sum(coalesce(actual_source_debit_usd_cents,source_debit_usd_cents)) from public.frnxup_monetization_payouts_v7 where status='paid' and coalesce(settled_at,updated_at) between v_from and v_to),0),'format','usd_cents','note','Confirmed paid status in the Phase 7 USD payout engine'),
      jsonb_build_object('label','Creator withdrawals awaiting settlement','value',coalesce((select sum(source_debit_usd_cents) from public.frnxup_monetization_payouts_v7 where status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action') and created_at between v_from and v_to),0),'format','usd_cents','note','Not yet confirmed as paid'),
      jsonb_build_object('label','Live-gift creator share snapshot','value',coalesce((select sum(creator_share_usd_cents) from public.frnxup_live_gift_events where status in ('settled','under_review') and created_at between v_from and v_to),0),'format','usd_cents','note','Gift event source value; may already appear in the creator ledger'),
      jsonb_build_object('label','Live-gift platform fee snapshot','value',coalesce((select sum(platform_fee_usd_cents) from public.frnxup_live_gift_events where status in ('settled','under_review') and created_at between v_from and v_to),0),'format','usd_cents','note','Gift event source value'),
      jsonb_build_object('label','Digital product platform-fee snapshot','value',coalesce((select sum(discounted_price_usd_cents-creator_net_usd_cents) from public.frnxup_digital_product_purchases where status='paid' and creator_net_usd_cents is not null and paid_at between v_from and v_to),0),'format','usd_cents','note','Derived from paid product price less creator net; source snapshot only'),
      jsonb_build_object('label','Partnership platform-fee snapshot','value',coalesce((select sum(platform_fee_usd_cents) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),0),'format','usd_cents','note','Posted settlement source value'),
      jsonb_build_object('label','Posted partnership creator net','value',coalesce((select sum(creator_net_usd_cents) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),0),'format','usd_cents','note','Settlement source value; may already appear in the creator ledger'),
      jsonb_build_object('label','Active creator integrity holds','value',coalesce((select sum(amount_usd_cents) from public.frnxup_monetization_integrity_holds where status='active'),0),'format','usd_cents','note','Currently held USD earnings; not an additional debit from the creator ledger')
    ) into v_cards;
    select jsonb_build_array(
      jsonb_build_object('source','Creator earnings ledger','currency','USD cents','amount',coalesce((select sum(amount_usd_cents) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to),0),'records',(select count(*) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to),'interpretation','Authoritative creator ledger; includes adjustments and reversals'),
      jsonb_build_object('source','Completed creator payouts','currency','USD cents','amount',coalesce((select sum(coalesce(actual_source_debit_usd_cents,source_debit_usd_cents)) from public.frnxup_monetization_payouts_v7 where status='paid' and coalesce(settled_at,updated_at) between v_from and v_to),0),'records',(select count(*) from public.frnxup_monetization_payouts_v7 where status='paid' and coalesce(settled_at,updated_at) between v_from and v_to),'interpretation','Paid status only; not a second earnings stream'),
      jsonb_build_object('source','Live gifts creator share snapshot','currency','USD cents','amount',coalesce((select sum(creator_share_usd_cents) from public.frnxup_live_gift_events where status in ('settled','under_review') and created_at between v_from and v_to),0),'records',(select count(*) from public.frnxup_live_gift_events where status in ('settled','under_review') and created_at between v_from and v_to),'interpretation','Source-level gift share; reconcile against creator ledger'),
      jsonb_build_object('source','Digital product creator net snapshot','currency','USD cents','amount',coalesce((select sum(creator_net_usd_cents) from public.frnxup_digital_product_purchases where status='paid' and paid_at between v_from and v_to),0),'records',(select count(*) from public.frnxup_digital_product_purchases where status='paid' and paid_at between v_from and v_to),'interpretation','Source-level product net; reconcile against creator ledger'),
      jsonb_build_object('source','Digital product platform-fee snapshot','currency','USD cents','amount',coalesce((select sum(discounted_price_usd_cents-creator_net_usd_cents) from public.frnxup_digital_product_purchases where status='paid' and creator_net_usd_cents is not null and paid_at between v_from and v_to),0),'records',(select count(*) from public.frnxup_digital_product_purchases where status='paid' and creator_net_usd_cents is not null and paid_at between v_from and v_to),'interpretation','Derived from paid product price less creator net; verify against provider and ledger records'),
      jsonb_build_object('source','Partnership settlement creator net','currency','USD cents','amount',coalesce((select sum(creator_net_usd_cents) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),0),'records',(select count(*) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),'interpretation','Posted settlement source; reconcile against creator ledger'),
      jsonb_build_object('source','Partnership settlement platform fee','currency','USD cents','amount',coalesce((select sum(platform_fee_usd_cents) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),0),'records',(select count(*) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),'interpretation','Explicit posted fee field; source snapshot only'),
      jsonb_build_object('source','Active creator integrity holds','currency','USD cents','amount',coalesce((select sum(amount_usd_cents) from public.frnxup_monetization_integrity_holds where status='active'),0),'records',(select count(*) from public.frnxup_monetization_integrity_holds where status='active'),'interpretation','Current outstanding hold balance; does not remove or reverse creator earnings')
    ) into v_rows;
    v_alerts := jsonb_build_array('Do not add the source snapshots to the Creator USD ledger: the same earnings may be represented in both places.','Payment collection, creator earnings, and completed payouts are separate stages.','Active integrity holds restrict payout availability without changing the creator ledger balance.','FX snapshots and payout fees remain on the original payout records; this page does not recompute FX.');

  elsif v_section='payments' then
    select jsonb_build_array(
      jsonb_build_object('label','Successful payment transactions','value',(select count(*) from public.frnxup_payment_transactions where status='successful' and created_at between v_from and v_to),'format','count','note','Provider-confirmed successful records'),
      jsonb_build_object('label','Pending / under-review transactions','value',(select count(*) from public.frnxup_payment_transactions where status in ('pending','under_review') and created_at between v_from and v_to),'format','count','note','Requires reconciliation or provider confirmation'),
      jsonb_build_object('label','Failed / expired transactions','value',(select count(*) from public.frnxup_payment_transactions where status in ('failed','expired') and created_at between v_from and v_to),'format','count','note','Does not represent revenue'),
      jsonb_build_object('label','Refunded transactions','value',(select count(*) from public.frnxup_payment_transactions where status='refunded' and created_at between v_from and v_to),'format','count','note','Review against provider settlement reports')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('id',id,'product_type',product_type,'provider',provider,'payment_method',payment_method,'amount_minor',amount_minor,'currency',currency_code,'status',status,'merchant_reference',merchant_reference,'provider_reference',provider_reference,'created_at',created_at,'paid_at',paid_at) order by created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_payment_transactions where created_at between v_from and v_to order by created_at desc limit v_limit) t;
    v_alerts := jsonb_build_array('Only the Payment Hub webhook and provider reconciliation can confirm a payment.','Never manually mark pending payments as successful from this monitoring page.');

  elsif v_section='wallets' then
    select coalesce(jsonb_agg(jsonb_build_object('wallet_type',wallet_type,'cash_credits',cash_credits,'promotional_credits',promotional_credits,'lifetime_cash_credits',lifetime_cash_credits,'lifetime_promotional_credits',lifetime_promotional_credits,'updated_at',updated_at) order by wallet_type),'[]'::jsonb)
      into v_rows from (select wallet_type,sum(cash_credits)::bigint cash_credits,sum(promotional_credits)::bigint promotional_credits,sum(lifetime_cash_credits)::bigint lifetime_cash_credits,sum(lifetime_promotional_credits)::bigint lifetime_promotional_credits,max(updated_at) updated_at from public.frnxup_wallet_balances group by wallet_type) b;
    select jsonb_build_array(
      jsonb_build_object('label','Gift wallet cash credits','value',coalesce((select sum(cash_credits) from public.frnxup_wallet_balances where wallet_type='gift'),0),'format','credits','note','Internal viewer gift credit balance'),
      jsonb_build_object('label','Promotion wallet cash credits','value',coalesce((select sum(cash_credits) from public.frnxup_wallet_balances where wallet_type='promotion'),0),'format','credits','note','Current internal promotion credit balance; not cash revenue'),
      jsonb_build_object('label','Pending / review top-ups','value',(select count(*) from public.frnxup_wallet_topup_orders where status in ('pending','under_review') and created_at between v_from and v_to),'format','count','note','Must be verified before crediting'),
      jsonb_build_object('label','Paid top-ups','value',(select count(*) from public.frnxup_wallet_topup_orders where status='paid' and paid_at between v_from and v_to),'format','count','note','Source amount and FX snapshot are stored per order')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('id',id,'user_id',user_id,'wallet_type',wallet_type,'purpose',purpose,'currency',source_currency_code,'source_amount_minor',source_amount_minor,'gross_usd_cents',gross_usd_cents,'wallet_credits',wallet_credits,'status',status,'direct_gift_status',direct_gift_status,'created_at',created_at,'paid_at',paid_at) order by created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_wallet_topup_orders where created_at between v_from and v_to order by created_at desc limit v_limit) t;
    v_alerts := jsonb_build_array('Gift and Promotion credits are non-withdrawable internal balances.','Cash-backed and promotional wallet credits are shown separately.','A currency catalogue entry does not prove that a payment provider route is enabled for that currency.');

  elsif v_section='creators' then
    select jsonb_build_array(
      jsonb_build_object('label','Approved creator accounts','value',(select count(*) from public.frnxup_monetization_accounts where status='approved'),'format','count','note','Existing approved programme accounts'),
      jsonb_build_object('label','Restricted / suspended accounts','value',(select count(*) from public.frnxup_monetization_accounts where status in ('restricted','suspended','terminated')),'format','count','note','Review through creator programme controls'),
      jsonb_build_object('label','Submitted applications','value',(select count(*) from public.frnxup_monetization_applications where status in ('submitted','under_review')),'format','count','note','Awaiting administrator review'),
      jsonb_build_object('label','High / critical integrity cases','value',(select count(*) from public.frnxup_monetization_integrity_cases where severity in ('high','critical') and status in ('open','in_review','awaiting_creator','confirmed_violation')),'format','count','note','Use the Integrity Centre for decisions')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('page_id',a.page_id,'owner_user_id',a.owner_user_id,'account_status',a.status,'payout_trust_level',a.payout_trust_level,'risk_status',a.risk_status,'approved_at',a.approved_at,'updated_at',a.updated_at,'integrity_score',i.risk_score,'integrity_band',i.risk_band) order by a.updated_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_monetization_accounts where updated_at between v_from and v_to order by updated_at desc limit v_limit) a
      left join public.frnxup_monetization_integrity_assessments i on i.page_id=a.page_id;
    v_alerts := jsonb_build_array('Creator eligibility, restrictions, appeals and integrity decisions remain in the existing creator and Integrity Centre workflows.','A risk score is a review signal, not a finding of fraud.');

  elsif v_section='ads' then
    select jsonb_build_array(
      jsonb_build_object('label','Active campaigns','value',(select count(*) from public.ad_campaigns where status='active'),'format','count','note','Current status; independent of the reporting date window'),
      jsonb_build_object('label','Campaigns awaiting review','value',(select count(*) from public.ad_campaigns where status in ('pending_review','pending_payment')),'format','count','note','Payment or creative review queue'),
      jsonb_build_object('label','Impressions in selected period','value',(select count(*) from public.ad_impressions where created_at between v_from and v_to),'format','count','note','Existing ad delivery events'),
      jsonb_build_object('label','Clicks in selected period','value',(select count(*) from public.ad_clicks where created_at between v_from and v_to),'format','count','note','Existing ad click events'),
      jsonb_build_object('label','Ad campaign payment transactions pending','value',(select count(*) from public.frnxup_payment_transactions where product_type='ads_campaign' and status in ('pending','under_review') and created_at between v_from and v_to),'format','count','note','Payment confirmation is separate from delivery')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('campaign_id',c.id,'campaign_name',c.campaign_name,'owner_user_id',c.owner_user_id,'status',c.status,'objective',c.objective,'currency',c.currency_code,'target_country',c.target_country,'daily_budget_kobo',c.daily_budget_kobo,'total_budget_kobo',c.total_budget_kobo,'impressions',coalesce(m.impressions,0),'clicks',coalesce(k.clicks,0),'created_at',c.created_at,'starts_at',c.starts_at,'ends_at',c.ends_at) order by c.created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.ad_campaigns where created_at between v_from and v_to order by created_at desc limit v_limit) c
      left join (select campaign_id,count(*)::bigint impressions from public.ad_impressions where created_at between v_from and v_to group by campaign_id) m on m.campaign_id=c.id
      left join (select campaign_id,count(*)::bigint clicks from public.ad_clicks where created_at between v_from and v_to group by campaign_id) k on k.campaign_id=c.id;
    v_alerts := jsonb_build_array('Campaign budget and ad-wallet accounting remain in the existing advertising finance workflow.','Impression and click counts are delivery telemetry, not billed revenue.');

  elsif v_section='memberships' then
    select jsonb_build_array(
      jsonb_build_object('label','Active subscriptions','value',(select count(*) from public.frnxup_creator_membership_subscriptions where status='active'),'format','count','note','Current active subscription state'),
      jsonb_build_object('label','Pending subscriptions','value',(select count(*) from public.frnxup_creator_membership_subscriptions where status='pending'),'format','count','note','Awaiting verified checkout completion'),
      jsonb_build_object('label','Subscriptions cancelling at period end','value',(select count(*) from public.frnxup_creator_membership_subscriptions where status='active' and cancel_at_period_end),'format','count','note','Access remains until paid period ends'),
      jsonb_build_object('label','Membership payments pending','value',(select count(*) from public.frnxup_payment_transactions where product_type='creator_membership' and status in ('pending','under_review') and created_at between v_from and v_to),'format','count','note','Requires provider confirmation')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('subscription_id',s.id,'page_id',s.page_id,'owner_user_id',s.owner_user_id,'member_user_id',s.member_user_id,'status',s.status,'cancel_at_period_end',s.cancel_at_period_end,'current_period_end',s.current_period_end,'latest_transaction_id',s.latest_transaction_id,'created_at',s.created_at) order by s.created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_creator_membership_subscriptions where created_at between v_from and v_to order by created_at desc limit v_limit) s;
    v_alerts := jsonb_build_array('Membership renewals are not automatic in this release.','Payment and subscription state changes must use the existing membership checkout and reconciliation functions.');

  elsif v_section='products' then
    select jsonb_build_array(
      jsonb_build_object('label','Published digital products','value',(select count(*) from public.frnxup_digital_products where status='published'),'format','count','note','Creator product catalogue'),
      jsonb_build_object('label','Paid product purchases','value',(select count(*) from public.frnxup_digital_product_purchases where status='paid' and paid_at between v_from and v_to),'format','count','note','Successful product purchases'),
      jsonb_build_object('label','Open refund requests','value',(select count(*) from public.frnxup_digital_product_refund_requests where status in ('submitted','in_review','approved_for_manual_processing')),'format','count','note','Manual refund processing'),
      jsonb_build_object('label','Open product disputes','value',(select count(*) from public.frnxup_digital_product_disputes where status in ('submitted','in_review','escalated')),'format','count','note','Provider dispute workflow remains separate')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('purchase_id',p.id,'product_id',p.product_id,'buyer_user_id',p.buyer_user_id,'transaction_id',p.transaction_id,'gross_amount_minor',p.gross_amount_minor,'currency',p.currency_code,'creator_net_usd_cents',p.creator_net_usd_cents,'status',p.status,'created_at',p.created_at,'paid_at',p.paid_at) order by p.created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_digital_product_purchases where created_at between v_from and v_to order by created_at desc limit v_limit) p;
    v_alerts := jsonb_build_array('Do not treat a refund request as a completed gateway refund.','Product creator-net snapshots may already be reflected in the Creator USD ledger.');

  elsif v_section='gifts' then
    select jsonb_build_array(
      jsonb_build_object('label','Settled live-gift events','value',(select count(*) from public.frnxup_live_gift_events where status='settled' and created_at between v_from and v_to),'format','count','note','Gift events marked settled'),
      jsonb_build_object('label','Gift creator-share snapshot','value',coalesce((select sum(creator_share_usd_cents) from public.frnxup_live_gift_events where status='settled' and created_at between v_from and v_to),0),'format','usd_cents','note','Source snapshot; reconcile with creator ledger'),
      jsonb_build_object('label','Gift platform-fee snapshot','value',coalesce((select sum(platform_fee_usd_cents) from public.frnxup_live_gift_events where status='settled' and created_at between v_from and v_to),0),'format','usd_cents','note','Source snapshot'),
      jsonb_build_object('label','Gift events under review','value',(select count(*) from public.frnxup_live_gift_events where status='under_review' and created_at between v_from and v_to),'format','count','note','Held for review'),
      jsonb_build_object('label','Open gift disputes','value',(select count(*) from public.frnxup_live_gift_disputes where status in ('open','in_review')),'format','count','note','Open dispute queue')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('gift_event_id',g.id,'page_id',g.page_id,'sender_user_id',g.sender_user_id,'host_user_id',g.host_user_id,'gift_id',g.gift_id,'quantity',g.quantity,'cash_value_usd_cents',g.cash_value_usd_cents,'promotional_value_usd_cents',g.promotional_value_usd_cents,'creator_share_usd_cents',g.creator_share_usd_cents,'platform_fee_usd_cents',g.platform_fee_usd_cents,'status',g.status,'created_at',g.created_at) order by g.created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_live_gift_events where created_at between v_from and v_to order by created_at desc limit v_limit) g;
    v_alerts := jsonb_build_array('Promotional-credit spend is not cash revenue.','Only cash-backed eligible gift revenue should reach creator earnings.','Use the existing live-gift dispute console for dispute resolutions.');

  elsif v_section='partnerships' then
    select jsonb_build_array(
      jsonb_build_object('label','Active / funded partnership deals','value',(select count(*) from public.frnxup_partnership_deals where status in ('funded','in_progress','submitted','changes_requested')),'format','count','note','Agreed brand deals in delivery'),
      jsonb_build_object('label','Funded deal balances (USD cents)','value',coalesce((select sum(gross_usd_cents) from public.frnxup_partnership_deal_funds where status in ('funded','release_pending') and created_at between v_from and v_to),0),'format','usd_cents','note','Reserved/funded deal source balance; not platform escrow'),
      jsonb_build_object('label','Posted settlement creator net','value',coalesce((select sum(creator_net_usd_cents) from public.frnxup_partnership_settlements where status='posted' and created_at between v_from and v_to),0),'format','usd_cents','note','May already be reflected in creator earnings ledger'),
      jsonb_build_object('label','Open partnership disputes','value',(select count(*) from public.frnxup_partnership_disputes where status in ('submitted','in_review','needs_information')),'format','count','note','Requires existing dispute workflow')
    ) into v_cards;
    select coalesce(jsonb_agg(jsonb_build_object('deal_id',d.id,'campaign_id',d.campaign_id,'creator_page_id',d.creator_page_id,'creator_user_id',d.creator_user_id,'brand_owner_id',d.brand_owner_id,'agreed_compensation_usd_cents',d.agreed_compensation_usd_cents,'deal_status',d.status,'funding_status',f.status,'funded_gross_usd_cents',f.gross_usd_cents,'settlement_status',s.status,'settlement_creator_net_usd_cents',s.creator_net_usd_cents,'created_at',d.created_at) order by d.created_at desc),'[]'::jsonb)
      into v_rows from (select * from public.frnxup_partnership_deals where created_at between v_from and v_to order by created_at desc limit v_limit) d
      left join public.frnxup_partnership_deal_funds f on f.deal_id=d.id
      left join public.frnxup_partnership_settlements s on s.deal_id=d.id;
    v_alerts := jsonb_build_array('Funded deal balances are reserved ledger balances, not regulated escrow.','Creator settlement values may already be represented in the Creator USD earnings ledger.');

  elsif v_section='fraud' then
    select jsonb_build_array(
      jsonb_build_object('label','Open integrity cases','value',(select count(*) from public.frnxup_monetization_integrity_cases where status in ('open','in_review','awaiting_creator','confirmed_violation')),'format','count','note','Rule-based creator integrity review'),
      jsonb_build_object('label','High / critical integrity events','value',(select count(*) from public.frnxup_monetization_integrity_events where severity in ('high','critical') and created_at between v_from and v_to),'format','count','note','Existing aggregate signals'),
      jsonb_build_object('label','Payments under review','value',(select count(*) from public.frnxup_payment_transactions where status='under_review' and created_at between v_from and v_to),'format','count','note','Provider or internal review state'),
      jsonb_build_object('label','Open gift disputes','value',(select count(*) from public.frnxup_live_gift_disputes where status in ('open','in_review')),'format','count','note','Abuse and payment complaints'),
      jsonb_build_object('label','Open product disputes','value',(select count(*) from public.frnxup_digital_product_disputes where status in ('submitted','in_review','escalated')),'format','count','note','Buyer dispute queue')
    ) into v_cards;
    select coalesce(jsonb_agg(q.item order by q.sort_at desc),'[]'::jsonb) into v_rows from (
      select * from (
        select jsonb_build_object('record_type','integrity_case','id',id,'page_id',page_id,'owner_user_id',owner_user_id,'status',status,'severity',severity,'risk_score',risk_score,'title',title,'updated_at',updated_at) item, updated_at sort_at
        from public.frnxup_monetization_integrity_cases where status in ('open','in_review','awaiting_creator','confirmed_violation')
        union all
        select jsonb_build_object('record_type','integrity_signal','id',id,'page_id',page_id,'owner_user_id',null,'status',severity,'severity',severity,'risk_score',points,'title',signal_key,'updated_at',created_at),created_at
        from public.frnxup_monetization_integrity_events where created_at between v_from and v_to and severity in ('high','critical')
        union all
        select jsonb_build_object('record_type','payment_review','id',id,'page_id',null,'owner_user_id',user_id,'status',status,'severity','review','risk_score',null,'title',product_type||' · '||provider,'updated_at',created_at),created_at
        from public.frnxup_payment_transactions where status='under_review' and created_at between v_from and v_to
        union all
        select jsonb_build_object('record_type','gift_dispute','id',id,'page_id',null,'owner_user_id',opened_by,'status',status,'severity','review','risk_score',null,'title',reason,'updated_at',created_at),created_at
        from public.frnxup_live_gift_disputes where status in ('open','in_review') and created_at between v_from and v_to
      ) risk_queue order by sort_at desc limit v_limit
    ) q;
    v_alerts := jsonb_build_array('Signals are rules-based monitoring indicators, not automated findings of fraud.','No device fingerprinting, private messages, raw IP data or opaque fraud score is introduced by Phase 13.','Investigations, holds and appeals remain in the protected Integrity Centre.');

  elsif v_section='audit' then
    select coalesce(jsonb_agg(q.item order by q.sort_at desc),'[]'::jsonb) into v_rows from (
      select * from (
        select jsonb_build_object('source','creator_monetization','id',id,'actor_user_id',actor_user_id,'action',action,'entity_type',entity_type,'entity_id',entity_id,'details',details,'created_at',created_at) item,created_at sort_at
        from public.frnxup_monetization_audit_log where created_at between v_from and v_to
        union all
        select jsonb_build_object('source','advertising_admin','id',id,'actor_user_id',admin_user_id,'action',action,'entity_type',entity_type,'entity_id',entity_id,'details',details,'created_at',created_at),created_at
        from public.ad_admin_logs where created_at between v_from and v_to
        union all
        select jsonb_build_object('source','creator_payout','id',id,'actor_user_id',actor_user_id,'action',event_type||':'||event_key,'entity_type','payout','entity_id',payout_id,'details',details,'created_at',created_at),created_at
        from public.frnxup_monetization_payout_events_v7 where created_at between v_from and v_to
        union all
        select jsonb_build_object('source','brand_partnership','id',id,'actor_user_id',actor_user_id,'action',event_type,'entity_type',case when deal_id is null then 'campaign' else 'deal' end,'entity_id',coalesce(deal_id,campaign_id),'details',event_details,'created_at',created_at),created_at
        from public.frnxup_partnership_events where created_at between v_from and v_to
        union all
        select jsonb_build_object('source','integrity_case','id',id,'actor_user_id',actor_user_id,'action',action,'entity_type','integrity_case','entity_id',case_id,'details',jsonb_build_object('note',note)||details,'created_at',created_at),created_at
        from public.frnxup_monetization_integrity_case_events where created_at between v_from and v_to
        union all
        select jsonb_build_object('source','wallet_ledger','id',id,'actor_user_id',created_by,'action',entry_type,'entity_type',wallet_type,'entity_id',reference_id,'details',jsonb_build_object('credit_class',credit_class,'amount_credits',amount_credits,'reference_type',reference_type,'description',description)||metadata,'created_at',created_at),created_at
        from public.frnxup_wallet_ledger where entry_type='admin_adjustment' and created_at between v_from and v_to
        union all
        select jsonb_build_object('source','product_refund_review','id',id,'actor_user_id',reviewed_by,'action',status,'entity_type','refund_request','entity_id',purchase_id,'details',jsonb_build_object('admin_note',admin_note,'reason',reason),'created_at',coalesce(reviewed_at,created_at)),coalesce(reviewed_at,created_at)
        from public.frnxup_digital_product_refund_requests where reviewed_at between v_from and v_to
        union all
        select jsonb_build_object('source','gift_dispute_review','id',id,'actor_user_id',resolved_by,'action',status,'entity_type','gift_dispute','entity_id',gift_event_id,'details',jsonb_build_object('resolution',resolution,'admin_note',admin_note),'created_at',coalesce(resolved_at,updated_at)),coalesce(resolved_at,updated_at)
        from public.frnxup_live_gift_disputes where resolved_at between v_from and v_to
        union all
        select jsonb_build_object('source','partnership_dispute_review','id',id,'actor_user_id',reviewed_by,'action',status,'entity_type','partnership_dispute','entity_id',deal_id,'details',jsonb_build_object('resolution_note',resolution_note,'gateway_refund_required',gateway_refund_required,'gateway_refund_completed',gateway_refund_completed),'created_at',coalesce(reviewed_at,updated_at)),coalesce(reviewed_at,updated_at)
        from public.frnxup_partnership_disputes where reviewed_at between v_from and v_to
        union all
        select jsonb_build_object('source','phase13_operations','id',id,'actor_user_id',actor_user_id,'action',action,'entity_type','operations_report','entity_id',null,'details',jsonb_build_object('section',section)||metadata,'created_at',created_at),created_at
        from public.frnxup_monetization_operations_audit where created_at between v_from and v_to
      ) audit_queue order by sort_at desc limit v_limit
    ) q;
    select jsonb_build_array(
      jsonb_build_object('label','Recorded admin events','value',jsonb_array_length(v_rows),'format','count','note','Combined existing audit sources and Phase 13 report exports'),
      jsonb_build_object('label','Phase 13 report exports','value',(select count(*) from public.frnxup_monetization_operations_audit where created_at between v_from and v_to),'format','count','note','Report-export events recorded by this console')
    ) into v_cards;
    v_alerts := jsonb_build_array('Audit rows are read-only in this console.','The source column identifies the existing subsystem that recorded each event.');

  elsif v_section='reports' then
    select coalesce(jsonb_agg(jsonb_build_object('day',q0.day,'source',q0.source,'record_type',q0.record_type,'currency_or_unit',q0.currency,'state',q0.state,'records',q0.records,'amount_minor_or_cents',q0.amount_minor) order by q0.day desc,q0.source),'[]'::jsonb) into v_rows from (
      select * from (
        select to_char(date_trunc('day',created_at),'YYYY-MM-DD') day,'payment_transactions' source,product_type record_type,currency_code currency,status state,count(*) records,sum(amount_minor) amount_minor
        from public.frnxup_payment_transactions where created_at between v_from and v_to group by 1,2,3,4,5
        union all
        select to_char(date_trunc('day',created_at),'YYYY-MM-DD'),'creator_usd_ledger','creator_ledger','USD',entry_type,count(*),sum(amount_usd_cents)
        from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to group by 1,2,3,4,5
        union all
        select to_char(date_trunc('day',created_at),'YYYY-MM-DD'),'live_gifts','creator_share','USD','settled',count(*),sum(creator_share_usd_cents)
        from public.frnxup_live_gift_events where status='settled' and created_at between v_from and v_to group by 1,2,3,4,5
      ) daily_sources order by day desc,source limit v_limit
    ) q0;
    select jsonb_build_array(
      jsonb_build_object('label','Payment transaction records','value',(select count(*) from public.frnxup_payment_transactions where created_at between v_from and v_to),'format','count','note','Grouped by day, product type, currency and state'),
      jsonb_build_object('label','USD creator ledger records','value',(select count(*) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and created_at between v_from and v_to),'format','count','note','Net amounts in cents; grouped separately'),
      jsonb_build_object('label','Settled live-gift events','value',(select count(*) from public.frnxup_live_gift_events where status='settled' and created_at between v_from and v_to),'format','count','note','Source snapshots are not additive to ledger totals')
    ) into v_cards;
    v_alerts := jsonb_build_array('CSV export is available for the currently displayed rows.','Payment minor units depend on currency; do not sum across currencies.','Source snapshots and the Creator USD ledger are separate views and may overlap.');
  end if;

  return jsonb_build_object(
    'ok',true,
    'section',v_section,
    'generated_at',now(),
    'range_from',v_from,
    'range_to',v_to,
    'cards',coalesce(v_cards,'[]'::jsonb),
    'rows',coalesce(v_rows,'[]'::jsonb),
    'alerts',coalesce(v_alerts,'[]'::jsonb)
  );
end;
$$;
revoke all on function public.frnxup_phase13_admin_operations_snapshot(text,timestamptz,timestamptz,integer) from public,anon;
grant execute on function public.frnxup_phase13_admin_operations_snapshot(text,timestamptz,timestamptz,integer) to authenticated;

commit;
