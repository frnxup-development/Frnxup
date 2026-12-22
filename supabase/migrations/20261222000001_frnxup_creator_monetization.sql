-- FRNXUP CREATOR MONETIZATION
-- Application-based creator programme, reconciled Creator Feeds ad revenue,
-- qualified audience allocation, private payout details, risk controls and audit.
-- Programme and automated transfers are OFF by default until Frnxup configures them.

begin;

create table if not exists public.frnxup_monetization_settings (
  id boolean primary key default true check (id),
  program_enabled boolean not null default false,
  applications_open boolean not null default false,
  automatic_payouts_enabled boolean not null default false,
  paystack_transfers_enabled boolean not null default false,
  min_page_age_days integer not null default 90 check (min_page_age_days between 30 and 730),
  min_followers integer not null default 500 check (min_followers between 0 and 10000000),
  min_qualified_views integer not null default 1000 check (min_qualified_views between 0 and 100000000),
  min_public_posting_days integer not null default 10 check (min_public_posting_days between 0 and 90),
  activity_window_days integer not null default 90 check (activity_window_days between 30 and 365),
  min_viewer_account_age_days integer not null default 7 check (min_viewer_account_age_days between 0 and 365),
  minimum_payout_kobo bigint not null default 500000 check (minimum_payout_kobo >= 10000),
  creator_pool_percent numeric(5,2) not null default 50.00 check (creator_pool_percent between 0 and 90),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_monetization_settings(id) values (true) on conflict (id) do nothing;

create table if not exists public.frnxup_monetization_accounts (
  page_id uuid primary key references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'approved' check (status in ('approved','restricted','suspended','terminated')),
  payout_trust_level text not null default 'manual' check (payout_trust_level in ('manual','trusted')),
  risk_status text not null default 'clear' check (risk_status in ('clear','review','high')),
  approved_at timestamptz not null default now(),
  suspended_at timestamptz,
  status_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_accounts_owner_idx
  on public.frnxup_monetization_accounts(owner_user_id,status);

create table if not exists public.frnxup_monetization_applications (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  application_note text not null default '' check (char_length(application_note) <= 2000),
  confirmed_content_rights boolean not null default false,
  confirmed_authentic_engagement boolean not null default false,
  confirmed_policy_compliance boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','rejected','withdrawn')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_applications_queue_idx
  on public.frnxup_monetization_applications(status,created_at);
create index if not exists frnxup_monetization_applications_page_idx
  on public.frnxup_monetization_applications(page_id,created_at desc);
create unique index if not exists frnxup_monetization_one_open_application_idx
  on public.frnxup_monetization_applications(page_id)
  where status in ('submitted','under_review');

create table if not exists public.frnxup_monetization_risk_flags (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  reason_code text not null check (char_length(reason_code) between 3 and 60),
  severity text not null default 'medium' check (severity in ('low','medium','high','critical')),
  details text not null check (char_length(details) between 5 and 2000),
  status text not null default 'active' check (status in ('active','resolved','dismissed')),
  created_by uuid not null references public.profiles(id),
  resolved_by uuid references public.profiles(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_risk_page_idx
  on public.frnxup_monetization_risk_flags(page_id,status,created_at desc);

-- Store only a Paystack recipient token and masked display details. The full
-- bank account number is sent directly to Paystack and is never stored here.
create table if not exists public.frnxup_monetization_payout_methods (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null default 'paystack' check (provider in ('paystack')),
  recipient_code text not null unique,
  account_name text not null,
  bank_name text not null,
  masked_account text not null,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  verification_note text,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists frnxup_monetization_active_payout_method_idx
  on public.frnxup_monetization_payout_methods(page_id) where active;

create table if not exists public.frnxup_monetization_revenue_periods (
  id uuid primary key default gen_random_uuid(),
  period_start date not null,
  period_end date not null,
  net_ad_revenue_kobo bigint not null check (net_ad_revenue_kobo >= 0),
  creator_pool_percent numeric(5,2) not null check (creator_pool_percent between 0 and 90),
  creator_pool_kobo bigint not null check (creator_pool_kobo >= 0),
  status text not null default 'draft' check (status in ('draft','finalized','voided')),
  reconciliation_note text not null check (char_length(reconciliation_note) between 5 and 2000),
  created_by uuid not null references public.profiles(id),
  finalized_by uuid references public.profiles(id),
  finalized_at timestamptz,
  created_at timestamptz not null default now(),
  check (period_end >= period_start),
  unique(period_start,period_end)
);
create index if not exists frnxup_monetization_revenue_periods_idx
  on public.frnxup_monetization_revenue_periods(status,period_start desc);

create table if not exists public.frnxup_monetization_earnings_ledger (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  period_id uuid references public.frnxup_monetization_revenue_periods(id) on delete restrict,
  entry_type text not null check (entry_type in ('earning','adjustment','reversal')),
  amount_kobo bigint not null check (amount_kobo <> 0),
  qualified_views bigint not null default 0 check (qualified_views >= 0),
  description text not null check (char_length(description) between 3 and 500),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create unique index if not exists frnxup_monetization_earning_period_page_idx
  on public.frnxup_monetization_earnings_ledger(period_id,page_id)
  where period_id is not null and entry_type='earning';
create index if not exists frnxup_monetization_earnings_page_idx
  on public.frnxup_monetization_earnings_ledger(page_id,created_at desc);

create table if not exists public.frnxup_monetization_payouts (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  payout_method_id uuid not null references public.frnxup_monetization_payout_methods(id) on delete restrict,
  amount_kobo bigint not null check (amount_kobo > 0),
  status text not null default 'under_review' check (status in ('under_review','approved','processing','requires_action','paid','failed','rejected')),
  auto_approved boolean not null default false,
  provider_reference text unique,
  provider_transfer_code text,
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  paid_by uuid references public.profiles(id),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_payout_queue_idx
  on public.frnxup_monetization_payouts(status,created_at);
create index if not exists frnxup_monetization_payout_owner_idx
  on public.frnxup_monetization_payouts(owner_user_id,created_at desc);

create table if not exists public.frnxup_monetization_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_audit_log_created_idx
  on public.frnxup_monetization_audit_log(created_at desc);

-- All monetization data is accessed through SECURITY DEFINER RPCs. No client
-- can directly edit balances, payouts, approvals or audit records.
do $$
declare t text;
begin
  foreach t in array array[
    'frnxup_monetization_settings','frnxup_monetization_accounts','frnxup_monetization_applications',
    'frnxup_monetization_risk_flags','frnxup_monetization_payout_methods','frnxup_monetization_revenue_periods',
    'frnxup_monetization_earnings_ledger','frnxup_monetization_payouts','frnxup_monetization_audit_log'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
    execute format('grant all on public.%I to service_role',t);
  end loop;
end $$;

create or replace function public.frnxup_monetization_page_metrics(p_page_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth,pg_temp
as $$
declare
  s public.frnxup_monetization_settings%rowtype;
  p public.frnxup_pages%rowtype;
  v_profile_active boolean := false;
  v_email_verified boolean := false;
  v_age integer := 0;
  v_followers bigint := 0;
  v_views bigint := 0;
  v_post_days bigint := 0;
  v_integrity_clear boolean := true;
  v_eligible boolean := false;
  v_reqs jsonb;
begin
  select * into s from public.frnxup_monetization_settings where id=true;
  select * into p from public.frnxup_pages where id=p_page_id;
  if not found then raise exception 'Frnxup Page not found'; end if;
  select (pr.account_status='active'), (au.email_confirmed_at is not null)
    into v_profile_active,v_email_verified
  from public.profiles pr join auth.users au on au.id=pr.id
  where pr.id=p.owner_user_id;
  v_age:=greatest(0,floor(extract(epoch from (now()-p.created_at))/86400)::integer);

  select count(*) into v_followers
  from public.frnxup_page_followers f
  join public.profiles pr on pr.id=f.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where f.page_id=p_page_id and f.user_id<>p.owner_user_id
    and pr.created_at <= now() - make_interval(days=>s.min_viewer_account_age_days);

  select count(*) into v_views
  from public.frnxup_page_analytics_viewers v
  join public.profiles pr on pr.id=v.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where v.page_id=p_page_id
    and v.user_id<>p.owner_user_id
    and v.day >= current_date - (s.activity_window_days-1)
    and pr.created_at <= now() - make_interval(days=>s.min_viewer_account_age_days);

  select not exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=p_page_id and f.status='active')
    into v_integrity_clear;

  select count(distinct x.post_day) into v_post_days
  from (
    select p2.created_at::date as post_day
    from public.posts p2
    where p2.page_id=p_page_id and p2.status='published' and p2.visibility='public'
      and p2.created_at >= now() - make_interval(days=>s.activity_window_days)
    group by p2.created_at::date
  ) x;

  v_eligible := p.status='active' and p.visibility_mode='public'
    and coalesce(v_profile_active,false) and coalesce(v_email_verified,false)
    and v_age >= s.min_page_age_days
    and v_followers >= s.min_followers
    and v_views >= s.min_qualified_views
    and v_post_days >= s.min_public_posting_days
    and v_integrity_clear;

  v_reqs := jsonb_build_array(
    jsonb_build_object('key','page_age','label','Page age','current',v_age,'required',s.min_page_age_days,'unit','days','passed',v_age>=s.min_page_age_days),
    jsonb_build_object('key','followers','label','Qualified followers','current',v_followers,'required',s.min_followers,'unit','people','passed',v_followers>=s.min_followers),
    jsonb_build_object('key','qualified_views','label','Qualified Page visits','current',v_views,'required',s.min_qualified_views,'unit','visits','passed',v_views>=s.min_qualified_views),
    jsonb_build_object('key','posting_days','label','Public posting days','current',v_post_days,'required',s.min_public_posting_days,'unit','days','passed',v_post_days>=s.min_public_posting_days),
    jsonb_build_object('key','account','label','Active account and verified email','current',case when coalesce(v_profile_active,false) and coalesce(v_email_verified,false) then 1 else 0 end,'required',1,'unit','check','passed',coalesce(v_profile_active,false) and coalesce(v_email_verified,false)),
    jsonb_build_object('key','page_status','label','Public, active Page','current',case when p.status='active' and p.visibility_mode='public' then 1 else 0 end,'required',1,'unit','check','passed',p.status='active' and p.visibility_mode='public'),
    jsonb_build_object('key','integrity','label','No unresolved authenticity review','current',case when v_integrity_clear then 1 else 0 end,'required',1,'unit','check','passed',v_integrity_clear)
  );
  return jsonb_build_object(
    'eligible',v_eligible,
    'metrics',jsonb_build_object('page_age_days',v_age,'qualified_followers',v_followers,'qualified_views',v_views,'public_posting_days',v_post_days,'activity_window_days',s.activity_window_days,'integrity_clear',v_integrity_clear),
    'requirements',v_reqs
  );
end;
$$;
revoke all on function public.frnxup_monetization_page_metrics(uuid) from public,anon,authenticated;

create or replace function public.frnxup_monetization_creator_dashboard(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_page_name text; v_settings public.frnxup_monetization_settings%rowtype;
  v_metrics jsonb; v_account public.frnxup_monetization_accounts%rowtype; v_application jsonb; v_method jsonb;
  v_balance bigint:=0; v_paid bigint:=0; v_reserved bigint:=0; v_payouts jsonb:='[]'::jsonb; v_earning_history jsonb:='[]'::jsonb;
  v_can_apply boolean:=false;
begin
  if v_user is null then raise exception 'Sign in to access creator monetization'; end if;
  select owner_user_id,name into v_owner,v_page_name from public.frnxup_pages where id=p_page_id;
  if not found or v_owner<>v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  v_metrics:=public.frnxup_monetization_page_metrics(p_page_id);
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id;
  select coalesce(jsonb_build_object('id',a.id,'status',a.status,'created_at',a.created_at,'reviewed_at',a.reviewed_at,'review_note',a.review_note),null)
    into v_application from public.frnxup_monetization_applications a where a.page_id=p_page_id order by a.created_at desc limit 1;
  select coalesce(jsonb_build_object('id',m.id,'account_name',m.account_name,'bank_name',m.bank_name,'masked_account',m.masked_account,'verification_status',m.verification_status,'verification_note',m.verification_note),null)
    into v_method from public.frnxup_monetization_payout_methods m where m.page_id=p_page_id and m.active=true order by m.created_at desc limit 1;
  select coalesce(sum(amount_kobo),0) into v_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id;
  select coalesce(sum(amount_kobo),0) into v_paid from public.frnxup_monetization_payouts where page_id=p_page_id and status='paid';
  select coalesce(sum(amount_kobo),0) into v_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and status in ('under_review','approved','processing','requires_action');
  v_balance:=greatest(0,v_balance-v_paid-v_reserved);
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_payouts from (
    select jsonb_build_object('id',id,'amount_kobo',amount_kobo,'status',status,'created_at',created_at,'paid_at',paid_at,'review_note',review_note) as x
    from public.frnxup_monetization_payouts where page_id=p_page_id order by created_at desc limit 10
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_earning_history from (
    select jsonb_build_object('id',id,'entry_type',entry_type,'amount_kobo',amount_kobo,'description',description,'created_at',created_at,'period_id',period_id) as x
    from public.frnxup_monetization_earnings_ledger where page_id=p_page_id order by created_at desc limit 12
  ) q;
  v_can_apply:=coalesce((v_metrics->>'eligible')::boolean,false) and v_settings.program_enabled and v_settings.applications_open
    and v_account.page_id is null;
  if v_account.page_id is not null and v_account.status in ('approved','restricted','suspended','terminated') then v_can_apply:=false; end if;
  if exists(select 1 from public.frnxup_monetization_applications a where a.page_id=p_page_id and a.status in ('submitted','under_review')) then v_can_apply:=false; end if;
  if v_application is not null and v_application->>'status'='rejected'
     and (v_application->>'reviewed_at')::timestamptz > now()-interval '30 days' then v_can_apply:=false; end if;
  return jsonb_build_object(
    'page_id',p_page_id,'page_name',v_page_name,'program_enabled',v_settings.program_enabled,'applications_open',v_settings.applications_open,
    'minimum_payout_kobo',v_settings.minimum_payout_kobo,'automatic_payouts_enabled',v_settings.automatic_payouts_enabled,
    'status',case when v_account.page_id is not null then v_account.status else coalesce(v_application->>'status','not_eligible') end,
    'payout_trust_level',case when v_account.page_id is null then 'manual' else v_account.payout_trust_level end,
    'risk_status',case when v_account.page_id is null then 'clear' else v_account.risk_status end,
    'eligibility',v_metrics,'can_apply',v_can_apply,'application',v_application,
    'earnings',jsonb_build_object('available_kobo',v_balance,'paid_kobo',v_paid,'reserved_kobo',v_reserved),
    'payout_method',v_method,'payouts',v_payouts,'earning_history',v_earning_history
  );
end $$;
revoke all on function public.frnxup_monetization_creator_dashboard(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_dashboard(uuid) to authenticated;

create or replace function public.frnxup_monetization_apply(
  p_page_id uuid,
  p_confirm_content_rights boolean,
  p_confirm_authentic_engagement boolean,
  p_confirm_policy_compliance boolean,
  p_application_note text default ''
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_settings public.frnxup_monetization_settings%rowtype; v_metrics jsonb; v_id uuid;
begin
  if v_user is null then raise exception 'Sign in to apply'; end if;
  if not coalesce(p_confirm_content_rights,false) or not coalesce(p_confirm_authentic_engagement,false) or not coalesce(p_confirm_policy_compliance,false) then
    raise exception 'Confirm all creator declarations before submitting your application';
  end if;
  if char_length(coalesce(p_application_note,''))>2000 then raise exception 'Application note is too long'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  if not v_settings.program_enabled or not v_settings.applications_open then raise exception 'Frnxup Monetization applications are currently closed'; end if;
  if not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user and status='active') then raise exception 'You must own an active Frnxup Page'; end if;
  v_metrics:=public.frnxup_monetization_page_metrics(p_page_id);
  if not coalesce((v_metrics->>'eligible')::boolean,false) then raise exception 'Your Page does not yet meet every mandatory eligibility requirement'; end if;
  if exists(select 1 from public.frnxup_monetization_accounts where page_id=p_page_id) then raise exception 'This Page already has a monetization account or a previous approval'; end if;
  if exists(select 1 from public.frnxup_monetization_applications where page_id=p_page_id and status in ('submitted','under_review')) then raise exception 'An application for this Page is already under review'; end if;
  if exists(select 1 from public.frnxup_monetization_applications where page_id=p_page_id and status='rejected' and reviewed_at>now()-interval '30 days') then raise exception 'You can reapply 30 days after a rejected application'; end if;
  insert into public.frnxup_monetization_applications(page_id,owner_user_id,application_note,confirmed_content_rights,confirmed_authentic_engagement,confirmed_policy_compliance)
  values(p_page_id,v_user,trim(coalesce(p_application_note,'')),true,true,true) returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'application_submitted','application',v_id,jsonb_build_object('page_id',p_page_id));
  return jsonb_build_object('ok',true,'application_id',v_id,'status','submitted');
end $$;
revoke all on function public.frnxup_monetization_apply(uuid,boolean,boolean,boolean,text) from public,anon;
grant execute on function public.frnxup_monetization_apply(uuid,boolean,boolean,boolean,text) to authenticated;

create or replace function public.frnxup_monetization_save_payout_method(
  p_page_id uuid,p_owner_user_id uuid,p_recipient_code text,p_account_name text,p_bank_name text,p_masked_account text
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=p_owner_user_id; v_id uuid;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Verified payment provider service required'; end if;
  if v_user is null then raise exception 'Creator account is required'; end if;
  if not exists(select 1 from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user and status='approved') then raise exception 'Only approved monetized creators can add payout details'; end if;
  if nullif(trim(p_recipient_code),'') is null or nullif(trim(p_account_name),'') is null or nullif(trim(p_bank_name),'') is null or p_masked_account !~ '^\*{2,}[0-9]{4}$' then raise exception 'Paystack returned incomplete payout recipient details'; end if;
  update public.frnxup_monetization_payout_methods set active=false,updated_at=now() where page_id=p_page_id and active=true;
  insert into public.frnxup_monetization_payout_methods(page_id,owner_user_id,recipient_code,account_name,bank_name,masked_account,verification_status)
  values(p_page_id,v_user,p_recipient_code,left(trim(p_account_name),120),left(trim(p_bank_name),120),p_masked_account,'pending') returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'payout_destination_added','payout_method',v_id,jsonb_build_object('page_id',p_page_id,'bank_name',p_bank_name,'masked_account',p_masked_account));
  return jsonb_build_object('ok',true,'payout_method_id',v_id,'verification_status','pending');
end $$;
revoke all on function public.frnxup_monetization_save_payout_method(uuid,uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_save_payout_method(uuid,uuid,text,text,text,text) to service_role;

create or replace function public.frnxup_monetization_request_payout(p_page_id uuid,p_amount_kobo bigint)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_settings public.frnxup_monetization_settings%rowtype; v_account public.frnxup_monetization_accounts%rowtype;
  v_method public.frnxup_monetization_payout_methods%rowtype; v_balance bigint:=0; v_paid bigint:=0; v_reserved bigint:=0;
  v_auto boolean:=false; v_id uuid;
begin
  if v_user is null then raise exception 'Sign in to request a payout'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user and status='approved' for update;
  if not found then raise exception 'This Page is not approved for monetization'; end if;
  select * into v_method from public.frnxup_monetization_payout_methods where page_id=p_page_id and owner_user_id=v_user and active=true and verification_status='verified' order by created_at desc limit 1;
  if not found then raise exception 'Add a verified payout destination before requesting payment'; end if;
  if p_amount_kobo is null or p_amount_kobo<v_settings.minimum_payout_kobo then raise exception 'Your payout request is below the current minimum'; end if;
  select coalesce(sum(amount_kobo),0) into v_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id;
  select coalesce(sum(amount_kobo),0) into v_paid from public.frnxup_monetization_payouts where page_id=p_page_id and status='paid';
  select coalesce(sum(amount_kobo),0) into v_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and status in ('under_review','approved','processing','requires_action');
  v_balance:=v_balance-v_paid-v_reserved;
  if p_amount_kobo>v_balance then raise exception 'The requested amount exceeds your available balance'; end if;
  if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active') or v_account.risk_status<>'clear' then
    v_auto:=false;
  else
    v_auto:=v_settings.automatic_payouts_enabled and v_settings.paystack_transfers_enabled and v_account.payout_trust_level='trusted';
  end if;
  insert into public.frnxup_monetization_payouts(page_id,owner_user_id,payout_method_id,amount_kobo,status,auto_approved)
  values(p_page_id,v_user,v_method.id,p_amount_kobo,case when v_auto then 'approved' else 'under_review' end,v_auto)
  returning id into v_id;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_user,'creator_payout_update','Creator payout request received',
    case when v_auto then 'Your payout request passed the trusted-creator checks and is being sent to the payment provider.' else 'Your payout request is awaiting Frnxup administrator review.' end,'page',p_page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'payout_requested','payout',v_id,jsonb_build_object('page_id',p_page_id,'amount_kobo',p_amount_kobo,'auto_approved',v_auto));
  return jsonb_build_object('ok',true,'payout_id',v_id,'status',case when v_auto then 'approved' else 'under_review' end,'auto_approved',v_auto);
end $$;
revoke all on function public.frnxup_monetization_request_payout(uuid,bigint) from public,anon;
grant execute on function public.frnxup_monetization_request_payout(uuid,bigint) to authenticated;

create or replace function public.frnxup_monetization_can_process_payout(p_payout_id uuid)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_p public.frnxup_monetization_payouts%rowtype; v_s public.frnxup_monetization_settings%rowtype;
begin
  if auth.uid() is null then return false; end if;
  select * into v_p from public.frnxup_monetization_payouts where id=p_payout_id;
  if not found or v_p.status<>'approved' then return false; end if;
  select * into v_s from public.frnxup_monetization_settings where id=true;
  if public.is_admin() then return true; end if;
  return v_p.owner_user_id=auth.uid() and v_p.auto_approved and v_s.automatic_payouts_enabled and v_s.paystack_transfers_enabled
    and exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=v_p.page_id and a.status='approved' and a.risk_status='clear' and a.payout_trust_level='trusted')
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=v_p.page_id and rf.status='active')
    and exists(select 1 from public.frnxup_monetization_payout_methods m where m.id=v_p.payout_method_id and m.verification_status='verified');
end $$;
revoke all on function public.frnxup_monetization_can_process_payout(uuid) from public,anon;
grant execute on function public.frnxup_monetization_can_process_payout(uuid) to authenticated;

create or replace function public.frnxup_monetization_admin_overview()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_apps jsonb; v_accounts jsonb; v_payouts jsonb; v_methods jsonb; v_periods jsonb; v_flags jsonb; v_settings jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select to_jsonb(s) into v_settings from public.frnxup_monetization_settings s where id=true;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_apps from (
    select jsonb_build_object('id',a.id,'page_id',a.page_id,'page_name',p.name,'owner_user_id',a.owner_user_id,'username',pr.username,'display_name',pr.display_name,
      'status',a.status,'application_note',a.application_note,'created_at',a.created_at,'review_note',a.review_note,
      'eligibility',public.frnxup_monetization_page_metrics(a.page_id)) x
    from public.frnxup_monetization_applications a join public.frnxup_pages p on p.id=a.page_id join public.profiles pr on pr.id=a.owner_user_id
    order by a.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_accounts from (
    select jsonb_build_object('page_id',a.page_id,'page_name',p.name,'owner_user_id',a.owner_user_id,'username',pr.username,'status',a.status,
      'payout_trust_level',a.payout_trust_level,'risk_status',a.risk_status,'approved_at',a.approved_at,'status_reason',a.status_reason,
      'active_flags',(select count(*) from public.frnxup_monetization_risk_flags f where f.page_id=a.page_id and f.status='active')) x
    from public.frnxup_monetization_accounts a join public.frnxup_pages p on p.id=a.page_id join public.profiles pr on pr.id=a.owner_user_id
    order by a.approved_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_payouts from (
    select jsonb_build_object('id',po.id,'page_id',po.page_id,'page_name',p.name,'owner_user_id',po.owner_user_id,'username',pr.username,'amount_kobo',po.amount_kobo,
      'status',po.status,'auto_approved',po.auto_approved,'created_at',po.created_at,'review_note',po.review_note,'provider_reference',po.provider_reference,
      'payout_method',jsonb_build_object('id',m.id,'account_name',m.account_name,'bank_name',m.bank_name,'masked_account',m.masked_account,'verification_status',m.verification_status)) x
    from public.frnxup_monetization_payouts po join public.frnxup_pages p on p.id=po.page_id join public.profiles pr on pr.id=po.owner_user_id
    join public.frnxup_monetization_payout_methods m on m.id=po.payout_method_id
    order by po.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_methods from (
    select jsonb_build_object('id',m.id,'page_id',m.page_id,'page_name',p.name,'owner_user_id',m.owner_user_id,'username',pr.username,
      'account_name',m.account_name,'bank_name',m.bank_name,'masked_account',m.masked_account,'verification_status',m.verification_status,
      'verification_note',m.verification_note,'created_at',m.created_at,'active',m.active) x
    from public.frnxup_monetization_payout_methods m
    join public.frnxup_pages p on p.id=m.page_id join public.profiles pr on pr.id=m.owner_user_id
    order by m.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_periods from (
    select jsonb_build_object('id',id,'period_start',period_start,'period_end',period_end,'net_ad_revenue_kobo',net_ad_revenue_kobo,
      'creator_pool_percent',creator_pool_percent,'creator_pool_kobo',creator_pool_kobo,'status',status,'reconciliation_note',reconciliation_note,'created_at',created_at) x
    from public.frnxup_monetization_revenue_periods order by period_start desc limit 24
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_flags from (
    select jsonb_build_object('id',f.id,'page_id',f.page_id,'page_name',p.name,'username',pr.username,'reason_code',f.reason_code,'severity',f.severity,'details',f.details,'status',f.status,'created_at',f.created_at) x
    from public.frnxup_monetization_risk_flags f join public.frnxup_pages p on p.id=f.page_id join public.profiles pr on pr.id=f.owner_user_id
    order by f.created_at desc limit 100
  ) q;
  return jsonb_build_object('settings',v_settings,'applications',v_apps,'accounts',v_accounts,'payout_methods',v_methods,'payouts',v_payouts,'revenue_periods',v_periods,'risk_flags',v_flags);
end $$;
revoke all on function public.frnxup_monetization_admin_overview() from public,anon;
grant execute on function public.frnxup_monetization_admin_overview() to authenticated;

create or replace function public.frnxup_monetization_admin_save_settings(
  p_program_enabled boolean,p_applications_open boolean,p_automatic_payouts_enabled boolean,p_paystack_transfers_enabled boolean,
  p_min_page_age_days integer,p_min_followers integer,p_min_qualified_views integer,p_min_public_posting_days integer,
  p_activity_window_days integer,p_min_viewer_account_age_days integer,p_minimum_payout_kobo bigint,p_creator_pool_percent numeric
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_min_page_age_days not between 30 and 730 or p_min_followers not between 0 and 10000000
     or p_min_qualified_views not between 0 and 100000000 or p_min_public_posting_days not between 0 and 90
     or p_activity_window_days not between 30 and 365 or p_min_viewer_account_age_days not between 0 and 365
     or p_minimum_payout_kobo<10000 or p_creator_pool_percent not between 0 and 90 then raise exception 'One or more monetization settings are outside the permitted range'; end if;
  if p_automatic_payouts_enabled and not p_paystack_transfers_enabled then raise exception 'Enable Paystack transfers before enabling automatic payouts'; end if;
  update public.frnxup_monetization_settings set program_enabled=p_program_enabled,applications_open=p_applications_open,
    automatic_payouts_enabled=p_automatic_payouts_enabled,paystack_transfers_enabled=p_paystack_transfers_enabled,
    min_page_age_days=p_min_page_age_days,min_followers=p_min_followers,min_qualified_views=p_min_qualified_views,
    min_public_posting_days=p_min_public_posting_days,activity_window_days=p_activity_window_days,
    min_viewer_account_age_days=p_min_viewer_account_age_days,minimum_payout_kobo=p_minimum_payout_kobo,
    creator_pool_percent=p_creator_pool_percent,updated_by=auth.uid(),updated_at=now() where id=true;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'settings_updated','settings',jsonb_build_object('program_enabled',p_program_enabled,'applications_open',p_applications_open,'automatic_payouts_enabled',p_automatic_payouts_enabled,'paystack_transfers_enabled',p_paystack_transfers_enabled));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_monetization_admin_save_settings(boolean,boolean,boolean,boolean,integer,integer,integer,integer,integer,integer,bigint,numeric) from public,anon;
grant execute on function public.frnxup_monetization_admin_save_settings(boolean,boolean,boolean,boolean,integer,integer,integer,integer,integer,integer,bigint,numeric) to authenticated;

create or replace function public.frnxup_monetization_admin_review_application(p_application_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare a public.frnxup_monetization_applications%rowtype; m jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into a from public.frnxup_monetization_applications where id=p_application_id for update;
  if not found then raise exception 'Monetization application not found'; end if;
  if a.status not in ('submitted','under_review') then raise exception 'This application has already been decided'; end if;
  if p_action='approve' then
    m:=public.frnxup_monetization_page_metrics(a.page_id);
    if not coalesce((m->>'eligible')::boolean,false) then raise exception 'The Page no longer meets every mandatory requirement'; end if;
    if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=a.page_id and status='active') then raise exception 'Resolve active authenticity flags before approval'; end if;
    update public.frnxup_monetization_applications set status='approved',review_note=left(coalesce(p_note,''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_application_id;
    insert into public.frnxup_monetization_accounts(page_id,owner_user_id,status,payout_trust_level,risk_status)
    values(a.page_id,a.owner_user_id,'approved','manual','clear')
    on conflict(page_id) do update set status='approved',payout_trust_level='manual',risk_status='clear',approved_at=now(),status_reason=null,updated_at=now();
  elsif p_action='review' then
    update public.frnxup_monetization_applications set status='under_review',review_note=left(coalesce(p_note,''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_application_id;
  elsif p_action='reject' then
    if nullif(trim(coalesce(p_note,'')),'') is null then raise exception 'Provide a reason when rejecting an application'; end if;
    update public.frnxup_monetization_applications set status='rejected',review_note=left(trim(p_note),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_application_id;
  else raise exception 'Unsupported application review action'; end if;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(a.owner_user_id,'monetization_status','Creator monetization update',
    case when p_action='approve' then 'Your Page has been approved for Frnxup monetization.'
      when p_action='reject' then 'Your monetization application was not approved. Review the feedback in Creator Monetization.'
      else 'Your monetization application is now under review.' end,'page',a.page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'application_'||p_action,'application',p_application_id,jsonb_build_object('page_id',a.page_id,'note',p_note));
  return jsonb_build_object('ok',true,'status',case when p_action='approve' then 'approved' when p_action='reject' then 'rejected' else 'under_review' end);
end $$;
revoke all on function public.frnxup_monetization_admin_review_application(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_application(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_set_creator(p_page_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_account public.frnxup_monetization_accounts%rowtype; v_status text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id for update;
  if not found then raise exception 'Approved monetization account not found'; end if;
  if p_action not in ('restrict','suspend','restore','terminate','trust','manual') then raise exception 'Unsupported creator action'; end if;
  if p_action='restore' then
    if not coalesce((public.frnxup_monetization_page_metrics(p_page_id)->>'eligible')::boolean,false) then raise exception 'Creator must meet current eligibility before restoration'; end if;
    if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active' and severity in ('high','critical')) then raise exception 'Resolve high-severity risk flags before restoration'; end if;
    v_status:='approved';
    update public.frnxup_monetization_accounts set status=v_status,status_reason=null,suspended_at=null,updated_at=now() where page_id=p_page_id;
  elsif p_action='restrict' then update public.frnxup_monetization_accounts set status='restricted',status_reason=left(coalesce(p_note,'Restricted by Frnxup review'),1000),updated_at=now() where page_id=p_page_id;
  elsif p_action='suspend' then update public.frnxup_monetization_accounts set status='suspended',suspended_at=now(),status_reason=left(coalesce(p_note,'Suspended by Frnxup review'),1000),updated_at=now() where page_id=p_page_id;
  elsif p_action='terminate' then update public.frnxup_monetization_accounts set status='terminated',status_reason=left(coalesce(p_note,'Removed from monetization'),1000),updated_at=now() where page_id=p_page_id;
  elsif p_action='trust' then
    if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active') then raise exception 'Resolve all active risk flags before marking a creator trusted'; end if;
    update public.frnxup_monetization_accounts set payout_trust_level='trusted',updated_at=now() where page_id=p_page_id;
  elsif p_action='manual' then update public.frnxup_monetization_accounts set payout_trust_level='manual',updated_at=now() where page_id=p_page_id;
  end if;
  if p_action in ('restrict','suspend','restore','terminate') then
    insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(v_account.owner_user_id,'monetization_status','Creator monetization status changed',
      case when p_action='restore' then 'Your creator monetization access has been restored.'
        when p_action='restrict' then 'Some creator monetization activities on your Page have been restricted. Review the notice from Frnxup.'
        when p_action='suspend' then 'Your creator monetization access has been suspended pending review.'
        else 'Your Page has been removed from the Frnxup monetization programme.' end,'page',p_page_id);
  end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'creator_'||p_action,'creator',p_page_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_monetization_admin_set_creator(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_set_creator(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_flag_risk(p_page_id uuid,p_reason_code text,p_severity text,p_details text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_owner uuid; v_id uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found then raise exception 'Page not found'; end if;
  if p_severity not in ('low','medium','high','critical') then raise exception 'Invalid risk severity'; end if;
  insert into public.frnxup_monetization_risk_flags(page_id,owner_user_id,reason_code,severity,details,created_by)
  values(p_page_id,v_owner,left(p_reason_code,60),p_severity,left(trim(p_details),2000),auth.uid()) returning id into v_id;
  update public.frnxup_monetization_accounts set risk_status=case when p_severity in ('high','critical') then 'high' else 'review' end,
    payout_trust_level='manual',updated_at=now() where page_id=p_page_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'risk_flag_added','risk_flag',v_id,jsonb_build_object('page_id',p_page_id,'reason_code',p_reason_code,'severity',p_severity));
  return jsonb_build_object('ok',true,'risk_flag_id',v_id);
end $$;
revoke all on function public.frnxup_monetization_admin_flag_risk(uuid,text,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_flag_risk(uuid,text,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_resolve_risk(p_flag_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_page uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('resolve','dismiss') then raise exception 'Unsupported risk action'; end if;
  update public.frnxup_monetization_risk_flags set status=case when p_action='resolve' then 'resolved' else 'dismissed' end,
    resolved_by=auth.uid(),resolved_at=now(),details=left(details||case when nullif(trim(coalesce(p_note,'')),'') is null then '' else E'\nAdmin note: '||trim(p_note) end,2000)
  where id=p_flag_id returning page_id into v_page;
  if not found then raise exception 'Risk flag not found'; end if;
  update public.frnxup_monetization_accounts a set risk_status=case
    when exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=v_page and f.status='active' and f.severity in ('high','critical')) then 'high'
    when exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=v_page and f.status='active') then 'review'
    else 'clear' end,
    payout_trust_level=case when exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=v_page and f.status='active') then 'manual' else a.payout_trust_level end,
    updated_at=now() where a.page_id=v_page;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'risk_flag_'||p_action,'risk_flag',p_flag_id,jsonb_build_object('page_id',v_page,'note',p_note));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_monetization_admin_resolve_risk(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_resolve_risk(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_verify_payout_method(p_method_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_owner uuid; v_page uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('verify','reject') then raise exception 'Unsupported payout destination action'; end if;
  update public.frnxup_monetization_payout_methods set verification_status=case when p_action='verify' then 'verified' else 'rejected' end,
    verification_note=left(coalesce(p_note,''),1000),verified_by=auth.uid(),verified_at=now(),updated_at=now()
  where id=p_method_id returning owner_user_id,page_id into v_owner,v_page;
  if not found then raise exception 'Payout destination not found'; end if;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_payout_destination','Payout destination reviewed',
    case when p_action='verify' then 'Your payout destination has been verified. You can request a payout when your available balance reaches the minimum.' else 'Your payout destination was not approved. Review the note in Creator Monetization and submit updated details.' end,'page',v_page);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_destination_'||p_action,'payout_method',p_method_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_monetization_admin_verify_payout_method(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_verify_payout_method(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_review_payout(p_payout_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_status text; v_owner uuid; v_page uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action='approve' then v_status:='approved';
  elsif p_action='reject' then
    if nullif(trim(coalesce(p_note,'')),'') is null then raise exception 'Provide a reason when rejecting a payout'; end if;
    v_status:='rejected';
  elsif p_action='retry' then v_status:='approved';
  elsif p_action='mark_paid' then
    if nullif(trim(coalesce(p_note,'')),'') is null then raise exception 'Provide a payment reference or reconciliation note'; end if;
    if not exists(select 1 from public.frnxup_monetization_payouts po join public.frnxup_monetization_payout_methods pm on pm.id=po.payout_method_id
      where po.id=p_payout_id and pm.verification_status='verified') then
      raise exception 'Verify the creator payout destination before recording a manual payment';
    end if;
    update public.frnxup_monetization_payouts set status='paid',provider_reference=coalesce(provider_reference,'MANUAL-'||replace(gen_random_uuid()::text,'-','')),
      review_note=left(p_note,2000),paid_by=auth.uid(),paid_at=now(),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now()
    where id=p_payout_id and status in ('approved','under_review','requires_action') returning owner_user_id,page_id into v_owner,v_page;
    if not found then raise exception 'Payout is not in a payable state'; end if;
    insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(v_owner,'creator_payout_update','Creator payout completed','Frnxup recorded your payout as paid. Review your payout history for the reference.','page',v_page);
    insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
      values(auth.uid(),'payout_mark_paid','payout',p_payout_id,jsonb_build_object('note',p_note,'manual',true));
    return jsonb_build_object('ok',true,'status','paid');
  else raise exception 'Unsupported payout action'; end if;
  update public.frnxup_monetization_payouts set status=v_status,review_note=left(coalesce(p_note,''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now()
  where id=p_payout_id and status in ('under_review','failed','requires_action') returning owner_user_id,page_id into v_owner,v_page;
  if not found then raise exception 'Payout is not awaiting review or retry'; end if;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_payout_update','Creator payout request updated',
    case when v_status='approved' then 'Your payout request has been approved.' else 'Your payout request was not approved. Review the payout note in Creator Monetization.' end,'page',v_page);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'payout_'||p_action,'payout',p_payout_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end $$;
revoke all on function public.frnxup_monetization_admin_review_payout(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_payout(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_adjust_earnings(p_page_id uuid,p_amount_kobo bigint,p_description text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_owner uuid; v_id uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_amount_kobo is null or p_amount_kobo=0 or p_amount_kobo not between -100000000000 and 100000000000 then raise exception 'Enter a valid non-zero adjustment amount'; end if;
  if char_length(trim(coalesce(p_description,'')))<5 then raise exception 'Provide an accounting reason for this adjustment'; end if;
  select owner_user_id into v_owner from public.frnxup_monetization_accounts where page_id=p_page_id;
  if not found then raise exception 'Approved creator account not found'; end if;
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,description,created_by)
  values(p_page_id,v_owner,case when p_amount_kobo>0 then 'adjustment' else 'reversal' end,p_amount_kobo,left(trim(p_description),500),auth.uid()) returning id into v_id;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_earnings_adjustment','Creator earnings updated','A Frnxup administrator posted an adjustment to your creator earnings. Review your Monetization earnings history.','page',p_page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'earnings_adjustment','earnings_ledger',v_id,jsonb_build_object('page_id',p_page_id,'amount_kobo',p_amount_kobo,'description',p_description));
  return jsonb_build_object('ok',true,'ledger_entry_id',v_id);
end $$;
revoke all on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text) to authenticated;

create or replace function public.frnxup_monetization_admin_create_revenue_period(p_start date,p_end date,p_net_ad_revenue_kobo bigint,p_note text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare s public.frnxup_monetization_settings%rowtype; v_id uuid; v_pool bigint;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_start is null or p_end is null or p_end<p_start or p_end>current_date then raise exception 'Choose a valid completed revenue period'; end if;
  if p_net_ad_revenue_kobo is null or p_net_ad_revenue_kobo<0 then raise exception 'Enter a reconciled non-negative net advertising revenue amount'; end if;
  if char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter the reconciliation source and accounting note'; end if;
  if exists(select 1 from public.frnxup_monetization_revenue_periods rp where rp.status<>'voided'
    and daterange(rp.period_start,rp.period_end,'[]') && daterange(p_start,p_end,'[]')) then
    raise exception 'This revenue period overlaps an existing monetization period';
  end if;
  select * into s from public.frnxup_monetization_settings where id=true;
  v_pool:=floor(p_net_ad_revenue_kobo*s.creator_pool_percent/100)::bigint;
  if v_pool<=0 then raise exception 'The configured creator pool is zero. Set a positive pool percentage and reconcile non-zero eligible ad revenue.'; end if;
  insert into public.frnxup_monetization_revenue_periods(period_start,period_end,net_ad_revenue_kobo,creator_pool_percent,creator_pool_kobo,reconciliation_note,created_by)
  values(p_start,p_end,p_net_ad_revenue_kobo,s.creator_pool_percent,v_pool,left(trim(p_note),2000),auth.uid()) returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'revenue_period_created','revenue_period',v_id,jsonb_build_object('net_ad_revenue_kobo',p_net_ad_revenue_kobo,'creator_pool_kobo',v_pool));
  return jsonb_build_object('ok',true,'period_id',v_id,'creator_pool_kobo',v_pool);
end $$;
revoke all on function public.frnxup_monetization_admin_create_revenue_period(date,date,bigint,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_create_revenue_period(date,date,bigint,text) to authenticated;

create or replace function public.frnxup_monetization_admin_finalize_revenue_period(p_period_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  r public.frnxup_monetization_revenue_periods%rowtype; s public.frnxup_monetization_settings%rowtype;
  v_total bigint:=0; v_creators integer:=0;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into r from public.frnxup_monetization_revenue_periods where id=p_period_id for update;
  if not found or r.status<>'draft' then raise exception 'Only a draft revenue period can be finalized'; end if;
  select * into s from public.frnxup_monetization_settings where id=true;
  select count(*) into v_total
  from public.frnxup_page_analytics_viewers v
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
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,period_id,entry_type,amount_kobo,qualified_views,description,created_by)
  select a.page_id,a.owner_user_id,r.id,'earning',floor(r.creator_pool_kobo*count(v.user_id)::numeric/v_total)::bigint,count(v.user_id),
    'Creator share of reconciled Creator Feeds net advertising revenue',auth.uid()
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
  group by a.page_id,a.owner_user_id
  having count(v.user_id)>0
  on conflict(period_id,page_id) where period_id is not null and entry_type='earning' do nothing;
  get diagnostics v_creators = row_count;
  if v_creators=0 then raise exception 'No approved creator qualified for this revenue period'; end if;
  update public.frnxup_monetization_revenue_periods set status='finalized',finalized_by=auth.uid(),finalized_at=now() where id=p_period_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'revenue_period_finalized','revenue_period',p_period_id,jsonb_build_object('qualified_view_days',v_total,'creator_count',v_creators,'creator_pool_kobo',r.creator_pool_kobo));
  return jsonb_build_object('ok',true,'creator_count',v_creators,'qualified_view_days',v_total,'creator_pool_kobo',r.creator_pool_kobo);
end $$;
revoke all on function public.frnxup_monetization_admin_finalize_revenue_period(uuid) from public,anon;
grant execute on function public.frnxup_monetization_admin_finalize_revenue_period(uuid) to authenticated;

-- Paystack webhook uses the service role, after verifying the provider signature.
create or replace function public.frnxup_monetization_record_transfer_event(p_reference text,p_event text,p_transfer_code text default null,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_status text; v_owner uuid; v_page uuid;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  if p_event='transfer.success' then v_status:='paid';
  elsif p_event in ('transfer.failed','transfer.reversed') then v_status:='failed';
  else return jsonb_build_object('ok',true,'ignored',true); end if;
  update public.frnxup_monetization_payouts set status=v_status,provider_transfer_code=coalesce(p_transfer_code,provider_transfer_code),
    review_note=left(coalesce(p_note,''),2000),paid_at=case when v_status='paid' then now() else null end,updated_at=now()
  where provider_reference=p_reference and (status in ('processing','requires_action','approved') or (p_event='transfer.reversed' and status='paid'))
  returning owner_user_id,page_id into v_owner,v_page;
  if not found then
    if exists(select 1 from public.frnxup_monetization_payouts where provider_reference=p_reference and status=v_status) then return jsonb_build_object('ok',true,'already_processed',true); end if;
    raise exception 'No matching creator payout transfer was found';
  end if;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_payout_update','Creator payout provider update',
    case when p_event='transfer.success' then 'Your creator payout was confirmed by the payment provider.' else 'Your creator payout failed or was reversed. The amount has been returned to your available creator balance after reconciliation.' end,'page',v_page);
  insert into public.frnxup_monetization_audit_log(action,entity_type,details)
  values('provider_'||p_event,'payout',jsonb_build_object('reference',p_reference,'status',v_status,'note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end $$;
revoke all on function public.frnxup_monetization_record_transfer_event(text,text,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_record_transfer_event(text,text,text,text) to service_role;

-- Make audit information available only through the admin overview RPC.
notify pgrst, 'reload schema';
commit;
