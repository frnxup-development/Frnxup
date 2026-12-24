-- FRNXUP MONETIZATION PHASE 7
-- USD creator payout engine, provider quotes, atomic reservations, treasury controls,
-- administrator review, settlement events and Phase 5 statement integration.
-- New payout records are stored separately from the retired NGN/Paystack payout path.
-- All provider routes and live payouts are OFF by default.

begin;

create table if not exists public.frnxup_monetization_payout_settings_v7 (
  id boolean primary key default true check (id),
  payouts_enabled boolean not null default false,
  automatic_dispatch_enabled boolean not null default false,
  minimum_payout_usd_cents bigint not null default 5000 check (minimum_payout_usd_cents between 100 and 100000000),
  maximum_payout_usd_cents bigint not null default 10000000 check (maximum_payout_usd_cents between 100 and 100000000000),
  platform_fee_basis_points integer not null default 0 check (platform_fee_basis_points between 0 and 2000),
  quote_ttl_seconds integer not null default 180 check (quote_ttl_seconds between 60 and 600),
  treasury_snapshot_ttl_minutes integer not null default 15 check (treasury_snapshot_ttl_minutes between 5 and 120),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_monetization_payout_settings_v7(id) values(true) on conflict(id) do nothing;

create table if not exists public.frnxup_monetization_payout_providers_v7 (
  provider_code text primary key check (provider_code in ('flutterwave','monnify','palmpay','paystack','opay')),
  display_name text not null,
  provider_status text not null default 'disabled' check (provider_status in ('disabled','sandbox','live_verified')),
  adapter_supported boolean not null default false,
  manual_review_required boolean not null default true,
  automatic_dispatch_enabled boolean not null default false,
  webhook_verified boolean not null default false,
  ip_allowlist_confirmed boolean not null default false,
  approval_reference text,
  last_tested_at timestamptz,
  notes text,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_monetization_payout_providers_v7
  (provider_code,display_name,adapter_supported,notes)
values
  ('flutterwave','Flutterwave',true,'Primary Phase 7 adapter. Requires live transfer approval, USD wallet funding, webhook secret and stable egress/IP allowlisting.'),
  ('monnify','Monnify / Moniepoint',false,'Provider route reserved for a separately verified local-currency adapter. Not enabled for USD-funded payouts.'),
  ('palmpay','PalmPay',false,'Provider route reserved for a separately verified disbursement adapter. Collection checkout does not activate payouts.'),
  ('paystack','Paystack',false,'Legacy Nigerian NGN payout path retained for history only; not the Phase 7 USD payout engine.'),
  ('opay','OPay',false,'Incoming checkout collection is not an outgoing creator payout rail; direct payout adapter not verified or implemented.')
on conflict(provider_code) do update set display_name=excluded.display_name,adapter_supported=excluded.adapter_supported;

create table if not exists public.frnxup_monetization_payout_routes_v7 (
  id uuid primary key default gen_random_uuid(),
  provider_code text not null references public.frnxup_monetization_payout_providers_v7(provider_code),
  destination_country_code text not null check (destination_country_code ~ '^[A-Z]{2}$'),
  destination_currency_code text not null check (destination_currency_code ~ '^[A-Z]{3}$'),
  destination_type text not null check (destination_type in ('bank','mobile_money','wallet')),
  route_label text not null,
  provider_route_code text,
  priority integer not null default 100,
  enabled boolean not null default false,
  min_destination_minor bigint not null default 1 check (min_destination_minor>0),
  max_destination_minor bigint,
  route_notes text,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  unique(provider_code,destination_country_code,destination_currency_code,destination_type),
  check (max_destination_minor is null or max_destination_minor>=min_destination_minor)
);

-- Flutterwave documentation lists these bank payout corridors. All are inserted disabled;
-- route activation still requires Frnxup's provider onboarding, account approval and testing.
insert into public.frnxup_monetization_payout_routes_v7
  (provider_code,destination_country_code,destination_currency_code,destination_type,route_label,route_notes)
values
  ('flutterwave','NG','NGN','bank','Nigeria · Naira bank account','Flutterwave supported bank payout corridor; requires USD debit wallet and approved FX quote.'),
  ('flutterwave','NG','USD','bank','Nigeria · USD domiciliary account','USD payout corridor must be validated for the specific bank and account.'),
  ('flutterwave','US','USD','bank','United States · USD bank account','US bank payout corridor.'),
  ('flutterwave','GB','GBP','bank','United Kingdom · GBP bank account','GBP bank payout corridor.'),
  ('flutterwave','GB','EUR','bank','United Kingdom · EUR bank account','Enable only if provider confirms the account''s actual SEPA/GBP route.'),
  ('flutterwave','GH','GHS','bank','Ghana · Cedi bank account','GHS bank payout corridor.'),
  ('flutterwave','KE','KES','bank','Kenya · Shilling bank account','KES bank payout corridor.'),
  ('flutterwave','UG','UGX','bank','Uganda · Shilling bank account','UGX bank payout corridor.'),
  ('flutterwave','TZ','TZS','bank','Tanzania · Shilling bank account','TZS bank payout corridor.'),
  ('flutterwave','ZA','ZAR','bank','South Africa · Rand bank account','ZAR bank payout corridor.'),
  ('flutterwave','CM','XAF','bank','Cameroon · Central African CFA bank account','XAF bank payout corridor.'),
  ('flutterwave','CI','XOF','bank','Côte d’Ivoire · West African CFA bank account','XOF bank payout corridor.'),
  ('flutterwave','SN','XOF','bank','Senegal · West African CFA bank account','XOF bank payout corridor.'),
  ('flutterwave','SL','SLL','bank','Sierra Leone · Leone bank account','Enable only after live corridor verification.'),
  ('flutterwave','RW','RWF','bank','Rwanda · Franc bank account','RWF bank payout corridor.'),
  ('flutterwave','ZM','ZMW','bank','Zambia · Kwacha bank account','ZMW bank payout corridor.'),
  ('flutterwave','MW','MWK','bank','Malawi · Kwacha bank account','MWK bank payout corridor.'),
  ('flutterwave','GH','GHS','mobile_money','Ghana · Mobile money','Requires supported mobile network code from provider directory.'),
  ('flutterwave','KE','KES','mobile_money','Kenya · M-Pesa','Requires M-Pesa network code and country-specific beneficiary details.'),
  ('flutterwave','UG','UGX','mobile_money','Uganda · Mobile money','Requires supported mobile network code from provider directory.'),
  ('flutterwave','CM','XAF','mobile_money','Cameroon · Mobile money','Requires supported mobile network code from provider directory.'),
  ('flutterwave','CI','XOF','mobile_money','Côte d’Ivoire · Mobile money','Requires supported mobile network code from provider directory.'),
  ('flutterwave','SN','XOF','mobile_money','Senegal · Mobile money','Requires supported mobile network code from provider directory.'),
  ('flutterwave','RW','RWF','mobile_money','Rwanda · Mobile money','Requires supported mobile network code from provider directory.'),
  ('flutterwave','ZM','ZMW','mobile_money','Zambia · Mobile money','Requires supported mobile network code from provider directory.')
on conflict(provider_code,destination_country_code,destination_currency_code,destination_type) do update
set route_label=excluded.route_label,route_notes=excluded.route_notes;

create table if not exists public.frnxup_monetization_payout_destinations_v7 (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  route_id uuid not null references public.frnxup_monetization_payout_routes_v7(id) on delete restrict,
  provider_code text not null references public.frnxup_monetization_payout_providers_v7(provider_code),
  provider_beneficiary_ref text not null,
  destination_country_code text not null,
  destination_currency_code text not null,
  destination_type text not null check (destination_type in ('bank','mobile_money','wallet')),
  beneficiary_name text not null,
  institution_name text,
  masked_account text not null,
  provider_bank_code text,
  provider_branch_code text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  verification_note text,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  active boolean not null default true,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(provider_code,provider_beneficiary_ref)
);
create index if not exists frnxup_payout_destinations_v7_owner_idx
  on public.frnxup_monetization_payout_destinations_v7(page_id,owner_user_id,active,created_at desc);
create unique index if not exists frnxup_payout_destinations_v7_one_default_idx
  on public.frnxup_monetization_payout_destinations_v7(page_id,destination_currency_code)
  where active and is_default;

create table if not exists public.frnxup_monetization_payout_quotes_v7 (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  destination_id uuid not null references public.frnxup_monetization_payout_destinations_v7(id) on delete restrict,
  route_id uuid not null references public.frnxup_monetization_payout_routes_v7(id) on delete restrict,
  provider_code text not null,
  source_currency_code text not null default 'USD' check (source_currency_code='USD'),
  requested_usd_cents bigint not null check (requested_usd_cents>0),
  source_debit_usd_cents bigint not null check (source_debit_usd_cents>0),
  destination_currency_code text not null,
  destination_amount_minor bigint not null check (destination_amount_minor>0),
  destination_minor_digits smallint not null check (destination_minor_digits between 0 and 3),
  fx_rate numeric(24,12) not null check (fx_rate>0),
  provider_fee_currency_code text not null,
  provider_fee_minor bigint not null default 0 check (provider_fee_minor>=0),
  provider_fee_usd_cents bigint not null default 0 check (provider_fee_usd_cents>=0),
  frnxup_fee_usd_cents bigint not null default 0 check (frnxup_fee_usd_cents>=0),
  provider_quote_reference text,
  quote_payload jsonb not null default '{}'::jsonb,
  status text not null default 'quoted' check (status in ('quoted','used','expired','cancelled')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  check (source_debit_usd_cents<=requested_usd_cents),
  check (expires_at>created_at)
);
create index if not exists frnxup_payout_quotes_v7_owner_idx
  on public.frnxup_monetization_payout_quotes_v7(page_id,owner_user_id,created_at desc);

create table if not exists public.frnxup_monetization_payouts_v7 (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  destination_id uuid not null references public.frnxup_monetization_payout_destinations_v7(id) on delete restrict,
  quote_id uuid not null unique references public.frnxup_monetization_payout_quotes_v7(id) on delete restrict,
  provider_code text not null,
  payout_reference text not null unique,
  idempotency_key uuid not null,
  source_currency_code text not null default 'USD' check (source_currency_code='USD'),
  requested_usd_cents bigint not null check (requested_usd_cents>0),
  source_debit_usd_cents bigint not null check (source_debit_usd_cents>0),
  actual_source_debit_usd_cents bigint check (actual_source_debit_usd_cents>0),
  creator_debit_usd_cents bigint check (creator_debit_usd_cents>0),
  actual_fx_rate numeric(24,12) check (actual_fx_rate>0),
  actual_provider_fee_minor bigint check (actual_provider_fee_minor>=0),
  destination_currency_code text not null,
  destination_amount_minor bigint not null check (destination_amount_minor>0),
  destination_minor_digits smallint not null check (destination_minor_digits between 0 and 3),
  fx_rate numeric(24,12) not null check (fx_rate>0),
  provider_fee_currency_code text not null,
  provider_fee_minor bigint not null default 0 check (provider_fee_minor>=0),
  provider_fee_usd_cents bigint not null default 0 check (provider_fee_usd_cents>=0),
  frnxup_fee_usd_cents bigint not null default 0 check (frnxup_fee_usd_cents>=0),
  status text not null default 'under_review' check (status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action','paid','failed','reversed','cancelled','rejected')),
  auto_approved boolean not null default false,
  provider_transfer_id text,
  provider_transfer_status text,
  provider_reference text,
  provider_message text,
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  dispatched_at timestamptz,
  settled_at timestamptz,
  failed_at timestamptz,
  reversed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_user_id,page_id,idempotency_key)
);
create index if not exists frnxup_payouts_v7_owner_idx on public.frnxup_monetization_payouts_v7(page_id,owner_user_id,created_at desc);
create index if not exists frnxup_payouts_v7_queue_idx on public.frnxup_monetization_payouts_v7(status,created_at);
create index if not exists frnxup_payouts_v7_provider_idx on public.frnxup_monetization_payouts_v7(provider_code,status,created_at);

create table if not exists public.frnxup_monetization_payout_events_v7 (
  id uuid primary key default gen_random_uuid(),
  payout_id uuid not null references public.frnxup_monetization_payouts_v7(id) on delete restrict,
  event_key text not null,
  event_type text not null,
  old_status text,
  new_status text,
  actor_user_id uuid references public.profiles(id),
  provider_event_reference text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(payout_id,event_key)
);
create index if not exists frnxup_payout_events_v7_payout_idx on public.frnxup_monetization_payout_events_v7(payout_id,created_at);

create table if not exists public.frnxup_monetization_treasury_snapshots_v7 (
  id uuid primary key default gen_random_uuid(),
  provider_code text not null references public.frnxup_monetization_payout_providers_v7(provider_code),
  wallet_currency_code text not null default 'USD' check (wallet_currency_code='USD'),
  provider_available_raw numeric(28,8),
  provider_ledger_raw numeric(28,8),
  provider_response jsonb not null default '{}'::jsonb,
  verified_available_usd_cents bigint check (verified_available_usd_cents>=0),
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  reconciliation_note text,
  synced_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists frnxup_treasury_v7_provider_idx on public.frnxup_monetization_treasury_snapshots_v7(provider_code,created_at desc);

alter table public.frnxup_monetization_payout_settings_v7 enable row level security;
alter table public.frnxup_monetization_payout_providers_v7 enable row level security;
alter table public.frnxup_monetization_payout_routes_v7 enable row level security;
alter table public.frnxup_monetization_payout_destinations_v7 enable row level security;
alter table public.frnxup_monetization_payout_quotes_v7 enable row level security;
alter table public.frnxup_monetization_payouts_v7 enable row level security;
alter table public.frnxup_monetization_payout_events_v7 enable row level security;
alter table public.frnxup_monetization_treasury_snapshots_v7 enable row level security;
revoke all on public.frnxup_monetization_payout_settings_v7,public.frnxup_monetization_payout_providers_v7,
  public.frnxup_monetization_payout_routes_v7,public.frnxup_monetization_payout_destinations_v7,
  public.frnxup_monetization_payout_quotes_v7,public.frnxup_monetization_payouts_v7,
  public.frnxup_monetization_payout_events_v7,public.frnxup_monetization_treasury_snapshots_v7 from anon,authenticated;

create or replace function public.frnxup_monetization_creator_payout_center_v7(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_balance bigint:=0; v_old_paid bigint:=0; v_old_reserved bigint:=0;
  v_new_paid bigint:=0; v_new_reserved bigint:=0; v_held bigint:=0; v_available bigint:=0;
  v_destinations jsonb:='[]'::jsonb; v_routes jsonb:='[]'::jsonb; v_payouts jsonb:='[]'::jsonb;
  v_account public.frnxup_monetization_accounts%rowtype; v_settings public.frnxup_monetization_payout_settings_v7%rowtype;
  v_integrity jsonb:='{}'::jsonb; v_pending integer:=0;
begin
  if v_user is null then raise exception 'Sign in to access the Creator Withdrawal Centre'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user;
  select * into v_settings from public.frnxup_monetization_payout_settings_v7 where id=true;
  select coalesce(sum(amount_usd_cents),0) into v_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and owner_user_id=v_user and currency_code='USD';
  select coalesce(sum(amount_kobo),0) into v_old_paid from public.frnxup_monetization_payouts where page_id=p_page_id and owner_user_id=v_user and currency_code='USD' and status='paid';
  select coalesce(sum(amount_kobo),0) into v_old_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and owner_user_id=v_user and currency_code='USD' and status in ('under_review','approved','processing','requires_action');
  select coalesce(sum(coalesce(creator_debit_usd_cents,source_debit_usd_cents)),0) into v_new_paid from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and owner_user_id=v_user and status='paid';
  select coalesce(sum(requested_usd_cents),0) into v_new_reserved from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and owner_user_id=v_user and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action');
  select coalesce(sum(amount_usd_cents),0) into v_held from public.frnxup_monetization_integrity_holds where page_id=p_page_id and status='active';
  v_available:=greatest(0,v_balance-v_old_paid-v_old_reserved-v_new_paid-v_new_reserved-v_held);
  select count(*) into v_pending from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action');
  select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'provider',d.provider_code,'country_code',d.destination_country_code,
    'currency_code',d.destination_currency_code,'destination_type',d.destination_type,'beneficiary_name',d.beneficiary_name,
    'institution_name',d.institution_name,'masked_account',d.masked_account,'verification_status',d.verification_status,
    'verification_note',d.verification_note,'active',d.active,'is_default',d.is_default,'created_at',d.created_at)
    order by d.is_default desc,d.created_at desc),'[]'::jsonb)
  into v_destinations from public.frnxup_monetization_payout_destinations_v7 d
  where d.page_id=p_page_id and d.owner_user_id=v_user and d.active=true;
  select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'provider',r.provider_code,'country_code',r.destination_country_code,
    'currency_code',r.destination_currency_code,'destination_type',r.destination_type,'label',r.route_label,
    'priority',r.priority,'enabled',r.enabled,'notes',r.route_notes)
    order by r.priority,r.route_label),'[]'::jsonb)
  into v_routes from public.frnxup_monetization_payout_routes_v7 r
  join public.frnxup_monetization_payout_providers_v7 p on p.provider_code=r.provider_code
  where r.enabled=true and p.provider_status='live_verified' and p.adapter_supported=true;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'reference',p.payout_reference,'requested_usd_cents',p.requested_usd_cents,
    'source_debit_usd_cents',p.source_debit_usd_cents,'actual_source_debit_usd_cents',p.actual_source_debit_usd_cents,'creator_debit_usd_cents',p.creator_debit_usd_cents,'provider_transfer_id',p.provider_transfer_id,'provider_transfer_status',p.provider_transfer_status,'actual_fx_rate',p.actual_fx_rate,'actual_provider_fee_minor',p.actual_provider_fee_minor,'destination_currency_code',p.destination_currency_code,
    'destination_amount_minor',p.destination_amount_minor,'destination_minor_digits',p.destination_minor_digits,
    'status',p.status,'provider',p.provider_code,'created_at',p.created_at,'settled_at',p.settled_at,'review_note',p.review_note,
    'fx_rate',p.fx_rate,'provider_fee_minor',p.provider_fee_minor,'provider_fee_currency_code',p.provider_fee_currency_code,
    'provider_fee_usd_cents',p.provider_fee_usd_cents,'frnxup_fee_usd_cents',p.frnxup_fee_usd_cents,
    'masked_account',d.masked_account,'institution_name',d.institution_name,'beneficiary_name',d.beneficiary_name,'payout_reference',p.payout_reference)
    order by p.created_at desc),'[]'::jsonb)
  into v_payouts from (select * from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and owner_user_id=v_user order by created_at desc limit 50) p
  join public.frnxup_monetization_payout_destinations_v7 d on d.id=p.destination_id;
  select jsonb_build_object('held_usd_cents',v_held,
    'active_risk_flags',(select count(*) from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active'),
    'risk_status',coalesce(v_account.risk_status,'unknown'),
    'integrity_case_status',(select c.status from public.frnxup_monetization_integrity_cases c where c.page_id=p_page_id and c.status in ('open','in_review','awaiting_creator','confirmed_violation') order by c.created_at desc limit 1))
  into v_integrity;
  return jsonb_build_object('ok',true,'page_id',p_page_id,'currency_code','USD','available_usd_cents',v_available,
    'lifetime_earned_usd_cents',v_balance,'paid_usd_cents',v_old_paid+v_new_paid,
    'reserved_usd_cents',v_old_reserved+v_new_reserved,'held_usd_cents',v_held,
    'minimum_payout_usd_cents',v_settings.minimum_payout_usd_cents,'maximum_payout_usd_cents',v_settings.maximum_payout_usd_cents,
    'payouts_enabled',v_settings.payouts_enabled,'automatic_dispatch_enabled',v_settings.automatic_dispatch_enabled,
    'manual_review_required',true,'creator_status',coalesce(v_account.status,'not_approved'),
    'destinations',v_destinations,'routes',v_routes,'payouts',v_payouts,'pending_count',v_pending,'integrity',v_integrity,
    'note',case when not v_settings.payouts_enabled then 'Creator payouts have not been enabled by Frnxup finance.'
      when v_held>0 then 'Active integrity holds currently block withdrawals.'
      else 'Your creator earnings remain denominated in USD. A provider quote is required for each request.' end);
end;
$$;
revoke all on function public.frnxup_monetization_creator_payout_center_v7(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_payout_center_v7(uuid) to authenticated;

create or replace function public.frnxup_monetization_creator_request_payout_v7(p_page_id uuid,p_quote_id uuid,p_idempotency_key uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_account public.frnxup_monetization_accounts%rowtype;
  v_settings public.frnxup_monetization_payout_settings_v7%rowtype; v_quote public.frnxup_monetization_payout_quotes_v7%rowtype;
  v_destination public.frnxup_monetization_payout_destinations_v7%rowtype; v_provider public.frnxup_monetization_payout_providers_v7%rowtype;
  v_route public.frnxup_monetization_payout_routes_v7%rowtype; v_balance bigint:=0; v_held bigint:=0;
  v_old_paid bigint:=0; v_old_reserved bigint:=0; v_new_paid bigint:=0; v_new_reserved bigint:=0;
  v_id uuid; v_auto boolean:=false; v_reference text; v_existing_status text; v_auth_time bigint;
  v_treasury public.frnxup_monetization_treasury_snapshots_v7%rowtype; v_committed bigint:=0;
begin
  if v_user is null then raise exception 'Sign in to request a creator payout'; end if;
  v_auth_time:=nullif(auth.jwt()->>'auth_time','')::bigint;
  if v_auth_time is null or to_timestamp(v_auth_time)<now()-interval '30 minutes' then
    raise exception 'For payout security, sign out and sign in again before submitting a withdrawal request';
  end if;
  if p_idempotency_key is null then raise exception 'A unique request key is required'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  perform pg_advisory_xact_lock(hashtextextended('frnxup-payout-v7:'||p_page_id::text,0));
  select * into v_settings from public.frnxup_monetization_payout_settings_v7 where id=true;
  if not v_settings.payouts_enabled then raise exception 'Creator withdrawals are not enabled by Frnxup yet'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user and status='approved' for update;
  if not found then raise exception 'Only approved monetized creators can request withdrawals'; end if;
  if coalesce(v_account.risk_status,'unknown')<>'clear' or exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active') then raise exception 'An active creator integrity or risk review blocks withdrawals'; end if;
  select coalesce(sum(amount_usd_cents),0) into v_held from public.frnxup_monetization_integrity_holds where page_id=p_page_id and status='active';
  if v_held>0 then raise exception 'An active integrity hold blocks withdrawals until Frnxup completes its review'; end if;
  select * into v_quote from public.frnxup_monetization_payout_quotes_v7 where id=p_quote_id and page_id=p_page_id and owner_user_id=v_user and status='quoted' for update;
  if not found or v_quote.expires_at<=now() then raise exception 'Your payout quote is missing or expired. Request a fresh quote'; end if;
  select * into v_destination from public.frnxup_monetization_payout_destinations_v7 where id=v_quote.destination_id and page_id=p_page_id and owner_user_id=v_user and active=true and verification_status='verified';
  if not found then raise exception 'The selected payout destination is not active and verified'; end if;
  select * into v_route from public.frnxup_monetization_payout_routes_v7 where id=v_quote.route_id and enabled=true;
  if not found then raise exception 'The selected payout corridor is not enabled'; end if;
  select * into v_provider from public.frnxup_monetization_payout_providers_v7 where provider_code=v_quote.provider_code and provider_status='live_verified' and adapter_supported=true;
  if not found then raise exception 'The payout provider has not completed live verification'; end if;
  select coalesce(sum(amount_usd_cents),0) into v_balance from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and owner_user_id=v_user and currency_code='USD';
  select coalesce(sum(amount_kobo),0) into v_old_paid from public.frnxup_monetization_payouts where page_id=p_page_id and owner_user_id=v_user and currency_code='USD' and status='paid';
  select coalesce(sum(amount_kobo),0) into v_old_reserved from public.frnxup_monetization_payouts where page_id=p_page_id and owner_user_id=v_user and currency_code='USD' and status in ('under_review','approved','processing','requires_action');
  select coalesce(sum(coalesce(creator_debit_usd_cents,source_debit_usd_cents)),0) into v_new_paid from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and owner_user_id=v_user and status='paid';
  select coalesce(sum(requested_usd_cents),0) into v_new_reserved from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and owner_user_id=v_user and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action');
  if v_quote.requested_usd_cents<v_settings.minimum_payout_usd_cents then raise exception 'This payout is below Frnxup’s minimum withdrawal amount'; end if;
  if v_quote.requested_usd_cents>v_settings.maximum_payout_usd_cents then raise exception 'This payout exceeds Frnxup’s current withdrawal limit'; end if;
  if v_quote.requested_usd_cents>greatest(0,v_balance-v_old_paid-v_old_reserved-v_new_paid-v_new_reserved) then raise exception 'The requested payout exceeds your available USD balance'; end if;
  select * into v_treasury from public.frnxup_monetization_treasury_snapshots_v7 where provider_code=v_provider.provider_code and verified_at is not null order by verified_at desc limit 1;
  if v_settings.automatic_dispatch_enabled and v_provider.automatic_dispatch_enabled and not v_provider.manual_review_required
     and v_account.payout_trust_level='trusted' and v_treasury.id is not null
     and v_treasury.verified_at>now()-make_interval(mins=>v_settings.treasury_snapshot_ttl_minutes) then
    select coalesce(sum(requested_usd_cents),0) into v_committed from public.frnxup_monetization_payouts_v7
      where provider_code=v_provider.provider_code and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action');
    v_auto:=v_treasury.verified_available_usd_cents-v_committed>=v_quote.requested_usd_cents
      and not exists(select 1 from public.frnxup_monetization_integrity_holds where page_id=p_page_id and status='active');
  end if;
  v_reference:='FRX7-'||upper(replace(gen_random_uuid()::text,'-',''));
  insert into public.frnxup_monetization_payouts_v7(page_id,owner_user_id,destination_id,quote_id,provider_code,payout_reference,idempotency_key,
    requested_usd_cents,source_debit_usd_cents,destination_currency_code,destination_amount_minor,destination_minor_digits,fx_rate,
    provider_fee_currency_code,provider_fee_minor,provider_fee_usd_cents,frnxup_fee_usd_cents,status,auto_approved)
  values(p_page_id,v_user,v_destination.id,v_quote.id,v_quote.provider_code,v_reference,p_idempotency_key,
    v_quote.requested_usd_cents,v_quote.source_debit_usd_cents,v_quote.destination_currency_code,v_quote.destination_amount_minor,
    v_quote.destination_minor_digits,v_quote.fx_rate,v_quote.provider_fee_currency_code,v_quote.provider_fee_minor,
    v_quote.provider_fee_usd_cents,v_quote.frnxup_fee_usd_cents,case when v_auto then 'approved' else 'under_review' end,v_auto)
  returning id into v_id;
  update public.frnxup_monetization_payout_quotes_v7 set status='used',used_at=now() where id=v_quote.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,actor_user_id,details)
  values(v_id,'created','creator_request',null,case when v_auto then 'approved' else 'under_review' end,v_user,
    jsonb_build_object('provider',v_quote.provider_code,'source_usd_cents',v_quote.source_debit_usd_cents,'destination_currency',v_quote.destination_currency_code,'destination_minor',v_quote.destination_amount_minor));
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'creator_payout_v7_requested','creator_payout_v7',v_id,jsonb_build_object('page_id',p_page_id,'reference',v_reference,'source_usd_cents',v_quote.source_debit_usd_cents,'auto_approved',v_auto));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_user,'creator_payout_v7','Creator withdrawal request received',case when v_auto then 'Your withdrawal passed automatic eligibility checks and is queued for dispatch.' else 'Your withdrawal request is awaiting Frnxup review.' end,'page',p_page_id);
  return jsonb_build_object('ok',true,'payout_id',v_id,'reference',v_reference,'status',case when v_auto then 'approved' else 'under_review' end,'auto_approved',v_auto,
    'source_debit_usd_cents',v_quote.source_debit_usd_cents,'destination_currency_code',v_quote.destination_currency_code,'destination_amount_minor',v_quote.destination_amount_minor);
