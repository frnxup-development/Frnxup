-- FRNXUP CREATOR MONETIZATION — PHASE 8: PAID CREATOR MEMBERSHIPS
-- Creator-managed monthly/yearly tiers, verified-payment activation, subscriber
-- self-service cancellation, manual renewals and USD creator-ledger credits.
-- No saved-card auto-debit is performed by this release.

begin;

create table if not exists public.frnxup_creator_membership_settings (
  id boolean primary key default true check (id),
  sales_enabled boolean not null default false,
  platform_fee_bps integer not null default 0 check (platform_fee_bps between 0 and 5000),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_creator_membership_settings(id) values (true) on conflict (id) do nothing;

create table if not exists public.frnxup_creator_membership_plans (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 60),
  description text not null default '' check (char_length(description) <= 600),
  price_minor bigint not null check (price_minor > 0 and price_minor <= 100000000000),
  currency_code text not null default 'NGN' check (currency_code='NGN'),
  billing_interval text not null check (billing_interval in ('monthly','yearly')),
  benefits text[] not null default '{}'::text[] check (cardinality(benefits) <= 8),
  status text not null default 'draft' check (status in ('draft','active','paused','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(page_id,id)
);
create index if not exists frnxup_creator_membership_plans_page_status_idx
  on public.frnxup_creator_membership_plans(page_id,status,created_at desc);
create unique index if not exists frnxup_creator_membership_plans_active_title_idx
  on public.frnxup_creator_membership_plans(page_id,lower(title)) where status='active';

create table if not exists public.frnxup_creator_membership_subscriptions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.frnxup_creator_membership_plans(id) on delete restrict,
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  member_user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','active','expired','revoked')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  cancel_requested_at timestamptz,
  latest_transaction_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((current_period_start is null and current_period_end is null) or
         (current_period_start is not null and current_period_end is not null and current_period_end>current_period_start)),
  check (owner_user_id<>member_user_id)
);
create index if not exists frnxup_creator_membership_subscriptions_owner_idx
  on public.frnxup_creator_membership_subscriptions(page_id,status,current_period_end desc);
create index if not exists frnxup_creator_membership_subscriptions_member_idx
  on public.frnxup_creator_membership_subscriptions(member_user_id,status,current_period_end desc);
create unique index if not exists frnxup_creator_membership_one_pending_idx
  on public.frnxup_creator_membership_subscriptions(page_id,member_user_id) where status='pending';
create unique index if not exists frnxup_creator_membership_one_active_idx
  on public.frnxup_creator_membership_subscriptions(page_id,member_user_id) where status='active';

-- Extend the shared Payment Hub transaction record rather than creating a
-- parallel, disconnected checkout ledger.
alter table public.frnxup_payment_transactions
  add column if not exists membership_plan_id uuid references public.frnxup_creator_membership_plans(id) on delete restrict,
  add column if not exists membership_subscription_id uuid references public.frnxup_creator_membership_subscriptions(id) on delete restrict,
  add column if not exists membership_period_months smallint,
  add column if not exists membership_fx_units_per_usd numeric(24,10),
  add column if not exists membership_platform_fee_bps integer;
create unique index if not exists frnxup_creator_membership_one_open_payment_idx
  on public.frnxup_payment_transactions(membership_subscription_id)
  where product_type='creator_membership' and status in ('pending','under_review');

alter table public.frnxup_payment_transactions
  drop constraint if exists frnxup_payment_transactions_product_type_check,
  drop constraint if exists frnxup_payment_transactions_check,
  add constraint frnxup_payment_transactions_product_type_check
    check (product_type in ('ads_campaign','creator_membership')),
  add constraint frnxup_payment_transactions_product_reference_check check (
    (product_type='ads_campaign' and campaign_id is not null and membership_plan_id is null and membership_subscription_id is null
      and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null)
    or
    (product_type='creator_membership' and campaign_id is null and campaign_payment_id is null
      and membership_plan_id is not null and membership_subscription_id is not null
      and membership_period_months is not null and membership_period_months in (1,12)
      and membership_fx_units_per_usd is not null and membership_fx_units_per_usd>0
      and membership_platform_fee_bps is not null and membership_platform_fee_bps between 0 and 5000)
  );

-- Each payment can create at most one creator earnings credit. These entries
-- flow into the existing USD statement and Phase 7 withdrawal balance.
alter table public.frnxup_monetization_earnings_ledger
  add column if not exists source_payment_transaction_id uuid
    references public.frnxup_payment_transactions(id) on delete restrict;
create unique index if not exists frnxup_monetization_membership_earning_transaction_idx
  on public.frnxup_monetization_earnings_ledger(source_payment_transaction_id)
  where source_payment_transaction_id is not null;

alter table public.frnxup_creator_membership_settings enable row level security;
alter table public.frnxup_creator_membership_plans enable row level security;
alter table public.frnxup_creator_membership_subscriptions enable row level security;
revoke all on public.frnxup_creator_membership_settings,public.frnxup_creator_membership_plans,
  public.frnxup_creator_membership_subscriptions from public,anon,authenticated;
grant all on public.frnxup_creator_membership_settings,public.frnxup_creator_membership_plans,
  public.frnxup_creator_membership_subscriptions to service_role;

create or replace function public.frnxup_memberships_public_catalog(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_page public.frnxup_pages%rowtype; v_plans jsonb;
begin
  select * into v_page from public.frnxup_pages where id=p_page_id and status='active' and visibility_mode='public';
  if not found then raise exception 'This public Frnxup Page could not be found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',p.id,'title',p.title,'description',p.description,'price_minor',p.price_minor,
    'currency_code',p.currency_code,'billing_interval',p.billing_interval,'benefits',p.benefits
  ) order by p.price_minor,p.created_at),'[]'::jsonb)
  into v_plans from public.frnxup_creator_membership_plans p
  where p.page_id=p_page_id and p.status='active';
  return jsonb_build_object('ok',true,'page_id',v_page.id,'page_name',v_page.name,
    'page_slug',v_page.slug,'plans',v_plans,'sales_available',
    coalesce((select sales_enabled from public.frnxup_creator_membership_settings where id=true),false)
    and exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=v_page.id
      and a.owner_user_id=v_page.owner_user_id and a.status='approved' and a.risk_status='clear')
    and not exists(select 1 from public.frnxup_monetization_risk_flags r where r.page_id=v_page.id and r.status='active')
    and exists(select 1 from public.frnxup_monetization_fx_rates f where f.target_currency_code='NGN'
      and f.status='active' and f.valid_from<=now() and f.expires_at>now()));
