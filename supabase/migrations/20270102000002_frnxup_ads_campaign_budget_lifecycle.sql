-- FRNXUP ADS PHASE 6: campaign budget increases, automatic exhaustion pause,
-- top-up checkout preparation and safe automatic reactivation.
-- CPM billing remains independently controlled by ads_cpm_billing_enabled.
begin;

-- Distinguish a budget exhaustion pause from an advertiser/admin pause so a
-- successful top-up never silently resumes a deliberately paused campaign.
alter table public.ad_campaigns
  add column if not exists pause_reason text,
  add column if not exists budget_resume_status text,
  add column if not exists budget_exhausted_at timestamptz;

alter table public.ad_campaigns drop constraint if exists ad_campaigns_pause_reason_check;
alter table public.ad_campaigns add constraint ad_campaigns_pause_reason_check
  check (pause_reason is null or pause_reason in ('budget_exhausted','manual','admin'));
alter table public.ad_campaigns drop constraint if exists ad_campaigns_budget_resume_status_check;
alter table public.ad_campaigns add constraint ad_campaigns_budget_resume_status_check
  check (budget_resume_status is null or budget_resume_status in ('approved','active'));

-- Top-up payments explicitly raise the campaign cap by the confirmed amount.
-- Initial campaign funding leaves this at zero and only fills its existing cap.
alter table public.ad_campaign_payments
  add column if not exists budget_increase_minor bigint not null default 0;
alter table public.ad_campaign_payments drop constraint if exists ad_campaign_payments_budget_increase_check;
alter table public.ad_campaign_payments add constraint ad_campaign_payments_budget_increase_check
  check (budget_increase_minor >= 0 and budget_increase_minor <= amount_kobo);