exception when unique_violation then
  select id,payout_reference,status into v_id,v_reference,v_existing_status from public.frnxup_monetization_payouts_v7 where page_id=p_page_id and owner_user_id=v_user and idempotency_key=p_idempotency_key;
  if v_id is null then raise; end if;
  return jsonb_build_object('ok',true,'already_submitted',true,'payout_id',v_id,'reference',v_reference,'status',v_existing_status);
end;
$$;
revoke all on function public.frnxup_monetization_creator_request_payout_v7(uuid,uuid,uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_request_payout_v7(uuid,uuid,uuid) to authenticated;

create or replace function public.frnxup_monetization_creator_cancel_payout_v7(p_payout_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to cancel a payout request'; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id and owner_user_id=auth.uid() for update;
  if not found or not (v_p.status in ('under_review','on_hold') or (v_p.status='requires_action' and v_p.provider_transfer_id is null and v_p.provider_transfer_status='PRECHECK_BLOCKED_NO_TRANSFER')) then raise exception 'Only a request that has not been sent to a provider can be cancelled'; end if;
  update public.frnxup_monetization_payouts_v7 set status='cancelled',updated_at=now() where id=v_p.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,actor_user_id)
  values(v_p.id,'creator-cancel','creator_cancel',v_p.status,'cancelled',auth.uid()) on conflict do nothing;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'creator_payout_v7_cancelled','creator_payout_v7',v_p.id,jsonb_build_object('reference',v_p.payout_reference));
  return jsonb_build_object('ok',true,'status','cancelled');