end $$;
revoke all on function public.frnxup_memberships_public_catalog(uuid) from public;
grant execute on function public.frnxup_memberships_public_catalog(uuid) to anon,authenticated;

create or replace function public.frnxup_memberships_creator_dashboard(p_page_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_account public.frnxup_monetization_accounts%rowtype;
  v_settings public.frnxup_creator_membership_settings%rowtype; v_plans jsonb; v_subscribers jsonb;
  v_active integer:=0; v_pending integer:=0; v_earned bigint:=0; v_gross bigint:=0;
begin
  if v_user is null then raise exception 'Sign in to manage creator memberships'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  update public.frnxup_creator_membership_subscriptions set status='expired',updated_at=now()
    where page_id=p_page_id and status='active' and current_period_end<=now();
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user;
  select * into v_settings from public.frnxup_creator_membership_settings where id=true;
  select count(*) filter(where status='active'),count(*) filter(where status='pending')
    into v_active,v_pending from public.frnxup_creator_membership_subscriptions where page_id=p_page_id;
  select coalesce(sum(l.amount_usd_cents),0) into v_earned
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id and l.owner_user_id=v_user and l.currency_code='USD'
      and l.source_payment_transaction_id is not null;
  select coalesce(sum(t.amount_minor),0) into v_gross
    from public.frnxup_payment_transactions t
    join public.frnxup_creator_membership_subscriptions s on s.id=t.membership_subscription_id
    where s.page_id=p_page_id and t.product_type='creator_membership' and t.status='successful';
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'description',p.description,
    'price_minor',p.price_minor,'currency_code',p.currency_code,'billing_interval',p.billing_interval,
    'benefits',p.benefits,'status',p.status,'created_at',p.created_at,'updated_at',p.updated_at)
    order by p.created_at desc),'[]'::jsonb) into v_plans
    from public.frnxup_creator_membership_plans p where p.page_id=p_page_id and p.owner_user_id=v_user;
  select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'plan_id',s.plan_id,'plan_title',p.title,
    'member_user_id',s.member_user_id,'member_username',pr.username,'member_name',coalesce(pr.display_name,pr.username,'Frnxup member'),
    'status',case when s.status='active' and s.cancel_at_period_end then 'cancel_scheduled' else s.status end,
    'current_period_start',s.current_period_start,'current_period_end',s.current_period_end,
    'cancel_at_period_end',s.cancel_at_period_end,'created_at',s.created_at)
    order by s.created_at desc),'[]'::jsonb) into v_subscribers
    from (select * from public.frnxup_creator_membership_subscriptions where page_id=p_page_id order by created_at desc limit 200) s
    join public.frnxup_creator_membership_plans p on p.id=s.plan_id
    join public.profiles pr on pr.id=s.member_user_id;
  return jsonb_build_object('ok',true,'page_id',p_page_id,'sales_enabled',coalesce(v_settings.sales_enabled,false),
    'platform_fee_bps',coalesce(v_settings.platform_fee_bps,0),'creator_status',coalesce(v_account.status,'not_approved'),
    'risk_status',coalesce(v_account.risk_status,'unknown'),'active_subscribers',v_active,'pending_subscriptions',v_pending,
    'gross_collected_ngn_kobo',v_gross,'creator_membership_earned_usd_cents',v_earned,
    'plans',v_plans,'subscribers',v_subscribers);