create table if not exists public.ad_campaign_budget_events (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete restrict,
  payment_id uuid references public.ad_campaign_payments(id) on delete restrict,
  actor_user_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type in (
    'budget_reconciled_to_funding','budget_increased','budget_exhausted_pause','budget_topup_reactivated'
  )),
  previous_status text,
  new_status text,
  previous_budget_minor bigint,
  new_budget_minor bigint,
  amount_minor bigint,
  currency_code text not null default 'NGN' check (currency_code in ('NGN','USD')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists ad_campaign_budget_events_campaign_idx
  on public.ad_campaign_budget_events(campaign_id,created_at desc);
alter table public.ad_campaign_budget_events enable row level security;
drop policy if exists ad_campaign_budget_events_owner_admin_read on public.ad_campaign_budget_events;
create policy ad_campaign_budget_events_owner_admin_read
  on public.ad_campaign_budget_events for select to authenticated
  using (exists (
    select 1 from public.ad_campaigns c
    where c.id=campaign_id and (c.owner_user_id=auth.uid() or public.is_admin())
  ));
revoke all on public.ad_campaign_budget_events from anon,authenticated;
grant select on public.ad_campaign_budget_events to authenticated;

-- The advertiser explicitly confirmed that this second Paystack payment was
-- intended to increase this one campaign's budget. Tag only that already-paid
-- payment as a top-up, then raise this campaign cap once. No ledger credit is
-- created, and no other campaign is changed by this historical reconciliation.
update public.ad_campaign_payments p
set budget_increase_minor=p.amount_kobo
where p.id='49f285c3-57f6-41a1-9495-e666eea67f24'::uuid
  and p.campaign_id='14cfa8f7-2188-4d1c-8083-5c3a1d8cd99c'::uuid
  and p.amount_kobo=100000 and p.currency_code='NGN' and p.status='confirmed'
  and coalesce(p.budget_increase_minor,0)=0
  and exists(select 1 from public.ad_budget_ledger l
    where l.payment_id=p.id and l.campaign_id=p.campaign_id
      and l.entry_type='funding' and l.amount_kobo=p.amount_kobo and l.currency_code=p.currency_code);

do $$
declare r record; v_new_budget bigint;
begin
  for r in
    select p.id as payment_id,p.campaign_id,p.budget_increase_minor,p.currency_code,
      c.status,c.total_budget_kobo
    from public.ad_campaign_payments p
    join public.ad_campaigns c on c.id=p.campaign_id
    where p.id='49f285c3-57f6-41a1-9495-e666eea67f24'::uuid
      and p.status='confirmed' and p.budget_increase_minor>0
      and exists(select 1 from public.ad_budget_ledger l
        where l.payment_id=p.id and l.entry_type='funding')
      and not exists(select 1 from public.ad_campaign_budget_events e
        where e.payment_id=p.id and e.event_type='budget_increased')
    for update of p,c
  loop
    update public.ad_campaigns
      set total_budget_kobo=total_budget_kobo+r.budget_increase_minor,updated_at=now()
      where id=r.campaign_id returning total_budget_kobo into v_new_budget;
    insert into public.ad_campaign_budget_events(
      campaign_id,payment_id,event_type,previous_status,new_status,
      previous_budget_minor,new_budget_minor,amount_minor,currency_code,details
    ) values(
      r.campaign_id,r.payment_id,'budget_increased',r.status,r.status,
      r.total_budget_kobo,v_new_budget,r.budget_increase_minor,r.currency_code,
      jsonb_build_object('reason','Advertiser-confirmed historical Paystack payment was intended as a campaign budget increase; existing provider-confirmed ledger funding was retained without a second credit.')
    );
  end loop;
end $$;

-- A normal pause is explicitly manual. Internal budget-exhaustion changes pass
-- their own reason and are the only pauses eligible for automatic reactivation.
create or replace function public.frnxup_ads_campaign_pause_reason_guard()
returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
  if new.status='paused' and old.status is distinct from 'paused' and new.pause_reason is null then
    new.pause_reason:='manual';
    new.budget_resume_status:=null;
    new.budget_exhausted_at:=null;
  elsif old.status='paused' and new.status in ('approved','active') then
    new.pause_reason:=null;
    new.budget_resume_status:=null;
    new.budget_exhausted_at:=null;
  end if;
  return new;
end;
$$;
drop trigger if exists ad_campaign_pause_reason_guard on public.ad_campaigns;
create trigger ad_campaign_pause_reason_guard
  before update of status on public.ad_campaigns
  for each row execute function public.frnxup_ads_campaign_pause_reason_guard();

-- Recalculate the campaign's spendable budget. Daily pacing is intentionally
-- not treated as exhaustion; a daily cap can become available again tomorrow.
create or replace function public.frnxup_ads_sync_campaign_budget_state(p_campaign_id uuid)
returns boolean
language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_campaign public.ad_campaigns%rowtype;
  v_enabled boolean:=false;
  v_rate bigint:=0;
  v_funded bigint:=0;
  v_balance bigint:=0;
  v_spent bigint:=0;
  v_billed_count bigint:=0;
  v_next_charge bigint:=0;
  v_remaining bigint:=0;
  v_exhausted boolean:=false;
  v_previous_status text;
  v_next_status text;
begin
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id for update;
  if not found then return false; end if;

  select coalesce(s.ads_cpm_billing_enabled,false),
    case when coalesce(v_campaign.currency_code,'NGN')='USD'
      then s.cpm_rate_usd_cents_per_1000 else s.cpm_rate_ngn_kobo_per_1000 end
    into v_enabled,v_rate from public.ad_platform_settings s where s.id=true;
  v_rate:=coalesce(v_campaign.cpm_rate_minor_per_1000,v_rate,0);

  select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo
    when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
    into v_funded from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.currency_code=coalesce(v_campaign.currency_code,'NGN')
      and l.entry_type in ('funding','adjustment');
  select coalesce(sum(l.amount_kobo),0) into v_balance
    from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.currency_code=coalesce(v_campaign.currency_code,'NGN');
  select coalesce(sum(-l.amount_kobo),0) into v_spent
    from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.currency_code=coalesce(v_campaign.currency_code,'NGN')
      and l.entry_type='spend';
  select count(*) into v_billed_count from public.ad_impressions
    where campaign_id=p_campaign_id and billing_status='billed';

  v_remaining:=v_campaign.total_budget_kobo-v_spent;
  if v_enabled and v_rate>0 then
    v_next_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
  end if;
  v_exhausted:=v_funded<v_campaign.total_budget_kobo or v_balance<=0 or v_remaining<=0
    or (v_enabled and (v_rate<=0 or v_balance<v_next_charge or v_remaining<v_next_charge));

  if v_campaign.status in ('approved','active') and v_exhausted then
    v_previous_status:=v_campaign.status;
    update public.ad_campaigns set status='paused',pause_reason='budget_exhausted',
      budget_resume_status=v_previous_status,budget_exhausted_at=coalesce(budget_exhausted_at,now()),updated_at=now()
      where id=p_campaign_id and status in ('approved','active');
    insert into public.ad_campaign_budget_events(
      campaign_id,event_type,previous_status,new_status,previous_budget_minor,new_budget_minor,
      amount_minor,currency_code,details
    ) values(
      p_campaign_id,'budget_exhausted_pause',v_previous_status,'paused',v_campaign.total_budget_kobo,
      v_campaign.total_budget_kobo,null,coalesce(v_campaign.currency_code,'NGN'),
      jsonb_build_object('available_minor',v_balance,'spent_minor',v_spent,
        'remaining_budget_minor',v_remaining,'funded_minor',v_funded,'cpm_billing_enabled',v_enabled)
    );
    return false;
  end if;

  if v_campaign.status='paused' and v_campaign.pause_reason='budget_exhausted' and not v_exhausted
    and (v_campaign.ends_at is null or v_campaign.ends_at>now())
    and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
    and exists(select 1 from public.ad_business_accounts b where b.id=v_campaign.business_id
      and b.closed_at is null and b.verification_status='verified')
    and exists(select 1 from public.ad_creatives cr where cr.campaign_id=p_campaign_id and cr.review_status='approved')
    and cardinality(coalesce(v_campaign.delivery_destinations,'{}'::text[]))>0 then
    v_next_status:=coalesce(v_campaign.budget_resume_status,'approved');
    update public.ad_campaigns set status=v_next_status,pause_reason=null,budget_resume_status=null,
      budget_exhausted_at=null,updated_at=now() where id=p_campaign_id and status='paused'
        and pause_reason='budget_exhausted';
    insert into public.ad_campaign_budget_events(
      campaign_id,event_type,previous_status,new_status,previous_budget_minor,new_budget_minor,
      amount_minor,currency_code,details
    ) values(
      p_campaign_id,'budget_topup_reactivated','paused',v_next_status,v_campaign.total_budget_kobo,
      v_campaign.total_budget_kobo,null,coalesce(v_campaign.currency_code,'NGN'),
      jsonb_build_object('available_minor',v_balance,'spent_minor',v_spent,
        'remaining_budget_minor',v_remaining,'funded_minor',v_funded)
    );
    return true;
  end if;

  return v_campaign.status in ('approved','active') and not v_exhausted;
end;
$$;
revoke all on function public.frnxup_ads_sync_campaign_budget_state(uuid) from public,anon,authenticated;

-- Delivery still works when CPM billing is off. With billing on, preserve the
-- existing rounded cumulative CPM charge and daily cap checks.
create or replace function public.frnxup_ads_campaign_has_budget(p_campaign_id uuid)
returns boolean language plpgsql volatile security definer
set search_path=public,pg_temp as $$
declare
  c public.ad_campaigns%rowtype;
  enabled boolean:=false;
  rate bigint:=0;
  funded bigint:=0;
  balance bigint:=0;
  spent bigint:=0;
  daily_spent bigint:=0;
  billed_count bigint:=0;
  next_charge bigint:=0;
  day_start timestamptz;
begin
  perform public.frnxup_ads_sync_campaign_budget_state(p_campaign_id);
  select * into c from public.ad_campaigns where id=p_campaign_id;
  if not found or c.status not in ('approved','active') then return false; end if;
  select coalesce(s.ads_cpm_billing_enabled,false),
    case when coalesce(c.currency_code,'NGN')='USD'
      then s.cpm_rate_usd_cents_per_1000 else s.cpm_rate_ngn_kobo_per_1000 end
    into enabled,rate from public.ad_platform_settings s where s.id=true;
  rate:=coalesce(c.cpm_rate_minor_per_1000,rate,0);
  select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo
    when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
    into funded from public.ad_budget_ledger l where l.campaign_id=p_campaign_id
      and l.currency_code=coalesce(c.currency_code,'NGN') and l.entry_type in ('funding','adjustment');
  select coalesce(sum(l.amount_kobo),0) into balance from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.currency_code=coalesce(c.currency_code,'NGN');
  select coalesce(sum(-l.amount_kobo),0) into spent from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.entry_type='spend'
      and l.currency_code=coalesce(c.currency_code,'NGN');
  if funded<c.total_budget_kobo or balance<=0 or c.total_budget_kobo-spent<=0 then return false; end if;
  if coalesce(c.daily_budget_kobo,0)>0 then
    day_start:=date_trunc('day',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';
    select coalesce(sum(-l.amount_kobo),0) into daily_spent from public.ad_budget_ledger l
      where l.campaign_id=p_campaign_id and l.entry_type='spend'
        and l.currency_code=coalesce(c.currency_code,'NGN')
        and l.created_at>=day_start and l.created_at<day_start+interval '1 day';
    if daily_spent>=c.daily_budget_kobo then return false; end if;
  end if;
  if not enabled then return true; end if;
  if rate<=0 then return false; end if;
  select count(*) into billed_count from public.ad_impressions
    where campaign_id=p_campaign_id and billing_status='billed';
  next_charge:=greatest(0,round(((billed_count+1)::numeric*rate::numeric)/1000)::bigint-spent);
  if least(balance,c.total_budget_kobo-spent)<next_charge then return false; end if;
  if coalesce(c.daily_budget_kobo,0)>0
    and daily_spent+next_charge>c.daily_budget_kobo then return false; end if;
  return true;
end;
$$;
revoke all on function public.frnxup_ads_campaign_has_budget(uuid) from public,anon,authenticated;

-- Re-check budget state whenever an audited funding, refund, adjustment or CPM
-- debit is written. This is the automatic pause/resume backstop.
create or replace function public.frnxup_ads_budget_ledger_state_trigger()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if new.campaign_id is not null then
    perform public.frnxup_ads_sync_campaign_budget_state(new.campaign_id);
  end if;
  return new;
end;
$$;
drop trigger if exists ad_budget_ledger_campaign_state on public.ad_budget_ledger;
create trigger ad_budget_ledger_campaign_state
  after insert or update of campaign_id,amount_kobo,entry_type,currency_code
  on public.ad_budget_ledger for each row
  execute function public.frnxup_ads_budget_ledger_state_trigger();

-- Owner-facing read model; sync status before rendering so the advertiser sees
-- an up-to-date red Out of budget state even if no feed request has occurred.
create or replace function public.frnxup_ads_business_billing_summary()
returns jsonb language plpgsql volatile security definer set search_path=public,auth,pg_temp as $$
declare
  v_business public.ad_business_accounts%rowtype;
  v_rows jsonb;
  v_campaign_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to view campaign billing'; end if;
  select * into v_business from public.ad_business_accounts
    where owner_user_id=auth.uid() and closed_at is null;
  if not found then return jsonb_build_object('has_business',false,'campaigns','[]'::jsonb); end if;

  for v_campaign_id in select c.id from public.ad_campaigns c where c.business_id=v_business.id loop
    perform public.frnxup_ads_sync_campaign_budget_state(v_campaign_id);
  end loop;

  select coalesce(jsonb_agg(jsonb_build_object(
    'campaign_id',c.id,'campaign_name',c.campaign_name,'status',c.status,
    'pause_reason',c.pause_reason,'budget_resume_status',c.budget_resume_status,
    'budget_exhausted_at',c.budget_exhausted_at,
    'currency_code',coalesce(c.currency_code,'NGN'),
    'total_budget_minor',c.total_budget_kobo,'daily_budget_minor',c.daily_budget_kobo,
    'cpm_rate_minor_per_1000',coalesce(c.cpm_rate_minor_per_1000,
      case when coalesce(c.currency_code,'NGN')='USD' then s.cpm_rate_usd_cents_per_1000 else s.cpm_rate_ngn_kobo_per_1000 end),
    'funded_minor',coalesce((select sum(case when l.entry_type='funding' then l.amount_kobo
      when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end)
      from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
        and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'available_minor',coalesce((select sum(l.amount_kobo) from public.ad_budget_ledger l
      where l.campaign_id=c.id and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'spent_minor',coalesce((select sum(-l.amount_kobo) from public.ad_budget_ledger l
      where l.campaign_id=c.id and l.entry_type='spend' and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'budget_remaining_minor',greatest(0,c.total_budget_kobo-coalesce((select sum(-l.amount_kobo)
      from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='spend'
        and l.currency_code=coalesce(c.currency_code,'NGN')),0)),
    'funding_gap_minor',greatest(0,c.total_budget_kobo-coalesce((select sum(case when l.entry_type='funding' then l.amount_kobo
      when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end)
      from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
        and l.currency_code=coalesce(c.currency_code,'NGN')),0)),
    'budget_state',case when c.pause_reason='budget_exhausted' then 'out_of_budget'
      when c.status in ('approved','active') then 'funded' else 'not_running' end,
    'today_spent_minor',coalesce((select sum(-l.amount_kobo) from public.ad_budget_ledger l
      where l.campaign_id=c.id and l.entry_type='spend' and l.currency_code=coalesce(c.currency_code,'NGN')
        and l.created_at>=date_trunc('day',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos'
        and l.created_at<(date_trunc('day',now() at time zone 'Africa/Lagos')+interval '1 day') at time zone 'Africa/Lagos'),0),
    'billed_impressions',coalesce((select count(*) from public.ad_impressions i
      where i.campaign_id=c.id and i.billing_status='billed'),0),
    'excluded_impressions',coalesce((select count(*) from public.ad_impressions i
      where i.campaign_id=c.id and i.billing_status='excluded'),0),
    'recent_entries',coalesce((select jsonb_agg(jsonb_build_object('entry_type',r.entry_type,
      'amount_minor',r.amount_kobo,'currency_code',r.currency_code,'description',r.description,'created_at',r.created_at)
      order by r.created_at desc) from (select l.entry_type,l.amount_kobo,l.currency_code,l.description,l.created_at
      from public.ad_budget_ledger l where l.campaign_id=c.id order by l.created_at desc limit 10) r),'[]'::jsonb)
  ) order by c.created_at desc),'[]'::jsonb) into v_rows
  from public.ad_campaigns c cross join public.ad_platform_settings s
  where c.business_id=v_business.id and s.id=true;
  return jsonb_build_object('has_business',true,'business',to_jsonb(v_business),'campaigns',v_rows);
end;
$$;
revoke all on function public.frnxup_ads_business_billing_summary() from public,anon;
grant execute on function public.frnxup_ads_business_billing_summary() to authenticated;

-- Create a provider checkout order for either the exact remaining initial
-- funding gap or an explicit top-up that raises the campaign's approved cap.
create or replace function public.frnxup_ads_prepare_campaign_checkout(
  p_campaign_id uuid,
  p_amount_minor bigint,
  p_increase_budget boolean,
  p_provider text,
  p_method text,
  p_merchant_reference text
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint:=0;
  v_due bigint:=0;
  v_min bigint:=0;
  v_payment_id uuid;
  v_transaction_id uuid;
  v_currency text;
begin
  if auth.uid() is null then raise exception 'Sign in to fund this campaign'; end if;
  if p_campaign_id is null or p_amount_minor is null or p_amount_minor<=0 then raise exception 'Enter a valid top-up amount'; end if;
  if p_provider not in ('paystack','flutterwave','monnify','opay','palmpay') then raise exception 'Unsupported payment provider'; end if;
  if p_method not in ('card','bank_transfer','opay','ussd','moniepoint','opay_wallet','opay_bank_transfer','opay_bank_account','opay_ussd','opay_checkout','palmpay_checkout') then raise exception 'Unsupported payment method'; end if;
  if p_merchant_reference is null or length(p_merchant_reference)<12 or length(p_merchant_reference)>80 then raise exception 'Invalid merchant reference'; end if;
  if not exists(select 1 from public.frnxup_payment_provider_settings ps where ps.provider=p_provider and ps.enabled=true) then
    raise exception 'This payment provider is not enabled by Frnxup';
  end if;

  select c.* into v_campaign
  from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id
  where c.id=p_campaign_id and c.owner_user_id=auth.uid() and b.owner_user_id=auth.uid()
    and b.closed_at is null and b.verification_status='verified'
  for update of c;
  if not found then raise exception 'Campaign not found or your advertiser business is not verified'; end if;
  v_currency:=coalesce(v_campaign.currency_code,'NGN');
  if not (
    (p_provider='paystack' and p_method in ('card','bank_transfer')) or
    (p_provider='flutterwave' and p_method in ('card','bank_transfer','opay','ussd')) or
    (p_provider='monnify' and p_method in ('card','bank_transfer','moniepoint')) or
    (p_provider='opay' and p_method in ('opay_wallet','opay_bank_transfer','opay_bank_account','opay_ussd','opay_checkout')) or
    (p_provider='palmpay' and p_method='palmpay_checkout')
  ) then raise exception 'The selected method does not belong to this payment provider'; end if;
  if v_currency='USD' and not (p_provider in ('paystack','flutterwave') and p_method='card') then
    raise exception 'USD campaign top-ups are available only through enabled card providers';
  end if;
  if exists(select 1 from public.ad_campaign_payments p where p.campaign_id=p_campaign_id
      and p.status in ('submitted','under_review')) then
    raise exception 'A campaign payment is already awaiting provider confirmation. Check payment history before starting another checkout';
  end if;

  select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo
    when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
    into v_funded from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.currency_code=v_currency
      and l.entry_type in ('funding','adjustment');
  if v_currency='USD' then
    select minimum_campaign_usd_cents into v_min from public.ad_platform_settings where id=true;
  else
    select minimum_campaign_kobo into v_min from public.ad_platform_settings where id=true;
  end if;

  if coalesce(p_increase_budget,false) then
    if v_campaign.status not in ('active','approved','paused','pending_review') then
      raise exception 'Only an approved, reviewed or paused campaign can receive a budget increase';
    end if;
    if v_campaign.ends_at is not null and v_campaign.ends_at<=now() then
      raise exception 'This campaign has ended. Create a new campaign to fund a new run.';
    end if;
    if p_amount_minor<coalesce(v_min,case when v_currency='USD' then 1000 else 100000 end) then
      raise exception 'Top-up amount is below the current Frnxup minimum for this currency';
    end if;
    v_due:=p_amount_minor;
  else
    if v_campaign.status<>'pending_payment' then raise exception 'This campaign is not awaiting its initial funding payment'; end if;
    v_due:=greatest(0,v_campaign.total_budget_kobo-v_funded);
    if v_due<=0 or p_amount_minor<>v_due then
      raise exception 'Initial campaign funding must exactly match the remaining amount due';
    end if;
  end if;

  insert into public.ad_campaign_payments(
    campaign_id,business_id,payer_user_id,amount_kobo,currency_code,payment_method,
    payment_reference,gateway_reference,status,budget_increase_minor,payer_note
  ) values(
    p_campaign_id,v_campaign.business_id,auth.uid(),p_amount_minor,v_currency,p_provider,
    p_merchant_reference,p_merchant_reference,'submitted',
    case when coalesce(p_increase_budget,false) then p_amount_minor else 0 end,
    case when coalesce(p_increase_budget,false) then 'Advertiser campaign budget top-up' else 'Initial campaign funding' end
  ) returning id into v_payment_id;

  insert into public.frnxup_payment_transactions(
    user_id,product_type,campaign_id,campaign_payment_id,provider,payment_method,
    amount_minor,currency_code,merchant_reference,status,metadata
  ) values(
    auth.uid(),'ads_campaign',p_campaign_id,v_payment_id,p_provider,p_method,
    p_amount_minor,v_currency,p_merchant_reference,'pending',
    jsonb_build_object('campaign_name',v_campaign.campaign_name,
      'is_budget_increase',coalesce(p_increase_budget,false),
      'budget_increase_minor',case when coalesce(p_increase_budget,false) then p_amount_minor else 0 end)
  ) returning id into v_transaction_id;

  return jsonb_build_object('ok',true,'transaction_id',v_transaction_id,
    'campaign_payment_id',v_payment_id,'campaign_id',p_campaign_id,
    'campaign_name',v_campaign.campaign_name,'amount_minor',p_amount_minor,
    'currency_code',v_currency,'budget_increase_minor',
    case when coalesce(p_increase_budget,false) then p_amount_minor else 0 end,
    'is_budget_increase',coalesce(p_increase_budget,false));
end;
$$;
revoke all on function public.frnxup_ads_prepare_campaign_checkout(uuid,bigint,boolean,text,text,text) from public,anon;
grant execute on function public.frnxup_ads_prepare_campaign_checkout(uuid,bigint,boolean,text,text,text) to authenticated;

-- Settle only provider-verified payment transactions. Budget increases, funding
-- credits and automatic budget-pause reactivation occur in this same transaction.
create or replace function public.frnxup_payment_confirm_campaign(
  p_transaction_id uuid,
  p_provider_reference text,
  p_provider_status text default null
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_tx public.frnxup_payment_transactions%rowtype;
  v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint:=0;
  v_has_budget_event boolean:=false;
  v_was_budget_paused boolean:=false;
  v_reactivated boolean:=false;
  v_now timestamptz:=now();
begin
  select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id for update;
  if not found then raise exception 'Payment transaction not found'; end if;
  if v_tx.status='successful' then return jsonb_build_object('ok',true,'already_processed',true); end if;
  if v_tx.status not in ('pending','under_review') then raise exception 'Payment transaction is not eligible for settlement'; end if;
  if v_tx.product_type<>'ads_campaign' or v_tx.campaign_payment_id is null then raise exception 'Unsupported payment product'; end if;

  select * into v_payment from public.ad_campaign_payments where id=v_tx.campaign_payment_id for update;
  if not found then raise exception 'Linked advertiser payment not found'; end if;
  if v_payment.campaign_id is distinct from v_tx.campaign_id
     or v_payment.payer_user_id is distinct from v_tx.user_id
     or v_payment.payment_method is distinct from v_tx.provider
     or v_payment.payment_reference is distinct from v_tx.merchant_reference
     or v_payment.gateway_reference is distinct from v_tx.merchant_reference
     or v_payment.amount_kobo is distinct from v_tx.amount_minor
     or v_payment.currency_code is distinct from v_tx.currency_code
     or coalesce(v_payment.budget_increase_minor,0) not in (0,v_payment.amount_kobo) then
    raise exception 'Advertiser payment does not match the verified provider transaction';
  end if;
  if v_payment.status not in ('submitted','under_review','confirmed') then raise exception 'Advertiser payment is not eligible for confirmation'; end if;
  select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
  if not found then raise exception 'Campaign not found'; end if;
  v_was_budget_paused:=(v_campaign.status='paused' and v_campaign.pause_reason='budget_exhausted');

  update public.frnxup_payment_transactions set status='successful',
    provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=v_now,
    updated_at=v_now,failure_reason=null where id=v_tx.id;
  update public.ad_campaign_payments set status='confirmed',reviewed_at=v_now,
    admin_note='Provider-verified payment ('||v_tx.provider||'); merchant reference '||v_tx.merchant_reference||'.'
    where id=v_payment.id;

  if coalesce(v_payment.budget_increase_minor,0)>0 then
    select exists(select 1 from public.ad_campaign_budget_events e
      where e.payment_id=v_payment.id and e.event_type='budget_increased') into v_has_budget_event;
    if not v_has_budget_event then
      update public.ad_campaigns set total_budget_kobo=total_budget_kobo+v_payment.budget_increase_minor,
        updated_at=v_now where id=v_campaign.id returning * into v_campaign;
      insert into public.ad_campaign_budget_events(
        campaign_id,payment_id,actor_user_id,event_type,previous_status,new_status,
        previous_budget_minor,new_budget_minor,amount_minor,currency_code,details
      ) values(
        v_campaign.id,v_payment.id,null,'budget_increased',v_campaign.status,v_campaign.status,
        v_campaign.total_budget_kobo-v_payment.budget_increase_minor,v_campaign.total_budget_kobo,
        v_payment.budget_increase_minor,v_tx.currency_code,
        jsonb_build_object('provider',v_tx.provider,'merchant_reference',v_tx.merchant_reference)
      );
    end if;
  end if;

  -- A finance/admin confirmation may already have written this payment's
  -- funding ledger row. The unique payment constraint protects the credit,
  -- while the budget-event guard above separately protects the cap increase.
  insert into public.ad_budget_ledger(
    business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by
  ) values(
    v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,v_tx.currency_code,
    case when coalesce(v_payment.budget_increase_minor,0)>0
      then 'Provider-verified campaign budget top-up ('||v_tx.currency_code||')'
      else 'Provider-verified campaign funding ('||v_tx.currency_code||')' end,null
  ) on conflict (payment_id) where payment_id is not null and entry_type='funding' do nothing;

  select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo
    when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
    into v_funded from public.ad_budget_ledger l
    where l.campaign_id=v_campaign.id and l.currency_code=coalesce(v_campaign.currency_code,'NGN')
      and l.entry_type in ('funding','adjustment');

  if v_campaign.status='pending_payment' and v_funded>=v_campaign.total_budget_kobo then
    update public.ad_campaigns set status='pending_review',updated_at=v_now where id=v_campaign.id;
  end if;
  perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);
  select * into v_campaign from public.ad_campaigns where id=v_campaign.id;
  return jsonb_build_object('ok',true,'already_processed',false,
    'currency_code',v_tx.currency_code,'funded_minor',v_funded,
    'budget_increase_minor',coalesce(v_payment.budget_increase_minor,0),
    'reactivated',v_was_budget_paused and v_campaign.status in ('approved','active'),
    'campaign_status',v_campaign.status);
end;
$$;
revoke all on function public.frnxup_payment_confirm_campaign(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_campaign(uuid,text,text) to service_role;

create or replace function public.frnxup_ads_record_viewable_impression(
  p_delivery_token uuid,
  p_visible_ms integer,
  p_monetized_page_id uuid default null,
  p_monetized_post_id uuid default null
)
returns boolean
language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_token public.ad_delivery_tokens%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_impression_id uuid;
  v_now timestamptz:=now();
  v_enabled boolean:=false;
  v_rate bigint;
  v_funded bigint:=0;
  v_balance bigint:=0;
  v_spent bigint:=0;
  v_daily_spent bigint:=0;
  v_billed_count bigint:=0;
  v_charge bigint:=0;
  v_can_bill boolean:=false;
  v_billing_status text:='unbilled';
  v_day_start timestamptz;
begin
  if auth.uid() is null or p_delivery_token is null then return false; end if;
  if p_visible_ms is null or p_visible_ms<1000 or p_visible_ms>120000 then return false; end if;

  select * into v_token
    from public.ad_delivery_tokens
   where id=p_delivery_token and viewer_user_id=auth.uid()
   for update;
  if not found or v_token.consumed_at is not null or v_token.expires_at<=v_now
     or v_token.created_at>v_now-interval '1 second' then
    return false;
  end if;

  if exists(select 1 from public.ad_campaigns c where c.id=v_token.campaign_id and c.owner_user_id=auth.uid())
     or public.is_admin() then
    update public.ad_delivery_tokens
       set consumed_at=v_now,reported_visible_ms=p_visible_ms
     where id=v_token.id;
    return false;
  end if;

  -- Monetization context is optional attribution, not a condition for an ad view.
  -- Invalid or incomplete creator context is discarded; the independently
  -- verified ad view can still be recorded without creator attribution.
  if (p_monetized_page_id is null)<>(p_monetized_post_id is null) then
    p_monetized_page_id:=null;
    p_monetized_post_id:=null;
  end if;
  if p_monetized_page_id is not null and (
    v_token.feed_destination<>'creator_feeds' or not exists(
      select 1
        from public.frnxup_monetization_content mc
        join public.posts p on p.id=mc.post_id and p.page_id=mc.page_id
          and p.user_id=mc.owner_user_id and p.status='published' and p.visibility='public'
        join public.frnxup_pages pg on pg.id=mc.page_id and pg.owner_user_id=mc.owner_user_id
          and pg.status='active' and pg.visibility_mode='public'
        join public.frnxup_monetization_accounts a on a.page_id=mc.page_id
          and a.owner_user_id=mc.owner_user_id and a.status='approved' and a.risk_status='clear'
       where mc.page_id=p_monetized_page_id and mc.post_id=p_monetized_post_id and mc.status='monetized'
         and (
           exists(select 1 from public.frnxup_monetization_watch_sessions ws
             where ws.page_id=mc.page_id and ws.post_id=mc.post_id and ws.viewer_user_id=auth.uid()
               and ws.watch_seconds>=8 and ws.last_heartbeat_at>=v_now-interval '30 minutes')
           or exists(select 1 from public.frnxup_monetization_content_sessions cs
             where cs.page_id=mc.page_id and cs.post_id=mc.post_id and cs.viewer_user_id=auth.uid()
               and cs.qualified_seconds>=8 and cs.last_heartbeat_at>=v_now-interval '30 minutes')
         )
         and not exists(select 1 from public.frnxup_monetization_risk_flags rf
           where rf.page_id=mc.page_id and rf.status='active')
    )
  ) then
    p_monetized_page_id:=null;
    p_monetized_post_id:=null;
  end if;

  select * into v_campaign from public.ad_campaigns where id=v_token.campaign_id for update;
  if not found then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  -- Validate the campaign and exact creative that produced this delivery token.
  if not exists(
    select 1 from public.ad_campaigns c
    join public.ad_creatives cr on cr.campaign_id=c.id
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=v_campaign.id and cr.id=v_token.creative_id
      and c.status in ('approved','active')
      and v_token.feed_destination=any(c.delivery_destinations)
      and cr.review_status='approved'
      and b.closed_at is null and b.verification_status='verified'
      and (c.starts_at is null or c.starts_at<=v_now)
      and (c.ends_at is null or c.ends_at>v_now)
      and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
      and public.frnxup_ads_campaign_has_budget(c.id)
      and exists(
        select 1 from public.ad_budget_ledger l
        where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
          and l.currency_code=coalesce(c.currency_code,'NGN')
        group by l.campaign_id
        having sum(case when l.entry_type='funding' or (l.entry_type='adjustment' and l.amount_kobo>0)
                        then l.amount_kobo else 0 end)>=c.total_budget_kobo
      )
  ) then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  -- The browser cannot choose whether billing is enabled or what rate applies.
  select coalesce(s.ads_cpm_billing_enabled,false),
    case when coalesce(v_campaign.currency_code,'NGN')='USD'
      then s.cpm_rate_usd_cents_per_1000 else s.cpm_rate_ngn_kobo_per_1000 end
    into v_enabled,v_rate
    from public.ad_platform_settings s where s.id=true;
  v_rate:=coalesce(v_campaign.cpm_rate_minor_per_1000,v_rate);

  -- Default while billing is disabled: record a verified, unbilled view and
  -- consume the one-use token. No spend ledger row is written in this branch.
  v_billing_status:=case when v_enabled then 'excluded' else 'unbilled' end;

  if v_enabled then
    if coalesce(v_rate,0)<=0 then raise exception 'Advertising CPM rate is not configured'; end if;

    select coalesce(sum(amount_kobo),0) into v_balance
      from public.ad_budget_ledger where campaign_id=v_campaign.id
        and currency_code=coalesce(v_campaign.currency_code,'NGN');
    select coalesce(sum(-amount_kobo),0) into v_spent
      from public.ad_budget_ledger where campaign_id=v_campaign.id
        and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN');
    select coalesce(sum(case when entry_type='funding' then amount_kobo
      when entry_type='adjustment' and amount_kobo>0 then amount_kobo else 0 end),0)
      into v_funded from public.ad_budget_ledger
      where campaign_id=v_campaign.id and entry_type in ('funding','adjustment')
        and currency_code=coalesce(v_campaign.currency_code,'NGN');
    select count(*) into v_billed_count from public.ad_impressions
      where campaign_id=v_campaign.id and billing_status='billed';

    v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    v_day_start:=date_trunc('day',v_now at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';
    select coalesce(sum(-amount_kobo),0) into v_daily_spent
      from public.ad_budget_ledger where campaign_id=v_campaign.id
        and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN')
        and created_at>=v_day_start and created_at<v_day_start+interval '1 day';

    v_can_bill:=v_funded>=v_campaign.total_budget_kobo
      and v_balance>0 and (v_campaign.total_budget_kobo-v_spent)>0
      and (v_campaign.total_budget_kobo-v_spent)>=v_charge and v_balance>=v_charge
      and (coalesce(v_campaign.daily_budget_kobo,0)=0
        or (v_daily_spent<v_campaign.daily_budget_kobo
          and v_daily_spent+v_charge<=v_campaign.daily_budget_kobo));

    if v_can_bill then
      v_billing_status:='billed';
      if v_campaign.cpm_rate_minor_per_1000 is null then
        update public.ad_campaigns set cpm_rate_minor_per_1000=v_rate,updated_at=v_now
         where id=v_campaign.id;
        v_campaign.cpm_rate_minor_per_1000:=v_rate;
      end if;
    end if;
  end if;

  -- Do not create a second daily impression for the same viewer/campaign/feed,
  -- even if a second tab or token raced the first request.
  if exists(select 1 from public.ad_impressions i
    where i.campaign_id=v_token.campaign_id
      and i.viewer_user_id=auth.uid() and i.impression_day=current_date
      and i.feed_destination=v_token.feed_destination) then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  insert into public.ad_impressions(
    campaign_id,creative_id,viewer_user_id,feed_destination,
    monetized_page_id,monetized_post_id,delivery_token_id,
    is_viewable,viewable_ms,viewable_at,measurement_version,
    billing_status,billed_amount_minor,billing_rate_minor_per_1000,billed_at
  ) values(
    v_token.campaign_id,v_token.creative_id,auth.uid(),v_token.feed_destination,
    p_monetized_page_id,p_monetized_post_id,v_token.id,
    true,p_visible_ms,v_now,2,
    v_billing_status,case when v_can_bill then v_charge else 0 end,
    case when v_enabled then v_rate else null end,
    case when v_can_bill then v_now else null end
  ) on conflict do nothing returning id into v_impression_id;

  update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
  if v_impression_id is null then return false; end if;

  if v_enabled and v_can_bill and v_charge>0 then
    insert into public.ad_budget_ledger(
      business_id,campaign_id,payment_id,source_impression_id,entry_type,
      amount_kobo,currency_code,description,created_by
    ) values(
      v_campaign.business_id,v_campaign.id,null,v_impression_id,'spend',-v_charge,
      coalesce(v_campaign.currency_code,'NGN'),
      'CPM charge for verified viewable ad impression at rate '||v_rate||' minor units per 1,000.',null
    ) on conflict do nothing;
  elsif v_enabled and v_funded>=v_campaign.total_budget_kobo
    and (v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge) then
    perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);
  end if;

  if v_enabled and v_can_bill then
    v_balance:=v_balance-v_charge;
    v_spent:=v_spent+v_charge;
    v_billed_count:=v_billed_count+1;
    v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    if v_balance<=0 or (v_campaign.total_budget_kobo-v_spent)<=0
      or v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge then
      perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);
    end if;
  end if;

  return true;
end;
$$;

revoke all on function public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid) from public,anon;
grant execute on function public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid) to authenticated;



-- Keep administrator campaign controls consistent with budget pause reasons.
-- Explicit admin pauses must never be auto-resumed by a later funding event.
create or replace function public.frnxup_ads_admin_review(
  p_entity text,p_id uuid,p_action text,p_note text default null
)
returns jsonb language plpgsql security definer
set search_path=public,auth,pg_temp as $$
declare
  v_status text;
  v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint:=0;
  v_ledger_id uuid;
  v_previous_budget bigint;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;

  if p_entity='business' then
    v_status:=case p_action when 'approve' then 'verified' when 'reject' then 'rejected' when 'suspend' then 'suspended' else null end;
    if v_status is null then raise exception 'Invalid business action'; end if;
    update public.ad_business_accounts
      set verification_status=v_status,verification_notes=p_note,updated_at=now()
      where id=p_id and closed_at is null;

  elsif p_entity='campaign' then
    if p_action='approve' then
      raise exception 'Use the campaign distribution approval controls to select a feed and campaign dates';
    end if;
    v_status:=case p_action when 'activate' then 'active' when 'pause' then 'paused'
      when 'reject' then 'rejected' when 'complete' then 'completed' else null end;
    if v_status is null then raise exception 'Invalid campaign action'; end if;
    select * into v_campaign from public.ad_campaigns where id=p_id for update;
    if not found then raise exception 'Campaign not found'; end if;

    if p_action='activate' then
      if v_campaign.status not in ('approved','paused','active') then
        raise exception 'Only an approved or paused campaign can be activated';
      end if;
      if not exists(select 1 from public.ad_business_accounts b where b.id=v_campaign.business_id
        and b.closed_at is null and b.verification_status='verified')
        or cardinality(coalesce(v_campaign.delivery_destinations,'{}'::text[]))=0
        or (v_campaign.starts_at is not null and v_campaign.starts_at>now())
        or (v_campaign.ends_at is not null and v_campaign.ends_at<=now()) then
        raise exception 'Campaign business, dates or delivery destinations are not eligible';
      end if;
      if not exists(select 1 from public.ad_creatives cr where cr.campaign_id=p_id and cr.review_status='approved') then
        raise exception 'Campaign needs an approved creative before activation';
      end if;
      update public.ad_campaigns set status='active',pause_reason=null,budget_resume_status=null,
        budget_exhausted_at=null,admin_notes=p_note,updated_at=now() where id=p_id;
      if not public.frnxup_ads_sync_campaign_budget_state(p_id)
        or not exists(select 1 from public.ad_campaigns c where c.id=p_id and c.status='active') then
        raise exception 'Campaign has insufficient confirmed funding, available balance or CPM budget to activate';
      end if;
    elsif p_action='pause' then
      update public.ad_campaigns set status='paused',pause_reason='admin',budget_resume_status=null,
        budget_exhausted_at=null,admin_notes=p_note,updated_at=now() where id=p_id;
    else
      update public.ad_campaigns set status=v_status,pause_reason=null,budget_resume_status=null,
        budget_exhausted_at=null,admin_notes=p_note,updated_at=now() where id=p_id;
    end if;

  elsif p_entity='creative' then
    v_status:=case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid creative action'; end if;
    update public.ad_creatives set review_status=v_status,review_notes=p_note where id=p_id;

  elsif p_entity='payment' then
    v_status:=case p_action when 'confirm' then 'confirmed' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid payment action'; end if;
    select * into v_payment from public.ad_campaign_payments where id=p_id for update;
    if not found then raise exception 'Advertiser payment not found'; end if;
    if v_payment.status not in ('submitted','under_review') then
      raise exception 'Only submitted or under-review payments can be confirmed or rejected';
    end if;
    update public.ad_campaign_payments set status=v_status,reviewed_by=auth.uid(),
      reviewed_at=now(),admin_note=p_note where id=p_id;

    if p_action='confirm' then
      select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
      if not found then raise exception 'Campaign not found'; end if;
      if coalesce(v_payment.budget_increase_minor,0)>0 then
        v_previous_budget:=v_campaign.total_budget_kobo;
        update public.ad_campaigns set total_budget_kobo=total_budget_kobo+v_payment.budget_increase_minor,
          updated_at=now() where id=v_campaign.id returning * into v_campaign;
        insert into public.ad_campaign_budget_events(campaign_id,payment_id,actor_user_id,event_type,
          previous_status,new_status,previous_budget_minor,new_budget_minor,amount_minor,currency_code,details)
        values(v_campaign.id,v_payment.id,auth.uid(),'budget_increased',v_campaign.status,v_campaign.status,
          v_previous_budget,v_campaign.total_budget_kobo,v_payment.budget_increase_minor,v_payment.currency_code,
          jsonb_build_object('source','administrator-confirmed payment'));
      end if;
      insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,
        currency_code,description,created_by)
      values(v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,
        v_payment.currency_code,'Administrator-confirmed advertiser campaign funding ('||v_payment.currency_code||')',auth.uid())
      on conflict (payment_id) where payment_id is not null and entry_type='funding'
      do nothing returning id into v_ledger_id;
      if v_ledger_id is null then
        raise exception 'This payment already has a funding ledger entry; no additional credit was applied';
      end if;
      select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo
        when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
        into v_funded from public.ad_budget_ledger l
        where l.campaign_id=v_campaign.id and l.currency_code=coalesce(v_campaign.currency_code,'NGN')
          and l.entry_type in ('funding','adjustment');
      if v_campaign.status='pending_payment' and v_funded>=v_campaign.total_budget_kobo then
        update public.ad_campaigns set status='pending_review',updated_at=now() where id=v_campaign.id;
      end if;
      perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);
    end if;
  else
    raise exception 'Unsupported entity';
  end if;

  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),p_action,p_entity,p_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end;
$$;
revoke all on function public.frnxup_ads_admin_review(text,uuid,text,text) from public,anon;
grant execute on function public.frnxup_ads_admin_review(text,uuid,text,text) to authenticated;

commit;