end;
$$;
revoke all on function public.frnxup_monetization_creator_cancel_payout_v7(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_cancel_payout_v7(uuid) to authenticated;

create or replace function public.frnxup_monetization_admin_payout_operations_v7()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_settings jsonb; v_providers jsonb; v_routes jsonb; v_queue jsonb; v_totals jsonb; v_treasury jsonb; v_destinations jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select to_jsonb(s) into v_settings from public.frnxup_monetization_payout_settings_v7 s where id=true;
  select coalesce(jsonb_agg(to_jsonb(p) order by p.provider_code),'[]'::jsonb) into v_providers from public.frnxup_monetization_payout_providers_v7 p;
  select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'provider',r.provider_code,'country_code',r.destination_country_code,
    'currency_code',r.destination_currency_code,'destination_type',r.destination_type,'label',r.route_label,'route_code',r.provider_route_code,
    'priority',r.priority,'enabled',r.enabled,'notes',r.route_notes) order by r.priority,r.route_label),'[]'::jsonb) into v_routes
  from public.frnxup_monetization_payout_routes_v7 r;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'page_id',p.page_id,'page_name',pg.name,'owner_user_id',p.owner_user_id,
    'username',pr.username,'reference',p.payout_reference,'provider',p.provider_code,'requested_usd_cents',p.requested_usd_cents,
    'source_debit_usd_cents',p.source_debit_usd_cents,'actual_source_debit_usd_cents',p.actual_source_debit_usd_cents,'creator_debit_usd_cents',p.creator_debit_usd_cents,'provider_transfer_id',p.provider_transfer_id,'provider_transfer_status',p.provider_transfer_status,'actual_fx_rate',p.actual_fx_rate,'actual_provider_fee_minor',p.actual_provider_fee_minor,'destination_currency_code',p.destination_currency_code,
    'destination_amount_minor',p.destination_amount_minor,'destination_minor_digits',p.destination_minor_digits,
    'provider_fee_usd_cents',p.provider_fee_usd_cents,'frnxup_fee_usd_cents',p.frnxup_fee_usd_cents,'fx_rate',p.fx_rate,
    'status',p.status,'auto_approved',p.auto_approved,'created_at',p.created_at,'review_note',p.review_note,'provider_transfer_id',p.provider_transfer_id,
    'destination',jsonb_build_object('beneficiary_name',d.beneficiary_name,'institution_name',d.institution_name,'masked_account',d.masked_account,
      'country_code',d.destination_country_code,'currency_code',d.destination_currency_code,'type',d.destination_type)) order by p.created_at),'[]'::jsonb)
  into v_queue from (select * from public.frnxup_monetization_payouts_v7 order by created_at desc limit 200) p
  join public.frnxup_pages pg on pg.id=p.page_id join public.profiles pr on pr.id=p.owner_user_id
  join public.frnxup_monetization_payout_destinations_v7 d on d.id=p.destination_id;
  select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'page_id',d.page_id,'page_name',pg.name,'owner_user_id',d.owner_user_id,
    'username',pr.username,'provider',d.provider_code,'country_code',d.destination_country_code,'currency_code',d.destination_currency_code,
    'destination_type',d.destination_type,'beneficiary_name',d.beneficiary_name,'institution_name',d.institution_name,'masked_account',d.masked_account,
    'verification_status',d.verification_status,'verification_note',d.verification_note,'active',d.active,'created_at',d.created_at)
    order by d.created_at desc),'[]'::jsonb) into v_destinations
  from (select * from public.frnxup_monetization_payout_destinations_v7 where verification_status='pending' or active=false order by created_at desc limit 200) d
  join public.frnxup_pages pg on pg.id=d.page_id join public.profiles pr on pr.id=d.owner_user_id;
  select jsonb_build_object('requests',count(*),'pending',count(*) filter(where status in ('under_review','on_hold')),
    'processing',count(*) filter(where status in ('approved','processing','awaiting_confirmation','requires_action')),
    'paid_usd_cents',coalesce(sum(coalesce(creator_debit_usd_cents,source_debit_usd_cents)) filter(where status='paid'),0),
    'reserved_usd_cents',coalesce(sum(requested_usd_cents) filter(where status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action')),0),
    'failed',count(*) filter(where status='failed'),'reversed',count(*) filter(where status='reversed'))
  into v_totals from public.frnxup_monetization_payouts_v7;
  select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'provider',t.provider_code,'currency',t.wallet_currency_code,
    'provider_available_raw',t.provider_available_raw,'provider_ledger_raw',t.provider_ledger_raw,
    'verified_available_usd_cents',t.verified_available_usd_cents,'verified_at',t.verified_at,
    'reconciliation_note',t.reconciliation_note,'created_at',t.created_at) order by t.created_at desc),'[]'::jsonb)
  into v_treasury from (select * from public.frnxup_monetization_treasury_snapshots_v7 order by created_at desc limit 30) t;
  return jsonb_build_object('ok',true,'settings',v_settings,'providers',v_providers,'routes',v_routes,'queue',v_queue,'destinations',v_destinations,'totals',v_totals,'treasury',v_treasury);
