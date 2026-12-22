-- Payment-hub references and a strictly separated NGN/USD creator revenue ledger.
begin;

alter table public.frnxup_payment_transactions
  add column if not exists campaign_payment_id uuid references public.ad_campaign_payments(id) on delete restrict;
create unique index if not exists frnxup_payment_transactions_campaign_payment_unique
  on public.frnxup_payment_transactions(campaign_payment_id) where campaign_payment_id is not null;

alter table public.frnxup_monetization_settings
  add column if not exists minimum_payout_usd_cents bigint not null default 5000 check (minimum_payout_usd_cents >= 100);
alter table public.frnxup_monetization_revenue_periods
  add column if not exists currency_code text not null default 'NGN';
alter table public.frnxup_monetization_earnings_ledger
  add column if not exists currency_code text not null default 'NGN';
alter table public.frnxup_monetization_payouts
  add column if not exists currency_code text not null default 'NGN';

alter table public.frnxup_monetization_revenue_periods drop constraint if exists frnxup_monetization_revenue_periods_currency_code_check;
alter table public.frnxup_monetization_revenue_periods add constraint frnxup_monetization_revenue_periods_currency_code_check check(currency_code in ('NGN','USD'));
alter table public.frnxup_monetization_earnings_ledger drop constraint if exists frnxup_monetization_earnings_ledger_currency_code_check;
alter table public.frnxup_monetization_earnings_ledger add constraint frnxup_monetization_earnings_ledger_currency_code_check check(currency_code in ('NGN','USD'));
alter table public.frnxup_monetization_payouts drop constraint if exists frnxup_monetization_payouts_currency_code_check;
alter table public.frnxup_monetization_payouts add constraint frnxup_monetization_payouts_currency_code_check check(currency_code in ('NGN','USD'));

-- Preserve legacy records as NGN and never aggregate unlike currencies.
alter table public.frnxup_monetization_revenue_periods drop constraint if exists frnxup_monetization_revenue_periods_period_start_period_end_key;
create unique index if not exists frnxup_monetization_revenue_period_currency_unique
  on public.frnxup_monetization_revenue_periods(period_start,period_end,currency_code);
drop index if exists public.frnxup_monetization_earning_period_page_idx;
create unique index frnxup_monetization_earning_period_page_currency_idx
  on public.frnxup_monetization_earnings_ledger(period_id,page_id,currency_code)
  where period_id is not null and entry_type='earning';