end $$;
revoke all on function public.frnxup_memberships_creator_dashboard(uuid) from public,anon;
grant execute on function public.frnxup_memberships_creator_dashboard(uuid) to authenticated;

create or replace function public.frnxup_memberships_save_plan(
  p_page_id uuid,p_plan_id uuid,p_title text,p_description text,p_price_minor bigint,
  p_billing_interval text,p_benefits text[] default '{}'::text[]
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_clean text[]; v_id uuid;
begin
  if v_user is null then raise exception 'Sign in to save a membership tier'; end if;
  if not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user and status='active') then
    raise exception 'You must own an active Frnxup Page';
  end if;
  if char_length(trim(coalesce(p_title,''))) not between 3 and 60 then raise exception 'Tier name must be between 3 and 60 characters'; end if;
  if char_length(coalesce(p_description,''))>600 then raise exception 'Description must not exceed 600 characters'; end if;
  if p_price_minor is null or p_price_minor<=0 or p_price_minor>100000000000 then raise exception 'Enter a valid membership price in NGN'; end if;
  if p_billing_interval not in ('monthly','yearly') then raise exception 'Choose monthly or yearly billing'; end if;
  if cardinality(coalesce(p_benefits,'{}'::text[]))>8 then
    raise exception 'A membership level can have no more than eight benefits';
  end if;
  if exists(select 1 from unnest(coalesce(p_benefits,'{}'::text[])) as b(x) where char_length(trim(x))>120) then
    raise exception 'Each membership benefit must be 120 characters or fewer';
  end if;
  select coalesce(array_agg(trim(x)),'{}'::text[]) into v_clean
    from unnest(coalesce(p_benefits,'{}'::text[])) as b(x) where trim(x)<>'';
  if p_plan_id is null then
    insert into public.frnxup_creator_membership_plans(page_id,owner_user_id,title,description,price_minor,billing_interval,benefits)
    values(p_page_id,v_user,trim(p_title),trim(coalesce(p_description,'')),p_price_minor,p_billing_interval,v_clean)
    returning id into v_id;
  else
    update public.frnxup_creator_membership_plans set title=trim(p_title),description=trim(coalesce(p_description,'')),
      price_minor=p_price_minor,billing_interval=p_billing_interval,benefits=v_clean,updated_at=now()
    where id=p_plan_id and page_id=p_page_id and owner_user_id=v_user returning id into v_id;
    if v_id is null then raise exception 'Membership tier was not found'; end if;
  end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(v_user,'membership_plan_saved','creator_membership_plan',v_id,jsonb_build_object('page_id',p_page_id,'price_minor',p_price_minor,'billing_interval',p_billing_interval));
  return jsonb_build_object('ok',true,'plan_id',v_id,'status','draft_or_existing');