end;
$$;
revoke all on function public.frnxup_monetization_admin_payout_operations_v7() from public,anon;
grant execute on function public.frnxup_monetization_admin_payout_operations_v7() to authenticated;

create or replace function public.frnxup_monetization_admin_configure_provider_v7(
  p_provider_code text,p_provider_status text,p_manual_review_required boolean default true,
  p_automatic_dispatch_enabled boolean default false,p_webhook_verified boolean default false,
  p_ip_allowlist_confirmed boolean default false,p_approval_reference text default null,p_notes text default null
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_provider public.frnxup_monetization_payout_providers_v7%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_provider_status not in ('disabled','sandbox','live_verified') then raise exception 'Invalid provider status'; end if;
  select * into v_provider from public.frnxup_monetization_payout_providers_v7 where provider_code=p_provider_code for update;
  if not found then raise exception 'Payout provider not found'; end if;
  if p_provider_status='live_verified' then
    if not v_provider.adapter_supported then raise exception 'This payout provider adapter is not implemented in this release'; end if;
    if not p_webhook_verified or not p_ip_allowlist_confirmed then raise exception 'Confirm the live webhook secret and stable server egress/IP allowlisting before marking the provider live'; end if;
    if char_length(trim(coalesce(p_approval_reference,'')))<5 then raise exception 'Enter the provider payout approval or test-transfer reference'; end if;
  end if;
  update public.frnxup_monetization_payout_providers_v7 set provider_status=p_provider_status,
    manual_review_required=coalesce(p_manual_review_required,true),automatic_dispatch_enabled=coalesce(p_automatic_dispatch_enabled,false),
    webhook_verified=coalesce(p_webhook_verified,false),ip_allowlist_confirmed=coalesce(p_ip_allowlist_confirmed,false),
    approval_reference=left(trim(coalesce(p_approval_reference,'')),250),notes=left(coalesce(p_notes,''),1200),
    last_tested_at=case when p_provider_status='live_verified' then now() else last_tested_at end,
    updated_by=auth.uid(),updated_at=now() where provider_code=p_provider_code;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'payout_provider_configured','payout_provider_v7',jsonb_build_object('provider',p_provider_code,'status',p_provider_status,
    'manual_review_required',p_manual_review_required,'automatic_dispatch_enabled',p_automatic_dispatch_enabled,'webhook_verified',p_webhook_verified,
    'ip_allowlist_confirmed',p_ip_allowlist_confirmed,'approval_reference',p_approval_reference));
  return jsonb_build_object('ok',true,'provider',p_provider_code,'status',p_provider_status);
