-- FRNXUP CENTRAL PAYMENT HUB + ADVERTISING DUAL CURRENCY
-- All payment amounts are stored as integer minor units (kobo/cents) and
-- always paired with an ISO currency code. Provider secrets stay in Supabase
-- Edge Function secrets; this database stores only non-secret enablement flags.
begin;

alter table public.ad_campaigns add column if not exists currency_code text not null default 'NGN';
alter table public.ad_campaigns drop constraint if exists ad_campaigns_currency_code_check;
alter table public.ad_campaigns add constraint ad_campaigns_currency_code_check check (currency_code in ('NGN','USD'));
-- Legacy *_kobo field names are retained for compatibility; values now represent
-- the campaign currency's minor unit (kobo for NGN, cents for USD).
alter table public.ad_campaigns drop constraint if exists ad_campaigns_total_budget_kobo_check;
alter table public.ad_campaigns add constraint ad_campaigns_total_budget_kobo_check check (total_budget_kobo > 0);

alter table public.ad_campaign_payments add column if not exists currency_code text not null default 'NGN';
alter table public.ad_campaign_payments drop constraint if exists ad_campaign_payments_currency_code_check;
alter table public.ad_campaign_payments add constraint ad_campaign_payments_currency_code_check check (currency_code in ('NGN','USD'));
alter table public.ad_campaign_payments drop constraint if exists ad_campaign_payments_payment_method_check;
alter table public.ad_campaign_payments add constraint ad_campaign_payments_payment_method_check
  check (payment_method in ('bank_transfer','paystack','flutterwave','admin_adjustment','monnify','opay','palmpay','payment_hub'));
alter table public.ad_campaign_payments drop constraint if exists ad_campaign_payments_status_check;
alter table public.ad_campaign_payments add constraint ad_campaign_payments_status_check
  check (status in ('submitted','under_review','confirmed','rejected','refunded','failed','expired'));

alter table public.ad_budget_ledger add column if not exists currency_code text not null default 'NGN';
alter table public.ad_budget_ledger drop constraint if exists ad_budget_ledger_currency_code_check;
alter table public.ad_budget_ledger add constraint ad_budget_ledger_currency_code_check check (currency_code in ('NGN','USD'));

alter table public.ad_platform_settings add column if not exists minimum_campaign_usd_cents bigint not null default 1000 check (minimum_campaign_usd_cents >= 100);

-- Keep old campaigns in NGN. All existing rows already carry a default NGN value.
update public.ad_campaign_payments p set currency_code = coalesce((select c.currency_code from public.ad_campaigns c where c.id=p.campaign_id),'NGN');
update public.ad_budget_ledger l set currency_code = coalesce((select c.currency_code from public.ad_campaigns c where c.id=l.campaign_id),'NGN');

create table if not exists public.frnxup_payment_provider_settings (
  provider text primary key check (provider in ('paystack','flutterwave','monnify','opay','palmpay')),
  enabled boolean not null default false,
  priority integer not null default 100 check (priority between 1 and 1000),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_payment_provider_settings(provider,enabled,priority) values
 ('paystack',false,10),('flutterwave',false,20),('monnify',false,30),('opay',false,40),('palmpay',false,50)
on conflict(provider) do nothing;

create table if not exists public.frnxup_payment_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  product_type text not null check (product_type in ('ads_campaign')),
  campaign_id uuid references public.ad_campaigns(id) on delete restrict,
  provider text not null check (provider in ('paystack','flutterwave','monnify','opay','palmpay')),
  payment_method text not null check (payment_method in ('card','bank_transfer','opay','ussd','opay_wallet','opay_bank_transfer','opay_bank_account','opay_ussd','opay_checkout','palmpay_checkout','moniepoint')),
  amount_minor bigint not null check (amount_minor > 0),
  currency_code text not null check (currency_code in ('NGN','USD')),
  merchant_reference text not null unique,
  provider_reference text,
  status text not null default 'pending' check (status in ('pending','successful','failed','expired','refunded','under_review')),
  provider_status text,
  checkout_url text,
  metadata jsonb not null default '{}'::jsonb,
  failure_reason text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((product_type='ads_campaign') = (campaign_id is not null))
);
create index if not exists frnxup_payment_transactions_user_idx on public.frnxup_payment_transactions(user_id,created_at desc);
create index if not exists frnxup_payment_transactions_campaign_idx on public.frnxup_payment_transactions(campaign_id,created_at desc);
create index if not exists frnxup_payment_transactions_status_idx on public.frnxup_payment_transactions(status,created_at desc);
create unique index if not exists frnxup_payment_transactions_provider_ref_idx
  on public.frnxup_payment_transactions(provider,provider_reference) where provider_reference is not null;