end $$;
revoke all on function public.frnxup_memberships_save_plan(uuid,uuid,text,text,bigint,text,text[]) from public,anon;
grant execute on function public.frnxup_memberships_save_plan(uuid,uuid,text,text,bigint,text,text[]) to authenticated;

create or replace function public.frnxup_memberships_set_plan_status(p_page_id uuid,p_plan_id uuid,p_status text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_settings public.frnxup_creator_membership_settings%rowtype; v_account public.frnxup_monetization_accounts%rowtype;
begin
  if v_user is null then raise exception 'Sign in to update a membership tier'; end if;
  if p_status not in ('active','paused','archived','draft') then raise exception 'Invalid membership tier status'; end if;
  if p_status='active' and not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user and status='active' and visibility_mode='public') then
    raise exception 'An active public Page is required to sell memberships';
  end if;
  if p_status<>'active' and not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user) then
    raise exception 'This Page is not attached to your signed-in account';
  end if;
  if p_status='active' then
    select * into v_settings from public.frnxup_creator_membership_settings where id=true;
    select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user;
    if not coalesce(v_settings.sales_enabled,false) then raise exception 'Paid memberships are not enabled by Frnxup yet'; end if;
    if v_account.status is distinct from 'approved' or v_account.risk_status is distinct from 'clear' then
      raise exception 'Only approved creators with clear monetization standing can publish paid memberships';
    end if;
    if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active') then
      raise exception 'An active monetization review currently prevents new membership sales';
    end if;
    if not exists(select 1 from public.frnxup_monetization_fx_rates where target_currency_code='NGN' and status='active' and valid_from<=now() and expires_at>now()) then
      raise exception 'Frnxup Finance must publish a current NGN/USD settlement rate before memberships can go live';
    end if;
  end if;
  update public.frnxup_creator_membership_plans set status=p_status,updated_at=now()
    where id=p_plan_id and page_id=p_page_id and owner_user_id=v_user;
  if not found then raise exception 'Membership tier was not found'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(v_user,'membership_plan_status_changed','creator_membership_plan',p_plan_id,jsonb_build_object('page_id',p_page_id,'status',p_status));
  return jsonb_build_object('ok',true,'plan_id',p_plan_id,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_set_plan_status(uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_memberships_set_plan_status(uuid,uuid,text) to authenticated;

create or replace function public.frnxup_memberships_prepare_checkout(p_plan_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_plan public.frnxup_creator_membership_plans%rowtype;
  v_page public.frnxup_pages%rowtype; v_account public.frnxup_monetization_accounts%rowtype;
  v_settings public.frnxup_creator_membership_settings%rowtype; v_rate public.frnxup_monetization_fx_rates%rowtype;
  v_sub public.frnxup_creator_membership_subscriptions%rowtype; v_existing_tx public.frnxup_payment_transactions%rowtype; v_months smallint;
begin
  if v_user is null then raise exception 'Sign in before purchasing a membership'; end if;
  select * into v_plan from public.frnxup_creator_membership_plans where id=p_plan_id and status='active';
  if not found then raise exception 'This membership tier is not available'; end if;
  select * into v_page from public.frnxup_pages where id=v_plan.page_id and status='active' and visibility_mode='public';
  if not found then raise exception 'This creator Page is not currently available'; end if;
  if v_plan.owner_user_id=v_user then raise exception 'You cannot purchase a membership for your own Page'; end if;
  select * into v_settings from public.frnxup_creator_membership_settings where id=true;
  if not coalesce(v_settings.sales_enabled,false) then raise exception 'Paid memberships are temporarily unavailable'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=v_plan.page_id and owner_user_id=v_plan.owner_user_id;
  if v_account.status is distinct from 'approved' or v_account.risk_status is distinct from 'clear' then
    raise exception 'This creator is not currently approved to sell memberships';
  end if;
  if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=v_plan.page_id and status='active') then
    raise exception 'Membership checkout is temporarily paused for this creator';
  end if;
  select * into v_rate from public.frnxup_monetization_fx_rates where target_currency_code='NGN' and status='active'
    and valid_from<=now() and expires_at>now() order by valid_from desc limit 1;
  if not found then raise exception 'Membership checkout is temporarily unavailable while Frnxup updates the NGN/USD settlement rate'; end if;
  update public.frnxup_creator_membership_subscriptions set status='expired',updated_at=now()
    where page_id=v_plan.page_id and member_user_id=v_user and status='active' and current_period_end<=now();
  select * into v_sub from public.frnxup_creator_membership_subscriptions
    where page_id=v_plan.page_id and member_user_id=v_user and status='active' for update;
  if found then
    if v_sub.plan_id<>p_plan_id then raise exception 'You already have a different active membership for this Page'; end if;
    if v_sub.current_period_end>now()+interval '7 days' then raise exception 'Your membership is already active. You can renew during its final 7 days'; end if;
  else
    select * into v_sub from public.frnxup_creator_membership_subscriptions
      where page_id=v_plan.page_id and member_user_id=v_user and status='pending' for update;
    if found and v_sub.plan_id<>p_plan_id then
      select * into v_existing_tx from public.frnxup_payment_transactions
        where membership_subscription_id=v_sub.id and status in ('pending','under_review')
        order by created_at desc limit 1;
      if found then raise exception 'A checkout for a different membership level is still pending or under review. Complete or resolve that payment first'; end if;
      update public.frnxup_creator_membership_subscriptions set status='expired',updated_at=now() where id=v_sub.id;
      v_sub:=null;
    end if;
    if v_sub.id is null then
      insert into public.frnxup_creator_membership_subscriptions(plan_id,page_id,owner_user_id,member_user_id,status)
      values(p_plan_id,v_plan.page_id,v_plan.owner_user_id,v_user,'pending') returning * into v_sub;
    end if;
  end if;
  select * into v_existing_tx from public.frnxup_payment_transactions
    where membership_subscription_id=v_sub.id and product_type='creator_membership'
      and status in ('pending','under_review') order by created_at desc limit 1;
  if found then
      if v_existing_tx.status='under_review' then
        raise exception 'Your previous membership payment is under Frnxup review. Please contact support before starting another checkout';
      end if;
      if nullif(v_existing_tx.checkout_url,'') is null then
        raise exception 'A membership checkout is already being prepared. Please retry shortly';
      end if;
    return jsonb_build_object('ok',true,'subscription_id',v_sub.id,'plan_id',v_plan.id,'page_id',v_plan.page_id,
      'existing_checkout_url',v_existing_tx.checkout_url,'existing_reference',v_existing_tx.merchant_reference,
      'existing_provider',v_existing_tx.provider,'existing_payment_method',v_existing_tx.payment_method,
      'billing_interval',v_plan.billing_interval,'plan_title',v_plan.title,'page_name',v_page.name);
  end if;
  v_months:=case when v_plan.billing_interval='yearly' then 12 else 1 end;
  return jsonb_build_object('ok',true,'subscription_id',v_sub.id,'plan_id',v_plan.id,'page_id',v_plan.page_id,
    'creator_user_id',v_plan.owner_user_id,'plan_title',v_plan.title,'page_name',v_page.name,
    'amount_minor',v_plan.price_minor,'currency_code','NGN','billing_interval',v_plan.billing_interval,
    'period_months',v_months,'fx_units_per_usd',v_rate.units_per_usd,
    'platform_fee_bps',coalesce(v_settings.platform_fee_bps,0));
end $$;
revoke all on function public.frnxup_memberships_prepare_checkout(uuid) from public,anon;
grant execute on function public.frnxup_memberships_prepare_checkout(uuid) to authenticated;

create or replace function public.frnxup_memberships_cancel(p_subscription_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_sub public.frnxup_creator_membership_subscriptions%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to manage your membership'; end if;
  update public.frnxup_creator_membership_subscriptions set cancel_at_period_end=true,cancel_requested_at=now(),updated_at=now()
    where id=p_subscription_id and member_user_id=auth.uid() and status='active' and current_period_end>now()
    returning * into v_sub;
  if not found then raise exception 'An active membership was not found'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'membership_cancel_scheduled','creator_membership_subscription',v_sub.id,jsonb_build_object('page_id',v_sub.page_id,'period_end',v_sub.current_period_end));
  return jsonb_build_object('ok',true,'status','cancel_scheduled','access_until',v_sub.current_period_end);
end $$;
revoke all on function public.frnxup_memberships_cancel(uuid) from public,anon;
grant execute on function public.frnxup_memberships_cancel(uuid) to authenticated;

create or replace function public.frnxup_memberships_member_dashboard()
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_rows jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in to view your memberships'; end if;
  update public.frnxup_creator_membership_subscriptions set status='expired',updated_at=now()
    where member_user_id=auth.uid() and status='active' and current_period_end<=now();
  select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'page_id',s.page_id,'page_name',pg.name,
    'plan_id',s.plan_id,'plan_title',p.title,'price_minor',p.price_minor,'currency_code',p.currency_code,
    'billing_interval',p.billing_interval,'status',case when s.status='active' and s.cancel_at_period_end then 'cancel_scheduled' else s.status end,
    'current_period_start',s.current_period_start,'current_period_end',s.current_period_end,
    'cancel_at_period_end',s.cancel_at_period_end,'creator_url','/Pages/membership.html?page_id='||s.page_id::text)
    order by s.created_at desc),'[]'::jsonb) into v_rows
    from public.frnxup_creator_membership_subscriptions s
    join public.frnxup_pages pg on pg.id=s.page_id
    join public.frnxup_creator_membership_plans p on p.id=s.plan_id
    where s.member_user_id=auth.uid();
  return jsonb_build_object('ok',true,'subscriptions',v_rows);
