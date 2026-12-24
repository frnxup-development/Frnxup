-- FRNXUP MONETIZATION PHASE 6
-- Creator payout destination management, local-currency preference and FX previews.
-- Creator earnings remain denominated in USD. This migration does not create payouts,
-- convert the ledger, or enable withdrawals. Phase 7 must consume a fresh quote and
-- confirm an actual provider settlement before recording any payout.

begin;

create table if not exists public.frnxup_monetization_currency_catalog (
  currency_code text primary key check (currency_code ~ '^[A-Z]{3}$'),
  currency_name text not null,
  currency_symbol text not null,
  minor_unit_digits smallint not null default 2 check (minor_unit_digits between 0 and 3),
  enabled boolean not null default true,
  payout_route_note text not null default 'No payout rail configured yet.',
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.frnxup_monetization_currency_catalog
  (currency_code,currency_name,currency_symbol,minor_unit_digits,enabled,payout_route_note,sort_order)
values
  ('USD','US Dollar','$',2,true,'USD earnings are maintained in the Frnxup ledger. Direct USD disbursement is not enabled yet.',1),
  ('NGN','Nigerian Naira','₦',2,true,'NGN bank beneficiary registration is available through the existing Paystack recipient flow. USD-to-NGN disbursement remains disabled until Phase 7.',2),
  ('GBP','British Pound','£',2,true,'Currency preference and indicative conversion only; payout rail not configured.',3),
  ('EUR','Euro','€',2,true,'Currency preference and indicative conversion only; payout rail not configured.',4),
  ('GHS','Ghanaian Cedi','GH₵',2,true,'Currency preference and indicative conversion only; payout rail not configured.',5),
  ('KES','Kenyan Shilling','KSh',2,true,'Currency preference and indicative conversion only; payout rail not configured.',6),
  ('ZAR','South African Rand','R',2,true,'Currency preference and indicative conversion only; payout rail not configured.',7),
  ('GMD','Gambian Dalasi','D',2,true,'Currency preference and indicative conversion only; payout rail not configured.',8),
  ('XOF','West African CFA Franc','CFA',0,true,'Currency preference and indicative conversion only; payout rail not configured.',9),
  ('XAF','Central African CFA Franc','FCFA',0,true,'Currency preference and indicative conversion only; payout rail not configured.',10),
  ('CAD','Canadian Dollar','C$',2,true,'Currency preference and indicative conversion only; payout rail not configured.',11),
  ('AUD','Australian Dollar','A$',2,true,'Currency preference and indicative conversion only; payout rail not configured.',12)
on conflict (currency_code) do update set
  currency_name=excluded.currency_name,
  currency_symbol=excluded.currency_symbol,
  minor_unit_digits=excluded.minor_unit_digits,
  enabled=excluded.enabled,
  payout_route_note=excluded.payout_route_note,
  sort_order=excluded.sort_order,
  updated_at=now();

create table if not exists public.frnxup_monetization_fx_rates (
  id uuid primary key default gen_random_uuid(),
  base_currency_code text not null default 'USD' check (base_currency_code='USD'),
  target_currency_code text not null references public.frnxup_monetization_currency_catalog(currency_code),
  units_per_usd numeric(24,10) not null check (units_per_usd>0 and units_per_usd<=1000000000),
  rate_source text not null check (char_length(trim(rate_source)) between 3 and 100),
  source_reference text,
  status text not null default 'active' check (status in ('active','superseded','expired','revoked')),
  valid_from timestamptz not null default now(),
  expires_at timestamptz not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  check (target_currency_code<>'USD'),
  check (expires_at>valid_from)
);
create index if not exists frnxup_monetization_fx_rates_currency_idx
  on public.frnxup_monetization_fx_rates(target_currency_code,status,valid_from desc);
create unique index if not exists frnxup_monetization_fx_rates_one_active_idx
  on public.frnxup_monetization_fx_rates(target_currency_code) where status='active';

create table if not exists public.frnxup_monetization_payout_preferences (
  page_id uuid primary key references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  settlement_currency_code text not null default 'USD' references public.frnxup_monetization_currency_catalog(currency_code),
  conversion_mode text not null default 'keep_usd' check (conversion_mode in ('keep_usd','convert_at_payout')),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check ((settlement_currency_code='USD' and conversion_mode='keep_usd') or settlement_currency_code<>'USD')
);
create index if not exists frnxup_monetization_payout_preferences_owner_idx
  on public.frnxup_monetization_payout_preferences(owner_user_id);

alter table public.frnxup_monetization_currency_catalog enable row level security;
alter table public.frnxup_monetization_fx_rates enable row level security;
alter table public.frnxup_monetization_payout_preferences enable row level security;
revoke all on public.frnxup_monetization_currency_catalog from anon,authenticated;
revoke all on public.frnxup_monetization_fx_rates from anon,authenticated;
revoke all on public.frnxup_monetization_payout_preferences from anon,authenticated;

-- Owner-only creator read model. It includes live rate availability and a masked
-- payout destination, but never returns provider recipient tokens or full bank data.
create or replace function public.frnxup_monetization_creator_payout_setup(p_page_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_owner uuid;
  v_page_name text;
  v_pref public.frnxup_monetization_payout_preferences%rowtype;
  v_method jsonb;
  v_currency_rows jsonb;
  v_dashboard jsonb;
  v_available bigint:=0;
begin
  if v_user is null then raise exception 'Sign in to manage creator payment methods'; end if;
  select owner_user_id,name into v_owner,v_page_name from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;

  insert into public.frnxup_monetization_payout_preferences(page_id,owner_user_id,settlement_currency_code,conversion_mode)
  values(p_page_id,v_user,'USD','keep_usd')
  on conflict(page_id) do nothing;
  select * into v_pref from public.frnxup_monetization_payout_preferences where page_id=p_page_id and owner_user_id=v_user;

  select jsonb_build_object(
    'id',m.id,'account_name',m.account_name,'bank_name',m.bank_name,
    'masked_account',m.masked_account,'verification_status',m.verification_status,
    'verification_note',m.verification_note,'provider',m.provider,
    'currency_code','NGN','active',m.active,'created_at',m.created_at
  ) into v_method
  from public.frnxup_monetization_payout_methods m
  where m.page_id=p_page_id and m.owner_user_id=v_user and m.active=true
  order by m.created_at desc limit 1;

  select coalesce(jsonb_agg(jsonb_build_object(
    'currency_code',c.currency_code,'currency_name',c.currency_name,'currency_symbol',c.currency_symbol,
    'minor_unit_digits',c.minor_unit_digits,'payout_route_note',c.payout_route_note,
    'has_active_rate',case when c.currency_code='USD' then true else r.id is not null end,
    'units_per_usd',case when c.currency_code='USD' then 1 else r.units_per_usd end,
    'rate_source',case when c.currency_code='USD' then 'USD ledger' else r.rate_source end,
    'rate_valid_from',r.valid_from,'rate_expires_at',r.expires_at
  ) order by c.sort_order),'[]'::jsonb)
  into v_currency_rows
  from public.frnxup_monetization_currency_catalog c
  left join lateral (
    select fr.id,fr.units_per_usd,fr.rate_source,fr.valid_from,fr.expires_at
    from public.frnxup_monetization_fx_rates fr
    where fr.target_currency_code=c.currency_code and fr.status='active'
      and fr.valid_from<=now() and fr.expires_at>now()
    order by fr.valid_from desc limit 1
  ) r on true
  where c.enabled=true;

  v_dashboard:=public.frnxup_monetization_creator_dashboard_v4(p_page_id);
  v_available:=coalesce((v_dashboard#>>'{earnings,available_usd_cents}')::bigint,0);
  return jsonb_build_object(
    'ok',true,'page_id',p_page_id,'page_name',v_page_name,
    'preferred_currency',v_pref.settlement_currency_code,
    'conversion_mode',v_pref.conversion_mode,'preference_updated_at',v_pref.updated_at,
    'available_usd_cents',greatest(0,v_available),
    'payout_method',coalesce(v_method,'null'::jsonb),
    'currencies',v_currency_rows,
    'withdrawals_enabled',false,
    'payout_note','Creator earnings remain in USD. This page stores your preferred settlement currency and shows an expiring estimate only. Withdrawal requests remain disabled until Phase 7 verifies a compatible disbursement route.'
  );
end;
$$;
revoke all on function public.frnxup_monetization_creator_payout_setup(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_payout_setup(uuid) to authenticated;

create or replace function public.frnxup_monetization_creator_set_payout_preference(
  p_page_id uuid,
  p_currency_code text,
  p_conversion_mode text default 'convert_at_payout'
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_owner uuid;
  v_currency text:=upper(trim(coalesce(p_currency_code,'')));
  v_mode text:=coalesce(p_conversion_mode,'convert_at_payout');
begin
  if v_user is null then raise exception 'Sign in to update payout preferences'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  if not exists(select 1 from public.frnxup_monetization_currency_catalog where currency_code=v_currency and enabled=true) then
    raise exception 'Choose a currency supported in Frnxup payout preferences';
  end if;
  if v_currency='USD' then v_mode:='keep_usd'; end if;
  if v_mode not in ('keep_usd','convert_at_payout') then raise exception 'Invalid currency conversion preference'; end if;
  insert into public.frnxup_monetization_payout_preferences(page_id,owner_user_id,settlement_currency_code,conversion_mode)
  values(p_page_id,v_user,v_currency,v_mode)
  on conflict(page_id) do update set settlement_currency_code=excluded.settlement_currency_code,
    conversion_mode=excluded.conversion_mode,updated_at=now()
    where public.frnxup_monetization_payout_preferences.owner_user_id=v_user;
  if not found then raise exception 'Payout preference could not be saved'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'creator_payout_preference_updated','payout_preference',p_page_id,
    jsonb_build_object('currency_code',v_currency,'conversion_mode',v_mode,'ledger_currency','USD'));
  return jsonb_build_object('ok',true,'currency_code',v_currency,'conversion_mode',v_mode,
    'message','Your payout currency preference has been saved. Your USD earnings ledger has not been converted.');
end;
$$;
revoke all on function public.frnxup_monetization_creator_set_payout_preference(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_creator_set_payout_preference(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_creator_preview_conversion(
  p_page_id uuid,
  p_amount_usd_cents bigint,
  p_currency_code text
)
returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_owner uuid;
  v_pref public.frnxup_monetization_payout_preferences%rowtype;
  v_dashboard jsonb;
  v_available bigint:=0;
  v_currency public.frnxup_monetization_currency_catalog%rowtype;
  v_rate public.frnxup_monetization_fx_rates%rowtype;
  v_target_minor bigint;
begin
  if v_user is null then raise exception 'Sign in to preview a creator currency conversion'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  select * into v_pref from public.frnxup_monetization_payout_preferences where page_id=p_page_id and owner_user_id=v_user;
  if not found then raise exception 'Save a payout currency preference first'; end if;
  if upper(coalesce(p_currency_code,''))<>v_pref.settlement_currency_code then raise exception 'Preview currency must match your saved payout preference'; end if;
  if p_amount_usd_cents is null or p_amount_usd_cents<=0 then raise exception 'Enter a positive USD amount'; end if;
  v_dashboard:=public.frnxup_monetization_creator_dashboard_v4(p_page_id);
  v_available:=greatest(0,coalesce((v_dashboard#>>'{earnings,available_usd_cents}')::bigint,0));
  if p_amount_usd_cents>v_available then raise exception 'The preview amount exceeds your available USD balance'; end if;
  select * into v_currency from public.frnxup_monetization_currency_catalog where currency_code=v_pref.settlement_currency_code and enabled=true;
  if not found then raise exception 'The selected payout currency is not enabled'; end if;
  if v_pref.settlement_currency_code='USD' or v_pref.conversion_mode='keep_usd' then
    return jsonb_build_object('ok',true,'is_estimate',true,'source_amount_usd_cents',p_amount_usd_cents,
      'target_currency_code','USD','target_minor',p_amount_usd_cents,'target_amount',p_amount_usd_cents/100.0,
      'units_per_usd',1,'rate_source','USD ledger','rate_valid_from',now(),'rate_expires_at',null,
      'message','This is a display estimate only. The creator ledger remains in USD.');
  end if;
  select * into v_rate from public.frnxup_monetization_fx_rates
  where target_currency_code=v_pref.settlement_currency_code and status='active'
    and valid_from<=now() and expires_at>now()
  order by valid_from desc limit 1;
  if not found then raise exception 'Frnxup has not published a current payout conversion rate for %',v_pref.settlement_currency_code; end if;
  v_target_minor:=round((p_amount_usd_cents::numeric/100)*v_rate.units_per_usd*power(10::numeric,v_currency.minor_unit_digits))::bigint;
  return jsonb_build_object('ok',true,'is_estimate',true,'source_amount_usd_cents',p_amount_usd_cents,
    'target_currency_code',v_currency.currency_code,'target_currency_name',v_currency.currency_name,
    'target_currency_symbol',v_currency.currency_symbol,'target_minor',v_target_minor,
    'target_amount',v_target_minor::numeric/power(10::numeric,v_currency.minor_unit_digits),
    'units_per_usd',v_rate.units_per_usd,'rate_source',v_rate.rate_source,
    'rate_reference',v_rate.source_reference,'rate_valid_from',v_rate.valid_from,'rate_expires_at',v_rate.expires_at,
    'message','Indicative payout conversion only. The final payable amount must use a fresh provider quote and be recorded as a Phase 7 settlement snapshot.');
end;
$$;
revoke all on function public.frnxup_monetization_creator_preview_conversion(uuid,bigint,text) from public,anon;
grant execute on function public.frnxup_monetization_creator_preview_conversion(uuid,bigint,text) to authenticated;

create or replace function public.frnxup_monetization_admin_fx_rates_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth,pg_temp
as $$
declare v_rates jsonb; v_currencies jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',r.id,'currency_code',r.target_currency_code,'currency_name',c.currency_name,
    'currency_symbol',c.currency_symbol,'units_per_usd',r.units_per_usd,'rate_source',r.rate_source,
    'source_reference',r.source_reference,'status',case when r.status='active' and r.expires_at<=now() then 'expired' else r.status end,
    'valid_from',r.valid_from,'expires_at',r.expires_at,'created_at',r.created_at,
    'created_by',r.created_by
  ) order by r.created_at desc),'[]'::jsonb)
  into v_rates from (
    select * from public.frnxup_monetization_fx_rates order by created_at desc limit 100
  ) r join public.frnxup_monetization_currency_catalog c on c.currency_code=r.target_currency_code;
  select coalesce(jsonb_agg(jsonb_build_object('currency_code',currency_code,'currency_name',currency_name,
    'currency_symbol',currency_symbol,'minor_unit_digits',minor_unit_digits,'enabled',enabled,'payout_route_note',payout_route_note)
    order by sort_order),'[]'::jsonb)
  into v_currencies from public.frnxup_monetization_currency_catalog;
  return jsonb_build_object('rates',v_rates,'currencies',v_currencies);
end;
$$;
revoke all on function public.frnxup_monetization_admin_fx_rates_overview() from public,anon;
grant execute on function public.frnxup_monetization_admin_fx_rates_overview() to authenticated;

create or replace function public.frnxup_monetization_admin_set_fx_rate(
  p_currency_code text,
  p_units_per_usd numeric,
  p_rate_source text,
  p_source_reference text default null,
  p_valid_for_hours integer default 24
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_currency text:=upper(trim(coalesce(p_currency_code,'')));
  v_rate_id uuid;
  v_source text:=trim(coalesce(p_rate_source,''));
  v_valid_hours integer:=coalesce(p_valid_for_hours,24);
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if v_currency='USD' then raise exception 'USD is the creator ledger base currency and does not need an FX rate'; end if;
  perform 1 from public.frnxup_monetization_currency_catalog where currency_code=v_currency and enabled=true for update;
  if not found then raise exception 'Choose an enabled target currency'; end if;
  if p_units_per_usd is null or p_units_per_usd<=0 or p_units_per_usd>1000000000 then raise exception 'Enter a valid target-currency amount per USD'; end if;
  if char_length(v_source) not between 3 and 100 then raise exception 'Enter the verified FX rate source'; end if;
  if char_length(coalesce(p_source_reference,''))>500 then raise exception 'Source reference is too long'; end if;
  if v_valid_hours not between 1 and 72 then raise exception 'FX rates can be valid for 1 to 72 hours'; end if;
  update public.frnxup_monetization_fx_rates set status='superseded'
  where target_currency_code=v_currency and status='active';
  insert into public.frnxup_monetization_fx_rates(target_currency_code,units_per_usd,rate_source,source_reference,
    status,valid_from,expires_at,created_by)
  values(v_currency,p_units_per_usd,v_source,nullif(trim(coalesce(p_source_reference,'')),''),'active',now(),now()+make_interval(hours=>v_valid_hours),auth.uid())
  returning id into v_rate_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'creator_payout_fx_rate_published','payout_fx_rate',v_rate_id,
    jsonb_build_object('currency_code',v_currency,'units_per_usd',p_units_per_usd,'rate_source',v_source,
      'source_reference',p_source_reference,'valid_for_hours',v_valid_hours));
  return jsonb_build_object('ok',true,'rate_id',v_rate_id,'currency_code',v_currency,
    'units_per_usd',p_units_per_usd,'expires_at',now()+make_interval(hours=>v_valid_hours));
end;
$$;
revoke all on function public.frnxup_monetization_admin_set_fx_rate(text,numeric,text,text,integer) from public,anon;
grant execute on function public.frnxup_monetization_admin_set_fx_rate(text,numeric,text,text,integer) to authenticated;

create or replace function public.frnxup_monetization_creator_deactivate_payout_method(p_page_id uuid,p_method_id uuid)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
declare v_user uuid:=auth.uid(); v_owner uuid; v_count integer;
begin
  if v_user is null then raise exception 'Sign in to manage payout destinations'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  if exists(select 1 from public.frnxup_monetization_payouts where payout_method_id=p_method_id and status in ('under_review','approved','processing','requires_action')) then
    raise exception 'This destination is attached to a payout operation and cannot be deactivated yet';
  end if;
  update public.frnxup_monetization_payout_methods set active=false,updated_at=now()
  where id=p_method_id and page_id=p_page_id and owner_user_id=v_user and active=true;
  get diagnostics v_count=row_count;
  if v_count=0 then raise exception 'Active payout destination not found'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'creator_payout_destination_deactivated','payout_method',p_method_id,jsonb_build_object('page_id',p_page_id));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_user,'creator_payout_destination_changed','Payout destination deactivated','Your payout destination was deactivated. No withdrawal was initiated.','page',p_page_id);
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.frnxup_monetization_creator_deactivate_payout_method(uuid,uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_deactivate_payout_method(uuid,uuid) to authenticated;

-- Tighten the inherited review RPC: only a currently active, provider-submitted
-- pending destination can be verified or rejected. Inactive historical methods
-- remain immutable through this administrator workflow.
create or replace function public.frnxup_monetization_admin_verify_payout_method(
  p_method_id uuid,p_action text,p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,pg_temp
as $$
declare v_owner uuid; v_page uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('verify','reject') then raise exception 'Unsupported payout destination action'; end if;
  if p_action='reject' and char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter a review reason of at least 5 characters'; end if;
  update public.frnxup_monetization_payout_methods
  set verification_status=case when p_action='verify' then 'verified' else 'rejected' end,
      verification_note=left(coalesce(p_note,''),1000),verified_by=auth.uid(),verified_at=now(),updated_at=now()
  where id=p_method_id and active=true and verification_status='pending'
  returning owner_user_id,page_id into v_owner,v_page;
  if not found then raise exception 'An active pending payout destination could not be found'; end if;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_payout_destination','Payout destination reviewed',
    case when p_action='verify' then 'Your payout destination has been verified. Withdrawal availability remains subject to Frnxup payout currency and provider support.'
         else 'Your payout destination was not approved. Review the note in Creator Monetization and submit updated details.' end,'page',v_page);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_destination_'||p_action,'payout_method',p_method_id,jsonb_build_object('note',p_note,'page_id',v_page));
  return jsonb_build_object('ok',true,'method_id',p_method_id,'verification_status',case when p_action='verify' then 'verified' else 'rejected' end);
end;
$$;
revoke all on function public.frnxup_monetization_admin_verify_payout_method(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_verify_payout_method(uuid,text,text) to authenticated;

commit;