create table if not exists public.frnxup_payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('paystack','flutterwave','monnify','opay','palmpay')),
  event_key text not null,
  merchant_reference text,
  processing_status text not null default 'received' check (processing_status in ('received','processed','ignored','failed')),
  safe_payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique(provider,event_key)
);
create index if not exists frnxup_payment_webhook_events_received_idx on public.frnxup_payment_webhook_events(received_at desc);

alter table public.frnxup_payment_provider_settings enable row level security;
alter table public.frnxup_payment_transactions enable row level security;
-- Gateway-created payments use service-role inserts only. Disable the legacy client-created payment claim path.
drop policy if exists ad_payment_insert_owner on public.ad_campaign_payments;
revoke insert, update, delete on public.ad_campaign_payments from anon, authenticated;
alter table public.frnxup_payment_webhook_events enable row level security;
drop policy if exists frnxup_payment_provider_settings_admin on public.frnxup_payment_provider_settings;
create policy frnxup_payment_provider_settings_admin on public.frnxup_payment_provider_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists frnxup_payment_transactions_read_owner on public.frnxup_payment_transactions;
create policy frnxup_payment_transactions_read_owner on public.frnxup_payment_transactions for select to authenticated using (user_id=auth.uid() or public.is_admin());
drop policy if exists frnxup_payment_webhook_events_admin on public.frnxup_payment_webhook_events;
create policy frnxup_payment_webhook_events_admin on public.frnxup_payment_webhook_events for select to authenticated using (public.is_admin());
revoke all on public.frnxup_payment_transactions from anon,authenticated;
grant select on public.frnxup_payment_transactions to authenticated;
revoke all on public.frnxup_payment_webhook_events from anon,authenticated;
grant select on public.frnxup_payment_webhook_events to authenticated;