end $$;
revoke all on function public.frnxup_memberships_member_dashboard() from public,anon;
grant execute on function public.frnxup_memberships_member_dashboard() to authenticated;

create or replace function public.frnxup_memberships_payment_status(p_reference text)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_tx public.frnxup_payment_transactions%rowtype; v_sub public.frnxup_creator_membership_subscriptions%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to view payment status'; end if;
  select * into v_tx from public.frnxup_payment_transactions where merchant_reference=p_reference
    and user_id=auth.uid() and product_type='creator_membership';
  if not found then raise exception 'Membership payment reference was not found'; end if;
  select * into v_sub from public.frnxup_creator_membership_subscriptions where id=v_tx.membership_subscription_id;
  return jsonb_build_object('ok',true,'payment_status',v_tx.status,'subscription_status',v_sub.status,
    'period_end',v_sub.current_period_end,'message',case when v_tx.status='successful' then 'Payment verified. Your membership is active.'
      when v_tx.status='failed' then 'Payment was not completed. You can try again.'
      when v_tx.status='under_review' then 'Payment is verified with a mismatch and is awaiting Frnxup review.'
      else 'We are waiting for the payment provider to confirm your payment.' end);
end $$;
revoke all on function public.frnxup_memberships_payment_status(text) from public,anon;
grant execute on function public.frnxup_memberships_payment_status(text) to authenticated;