end;
$$;
revoke all on function public.frnxup_monetization_admin_configure_provider_v7(text,text,boolean,boolean,boolean,boolean,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_configure_provider_v7(text,text,boolean,boolean,boolean,boolean,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_configure_route_v7(p_route_id uuid,p_enabled boolean,p_priority integer default 100,p_provider_route_code text default null,p_notes text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare r public.frnxup_monetization_payout_routes_v7%rowtype; p public.frnxup_monetization_payout_providers_v7%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into r from public.frnxup_monetization_payout_routes_v7 where id=p_route_id for update;
  if not found then raise exception 'Payout route not found'; end if;
  select * into p from public.frnxup_monetization_payout_providers_v7 where provider_code=r.provider_code;
  if p_enabled and (p.provider_status<>'live_verified' or not p.adapter_supported or not p.webhook_verified or not p.ip_allowlist_confirmed) then
    raise exception 'Provider must be live verified, webhook verified, IP allowlisted and backed by an active adapter before this route can be enabled';
  end if;
  if p_enabled and r.destination_type<>'bank' then
    raise exception 'This Phase 7 release only dispatches verified bank-account routes. Mobile-money disbursement requires a separately tested adapter.';
  end if;
  update public.frnxup_monetization_payout_routes_v7 set enabled=p_enabled,priority=greatest(1,least(coalesce(p_priority,100),10000)),
    provider_route_code=case when p_provider_route_code is null then provider_route_code else left(trim(p_provider_route_code),80) end,
    route_notes=case when p_notes is null then route_notes else left(trim(p_notes),1000) end,
    updated_by=auth.uid(),updated_at=now() where id=p_route_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_route_configured','payout_route_v7',p_route_id,jsonb_build_object('provider',r.provider_code,'enabled',p_enabled,'country',r.destination_country_code,'currency',r.destination_currency_code,'type',r.destination_type));
  return jsonb_build_object('ok',true,'route_id',p_route_id,'enabled',p_enabled);
end;
$$;
revoke all on function public.frnxup_monetization_admin_configure_route_v7(uuid,boolean,integer,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_configure_route_v7(uuid,boolean,integer,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_set_payout_settings_v7(
  p_payouts_enabled boolean,p_automatic_dispatch_enabled boolean,p_minimum_usd_cents bigint,
  p_maximum_usd_cents bigint,p_platform_fee_bps integer,p_quote_ttl_seconds integer default 180
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_routes integer; v_provider integer;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_minimum_usd_cents<100 or p_maximum_usd_cents<p_minimum_usd_cents or p_maximum_usd_cents>100000000000 then raise exception 'Invalid USD payout limits'; end if;
  if p_platform_fee_bps<0 or p_platform_fee_bps>2000 then raise exception 'Platform fee must be between 0 and 20 percent'; end if;
  if p_quote_ttl_seconds not between 60 and 600 then raise exception 'Quote expiry must be between 60 and 600 seconds'; end if;
  select count(*) into v_routes from public.frnxup_monetization_payout_routes_v7 r join public.frnxup_monetization_payout_providers_v7 p on p.provider_code=r.provider_code
    where r.enabled and p.provider_status='live_verified' and p.adapter_supported and p.webhook_verified and p.ip_allowlist_confirmed;
  select count(*) into v_provider from public.frnxup_monetization_payout_providers_v7 where provider_status='live_verified' and adapter_supported and webhook_verified and ip_allowlist_confirmed;
  if p_payouts_enabled and (v_routes=0 or v_provider=0) then raise exception 'Enable at least one verified payout provider and payout route before opening creator withdrawals'; end if;
  if p_automatic_dispatch_enabled and not p_payouts_enabled then raise exception 'Enable creator payouts before automatic dispatch'; end if;
  if p_automatic_dispatch_enabled and not exists(select 1 from public.frnxup_monetization_payout_providers_v7 where provider_status='live_verified' and adapter_supported and automatic_dispatch_enabled and not manual_review_required) then
    raise exception 'At least one fully verified provider must explicitly allow automatic dispatch';
  end if;
  update public.frnxup_monetization_payout_settings_v7 set payouts_enabled=p_payouts_enabled,
    automatic_dispatch_enabled=p_automatic_dispatch_enabled,minimum_payout_usd_cents=p_minimum_usd_cents,
    maximum_payout_usd_cents=p_maximum_usd_cents,platform_fee_basis_points=p_platform_fee_bps,
    quote_ttl_seconds=p_quote_ttl_seconds,updated_by=auth.uid(),updated_at=now() where id=true;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'payout_settings_updated','payout_settings_v7',jsonb_build_object('payouts_enabled',p_payouts_enabled,'automatic_dispatch_enabled',p_automatic_dispatch_enabled,
    'minimum_usd_cents',p_minimum_usd_cents,'maximum_usd_cents',p_maximum_usd_cents,'platform_fee_bps',p_platform_fee_bps));
  return jsonb_build_object('ok',true,'payouts_enabled',p_payouts_enabled,'automatic_dispatch_enabled',p_automatic_dispatch_enabled);
end;
$$;
revoke all on function public.frnxup_monetization_admin_set_payout_settings_v7(boolean,boolean,bigint,bigint,integer,integer) from public,anon;
grant execute on function public.frnxup_monetization_admin_set_payout_settings_v7(boolean,boolean,bigint,bigint,integer,integer) to authenticated;

create or replace function public.frnxup_monetization_admin_review_payout_v7(p_payout_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype; v_d public.frnxup_monetization_payout_destinations_v7%rowtype;
  v_route public.frnxup_monetization_payout_routes_v7%rowtype; v_provider public.frnxup_monetization_payout_providers_v7%rowtype;
  v_settings public.frnxup_monetization_payout_settings_v7%rowtype; v_account public.frnxup_monetization_accounts%rowtype;
  v_hold bigint:=0; v_treasury public.frnxup_monetization_treasury_snapshots_v7%rowtype; v_committed bigint:=0; v_new_status text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('approve','reject','hold','release_hold','cancel') then raise exception 'Unsupported payout review action'; end if;
  if p_action in ('reject','hold') and char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter a review note of at least 5 characters'; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id for update;
  if not found then raise exception 'Payout request not found'; end if;
  select * into v_settings from public.frnxup_monetization_payout_settings_v7 where id=true;
  select * into v_d from public.frnxup_monetization_payout_destinations_v7 where id=v_p.destination_id;
  select * into v_route from public.frnxup_monetization_payout_routes_v7 where id=(select route_id from public.frnxup_monetization_payout_quotes_v7 where id=v_p.quote_id);
  select * into v_provider from public.frnxup_monetization_payout_providers_v7 where provider_code=v_p.provider_code;
  select * into v_account from public.frnxup_monetization_accounts where page_id=v_p.page_id and owner_user_id=v_p.owner_user_id;
  if p_action='approve' then
    if v_p.status not in ('under_review','on_hold') then raise exception 'Only pending or held requests that have not entered provider processing can be approved'; end if;
    if not v_settings.payouts_enabled then raise exception 'Creator payouts are currently disabled'; end if;
    if not v_d.active or v_d.verification_status<>'verified' then raise exception 'The payout destination is not verified'; end if;
    if v_provider.provider_status<>'live_verified' or not v_provider.adapter_supported or not v_provider.webhook_verified or not v_provider.ip_allowlist_confirmed then raise exception 'The payout provider is not live verified'; end if;
    if not coalesce(v_route.enabled,false) then raise exception 'The payout destination route is not enabled'; end if;
    if v_account.status<>'approved' or coalesce(v_account.risk_status,'unknown')<>'clear' or exists(select 1 from public.frnxup_monetization_risk_flags where page_id=v_p.page_id and status='active') then raise exception 'Creator status or integrity risk blocks this payout'; end if;
    select coalesce(sum(amount_usd_cents),0) into v_hold from public.frnxup_monetization_integrity_holds where page_id=v_p.page_id and status='active';
    if v_hold>0 then raise exception 'Active integrity holds block this payout'; end if;
    select * into v_treasury from public.frnxup_monetization_treasury_snapshots_v7 where provider_code=v_p.provider_code and verified_at is not null order by verified_at desc limit 1;
    if v_treasury.id is null or v_treasury.verified_at<=now()-make_interval(mins=>v_settings.treasury_snapshot_ttl_minutes) then raise exception 'Refresh and verify the USD provider treasury balance before approving this payout'; end if;
    select coalesce(sum(requested_usd_cents),0) into v_committed from public.frnxup_monetization_payouts_v7
      where provider_code=v_p.provider_code and id<>v_p.id and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action');
    if coalesce(v_treasury.verified_available_usd_cents,0)-v_committed<v_p.requested_usd_cents then raise exception 'Verified provider USD treasury balance is insufficient after current payout commitments'; end if;
    v_new_status:='approved';
  elsif p_action='reject' then
    if v_p.status not in ('under_review','on_hold') then raise exception 'A payout that may have reached a provider cannot be rejected to release its reservation; reconcile it first'; end if; v_new_status:='rejected';
  elsif p_action='hold' then
    if v_p.status not in ('under_review','approved') then raise exception 'Only a request that has not entered provider processing can be placed on hold'; end if; v_new_status:='on_hold';
  elsif p_action='release_hold' then
    if v_p.status<>'on_hold' then raise exception 'This payout is not on hold'; end if; v_new_status:='under_review';
  else
    if v_p.status not in ('under_review','on_hold') then raise exception 'Only requests not yet dispatched can be cancelled'; end if; v_new_status:='cancelled';
  end if;
  update public.frnxup_monetization_payouts_v7 set status=v_new_status,review_note=left(coalesce(p_note,''),1800),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=v_p.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,actor_user_id,details)
  values(v_p.id,'admin-'||p_action||'-'||extract(epoch from clock_timestamp())::bigint,'admin_'||p_action,v_p.status,v_new_status,auth.uid(),jsonb_build_object('note',p_note)) on conflict do nothing;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_v7_'||p_action,'creator_payout_v7',v_p.id,jsonb_build_object('reference',v_p.payout_reference,'note',p_note,'old_status',v_p.status,'new_status',v_new_status));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_p.owner_user_id,'creator_payout_v7_update','Creator payout request updated',
    case when v_new_status='approved' then 'Your withdrawal request has been approved and is awaiting dispatch.' when v_new_status='on_hold' then 'Your withdrawal request has been placed on hold. Review the note in Monetization.' when v_new_status='rejected' then 'Your withdrawal request was rejected. The reserved balance has been released.' when v_new_status='cancelled' then 'Your withdrawal request was cancelled. The reserved balance has been released.' else 'Your withdrawal request has returned to Frnxup review.' end,'page',v_p.page_id);
  return jsonb_build_object('ok',true,'payout_id',v_p.id,'status',v_new_status);
end;
$$;
revoke all on function public.frnxup_monetization_admin_review_payout_v7(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_payout_v7(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_payout_dispatch_claim_v7(p_payout_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype; v_d public.frnxup_monetization_payout_destinations_v7%rowtype;
  v_s public.frnxup_monetization_payout_settings_v7%rowtype; v_pr public.frnxup_monetization_payout_providers_v7%rowtype;
  v_r public.frnxup_monetization_payout_routes_v7%rowtype; v_t public.frnxup_monetization_treasury_snapshots_v7%rowtype;
  v_a public.frnxup_monetization_accounts%rowtype; v_hold bigint:=0; v_committed bigint:=0;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id for update;
  if not found or v_p.status<>'approved' then raise exception 'Only an approved payout can be dispatched'; end if;
  select * into v_s from public.frnxup_monetization_payout_settings_v7 where id=true;
  if not v_s.payouts_enabled then raise exception 'Creator payouts are disabled'; end if;
  select * into v_pr from public.frnxup_monetization_payout_providers_v7 where provider_code=v_p.provider_code;
  if v_pr.provider_status<>'live_verified' or not v_pr.adapter_supported or not v_pr.webhook_verified or not v_pr.ip_allowlist_confirmed then raise exception 'Provider live verification is incomplete'; end if;
  select * into v_d from public.frnxup_monetization_payout_destinations_v7 where id=v_p.destination_id and page_id=v_p.page_id and owner_user_id=v_p.owner_user_id and active and verification_status='verified';
  if not found then raise exception 'Approved beneficiary is no longer available'; end if;
  select * into v_r from public.frnxup_monetization_payout_routes_v7 where id=v_d.route_id and enabled and provider_code=v_p.provider_code;
  if not found then raise exception 'Payout route was disabled after approval'; end if;
  select * into v_a from public.frnxup_monetization_accounts where page_id=v_p.page_id and owner_user_id=v_p.owner_user_id and status='approved';
  if not found or coalesce(v_a.risk_status,'unknown')<>'clear' or exists(select 1 from public.frnxup_monetization_risk_flags where page_id=v_p.page_id and status='active') then
    raise exception 'Creator account or integrity risk blocks provider dispatch';
  end if;
  select coalesce(sum(amount_usd_cents),0) into v_hold from public.frnxup_monetization_integrity_holds where page_id=v_p.page_id and status='active';
  if v_hold>0 then raise exception 'An active integrity hold blocks provider dispatch'; end if;
  select * into v_t from public.frnxup_monetization_treasury_snapshots_v7 where provider_code=v_p.provider_code and verified_at is not null order by verified_at desc limit 1;
  if v_t.id is null or v_t.verified_at<=now()-make_interval(mins=>v_s.treasury_snapshot_ttl_minutes) then raise exception 'Refresh and verify provider USD treasury before dispatch'; end if;
  select coalesce(sum(requested_usd_cents),0) into v_committed from public.frnxup_monetization_payouts_v7
    where provider_code=v_p.provider_code and id<>v_p.id and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action');
  if coalesce(v_t.verified_available_usd_cents,0)-v_committed<v_p.requested_usd_cents then raise exception 'Verified provider treasury liquidity is no longer sufficient'; end if;
  update public.frnxup_monetization_payouts_v7 set status='processing',dispatched_at=now(),updated_at=now() where id=v_p.id and status='approved';
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,details)
  values(v_p.id,'dispatch-claimed','dispatch_claimed','approved','processing','{}'::jsonb) on conflict do nothing;
  return jsonb_build_object('ok',true,'payout_id',v_p.id,'reference',v_p.payout_reference,'provider',v_p.provider_code,
    'beneficiary_ref',v_d.provider_beneficiary_ref,'destination_currency',v_p.destination_currency_code,'branch_code',v_d.provider_branch_code,
    'destination_amount_minor',v_p.destination_amount_minor,'minor_digits',v_p.destination_minor_digits,
    'source_debit_usd_cents',v_p.source_debit_usd_cents,'requested_usd_cents',v_p.requested_usd_cents,'provider_fee_usd_cents',v_p.provider_fee_usd_cents,'frnxup_fee_usd_cents',v_p.frnxup_fee_usd_cents,'destination_country',v_d.destination_country_code,
    'destination_type',v_d.destination_type,'bank_code',v_d.provider_bank_code,'status','processing');
end;
$$;
revoke all on function public.frnxup_monetization_payout_dispatch_claim_v7(uuid) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_payout_dispatch_claim_v7(uuid) to service_role;

create or replace function public.frnxup_monetization_payout_record_submission_v7(p_payout_id uuid,p_provider_transfer_id text,p_provider_status text,p_provider_reference text,p_message text,p_next_status text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  if p_next_status not in ('awaiting_confirmation','requires_action','failed') then raise exception 'Invalid provider submission state'; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id for update;
  if not found then raise exception 'Payout request not found'; end if;
  if v_p.status not in ('processing','awaiting_confirmation','requires_action') then
    if v_p.status=p_next_status then return jsonb_build_object('ok',true,'already_processed',true,'status',v_p.status); end if;
    raise exception 'Payout request is not in a dispatchable state';
  end if;
  update public.frnxup_monetization_payouts_v7 set status=p_next_status,provider_transfer_id=coalesce(nullif(p_provider_transfer_id,''),provider_transfer_id),
    provider_transfer_status=left(coalesce(p_provider_status,''),100),provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_message=left(coalesce(p_message,''),1800),failed_at=case when p_next_status='failed' then now() else failed_at end,updated_at=now()
  where id=v_p.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,provider_event_reference,details)
  values(v_p.id,'submission-'||p_next_status,'provider_submission',v_p.status,p_next_status,p_provider_reference,
    jsonb_build_object('provider_status',p_provider_status,'transfer_id',p_provider_transfer_id,'message',left(coalesce(p_message,''),1000))) on conflict do nothing;
  return jsonb_build_object('ok',true,'status',p_next_status);
end;
$$;
revoke all on function public.frnxup_monetization_payout_record_submission_v7(uuid,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_payout_record_submission_v7(uuid,text,text,text,text,text) to service_role;

create or replace function public.frnxup_monetization_admin_resolve_unsubmitted_payout_v7(p_payout_id uuid,p_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if char_length(trim(coalesce(p_note,'')))<20 then
    raise exception 'Record at least 20 characters of provider-dashboard evidence confirming that no transfer was submitted';
  end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id for update;
  if not found then raise exception 'Payout request not found'; end if;
  if v_p.status not in ('processing','awaiting_confirmation','requires_action') or nullif(v_p.provider_transfer_id,'') is not null then
    raise exception 'This payout has a provider transfer ID or is not awaiting safe no-transfer resolution. Reconcile it with the provider instead';
  end if;
  update public.frnxup_monetization_payouts_v7 set status='failed',failed_at=now(),review_note=left(trim(p_note),1800),
    reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=v_p.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,actor_user_id,details)
  values(v_p.id,'admin-no-transfer-confirmed','admin_no_transfer_confirmed',v_p.status,'failed',auth.uid(),jsonb_build_object('evidence',left(trim(p_note),1800)));
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_v7_no_transfer_confirmed','creator_payout_v7',v_p.id,jsonb_build_object('reference',v_p.payout_reference,'evidence',left(trim(p_note),1800)));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_p.owner_user_id,'creator_payout_v7_settlement','Creator withdrawal could not be sent',
    'Frnxup confirmed from provider evidence that no transfer was submitted. The reserved USD balance has been released. You may submit a new request.', 'page',v_p.page_id);
  return jsonb_build_object('ok',true,'payout_id',v_p.id,'status','failed','released_usd_cents',v_p.source_debit_usd_cents);
end;
$$;
revoke all on function public.frnxup_monetization_admin_resolve_unsubmitted_payout_v7(uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_resolve_unsubmitted_payout_v7(uuid,text) to authenticated;

create or replace function public.frnxup_monetization_payout_apply_provider_event_v7(p_reference text,p_provider_event_id text,p_provider_status text,p_event_payload jsonb,p_actual_source_debit_usd_cents bigint default null,p_actual_fx_rate numeric default null,p_actual_provider_fee_minor bigint default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype; v_next text; v_key text;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  if nullif(trim(coalesce(p_reference,'')),'') is null then raise exception 'A payout reference is required'; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where payout_reference=p_reference for update;
  if not found then raise exception 'No payout request matches the provider reference'; end if;
  v_key:=coalesce(nullif(p_provider_event_id,''),p_reference||':'||lower(coalesce(p_provider_status,'')));
  if exists(select 1 from public.frnxup_monetization_payout_events_v7 where payout_id=v_p.id and event_key='provider-'||v_key) then
    return jsonb_build_object('ok',true,'already_processed',true,'status',v_p.status);
  end if;
  if upper(coalesce(p_provider_status,'')) in ('SUCCESSFUL','SUCCESS','COMPLETED','PAID') then v_next:='paid';
  elsif upper(coalesce(p_provider_status,'')) in ('FAILED','ERROR','REJECTED') then v_next:='failed';
  elsif upper(coalesce(p_provider_status,'')) in ('REVERSED','REFUNDED') then v_next:='reversed';
  else
    insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,provider_event_reference,details)
    values(v_p.id,'provider-'||v_key,'provider_nonterminal',v_p.status,v_p.status,p_provider_event_id,coalesce(p_event_payload,'{}'::jsonb)) on conflict do nothing;
    return jsonb_build_object('ok',true,'status',v_p.status,'provider_status',p_provider_status,'nonterminal',true);
  end if;
  if v_next='reversed' and v_p.status<>'paid' then raise exception 'Only a previously settled payout can be marked reversed'; end if;
  if v_next='paid' and (p_actual_source_debit_usd_cents is null or p_actual_source_debit_usd_cents<=0) then
    raise exception 'Provider settlement did not include the actual USD debit amount. Keep the payout reserved for reconciliation';
  end if;
  if v_next='paid' and p_actual_source_debit_usd_cents>v_p.requested_usd_cents then
    update public.frnxup_monetization_payouts_v7 set status='requires_action',actual_source_debit_usd_cents=p_actual_source_debit_usd_cents,
      actual_fx_rate=p_actual_fx_rate,actual_provider_fee_minor=p_actual_provider_fee_minor,
      provider_transfer_status=left(coalesce(p_provider_status,''),100),provider_message='Provider reports a USD debit above the creator-approved maximum. Transfer is already submitted; Frnxup Finance must investigate. Do not retry.',updated_at=now()
    where id=v_p.id;
    insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,provider_event_reference,details)
    values(v_p.id,'provider-'||v_key,'provider_debit_variance',v_p.status,'requires_action',p_provider_event_id,
      coalesce(p_event_payload,'{}'::jsonb)||jsonb_build_object('requested_usd_cents',v_p.requested_usd_cents,'actual_source_debit_usd_cents',p_actual_source_debit_usd_cents)) on conflict do nothing;
    insert into public.frnxup_monetization_audit_log(action,entity_type,entity_id,details)
    values('payout_v7_provider_debit_variance','creator_payout_v7',v_p.id,jsonb_build_object('reference',p_reference,'requested_usd_cents',v_p.requested_usd_cents,'actual_source_debit_usd_cents',p_actual_source_debit_usd_cents));
    return jsonb_build_object('ok',true,'status','requires_action','variance',true,'message','Provider transfer was confirmed but the USD debit exceeded the approved ceiling. Finance review is required; do not retry.');
  end if;
  if v_next='paid' and v_p.status not in ('processing','awaiting_confirmation','requires_action','approved','paid') then raise exception 'Payout cannot be settled from its current state'; end if;
  if v_next='failed' and v_p.status not in ('processing','awaiting_confirmation','requires_action','approved','failed') then raise exception 'Payout cannot be failed from its current state'; end if;
  update public.frnxup_monetization_payouts_v7 set status=v_next,provider_transfer_status=left(coalesce(p_provider_status,''),100),
    actual_source_debit_usd_cents=case when v_next='paid' then p_actual_source_debit_usd_cents else actual_source_debit_usd_cents end,
    creator_debit_usd_cents=case when v_next='paid' then least(p_actual_source_debit_usd_cents,requested_usd_cents) else creator_debit_usd_cents end,
    actual_fx_rate=case when v_next='paid' then p_actual_fx_rate else actual_fx_rate end,
    actual_provider_fee_minor=case when v_next='paid' then p_actual_provider_fee_minor else actual_provider_fee_minor end,
    provider_message=left(coalesce(p_event_payload->>'complete_message',p_event_payload->>'message',''),1800),
    settled_at=case when v_next='paid' then now() else settled_at end,failed_at=case when v_next='failed' then now() else failed_at end,
    reversed_at=case when v_next='reversed' then now() else reversed_at end,updated_at=now() where id=v_p.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,provider_event_reference,details)
  values(v_p.id,'provider-'||v_key,'provider_settlement',v_p.status,v_next,p_provider_event_id,coalesce(p_event_payload,'{}'::jsonb)) on conflict do nothing;
  insert into public.frnxup_monetization_audit_log(action,entity_type,entity_id,details)
  values('payout_v7_provider_'||lower(v_next),'creator_payout_v7',v_p.id,jsonb_build_object('reference',p_reference,'provider_status',p_provider_status));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_p.owner_user_id,'creator_payout_v7_settlement','Creator withdrawal update',
    case when v_next='paid' then 'Your creator withdrawal has been confirmed as paid by the provider.'
      when v_next='reversed' then 'Your creator withdrawal was reversed by the provider. The USD amount has been restored to your available balance after reconciliation.'
      else 'Your creator withdrawal failed. Its reserved USD amount has been released.' end,'page',v_p.page_id);
  return jsonb_build_object('ok',true,'status',v_next,'payout_id',v_p.id);
end;
$$;
revoke all on function public.frnxup_monetization_payout_apply_provider_event_v7(text,text,text,jsonb,bigint,numeric,bigint) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_payout_apply_provider_event_v7(text,text,text,jsonb,bigint,numeric,bigint) to service_role;


create or replace function public.frnxup_monetization_admin_resolve_payout_variance_v7(p_payout_id uuid,p_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if char_length(trim(coalesce(p_note,'')))<20 then raise exception 'Record at least 20 characters explaining the treasury variance resolution'; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id for update;
  if not found or v_p.status<>'requires_action' or nullif(v_p.provider_transfer_id,'') is null
     or v_p.actual_source_debit_usd_cents is null or v_p.actual_source_debit_usd_cents<=v_p.requested_usd_cents then
    raise exception 'This payout does not have a verified over-ceiling settlement variance';
  end if;
  update public.frnxup_monetization_payouts_v7 set status='paid',creator_debit_usd_cents=requested_usd_cents,
    settled_at=coalesce(settled_at,now()),review_note=left(trim(p_note),1800),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now()
  where id=v_p.id;
  insert into public.frnxup_monetization_payout_events_v7(payout_id,event_key,event_type,old_status,new_status,actor_user_id,provider_event_reference,details)
  values(v_p.id,'admin-variance-resolved','admin_variance_resolved','requires_action','paid',auth.uid(),v_p.provider_reference,
    jsonb_build_object('provider_debit_usd_cents',v_p.actual_source_debit_usd_cents,'creator_debit_usd_cents',v_p.requested_usd_cents,
      'frnxup_treasury_variance_usd_cents',v_p.actual_source_debit_usd_cents-v_p.requested_usd_cents,'note',left(trim(p_note),1800))) on conflict do nothing;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_v7_variance_resolved','creator_payout_v7',v_p.id,jsonb_build_object('reference',v_p.payout_reference,
    'provider_debit_usd_cents',v_p.actual_source_debit_usd_cents,'creator_debit_usd_cents',v_p.requested_usd_cents,'note',left(trim(p_note),1800)));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_p.owner_user_id,'creator_payout_v7_settlement','Creator withdrawal confirmed',
    'Your payout has been confirmed. Frnxup Finance reconciled a provider conversion variance; your creator balance debit did not exceed the USD amount you approved.','page',v_p.page_id);
  return jsonb_build_object('ok',true,'status','paid','creator_debit_usd_cents',v_p.requested_usd_cents,
    'provider_debit_usd_cents',v_p.actual_source_debit_usd_cents,'treasury_variance_usd_cents',v_p.actual_source_debit_usd_cents-v_p.requested_usd_cents);
end;
$$;
revoke all on function public.frnxup_monetization_admin_resolve_payout_variance_v7(uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_resolve_payout_variance_v7(uuid,text) to authenticated;

create or replace function public.frnxup_monetization_creator_payout_can_dispatch_v7(p_payout_id uuid)
returns boolean language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_monetization_payouts_v7%rowtype; v_s public.frnxup_monetization_payout_settings_v7%rowtype; v_pr public.frnxup_monetization_payout_providers_v7%rowtype;
begin
  if auth.uid() is null then return false; end if;
  select * into v_p from public.frnxup_monetization_payouts_v7 where id=p_payout_id;
  if not found then return false; end if;
  select * into v_s from public.frnxup_monetization_payout_settings_v7 where id=true;
  if not found or v_p.status<>'approved' or not v_p.auto_approved or not v_s.payouts_enabled or not v_s.automatic_dispatch_enabled then return false; end if;
  select * into v_pr from public.frnxup_monetization_payout_providers_v7 where provider_code=v_p.provider_code;
  return v_pr.provider_status='live_verified' and v_pr.adapter_supported and v_pr.automatic_dispatch_enabled and not v_pr.manual_review_required
    and exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=v_p.page_id and a.owner_user_id=auth.uid() and a.status='approved' and a.risk_status='clear' and a.payout_trust_level='trusted')
    and not exists(select 1 from public.frnxup_monetization_integrity_holds h where h.page_id=v_p.page_id and h.status='active')
    and not exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=v_p.page_id and f.status='active');
end;
$$;
revoke all on function public.frnxup_monetization_creator_payout_can_dispatch_v7(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_payout_can_dispatch_v7(uuid) to authenticated;

create or replace function public.frnxup_monetization_admin_verify_payout_destination_v7(p_destination_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare d public.frnxup_monetization_payout_destinations_v7%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('verify','reject','deactivate','set_default') then raise exception 'Unsupported destination action'; end if;
  if p_action='reject' and char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter a rejection note of at least 5 characters'; end if;
  select * into d from public.frnxup_monetization_payout_destinations_v7 where id=p_destination_id for update;
  if not found then raise exception 'Payout destination not found'; end if;
  if p_action='verify' then
    update public.frnxup_monetization_payout_destinations_v7 set verification_status='verified',verification_note=left(coalesce(p_note,''),1000),verified_by=auth.uid(),verified_at=now(),updated_at=now() where id=d.id and active;
  elsif p_action='reject' then
    update public.frnxup_monetization_payout_destinations_v7 set verification_status='rejected',verification_note=left(p_note,1000),verified_by=auth.uid(),verified_at=now(),updated_at=now() where id=d.id and active;
  elsif p_action='deactivate' then
    if exists(select 1 from public.frnxup_monetization_payouts_v7 where destination_id=d.id and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action')) then raise exception 'Destination is attached to an open payout'; end if;
    update public.frnxup_monetization_payout_destinations_v7 set active=false,is_default=false,updated_at=now() where id=d.id;
  else
    if not d.active or d.verification_status<>'verified' then raise exception 'Only active verified destinations can be selected as default'; end if;
    update public.frnxup_monetization_payout_destinations_v7 set is_default=false,updated_at=now() where page_id=d.page_id and destination_currency_code=d.destination_currency_code;
    update public.frnxup_monetization_payout_destinations_v7 set is_default=true,updated_at=now() where id=d.id;
  end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_destination_v7_'||p_action,'payout_destination_v7',d.id,jsonb_build_object('page_id',d.page_id,'note',p_note));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(d.owner_user_id,'creator_payout_destination_v7','Creator payout destination update',
    case when p_action='verify' then 'Your payout destination has been verified by Frnxup.' when p_action='reject' then 'Your payout destination was not approved. Review the note and submit a corrected destination.' when p_action='set_default' then 'Your default payout destination was updated.' else 'Your payout destination was deactivated.' end,'page',d.page_id);
  return jsonb_build_object('ok',true,'destination_id',d.id,'action',p_action);
end;
$$;
revoke all on function public.frnxup_monetization_admin_verify_payout_destination_v7(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_verify_payout_destination_v7(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_creator_remove_payout_destination_v7(p_destination_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare d public.frnxup_monetization_payout_destinations_v7%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to manage payout destinations'; end if;
  select * into d from public.frnxup_monetization_payout_destinations_v7 where id=p_destination_id and owner_user_id=auth.uid() for update;
  if not found then raise exception 'Payout destination not found'; end if;
  if exists(select 1 from public.frnxup_monetization_payouts_v7 where destination_id=d.id and status in ('under_review','on_hold','approved','processing','awaiting_confirmation','requires_action')) then raise exception 'This destination is attached to an open payout request'; end if;
  update public.frnxup_monetization_payout_destinations_v7 set active=false,is_default=false,updated_at=now() where id=d.id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details) values(auth.uid(),'creator_payout_destination_v7_deactivated','payout_destination_v7',d.id,jsonb_build_object('page_id',d.page_id));
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.frnxup_monetization_creator_remove_payout_destination_v7(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_remove_payout_destination_v7(uuid) to authenticated;

create or replace function public.frnxup_monetization_creator_set_payout_destination_default_v7(p_destination_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare d public.frnxup_monetization_payout_destinations_v7%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to manage payout destinations'; end if;
  select * into d from public.frnxup_monetization_payout_destinations_v7
    where id=p_destination_id and owner_user_id=auth.uid() for update;
  if not found or not d.active or d.verification_status<>'verified' then
    raise exception 'Only an active, Frnxup-verified payout destination can be made the default';
  end if;
  update public.frnxup_monetization_payout_destinations_v7
    set is_default=false,updated_at=now()
    where page_id=d.page_id and destination_currency_code=d.destination_currency_code and active and is_default;
  update public.frnxup_monetization_payout_destinations_v7
    set is_default=true,updated_at=now() where id=d.id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'creator_payout_destination_default_v7','payout_destination_v7',d.id,
      jsonb_build_object('page_id',d.page_id,'provider',d.provider_code,'currency',d.destination_currency_code,'masked_account',d.masked_account));
  return jsonb_build_object('ok',true,'destination_id',d.id,'currency_code',d.destination_currency_code);
end;
$$;
revoke all on function public.frnxup_monetization_creator_set_payout_destination_default_v7(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_set_payout_destination_default_v7(uuid) to authenticated;

create or replace function public.frnxup_monetization_service_save_payout_destination_v7(
  p_page_id uuid,p_owner_user_id uuid,p_route_id uuid,p_provider_code text,p_beneficiary_ref text,
  p_beneficiary_name text,p_institution_name text,p_masked_account text,p_bank_code text,p_branch_code text default null
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare r public.frnxup_monetization_payout_routes_v7%rowtype; v_id uuid; v_page_owner uuid; v_user_status text;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  select owner_user_id into v_page_owner from public.frnxup_pages where id=p_page_id;
  if v_page_owner is distinct from p_owner_user_id then raise exception 'Payout destination Page owner mismatch'; end if;
  select * into r from public.frnxup_monetization_payout_routes_v7 where id=p_route_id and provider_code=p_provider_code and enabled;
  if not found then raise exception 'Payout route is not enabled'; end if;
  if char_length(trim(coalesce(p_beneficiary_ref,'')))<1 or char_length(trim(coalesce(p_masked_account,'')))<4 then raise exception 'Provider beneficiary reference and masked account are required'; end if;
  insert into public.frnxup_monetization_payout_destinations_v7(page_id,owner_user_id,route_id,provider_code,provider_beneficiary_ref,
    destination_country_code,destination_currency_code,destination_type,beneficiary_name,institution_name,masked_account,provider_bank_code,provider_branch_code)
  values(p_page_id,p_owner_user_id,p_route_id,p_provider_code,p_beneficiary_ref,r.destination_country_code,r.destination_currency_code,
    r.destination_type,left(trim(p_beneficiary_name),160),left(trim(coalesce(p_institution_name,'')),160),left(trim(p_masked_account),40),left(trim(coalesce(p_bank_code,'')),80),left(trim(coalesce(p_branch_code,'')),80))
  returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(p_owner_user_id,'creator_payout_destination_v7_added','payout_destination_v7',v_id,jsonb_build_object('page_id',p_page_id,'provider',p_provider_code,'country',r.destination_country_code,'currency',r.destination_currency_code,'masked_account',p_masked_account));
  return jsonb_build_object('ok',true,'destination_id',v_id,'verification_status','pending');
end;
$$;
revoke all on function public.frnxup_monetization_service_save_payout_destination_v7(uuid,uuid,uuid,text,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_service_save_payout_destination_v7(uuid,uuid,uuid,text,text,text,text,text,text,text) to service_role;

create or replace function public.frnxup_monetization_service_store_payout_quote_v7(
  p_page_id uuid,p_owner_user_id uuid,p_destination_id uuid,p_route_id uuid,p_provider_code text,
  p_requested_usd_cents bigint,p_source_debit_usd_cents bigint,p_destination_currency_code text,
  p_destination_amount_minor bigint,p_destination_minor_digits smallint,p_fx_rate numeric,
  p_provider_fee_currency_code text,p_provider_fee_minor bigint,p_provider_fee_usd_cents bigint,
  p_frnxup_fee_usd_cents bigint,p_provider_quote_reference text,p_quote_payload jsonb
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare s public.frnxup_monetization_payout_settings_v7%rowtype; v_id uuid;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  select * into s from public.frnxup_monetization_payout_settings_v7 where id=true;
  if not s.payouts_enabled then raise exception 'Creator payouts are not enabled'; end if;
  if not exists(select 1 from public.frnxup_monetization_payout_destinations_v7 where id=p_destination_id and page_id=p_page_id and owner_user_id=p_owner_user_id and active and verification_status='verified') then raise exception 'Payout destination is not verified'; end if;
  if not exists(select 1 from public.frnxup_monetization_payout_routes_v7 where id=p_route_id and provider_code=p_provider_code and enabled) then raise exception 'Payout route is not enabled'; end if;
  if p_requested_usd_cents<s.minimum_payout_usd_cents or p_requested_usd_cents>s.maximum_payout_usd_cents then raise exception 'Requested amount is outside configured payout limits'; end if;
  if p_source_debit_usd_cents<=0 or p_source_debit_usd_cents>p_requested_usd_cents or p_destination_amount_minor<=0 then raise exception 'Invalid payout quote amounts'; end if;
  insert into public.frnxup_monetization_payout_quotes_v7(page_id,owner_user_id,destination_id,route_id,provider_code,
    requested_usd_cents,source_debit_usd_cents,destination_currency_code,destination_amount_minor,destination_minor_digits,
    fx_rate,provider_fee_currency_code,provider_fee_minor,provider_fee_usd_cents,frnxup_fee_usd_cents,
    provider_quote_reference,quote_payload,expires_at)
  values(p_page_id,p_owner_user_id,p_destination_id,p_route_id,p_provider_code,p_requested_usd_cents,p_source_debit_usd_cents,
    p_destination_currency_code,p_destination_amount_minor,p_destination_minor_digits,p_fx_rate,p_provider_fee_currency_code,
    p_provider_fee_minor,p_provider_fee_usd_cents,p_frnxup_fee_usd_cents,left(coalesce(p_provider_quote_reference,''),250),
    coalesce(p_quote_payload,'{}'::jsonb),now()+make_interval(secs=>s.quote_ttl_seconds)) returning id into v_id;
  return jsonb_build_object('ok',true,'quote_id',v_id,'expires_in_seconds',s.quote_ttl_seconds,'expires_at',now()+make_interval(secs=>s.quote_ttl_seconds));
end;
$$;
revoke all on function public.frnxup_monetization_service_store_payout_quote_v7(uuid,uuid,uuid,uuid,text,bigint,bigint,text,bigint,smallint,numeric,text,bigint,bigint,bigint,text,jsonb) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_service_store_payout_quote_v7(uuid,uuid,uuid,uuid,text,bigint,bigint,text,bigint,smallint,numeric,text,bigint,bigint,bigint,text,jsonb) to service_role;

create or replace function public.frnxup_monetization_service_record_treasury_v7(p_provider_code text,p_available_raw numeric,p_ledger_raw numeric,p_response jsonb)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_id uuid;
begin
  if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required'; end if;
  if not exists(select 1 from public.frnxup_monetization_payout_providers_v7 where provider_code=p_provider_code and adapter_supported) then raise exception 'Treasury provider adapter is unavailable'; end if;
  insert into public.frnxup_monetization_treasury_snapshots_v7(provider_code,provider_available_raw,provider_ledger_raw,provider_response,synced_by)
  values(p_provider_code,p_available_raw,p_ledger_raw,coalesce(p_response,'{}'::jsonb),auth.uid()) returning id into v_id;
  return jsonb_build_object('ok',true,'snapshot_id',v_id);
end;
$$;
revoke all on function public.frnxup_monetization_service_record_treasury_v7(text,numeric,numeric,jsonb) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_service_record_treasury_v7(text,numeric,numeric,jsonb) to service_role;

create or replace function public.frnxup_monetization_admin_verify_treasury_v7(p_snapshot_id uuid,p_verified_available_usd_cents bigint,p_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_t public.frnxup_monetization_treasury_snapshots_v7%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_verified_available_usd_cents<0 then raise exception 'Verified available USD treasury balance cannot be negative'; end if;
  if char_length(trim(coalesce(p_note,'')))<8 then raise exception 'Record the provider dashboard evidence and reconciliation note'; end if;
  select * into v_t from public.frnxup_monetization_treasury_snapshots_v7 where id=p_snapshot_id for update;
  if not found or v_t.provider_code<>'flutterwave' then raise exception 'A Flutterwave USD treasury snapshot was not found'; end if;
  if v_t.provider_available_raw is null or p_verified_available_usd_cents>floor(v_t.provider_available_raw*100)::bigint then
    raise exception 'The independently verified USD amount cannot exceed the provider-reported available balance';
  end if;
  update public.frnxup_monetization_treasury_snapshots_v7 set verified_available_usd_cents=p_verified_available_usd_cents,
    verified_by=auth.uid(),verified_at=now(),reconciliation_note=left(trim(p_note),1500) where id=v_t.id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'payout_treasury_verified','payout_treasury_v7',v_t.id,jsonb_build_object('provider',v_t.provider_code,'verified_available_usd_cents',p_verified_available_usd_cents,'note',p_note));
  return jsonb_build_object('ok',true,'snapshot_id',v_t.id,'verified_available_usd_cents',p_verified_available_usd_cents);
end;
$$;
revoke all on function public.frnxup_monetization_admin_verify_treasury_v7(uuid,bigint,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_verify_treasury_v7(uuid,bigint,text) to authenticated;

create or replace function public.frnxup_monetization_admin_payout_route_readiness_v7()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_data jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select jsonb_build_object('settings',(select to_jsonb(s) from public.frnxup_monetization_payout_settings_v7 s where id=true),
    'providers',(select coalesce(jsonb_agg(to_jsonb(p) order by p.provider_code),'[]'::jsonb) from public.frnxup_monetization_payout_providers_v7 p),
    'routes',(select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'provider',r.provider_code,'country',r.destination_country_code,'currency',r.destination_currency_code,'type',r.destination_type,'label',r.route_label,'enabled',r.enabled,'code',r.provider_route_code,'notes',r.route_notes) order by r.destination_country_code,r.destination_currency_code),'[]'::jsonb) from public.frnxup_monetization_payout_routes_v7 r)) into v_data;
  return v_data;
end;
$$;
revoke all on function public.frnxup_monetization_admin_payout_route_readiness_v7() from public,anon;
grant execute on function public.frnxup_monetization_admin_payout_route_readiness_v7() to authenticated;

-- Extend Phase 5 statements: payout debits now appear as USD negative cash-flow entries.
create or replace function public.frnxup_monetization_creator_transactions(
  p_page_id uuid,p_from date default null,p_to date default null,p_entry_type text default 'all',
  p_search text default null,p_limit integer default 25,p_offset integer default 0,p_snapshot_at timestamptz default null
)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_limit integer:=greatest(1,least(coalesce(p_limit,25),1000));
  v_offset integer:=greatest(0,coalesce(p_offset,0)); v_search text:=lower(trim(coalesce(p_search,'')));
  v_rows jsonb:='[]'::jsonb; v_total bigint:=0; v_credits bigint:=0; v_adjustments bigint:=0;
  v_reversals bigint:=0; v_payouts bigint:=0; v_net bigint:=0; v_snapshot_at timestamptz:=coalesce(p_snapshot_at,statement_timestamp());
  v_entry_type text:=coalesce(p_entry_type,'all');
begin
  if v_user is null then raise exception 'Sign in to view creator transactions'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  if p_from is not null and p_to is not null and p_to<p_from then raise exception 'The end date cannot be earlier than the start date'; end if;
  if v_entry_type not in ('all','earning','adjustment','reversal','payout') then raise exception 'Invalid transaction type filter'; end if;
  with activity as (
    select l.id,'ledger'::text source_kind,l.entry_type,l.amount_usd_cents amount_usd_cents,l.description,
      l.qualified_ad_impressions,l.created_at,l.period_id,null::text payout_status,null::text provider,null::text payout_reference,
      null::text destination_currency,null::bigint destination_amount_minor,null::smallint destination_minor_digits
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id and l.owner_user_id=v_user and l.currency_code='USD' and l.amount_usd_cents is not null and l.created_at<=v_snapshot_at
    union all
    select p.id,'payout'::text,'payout'::text,case when p.status='paid' then -coalesce(p.creator_debit_usd_cents,p.source_debit_usd_cents) when p.status='reversed' then coalesce(p.creator_debit_usd_cents,p.source_debit_usd_cents) else 0 end,
      'Creator payout · '||replace(p.status,'_',' '),0::bigint,p.created_at,null::uuid,p.status,p.provider_code,p.payout_reference,
      p.destination_currency_code,p.destination_amount_minor,p.destination_minor_digits
    from public.frnxup_monetization_payouts_v7 p
    where p.page_id=p_page_id and p.owner_user_id=v_user and p.created_at<=v_snapshot_at
  ), filtered as (
    select * from activity a where
      (p_from is null or a.created_at>=p_from::timestamptz) and (p_to is null or a.created_at<(p_to+1)::timestamptz)
      and (v_entry_type='all' or a.entry_type=v_entry_type)
      and (v_search='' or lower(coalesce(a.description,'')) like '%'||v_search||'%' or lower(a.id::text) like '%'||replace(v_search,'frx-','')||'%' or lower(coalesce(a.payout_reference,'')) like '%'||v_search||'%')
  )
  select count(*),coalesce(sum(case when entry_type='earning' then amount_usd_cents else 0 end),0),
    coalesce(sum(case when entry_type='adjustment' then amount_usd_cents else 0 end),0),
    coalesce(sum(case when entry_type='reversal' then amount_usd_cents else 0 end),0),
    coalesce(sum(case when entry_type='payout' and payout_status='paid' then abs(amount_usd_cents) else 0 end),0),
    coalesce(sum(amount_usd_cents),0)
  into v_total,v_credits,v_adjustments,v_reversals,v_payouts,v_net from filtered;
  with activity as (
    select l.id,'ledger'::text source_kind,l.entry_type,l.amount_usd_cents,l.description,l.qualified_ad_impressions,l.created_at,l.period_id,
      null::text payout_status,null::text provider,null::text payout_reference,null::text destination_currency,null::bigint destination_amount_minor,null::smallint destination_minor_digits
    from public.frnxup_monetization_earnings_ledger l where l.page_id=p_page_id and l.owner_user_id=v_user and l.currency_code='USD' and l.amount_usd_cents is not null and l.created_at<=v_snapshot_at
    union all
    select p.id,'payout'::text,'payout'::text,case when p.status='paid' then -coalesce(p.creator_debit_usd_cents,p.source_debit_usd_cents) when p.status='reversed' then coalesce(p.creator_debit_usd_cents,p.source_debit_usd_cents) else 0 end,'Creator payout · '||replace(p.status,'_',' '),0::bigint,p.created_at,null::uuid,p.status,p.provider_code,p.payout_reference,p.destination_currency_code,p.destination_amount_minor,p.destination_minor_digits
    from public.frnxup_monetization_payouts_v7 p where p.page_id=p_page_id and p.owner_user_id=v_user and p.created_at<=v_snapshot_at
  ), filtered as (
    select * from activity a where (p_from is null or a.created_at>=p_from::timestamptz) and (p_to is null or a.created_at<(p_to+1)::timestamptz)
      and (v_entry_type='all' or a.entry_type=v_entry_type)
      and (v_search='' or lower(coalesce(a.description,'')) like '%'||v_search||'%' or lower(a.id::text) like '%'||replace(v_search,'frx-','')||'%' or lower(coalesce(a.payout_reference,'')) like '%'||v_search||'%')
    order by created_at desc,id desc limit v_limit offset v_offset
  )
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'reference',coalesce(payout_reference,'FRX-'||upper(replace(id::text,'-',''))),
    'source_kind',source_kind,'entry_type',entry_type,'amount_usd_cents',amount_usd_cents,'currency_code','USD','description',description,
    'qualified_ad_impressions',qualified_ad_impressions,'created_at',created_at,'period_id',period_id,
    'status',coalesce(payout_status,'recorded'),'provider',provider,'payout_reference',payout_reference,
    'destination_currency_code',destination_currency,'destination_amount_minor',destination_amount_minor,'destination_minor_digits',destination_minor_digits)
    order by created_at desc,id desc),'[]'::jsonb) into v_rows from filtered;
  return jsonb_build_object('ok',true,'page_id',p_page_id,'currency_code','USD','rows',v_rows,'total_count',v_total,
    'limit',v_limit,'offset',v_offset,'snapshot_at',v_snapshot_at,
    'summary',jsonb_build_object('credits_usd_cents',v_credits,'adjustments_usd_cents',v_adjustments,'reversals_usd_cents',v_reversals,
      'payouts_usd_cents',v_payouts,'net_usd_cents',v_net));
end;
$$;
revoke all on function public.frnxup_monetization_creator_transactions(uuid,date,date,text,text,integer,integer,timestamptz) from public,anon;
grant execute on function public.frnxup_monetization_creator_transactions(uuid,date,date,text,text,integer,integer,timestamptz) to authenticated;

comment on table public.frnxup_monetization_payouts_v7 is 'Phase 7 USD-denominated creator payout requests. Requested amount is the USD reservation ceiling; actual source debit and provider FX are recorded only from verified settlement.';
comment on table public.frnxup_monetization_payout_quotes_v7 is 'Short-lived server-generated provider FX and fee quotes. Quotes are single-use and immutable after creation.';
comment on table public.frnxup_monetization_treasury_snapshots_v7 is 'Provider USD wallet snapshots. Admin-verified available USD cents are required before payout approval.';
comment on function public.frnxup_monetization_creator_transactions(uuid,date,date,text,text,integer,integer,timestamptz) is 'Phase 5/7 statement read model including USD earnings ledger credits and Phase 7 USD payout debits.';

notify pgrst,'reload schema';
commit;