create or replace function public.frnxup_ads_submit_campaign(p_campaign_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  v_campaign public.ad_campaigns%rowtype;
  v_min bigint;
  v_funded bigint;
  v_next_status text;
begin
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id and owner_user_id=auth.uid() for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status not in ('draft','rejected') then raise exception 'Campaign cannot be submitted from its current status'; end if;
  if not exists(select 1 from public.ad_business_accounts where id=v_campaign.business_id and owner_user_id=auth.uid()
      and verification_status='verified' and closed_at is null) then
    raise exception 'Your business must be verified and open before submitting a campaign';
  end if;
  if coalesce(v_campaign.currency_code,'NGN')='USD' then
    select minimum_campaign_usd_cents into v_min from public.ad_platform_settings where id=true;
  else
    select minimum_campaign_kobo into v_min from public.ad_platform_settings where id=true;
  end if;
  if v_campaign.total_budget_kobo < coalesce(v_min,case when v_campaign.currency_code='USD' then 1000 else 100000 end) then
    raise exception 'Campaign budget is below the current Frnxup minimum for this currency';
  end if;
  if not exists(select 1 from public.ad_creatives where campaign_id=p_campaign_id) then raise exception 'Add at least one advertisement creative first'; end if;
  select coalesce(sum(amount_kobo),0) into v_funded from public.ad_budget_ledger
    where campaign_id=p_campaign_id and entry_type='funding' and currency_code=coalesce(v_campaign.currency_code,'NGN');
  v_next_status:=case when v_funded>=v_campaign.total_budget_kobo then 'pending_review' else 'pending_payment' end;
  update public.ad_campaigns set status=v_next_status,updated_at=now() where id=p_campaign_id;
  return jsonb_build_object('ok',true,'status',v_next_status,'already_funded',v_next_status='pending_review','currency_code',coalesce(v_campaign.currency_code,'NGN'));
end $$;
revoke all on function public.frnxup_ads_submit_campaign(uuid) from public,anon;
grant execute on function public.frnxup_ads_submit_campaign(uuid) to authenticated;

create or replace function public.frnxup_ads_business_summary()
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_business public.ad_business_accounts%rowtype; v_campaigns integer; v_spend_ngn bigint; v_spend_usd bigint; v_impressions bigint; v_clicks bigint;
begin
  select * into v_business from public.ad_business_accounts where owner_user_id=auth.uid();
  if not found then return jsonb_build_object('has_business',false); end if;
  select count(*) into v_campaigns from public.ad_campaigns where business_id=v_business.id;
  select coalesce(sum(case when entry_type='spend' then -amount_kobo else 0 end),0) into v_spend_ngn from public.ad_budget_ledger where business_id=v_business.id and currency_code='NGN';
  select coalesce(sum(case when entry_type='spend' then -amount_kobo else 0 end),0) into v_spend_usd from public.ad_budget_ledger where business_id=v_business.id and currency_code='USD';
  select count(*) into v_impressions from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_clicks from public.ad_clicks i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  return jsonb_build_object('has_business',true,'business',to_jsonb(v_business),'campaign_count',v_campaigns,'spend_kobo',v_spend_ngn,'spend_ngn_minor',v_spend_ngn,'spend_usd_cents',v_spend_usd,'impressions',v_impressions,'clicks',v_clicks);
end $$;
revoke all on function public.frnxup_ads_business_summary() from public,anon;
grant execute on function public.frnxup_ads_business_summary() to authenticated;

-- Confirm provider settlement, advertiser payment and campaign budget atomically.
-- Only the Edge Function service role may execute this RPC after provider-side verification.
create or replace function public.frnxup_payment_confirm_campaign(
  p_transaction_id uuid,
  p_provider_reference text,
  p_provider_status text default null
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_tx public.frnxup_payment_transactions%rowtype;
  v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint;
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
     or v_payment.amount_kobo is distinct from v_tx.amount_minor
     or v_payment.currency_code is distinct from v_tx.currency_code then
    raise exception 'Advertiser payment does not match the verified provider transaction';
  end if;
  if v_payment.status not in ('submitted','under_review','confirmed') then raise exception 'Advertiser payment is not eligible for confirmation'; end if;
  select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
  if not found then raise exception 'Campaign not found'; end if;

  update public.frnxup_payment_transactions set status='successful',
    provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=v_now,updated_at=v_now,failure_reason=null
    where id=v_tx.id;
  update public.ad_campaign_payments set status='confirmed',reviewed_at=v_now,
    admin_note='Provider-verified payment ('||v_tx.provider||'); merchant reference '||v_tx.merchant_reference||'.'
    where id=v_payment.id;
  insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by)
    values(v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,v_tx.currency_code,
      'Provider-verified campaign funding ('||v_tx.currency_code||')',null)
    on conflict (payment_id) where payment_id is not null and entry_type='funding' do nothing;
  select coalesce(sum(amount_kobo),0) into v_funded from public.ad_budget_ledger
    where campaign_id=v_campaign.id and entry_type='funding' and currency_code=v_campaign.currency_code;
  if v_funded>=v_campaign.total_budget_kobo and v_campaign.status='pending_payment' then
    update public.ad_campaigns set status='pending_review',updated_at=v_now where id=v_campaign.id;
  end if;
  return jsonb_build_object('ok',true,'already_processed',false,'currency_code',v_tx.currency_code,'funded_minor',v_funded);
end $$;
revoke all on function public.frnxup_payment_confirm_campaign(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_campaign(uuid,text,text) to service_role;

create or replace function public.frnxup_payment_admin_overview()
returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  return jsonb_build_object(
    'providers',(select coalesce(jsonb_agg(to_jsonb(s) order by s.priority),'[]'::jsonb) from public.frnxup_payment_provider_settings s),
    'transactions',(select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'user_id',t.user_id,'product_type',t.product_type,'campaign_id',t.campaign_id,'provider',t.provider,'payment_method',t.payment_method,'amount_minor',t.amount_minor,'currency_code',t.currency_code,'merchant_reference',t.merchant_reference,'provider_reference',t.provider_reference,'status',t.status,'provider_status',t.provider_status,'failure_reason',t.failure_reason,'created_at',t.created_at,'paid_at',t.paid_at) order by t.created_at desc),'[]'::jsonb) from (select * from public.frnxup_payment_transactions order by created_at desc limit 100) t)
  );