create or replace function public.frnxup_memberships_member_has_access(p_page_id uuid)
returns boolean language sql stable security definer set search_path=public,auth,pg_temp as $$
  select auth.uid() is not null and exists(
    select 1 from public.frnxup_creator_membership_subscriptions s
    where s.page_id=p_page_id and s.member_user_id=auth.uid() and s.status='active'
      and s.current_period_start<=now() and s.current_period_end>now()
  );
$$;
revoke all on function public.frnxup_memberships_member_has_access(uuid) from public,anon;
grant execute on function public.frnxup_memberships_member_has_access(uuid) to authenticated;

-- Called only by the shared payment webhook after provider signature validation
-- and an independent provider-side transaction verification.
create or replace function public.frnxup_payment_confirm_membership(
  p_transaction_id uuid,p_provider_reference text,p_provider_status text default null
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_tx public.frnxup_payment_transactions%rowtype; v_sub public.frnxup_creator_membership_subscriptions%rowtype;
  v_plan public.frnxup_creator_membership_plans%rowtype; v_now timestamptz:=now();
  v_fee bigint; v_net bigint; v_usd bigint; v_period_start timestamptz; v_period_end timestamptz;
begin
  select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id for update;
  if not found then raise exception 'Payment transaction not found'; end if;
  if v_tx.product_type<>'creator_membership' or v_tx.membership_subscription_id is null then raise exception 'Unsupported payment product'; end if;
  if v_tx.status='successful' then return jsonb_build_object('ok',true,'already_processed',true); end if;
  if v_tx.status not in ('pending','under_review') then raise exception 'Membership payment is not eligible for settlement'; end if;
  select * into v_sub from public.frnxup_creator_membership_subscriptions where id=v_tx.membership_subscription_id for update;
  if not found then raise exception 'Membership subscription record not found'; end if;
  select * into v_plan from public.frnxup_creator_membership_plans where id=v_tx.membership_plan_id;
  if not found or v_sub.plan_id<>v_plan.id or v_sub.member_user_id<>v_tx.user_id or v_sub.page_id<>v_plan.page_id then
    raise exception 'Membership order does not match the stored plan and subscriber';
  end if;
  if v_tx.currency_code<>'NGN' or v_tx.membership_period_months not in (1,12)
     or v_tx.membership_fx_units_per_usd is null or v_tx.membership_fx_units_per_usd<=0 then
    raise exception 'Membership settlement snapshot is incomplete';
  end if;
  v_fee:=round(v_tx.amount_minor::numeric*v_tx.membership_platform_fee_bps/10000)::bigint;
  v_net:=greatest(0,v_tx.amount_minor-v_fee);
  v_usd:=round(v_net::numeric/v_tx.membership_fx_units_per_usd)::bigint;
  if v_usd<=0 then raise exception 'Membership net proceeds are below the minimum USD ledger unit'; end if;
  v_period_start:=case when v_sub.status='active' and v_sub.current_period_end>v_now then v_sub.current_period_end else v_now end;
  v_period_end:=v_period_start+make_interval(months=>v_tx.membership_period_months);
  update public.frnxup_creator_membership_subscriptions set status='active',
    current_period_start=case when v_sub.status='active' and v_sub.current_period_end>v_now then current_period_start else v_period_start end,
    current_period_end=v_period_end,cancel_at_period_end=false,cancel_requested_at=null,
    latest_transaction_id=v_tx.id,updated_at=v_now where id=v_sub.id;
  insert into public.frnxup_monetization_earnings_ledger(
    page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,
    qualified_views,qualified_ad_impressions,description,created_by,source_payment_transaction_id
  ) values(
    v_sub.page_id,v_sub.owner_user_id,'earning',v_usd,v_usd,'USD',0,0,
    'Paid membership: '||v_plan.title||' ('||v_tx.membership_period_months||' month period; net proceeds converted from NGN using the checkout FX snapshot)',
    null,v_tx.id
  ) on conflict(source_payment_transaction_id) where source_payment_transaction_id is not null do nothing;
  update public.frnxup_payment_transactions set status='successful',provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=v_now,updated_at=v_now,failure_reason=null
    where id=v_tx.id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(null,'membership_payment_settled','creator_membership_subscription',v_sub.id,
      jsonb_build_object('transaction_id',v_tx.id,'page_id',v_sub.page_id,'gross_ngn_minor',v_tx.amount_minor,
        'fee_ngn_minor',v_fee,'creator_net_ngn_minor',v_net,'fx_units_per_usd',v_tx.membership_fx_units_per_usd,'creator_net_usd_cents',v_usd));
  return jsonb_build_object('ok',true,'subscription_id',v_sub.id,'creator_net_usd_cents',v_usd,'period_end',v_period_end);
end $$;
revoke all on function public.frnxup_payment_confirm_membership(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_membership(uuid,text,text) to service_role;

create or replace function public.frnxup_memberships_admin_overview()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_settings public.frnxup_creator_membership_settings%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select * into v_settings from public.frnxup_creator_membership_settings where id=true;
  return jsonb_build_object('ok',true,'settings',to_jsonb(v_settings),
    'active_plans',(select count(*) from public.frnxup_creator_membership_plans where status='active'),
    'active_subscriptions',(select count(*) from public.frnxup_creator_membership_subscriptions where status='active' and current_period_end>now()),
    'paid_transactions',(select count(*) from public.frnxup_payment_transactions where product_type='creator_membership' and status='successful'),
    'ngn_fx_ready',exists(select 1 from public.frnxup_monetization_fx_rates where target_currency_code='NGN' and status='active' and valid_from<=now() and expires_at>now()),
    'providers',(select coalesce(jsonb_agg(jsonb_build_object('provider',provider,'enabled',enabled) order by priority),'[]'::jsonb) from public.frnxup_payment_provider_settings));
end $$;
revoke all on function public.frnxup_memberships_admin_overview() from public,anon;
grant execute on function public.frnxup_memberships_admin_overview() to authenticated;

create or replace function public.frnxup_memberships_admin_set_settings(p_sales_enabled boolean,p_platform_fee_bps integer)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_platform_fee_bps is null or p_platform_fee_bps not between 0 and 5000 then raise exception 'Platform fee must be between 0%% and 50%%'; end if;
  if p_sales_enabled and not exists(select 1 from public.frnxup_monetization_fx_rates where target_currency_code='NGN' and status='active' and valid_from<=now() and expires_at>now()) then
    raise exception 'Publish a current NGN/USD FX rate before enabling creator memberships';
  end if;
  update public.frnxup_creator_membership_settings set sales_enabled=p_sales_enabled,platform_fee_bps=p_platform_fee_bps,
    updated_by=auth.uid(),updated_at=now() where id=true;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
    values(auth.uid(),'membership_settings_updated','creator_membership_settings',jsonb_build_object('sales_enabled',p_sales_enabled,'platform_fee_bps',p_platform_fee_bps));
  return jsonb_build_object('ok',true,'sales_enabled',p_sales_enabled,'platform_fee_bps',p_platform_fee_bps);
end $$;
revoke all on function public.frnxup_memberships_admin_set_settings(boolean,integer) from public,anon;
grant execute on function public.frnxup_memberships_admin_set_settings(boolean,integer) to authenticated;

commit;