create or replace function public.frnxup_monetization_creator_dashboard(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_page_name text; v_settings public.frnxup_monetization_settings%rowtype;
  v_metrics jsonb; v_account public.frnxup_monetization_accounts%rowtype; v_application jsonb; v_method jsonb;
  v_ngn_balance bigint:=0; v_ngn_paid bigint:=0; v_ngn_reserved bigint:=0;
  v_usd_balance bigint:=0; v_usd_paid bigint:=0; v_usd_reserved bigint:=0;
  v_payouts jsonb:='[]'::jsonb; v_earning_history jsonb:='[]'::jsonb; v_can_apply boolean:=false;
begin
  if v_user is null then raise exception 'Sign in to access creator monetization'; end if;
  select owner_user_id,name into v_owner,v_page_name from public.frnxup_pages where id=p_page_id;
  if not found or v_owner<>v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  v_metrics:=public.frnxup_monetization_page_metrics(p_page_id);
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id;
  select coalesce(jsonb_build_object('id',a.id,'status',a.status,'created_at',a.created_at,'reviewed_at',a.reviewed_at,'review_note',a.review_note),null)
    into v_application from public.frnxup_monetization_applications a where a.page_id=p_page_id order by a.created_at desc limit 1;
  select coalesce(jsonb_build_object('id',m.id,'account_name',m.account_name,'bank_name',m.bank_name,'masked_account',m.masked_account,'verification_status',m.verification_status,'verification_note',m.verification_note,'currency_code','NGN'),null)
    into v_method from public.frnxup_monetization_payout_methods m where m.page_id=p_page_id and m.active=true order by m.created_at desc limit 1;
  select coalesce(sum(amount_kobo),0) into v_ngn_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and currency_code='NGN';
  select coalesce(sum(amount_kobo),0) into v_ngn_paid from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='NGN' and status='paid';
  select coalesce(sum(amount_kobo),0) into v_ngn_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='NGN' and status in ('under_review','approved','processing','requires_action');
  select coalesce(sum(amount_kobo),0) into v_usd_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and currency_code='USD';
  select coalesce(sum(amount_kobo),0) into v_usd_paid from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='USD' and status='paid';
  select coalesce(sum(amount_kobo),0) into v_usd_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='USD' and status in ('under_review','approved','processing','requires_action');
  v_ngn_balance:=greatest(0,v_ngn_balance-v_ngn_paid-v_ngn_reserved);
  v_usd_balance:=greatest(0,v_usd_balance-v_usd_paid-v_usd_reserved);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_payouts from (
    select jsonb_build_object('id',id,'amount_kobo',amount_kobo,'currency_code',currency_code,'status',status,'created_at',created_at,'paid_at',paid_at,'review_note',review_note) as x
    from public.frnxup_monetization_payouts where page_id=p_page_id order by created_at desc limit 10
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_earning_history from (
    select jsonb_build_object('id',id,'entry_type',entry_type,'amount_kobo',amount_kobo,'currency_code',currency_code,'description',description,'created_at',created_at,'period_id',period_id) as x
    from public.frnxup_monetization_earnings_ledger where page_id=p_page_id order by created_at desc limit 12
  ) q;
  v_can_apply:=coalesce((v_metrics->>'eligible')::boolean,false) and v_settings.program_enabled and v_settings.applications_open and v_account.page_id is null;
  if v_account.page_id is not null then v_can_apply:=false; end if;
  if exists(select 1 from public.frnxup_monetization_applications a where a.page_id=p_page_id and a.status in ('submitted','under_review')) then v_can_apply:=false; end if;
  if v_application is not null and v_application->>'status'='rejected' and (v_application->>'reviewed_at')::timestamptz>now()-interval '30 days' then v_can_apply:=false; end if;
  return jsonb_build_object(
    'page_id',p_page_id,'page_name',v_page_name,'program_enabled',v_settings.program_enabled,'applications_open',v_settings.applications_open,
    'minimum_payout_kobo',v_settings.minimum_payout_kobo,'minimum_payout_usd_cents',v_settings.minimum_payout_usd_cents,'automatic_payouts_enabled',v_settings.automatic_payouts_enabled,
    'status',case when v_account.page_id is not null then v_account.status else coalesce(v_application->>'status','not_eligible') end,
    'payout_trust_level',case when v_account.page_id is null then 'manual' else v_account.payout_trust_level end,
    'risk_status',case when v_account.page_id is null then 'clear' else v_account.risk_status end,
    'eligibility',v_metrics,'can_apply',v_can_apply,'application',v_application,
    'earnings',jsonb_build_object('available_kobo',v_ngn_balance,'paid_kobo',v_ngn_paid,'reserved_kobo',v_ngn_reserved,
      'available_usd_cents',v_usd_balance,'paid_usd_cents',v_usd_paid,'reserved_usd_cents',v_usd_reserved,
      'by_currency',jsonb_build_object('NGN',jsonb_build_object('available_minor',v_ngn_balance,'paid_minor',v_ngn_paid,'reserved_minor',v_ngn_reserved),
        'USD',jsonb_build_object('available_minor',v_usd_balance,'paid_minor',v_usd_paid,'reserved_minor',v_usd_reserved))),
    'payout_method',v_method,'payouts',v_payouts,'earning_history',v_earning_history
  );
end $$;
revoke all on function public.frnxup_monetization_creator_dashboard(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_dashboard(uuid) to authenticated;

-- Keep USD payout requests under manual review; the existing automatic disbursement rail is NGN/Paystack.
create or replace function public.frnxup_monetization_request_payout(p_page_id uuid,p_amount_minor bigint,p_currency_code text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_settings public.frnxup_monetization_settings%rowtype; v_account public.frnxup_monetization_accounts%rowtype;
  v_method public.frnxup_monetization_payout_methods%rowtype; v_balance bigint:=0; v_paid bigint:=0; v_reserved bigint:=0;
  v_auto boolean:=false; v_id uuid; v_currency text:=upper(coalesce(p_currency_code,'NGN')); v_min bigint;
begin
  if v_user is null then raise exception 'Sign in to request a payout'; end if;
  if v_currency not in ('NGN','USD') then raise exception 'Unsupported payout currency'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user and status='approved' for update;
  if not found then raise exception 'This Page is not approved for monetization'; end if;
  select * into v_method from public.frnxup_monetization_payout_methods where page_id=p_page_id and owner_user_id=v_user and active=true and verification_status='verified' order by created_at desc limit 1;
  if not found then raise exception 'Add a verified payout destination before requesting payment'; end if;
  if v_currency='USD' then raise exception 'USD creator payouts are not enabled until Frnxup configures an approved USD disbursement rail. Your USD earnings remain separately recorded.'; end if;
  if p_amount_minor is null or p_amount_minor<v_settings.minimum_payout_kobo then raise exception 'Your payout request is below the current minimum'; end if;
  if v_method.provider<>'paystack' then raise exception 'This payout destination is not supported by the NGN automatic payout rail'; end if;
  select coalesce(sum(amount_kobo),0) into v_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and currency_code=v_currency;
  select coalesce(sum(amount_kobo),0) into v_paid from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code=v_currency and status='paid';
  select coalesce(sum(amount_kobo),0) into v_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code=v_currency and status in ('under_review','approved','processing','requires_action');
  v_balance:=v_balance-v_paid-v_reserved;
  if p_amount_minor>v_balance then raise exception 'The requested amount exceeds your available balance'; end if;
  if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active') or v_account.risk_status<>'clear' then v_auto:=false;
  else v_auto:=v_settings.automatic_payouts_enabled and v_settings.paystack_transfers_enabled and v_account.payout_trust_level='trusted'; end if;
  insert into public.frnxup_monetization_payouts(page_id,owner_user_id,payout_method_id,amount_kobo,currency_code,status,auto_approved)
  values(p_page_id,v_user,v_method.id,p_amount_minor,v_currency,case when v_auto then 'approved' else 'under_review' end,v_auto) returning id into v_id;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_user,'creator_payout_update','Creator payout request received',case when v_auto then 'Your payout request passed the trusted-creator checks and is being sent to the payment provider.' else 'Your payout request is awaiting Frnxup administrator review.' end,'page',p_page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'payout_requested','payout',v_id,jsonb_build_object('page_id',p_page_id,'amount_minor',p_amount_minor,'currency_code',v_currency,'auto_approved',v_auto));
  return jsonb_build_object('ok',true,'payout_id',v_id,'status',case when v_auto then 'approved' else 'under_review' end,'auto_approved',v_auto,'currency_code',v_currency);
end $$;
revoke all on function public.frnxup_monetization_request_payout(uuid,bigint,text) from public,anon;
grant execute on function public.frnxup_monetization_request_payout(uuid,bigint,text) to authenticated;

create or replace function public.frnxup_monetization_request_payout(p_page_id uuid,p_amount_kobo bigint)
returns jsonb language sql security definer set search_path=public as $$
  select public.frnxup_monetization_request_payout(p_page_id,p_amount_kobo,'NGN');
$$;
revoke all on function public.frnxup_monetization_request_payout(uuid,bigint) from public,anon;
grant execute on function public.frnxup_monetization_request_payout(uuid,bigint) to authenticated;

create or replace function public.frnxup_monetization_admin_create_revenue_period(p_start date,p_end date,p_net_ad_revenue_minor bigint,p_currency_code text,p_note text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare s public.frnxup_monetization_settings%rowtype; v_id uuid; v_pool bigint; v_currency text:=upper(coalesce(p_currency_code,'NGN'));
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if v_currency not in ('NGN','USD') then raise exception 'Revenue period currency must be NGN or USD'; end if;
  if p_start is null or p_end is null or p_end<p_start or p_end>current_date then raise exception 'Choose a valid completed revenue period'; end if;
  if p_net_ad_revenue_minor is null or p_net_ad_revenue_minor<0 then raise exception 'Enter a reconciled non-negative net advertising revenue amount'; end if;
  if char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter the reconciliation source and accounting note'; end if;
  if exists(select 1 from public.frnxup_monetization_revenue_periods rp where rp.status<>'voided' and rp.currency_code=v_currency
    and daterange(rp.period_start,rp.period_end,'[]') && daterange(p_start,p_end,'[]')) then raise exception 'This revenue period overlaps an existing period in the same currency'; end if;
  select * into s from public.frnxup_monetization_settings where id=true;
  v_pool:=floor(p_net_ad_revenue_minor*s.creator_pool_percent/100)::bigint;
  if v_pool<=0 then raise exception 'The configured creator pool is zero. Set a positive pool percentage and reconcile non-zero eligible ad revenue.'; end if;
  insert into public.frnxup_monetization_revenue_periods(period_start,period_end,net_ad_revenue_kobo,creator_pool_percent,creator_pool_kobo,currency_code,reconciliation_note,created_by)
  values(p_start,p_end,p_net_ad_revenue_minor,s.creator_pool_percent,v_pool,v_currency,left(trim(p_note),2000),auth.uid()) returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'revenue_period_created','revenue_period',v_id,jsonb_build_object('net_ad_revenue_minor',p_net_ad_revenue_minor,'creator_pool_minor',v_pool,'currency_code',v_currency));
  return jsonb_build_object('ok',true,'period_id',v_id,'creator_pool_minor',v_pool,'currency_code',v_currency);
end $$;
revoke all on function public.frnxup_monetization_admin_create_revenue_period(date,date,bigint,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_create_revenue_period(date,date,bigint,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_finalize_revenue_period(p_period_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare r public.frnxup_monetization_revenue_periods%rowtype; s public.frnxup_monetization_settings%rowtype; v_total bigint:=0; v_creators integer:=0;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into r from public.frnxup_monetization_revenue_periods where id=p_period_id for update;
  if not found or r.status<>'draft' then raise exception 'Only a draft revenue period can be finalized'; end if;
  select * into s from public.frnxup_monetization_settings where id=true;
  select count(*) into v_total from public.frnxup_page_analytics_viewers v
  join public.frnxup_monetization_accounts a on a.page_id=v.page_id and a.status='approved' and a.risk_status='clear'
  join public.frnxup_pages pg on pg.id=a.page_id and pg.status='active' and pg.visibility_mode='public'
  join public.profiles owner_pr on owner_pr.id=a.owner_user_id and owner_pr.account_status='active'
  join auth.users owner_au on owner_au.id=owner_pr.id and owner_au.email_confirmed_at is not null
  join public.profiles pr on pr.id=v.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where v.user_id<>a.owner_user_id and v.day between r.period_start and r.period_end
    and pr.created_at<=v.day::timestamptz-make_interval(days=>s.min_viewer_account_age_days)
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=a.page_id and rf.status='active');
  if v_total=0 then raise exception 'No qualified viewer activity exists in this period; no creator earnings were created'; end if;
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,period_id,entry_type,amount_kobo,currency_code,qualified_views,description,created_by)
  select a.page_id,a.owner_user_id,r.id,'earning',floor(r.creator_pool_kobo*count(v.user_id)::numeric/v_total)::bigint,r.currency_code,count(v.user_id),
    'Creator share of reconciled Creator Feeds net advertising revenue ('||r.currency_code||')',auth.uid()
  from public.frnxup_monetization_accounts a
  join public.frnxup_pages pg on pg.id=a.page_id and pg.status='active' and pg.visibility_mode='public'
  join public.frnxup_page_analytics_viewers v on v.page_id=a.page_id and v.day between r.period_start and r.period_end
  join public.profiles owner_pr on owner_pr.id=a.owner_user_id and owner_pr.account_status='active'
  join auth.users owner_au on owner_au.id=owner_pr.id and owner_au.email_confirmed_at is not null
  join public.profiles pr on pr.id=v.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where a.status='approved' and a.risk_status='clear' and v.user_id<>a.owner_user_id
    and pr.created_at<=v.day::timestamptz-make_interval(days=>s.min_viewer_account_age_days)
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=a.page_id and rf.status='active')
  group by a.page_id,a.owner_user_id having count(v.user_id)>0
  on conflict(period_id,page_id,currency_code) where period_id is not null and entry_type='earning' do nothing;
  get diagnostics v_creators=row_count;
  if v_creators=0 then raise exception 'No approved creator qualified for this revenue period'; end if;
  update public.frnxup_monetization_revenue_periods set status='finalized',finalized_by=auth.uid(),finalized_at=now() where id=p_period_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'revenue_period_finalized','revenue_period',p_period_id,jsonb_build_object('qualified_view_days',v_total,'creator_count',v_creators,'creator_pool_minor',r.creator_pool_kobo,'currency_code',r.currency_code));
  return jsonb_build_object('ok',true,'creator_count',v_creators,'qualified_view_days',v_total,'creator_pool_minor',r.creator_pool_kobo,'currency_code',r.currency_code);
end $$;
revoke all on function public.frnxup_monetization_admin_finalize_revenue_period(uuid) from public,anon;
grant execute on function public.frnxup_monetization_admin_finalize_revenue_period(uuid) to authenticated;


create or replace function public.frnxup_monetization_admin_overview()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_apps jsonb; v_accounts jsonb; v_payouts jsonb; v_methods jsonb; v_periods jsonb; v_flags jsonb; v_settings jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select to_jsonb(s) into v_settings from public.frnxup_monetization_settings s where id=true;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_apps from (
    select jsonb_build_object('id',a.id,'page_id',a.page_id,'page_name',p.name,'owner_user_id',a.owner_user_id,'username',pr.username,'display_name',pr.display_name,'status',a.status,'application_note',a.application_note,'created_at',a.created_at,'review_note',a.review_note,'eligibility',public.frnxup_monetization_page_metrics(a.page_id)) x
    from public.frnxup_monetization_applications a join public.frnxup_pages p on p.id=a.page_id join public.profiles pr on pr.id=a.owner_user_id order by a.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_accounts from (
    select jsonb_build_object('page_id',a.page_id,'page_name',p.name,'owner_user_id',a.owner_user_id,'username',pr.username,'status',a.status,'payout_trust_level',a.payout_trust_level,'risk_status',a.risk_status,'approved_at',a.approved_at,'status_reason',a.status_reason,'active_flags',(select count(*) from public.frnxup_monetization_risk_flags f where f.page_id=a.page_id and f.status='active')) x
    from public.frnxup_monetization_accounts a join public.frnxup_pages p on p.id=a.page_id join public.profiles pr on pr.id=a.owner_user_id order by a.approved_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_payouts from (
    select jsonb_build_object('id',po.id,'page_id',po.page_id,'page_name',p.name,'owner_user_id',po.owner_user_id,'username',pr.username,'amount_kobo',po.amount_kobo,'currency_code',po.currency_code,'status',po.status,'auto_approved',po.auto_approved,'created_at',po.created_at,'review_note',po.review_note,'provider_reference',po.provider_reference,'payout_method',jsonb_build_object('id',m.id,'account_name',m.account_name,'bank_name',m.bank_name,'masked_account',m.masked_account,'verification_status',m.verification_status)) x
    from public.frnxup_monetization_payouts po join public.frnxup_pages p on p.id=po.page_id join public.profiles pr on pr.id=po.owner_user_id join public.frnxup_monetization_payout_methods m on m.id=po.payout_method_id order by po.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_methods from (
    select jsonb_build_object('id',m.id,'page_id',m.page_id,'page_name',p.name,'owner_user_id',m.owner_user_id,'username',pr.username,'account_name',m.account_name,'bank_name',m.bank_name,'masked_account',m.masked_account,'verification_status',m.verification_status,'verification_note',m.verification_note,'created_at',m.created_at,'active',m.active) x
    from public.frnxup_monetization_payout_methods m join public.frnxup_pages p on p.id=m.page_id join public.profiles pr on pr.id=m.owner_user_id order by m.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_periods from (
    select jsonb_build_object('id',id,'period_start',period_start,'period_end',period_end,'net_ad_revenue_kobo',net_ad_revenue_kobo,'creator_pool_percent',creator_pool_percent,'creator_pool_kobo',creator_pool_kobo,'currency_code',currency_code,'status',status,'reconciliation_note',reconciliation_note,'created_at',created_at) x
    from public.frnxup_monetization_revenue_periods order by period_start desc limit 24
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_flags from (
    select jsonb_build_object('id',f.id,'page_id',f.page_id,'page_name',p.name,'username',pr.username,'reason_code',f.reason_code,'severity',f.severity,'details',f.details,'status',f.status,'created_at',f.created_at) x
    from public.frnxup_monetization_risk_flags f join public.frnxup_pages p on p.id=f.page_id join public.profiles pr on pr.id=f.owner_user_id order by f.created_at desc limit 100
  ) q;
  return jsonb_build_object('settings',v_settings,'applications',v_apps,'accounts',v_accounts,'payout_methods',v_methods,'payouts',v_payouts,'revenue_periods',v_periods,'risk_flags',v_flags);
end $$;
revoke all on function public.frnxup_monetization_admin_overview() from public,anon;
grant execute on function public.frnxup_monetization_admin_overview() to authenticated;

create or replace function public.frnxup_monetization_admin_adjust_earnings(p_page_id uuid,p_amount_minor bigint,p_currency_code text,p_description text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_owner uuid; v_id uuid; v_currency text:=upper(coalesce(p_currency_code,'NGN'));
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if v_currency not in ('NGN','USD') then raise exception 'Adjustment currency must be NGN or USD'; end if;
  if p_amount_minor is null or p_amount_minor=0 or p_amount_minor not between -100000000000 and 100000000000 then raise exception 'Enter a valid non-zero adjustment amount'; end if;
  if char_length(trim(coalesce(p_description,'')))<5 then raise exception 'Provide an accounting reason for this adjustment'; end if;
  select owner_user_id into v_owner from public.frnxup_monetization_accounts where page_id=p_page_id;
  if not found then raise exception 'Approved creator account not found'; end if;
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,currency_code,description,created_by)
  values(p_page_id,v_owner,case when p_amount_minor>0 then 'adjustment' else 'reversal' end,p_amount_minor,v_currency,left(trim(p_description),500),auth.uid()) returning id into v_id;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_earnings_adjustment','Creator earnings updated','A Frnxup administrator posted an adjustment to your creator earnings. Review your Monetization earnings history.','page',p_page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'earnings_adjustment','earnings_ledger',v_id,jsonb_build_object('page_id',p_page_id,'amount_minor',p_amount_minor,'currency_code',v_currency,'description',p_description));
  return jsonb_build_object('ok',true,'ledger_entry_id',v_id,'currency_code',v_currency);
end $$;
revoke all on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text,text) to authenticated;


create or replace function public.frnxup_monetization_admin_set_usd_minimum(p_minimum_usd_cents bigint)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_minimum_usd_cents is null or p_minimum_usd_cents<100 or p_minimum_usd_cents>100000000 then raise exception 'USD minimum payout must be between $1 and $1,000,000'; end if;
  update public.frnxup_monetization_settings set minimum_payout_usd_cents=p_minimum_usd_cents,updated_by=auth.uid(),updated_at=now() where id=true;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'usd_payout_minimum_updated','monetization_settings',jsonb_build_object('minimum_payout_usd_cents',p_minimum_usd_cents));
  return jsonb_build_object('ok',true,'minimum_payout_usd_cents',p_minimum_usd_cents);
end $$;
revoke all on function public.frnxup_monetization_admin_set_usd_minimum(bigint) from public,anon;
grant execute on function public.frnxup_monetization_admin_set_usd_minimum(bigint) to authenticated;

commit;