end $$;
revoke all on function public.frnxup_payment_admin_overview() from public,anon;
grant execute on function public.frnxup_payment_admin_overview() to authenticated;

create or replace function public.frnxup_payment_admin_set_provider(p_provider text,p_enabled boolean,p_priority integer default null)
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_provider not in ('paystack','flutterwave','monnify','opay','palmpay') then raise exception 'Unsupported payment provider'; end if;
  if p_priority is not null and p_priority not between 1 and 1000 then raise exception 'Provider priority is invalid'; end if;
  update public.frnxup_payment_provider_settings set enabled=p_enabled,priority=coalesce(p_priority,priority),updated_by=auth.uid(),updated_at=now() where provider=p_provider;
  insert into public.frnxup_payment_webhook_events(provider,event_key,processing_status,safe_payload)
    values(p_provider,'admin-config-'||gen_random_uuid()::text,'processed',jsonb_build_object('action','provider_toggle','enabled',p_enabled,'actor',auth.uid()));
  return jsonb_build_object('ok',true,'provider',p_provider,'enabled',p_enabled);
end $$;
revoke all on function public.frnxup_payment_admin_set_provider(text,boolean,integer) from public,anon;
grant execute on function public.frnxup_payment_admin_set_provider(text,boolean,integer) to authenticated;

-- A verified gateway callback may be retried. Prevent duplicate campaign funding credits.
create unique index if not exists ad_budget_ledger_payment_funding_unique
  on public.ad_budget_ledger(payment_id) where payment_id is not null and entry_type='funding';

create or replace function public.frnxup_ads_admin_summary()
returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
 if not public.is_admin() then raise exception 'Administrator permission required'; end if;
 return jsonb_build_object(
  'businesses',(select count(*) from public.ad_business_accounts where closed_at is null),
  'pending_businesses',(select count(*) from public.ad_business_accounts where closed_at is null and verification_status='pending'),
  'closed_businesses',(select count(*) from public.ad_business_accounts where closed_at is not null),
  'businesses_needing_financial_review',(select count(*) from public.ad_business_accounts where closed_at is not null and financial_review_required),
  'campaigns',(select count(*) from public.ad_campaigns),
  'pending_campaigns',(select count(*) from public.ad_campaigns where status in ('pending_review','pending_payment')),
  'payments_pending',(select count(*) from public.ad_campaign_payments where status in ('submitted','under_review')),
  'confirmed_funding_kobo',(select coalesce(sum(amount_kobo),0) from public.ad_budget_ledger where entry_type='funding' and currency_code='NGN'),
  'confirmed_funding_ngn_minor',(select coalesce(sum(amount_kobo),0) from public.ad_budget_ledger where entry_type='funding' and currency_code='NGN'),
  'confirmed_funding_usd_cents',(select coalesce(sum(amount_kobo),0) from public.ad_budget_ledger where entry_type='funding' and currency_code='USD'),
  'impressions',(select count(*) from public.ad_impressions),
  'clicks',(select count(*) from public.ad_clicks),
  'media_cleanup_pending',(select count(*) from public.ad_media_cleanup_queue where status='pending')
 );
end $$;
revoke all on function public.frnxup_ads_admin_summary() from public,anon;
grant execute on function public.frnxup_ads_admin_summary() to authenticated;

commit;
