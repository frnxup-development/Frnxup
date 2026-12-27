-- FRNXUP MONETIZATION PHASE 12: CREATOR & BRAND PARTNERSHIPS
-- Reuses verified ad_business_accounts, creator approval, Payment Hub,
-- FX snapshots, and the existing USD creator earnings ledger.
begin;

create table if not exists public.frnxup_partnership_settings (
  id boolean primary key default true check (id),
  partnerships_enabled boolean not null default false,
  campaign_creation_enabled boolean not null default false,
  creator_applications_enabled boolean not null default false,
  platform_fee_bps integer not null default 1000 check (platform_fee_bps between 0 and 5000),
  minimum_deal_usd_cents bigint not null default 1000 check (minimum_deal_usd_cents between 100 and 100000000),
  maximum_deal_usd_cents bigint not null default 10000000 check (maximum_deal_usd_cents between 100 and 100000000000),
  max_active_deals_per_creator integer not null default 5 check (max_active_deals_per_creator between 1 and 100),
  require_approved_creator boolean not null default true,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_partnership_settings(id) values(true) on conflict(id) do nothing;

create table if not exists public.frnxup_partnership_creator_profiles (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null unique references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  headline text not null default '' check (char_length(headline)<=120),
  bio text not null default '' check (char_length(bio)<=2000),
  categories text[] not null default '{}' check (cardinality(categories)<=12),
  country text not null default 'Nigeria' check (char_length(country)<=80),
  state text,
  audience_size_claimed bigint not null default 0 check (audience_size_claimed>=0),
  collaboration_types text[] not null default '{sponsored_post,video,story,review}'::text[] check (cardinality(collaboration_types)<=10),
  starting_rate_usd_cents bigint not null default 0 check (starting_rate_usd_cents>=0),
  portfolio_urls text[] not null default '{}' check (cardinality(portfolio_urls)<=12),
  contact_email text,
  is_public boolean not null default true,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
  verification_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_partnership_creator_discovery_idx
  on public.frnxup_partnership_creator_profiles(verification_status,is_public,country,updated_at desc);

create table if not exists public.frnxup_partnership_campaigns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.ad_business_accounts(id) on delete restrict,
  brand_owner_id uuid not null references public.profiles(id) on delete restrict,
  campaign_name text not null check (char_length(trim(campaign_name)) between 3 and 120),
  brand_overview text not null default '' check (char_length(brand_overview)<=2000),
  campaign_brief text not null check (char_length(trim(campaign_brief)) between 30 and 8000),
  objective text not null default 'awareness' check (objective in ('awareness','traffic','engagement','leads','sales','ugc')), 
  category text not null default 'General' check (char_length(category)<=80),
  target_country text not null default 'Nigeria' check (char_length(target_country)<=80),
  target_audience text not null default '' check (char_length(target_audience)<=1200),
  budget_usd_cents bigint not null check (budget_usd_cents between 1000 and 100000000000),
  creator_rate_min_usd_cents bigint not null default 1000 check (creator_rate_min_usd_cents>=100),
  creator_rate_max_usd_cents bigint not null default 100000 check (creator_rate_max_usd_cents>=creator_rate_min_usd_cents),
  creator_slots smallint not null default 1 check (creator_slots between 1 and 500),
  required_deliverables jsonb not null default '[{"key":"primary_post","label":"Primary sponsored post","type":"post"}]'::jsonb,
  application_deadline timestamptz,
  delivery_deadline timestamptz,
  status text not null default 'pending_review' check (status in ('draft','pending_review','open','paused','filled','completed','rejected','cancelled')),
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (creator_rate_max_usd_cents<=budget_usd_cents),
  check (application_deadline is null or application_deadline>created_at),
  check (delivery_deadline is null or application_deadline is null or delivery_deadline>application_deadline),
  check (jsonb_typeof(required_deliverables)='array' and jsonb_array_length(required_deliverables) between 1 and 12)
);
create index if not exists frnxup_partnership_campaigns_discovery_idx
  on public.frnxup_partnership_campaigns(status,category,target_country,application_deadline,created_at desc);
create index if not exists frnxup_partnership_campaigns_brand_idx
  on public.frnxup_partnership_campaigns(brand_owner_id,created_at desc);

create table if not exists public.frnxup_partnership_applications (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.frnxup_partnership_campaigns(id) on delete restrict,
  creator_profile_id uuid not null references public.frnxup_partnership_creator_profiles(id) on delete restrict,
  creator_page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  creator_user_id uuid not null references public.profiles(id) on delete restrict,
  brand_owner_id uuid not null references public.profiles(id) on delete restrict,
  pitch text not null default '' check (char_length(pitch)<=2000),
  proposed_rate_usd_cents bigint check (proposed_rate_usd_cents is null or proposed_rate_usd_cents between 100 and 100000000),
  status text not null default 'pending' check (status in ('pending','invited','shortlisted','accepted','rejected','withdrawn')),
  brand_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(campaign_id,creator_page_id)
);
create index if not exists frnxup_partnership_applications_creator_idx
  on public.frnxup_partnership_applications(creator_user_id,status,created_at desc);
create index if not exists frnxup_partnership_applications_brand_idx
  on public.frnxup_partnership_applications(brand_owner_id,status,created_at desc);

create table if not exists public.frnxup_partnership_deals (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.frnxup_partnership_applications(id) on delete restrict,
  campaign_id uuid not null references public.frnxup_partnership_campaigns(id) on delete restrict,
  business_id uuid not null references public.ad_business_accounts(id) on delete restrict,
  brand_owner_id uuid not null references public.profiles(id) on delete restrict,
  creator_page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  creator_user_id uuid not null references public.profiles(id) on delete restrict,
  agreed_compensation_usd_cents bigint not null check (agreed_compensation_usd_cents between 100 and 100000000000),
  platform_fee_bps integer not null check (platform_fee_bps between 0 and 5000),
  terms text not null check (char_length(trim(terms)) between 30 and 8000),
  content_rights jsonb not null default '{"organic_repost":false,"paid_usage":false,"usage_days":0}'::jsonb,
  required_deliverables jsonb not null default '[]'::jsonb,
  due_at timestamptz,
  brand_accepted_at timestamptz not null default now(),
  creator_accepted_at timestamptz,
  status text not null default 'awaiting_creator' check (status in ('awaiting_creator','awaiting_brand_revision','awaiting_funding','funded','in_progress','submitted','changes_requested','completed','settled','disputed','cancelled','refund_pending_manual','refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (brand_owner_id<>creator_user_id)
);
create index if not exists frnxup_partnership_deals_brand_idx on public.frnxup_partnership_deals(brand_owner_id,status,created_at desc);
create index if not exists frnxup_partnership_deals_creator_idx on public.frnxup_partnership_deals(creator_user_id,status,created_at desc);

-- One funded amount is held per deal. Payment is processed by the shared Frnxup Payment Hub.
create table if not exists public.frnxup_partnership_deal_funds (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null unique references public.frnxup_partnership_deals(id) on delete restrict,
  transaction_id uuid unique references public.frnxup_payment_transactions(id) on delete restrict,
  currency_code text not null default 'NGN' check (currency_code='NGN'),
  amount_minor bigint not null check (amount_minor>0),
  fx_units_per_usd numeric(24,10) not null check (fx_units_per_usd>0),
  gross_usd_cents bigint not null check (gross_usd_cents>0),
  platform_fee_usd_cents bigint not null default 0 check (platform_fee_usd_cents>=0),
  creator_net_usd_cents bigint not null check (creator_net_usd_cents>=0),
  status text not null default 'pending' check (status in ('pending','funded','release_pending','released','refund_pending_manual','refunded','failed')),
  provider_reference text,
  paid_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.frnxup_payment_transactions
  add column if not exists wallet_topup_order_id uuid,
  add column if not exists partnership_deal_id uuid references public.frnxup_partnership_deals(id) on delete restrict;
-- Keep all prior Payment Hub product branches intact, including Phase 11 wallet top-ups.
alter table public.frnxup_payment_transactions
  drop constraint if exists frnxup_payment_transactions_product_type_check,
  drop constraint if exists frnxup_payment_transactions_product_reference_check,
  drop constraint if exists frnxup_payment_transactions_check;
alter table public.frnxup_payment_transactions
  add constraint frnxup_payment_transactions_product_type_check
    check (product_type in ('ads_campaign','creator_membership','digital_product','wallet_topup','creator_partnership')),
  add constraint frnxup_payment_transactions_product_reference_check check (
    (product_type='ads_campaign' and campaign_id is not null and membership_plan_id is null and membership_subscription_id is null and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is null and wallet_topup_order_id is null and partnership_deal_id is null)
    or (product_type='creator_membership' and campaign_id is null and campaign_payment_id is null and membership_plan_id is not null and membership_subscription_id is not null and membership_period_months in (1,12) and membership_fx_units_per_usd>0 and membership_platform_fee_bps between 0 and 5000 and digital_product_id is null and wallet_topup_order_id is null and partnership_deal_id is null)
    or (product_type='digital_product' and campaign_id is null and campaign_payment_id is null and membership_plan_id is null and membership_subscription_id is null and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is not null and wallet_topup_order_id is null and partnership_deal_id is null)
    or (product_type='wallet_topup' and campaign_id is null and campaign_payment_id is null and membership_plan_id is null and membership_subscription_id is null and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is null and wallet_topup_order_id is not null and partnership_deal_id is null)
    or (product_type='creator_partnership' and campaign_id is null and campaign_payment_id is null and membership_plan_id is null and membership_subscription_id is null and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is null and wallet_topup_order_id is null and partnership_deal_id is not null)
  );
create unique index if not exists frnxup_partnership_one_open_payment_idx
  on public.frnxup_payment_transactions(partnership_deal_id)
  where product_type='creator_partnership' and status in ('pending','under_review');
create index if not exists frnxup_partnership_funds_status_idx on public.frnxup_partnership_deal_funds(status,created_at desc);

create table if not exists public.frnxup_partnership_deliverables (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.frnxup_partnership_deals(id) on delete restrict,
  deliverable_key text not null check (deliverable_key ~ '^[a-z0-9_-]{2,60}$'),
  title text not null check (char_length(trim(title)) between 3 and 140),
  deliverable_type text not null check (deliverable_type in ('post','video','story','review','link','file','other')),
  content_url text,
  post_id uuid references public.posts(id) on delete set null,
  creator_note text not null default '' check (char_length(creator_note)<=1500),
  submitted_at timestamptz,
  status text not null default 'draft' check (status in ('draft','submitted','changes_requested','approved','rejected')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(deal_id,deliverable_key),
  check (content_url is null or content_url ~ '^https://')
);
create index if not exists frnxup_partnership_deliverables_deal_idx on public.frnxup_partnership_deliverables(deal_id,status,created_at);

create table if not exists public.frnxup_partnership_deal_messages (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.frnxup_partnership_deals(id) on delete cascade,
  sender_user_id uuid not null references public.profiles(id) on delete restrict,
  message text not null check (char_length(trim(message)) between 1 and 3000),
  created_at timestamptz not null default now()
);
create index if not exists frnxup_partnership_messages_deal_idx on public.frnxup_partnership_deal_messages(deal_id,created_at);

create table if not exists public.frnxup_partnership_disputes (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.frnxup_partnership_deals(id) on delete restrict,
  opened_by uuid not null references public.profiles(id) on delete restrict,
  reason text not null check (char_length(trim(reason)) between 20 and 3000),
  status text not null default 'submitted' check (status in ('submitted','in_review','needs_information','resolved_creator','resolved_brand','closed')),
  resolution_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  gateway_refund_required boolean not null default false,
  gateway_refund_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists frnxup_partnership_one_open_dispute_idx
  on public.frnxup_partnership_disputes(deal_id) where status in ('submitted','in_review','needs_information');

create table if not exists public.frnxup_partnership_settlements (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null unique references public.frnxup_partnership_deals(id) on delete restrict,
  creator_page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  creator_user_id uuid not null references public.profiles(id) on delete restrict,
  gross_usd_cents bigint not null check (gross_usd_cents>0),
  platform_fee_usd_cents bigint not null check (platform_fee_usd_cents>=0),
  creator_net_usd_cents bigint not null check (creator_net_usd_cents>0),
  earnings_ledger_id uuid references public.frnxup_monetization_earnings_ledger(id) on delete restrict,
  status text not null default 'posted' check (status in ('posted','reversal_pending','reversed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.frnxup_partnership_events (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid references public.frnxup_partnership_deals(id) on delete cascade,
  campaign_id uuid references public.frnxup_partnership_campaigns(id) on delete cascade,
  actor_user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  event_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_partnership_events_deal_idx on public.frnxup_partnership_events(deal_id,created_at desc);

-- Attach a unique source to the existing USD earnings ledger. A released deal
-- creates exactly one USD earnings entry and then uses the existing Phase 7 payout engine.
alter table public.frnxup_monetization_earnings_ledger
  add column if not exists source_partnership_deal_id uuid references public.frnxup_partnership_deals(id) on delete restrict;
create unique index if not exists frnxup_partnership_earnings_deal_idx
  on public.frnxup_monetization_earnings_ledger(source_partnership_deal_id)
  where source_partnership_deal_id is not null;

-- RLS: public discovery is RPC-only; private financial and contract records are participant/admin-only.
do $$ declare t text; begin
  foreach t in array array[
    'frnxup_partnership_settings','frnxup_partnership_creator_profiles','frnxup_partnership_campaigns',
    'frnxup_partnership_applications','frnxup_partnership_deals','frnxup_partnership_deal_funds',
    'frnxup_partnership_deliverables','frnxup_partnership_deal_messages','frnxup_partnership_disputes',
    'frnxup_partnership_settlements','frnxup_partnership_events'
  ] loop execute format('alter table public.%I enable row level security',t); end loop;
end $$;

 drop policy if exists frnxup_partnership_creator_profiles_read on public.frnxup_partnership_creator_profiles;
 create policy frnxup_partnership_creator_profiles_read on public.frnxup_partnership_creator_profiles for select to authenticated
 using ((owner_user_id=auth.uid()) or (is_public and verification_status='verified') or public.is_admin());
 drop policy if exists frnxup_partnership_creator_profiles_owner on public.frnxup_partnership_creator_profiles;
 create policy frnxup_partnership_creator_profiles_owner on public.frnxup_partnership_creator_profiles for select to authenticated
 using (owner_user_id=auth.uid() or public.is_admin());
 drop policy if exists frnxup_partnership_creator_profiles_admin on public.frnxup_partnership_creator_profiles;
 create policy frnxup_partnership_creator_profiles_admin on public.frnxup_partnership_creator_profiles for all to authenticated
 using (public.is_admin()) with check (public.is_admin());
 drop policy if exists frnxup_partnership_campaigns_read on public.frnxup_partnership_campaigns;
 create policy frnxup_partnership_campaigns_read on public.frnxup_partnership_campaigns for select to authenticated
 using (status in ('open','paused','filled','completed') or brand_owner_id=auth.uid() or public.is_admin());
 drop policy if exists frnxup_partnership_campaigns_admin on public.frnxup_partnership_campaigns;
 create policy frnxup_partnership_campaigns_admin on public.frnxup_partnership_campaigns for all to authenticated
 using (public.is_admin()) with check (public.is_admin());
 drop policy if exists frnxup_partnership_applications_read on public.frnxup_partnership_applications;
 create policy frnxup_partnership_applications_read on public.frnxup_partnership_applications for select to authenticated
 using (creator_user_id=auth.uid() or brand_owner_id=auth.uid() or public.is_admin());
 drop policy if exists frnxup_partnership_deals_read on public.frnxup_partnership_deals;
 create policy frnxup_partnership_deals_read on public.frnxup_partnership_deals for select to authenticated
 using (creator_user_id=auth.uid() or brand_owner_id=auth.uid() or public.is_admin());
 drop policy if exists frnxup_partnership_funds_read on public.frnxup_partnership_deal_funds;
 create policy frnxup_partnership_funds_read on public.frnxup_partnership_deal_funds for select to authenticated
 using (exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and (d.creator_user_id=auth.uid() or d.brand_owner_id=auth.uid())) or public.is_admin());
 drop policy if exists frnxup_partnership_deliverables_read on public.frnxup_partnership_deliverables;
 create policy frnxup_partnership_deliverables_read on public.frnxup_partnership_deliverables for select to authenticated
 using (exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and (d.creator_user_id=auth.uid() or d.brand_owner_id=auth.uid())) or public.is_admin());
 drop policy if exists frnxup_partnership_messages_read on public.frnxup_partnership_deal_messages;
 create policy frnxup_partnership_messages_read on public.frnxup_partnership_deal_messages for select to authenticated
 using (exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and (d.creator_user_id=auth.uid() or d.brand_owner_id=auth.uid())) or public.is_admin());
 drop policy if exists frnxup_partnership_messages_insert on public.frnxup_partnership_deal_messages;
 create policy frnxup_partnership_messages_insert on public.frnxup_partnership_deal_messages for insert to authenticated
 with check (sender_user_id=auth.uid() and exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and (d.creator_user_id=auth.uid() or d.brand_owner_id=auth.uid())));
 drop policy if exists frnxup_partnership_disputes_read on public.frnxup_partnership_disputes;
 create policy frnxup_partnership_disputes_read on public.frnxup_partnership_disputes for select to authenticated
 using (opened_by=auth.uid() or exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and (d.creator_user_id=auth.uid() or d.brand_owner_id=auth.uid())) or public.is_admin());
 drop policy if exists frnxup_partnership_settlements_read on public.frnxup_partnership_settlements;
 create policy frnxup_partnership_settlements_read on public.frnxup_partnership_settlements for select to authenticated
 using (creator_user_id=auth.uid() or exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and d.brand_owner_id=auth.uid()) or public.is_admin());
 drop policy if exists frnxup_partnership_events_read on public.frnxup_partnership_events;
 create policy frnxup_partnership_events_read on public.frnxup_partnership_events for select to authenticated
 using (exists(select 1 from public.frnxup_partnership_deals d where d.id=deal_id and (d.creator_user_id=auth.uid() or d.brand_owner_id=auth.uid())) or exists(select 1 from public.frnxup_partnership_campaigns c where c.id=campaign_id and c.brand_owner_id=auth.uid()) or public.is_admin());
 drop policy if exists frnxup_partnership_settings_admin on public.frnxup_partnership_settings;
 create policy frnxup_partnership_settings_admin on public.frnxup_partnership_settings for all to authenticated
 using (public.is_admin()) with check (public.is_admin());

grant select on public.frnxup_partnership_creator_profiles,public.frnxup_partnership_campaigns,
  public.frnxup_partnership_applications,public.frnxup_partnership_deals,public.frnxup_partnership_deal_funds,
  public.frnxup_partnership_deliverables,public.frnxup_partnership_deal_messages,public.frnxup_partnership_disputes,
  public.frnxup_partnership_settlements,public.frnxup_partnership_events,public.frnxup_partnership_settings to authenticated;
grant insert on public.frnxup_partnership_deal_messages to authenticated;
revoke insert,update,delete on public.frnxup_partnership_applications,public.frnxup_partnership_deals,
  public.frnxup_partnership_deal_funds,public.frnxup_partnership_deliverables,public.frnxup_partnership_disputes,
  public.frnxup_partnership_settlements,public.frnxup_partnership_events from anon,authenticated;

-- Creator media-kit submission. The source Page must belong to the user and be an approved, low-risk creator Page.
create or replace function public.frnxup_partnership_upsert_creator_profile(
  p_page_id uuid,p_headline text,p_bio text,p_categories text[],p_country text,p_state text,
  p_audience_size_claimed bigint,p_collaboration_types text[],p_starting_rate_usd_cents bigint,p_portfolio_urls text[],p_contact_email text,p_is_public boolean
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_page public.frnxup_pages%rowtype; v_settings public.frnxup_partnership_settings%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to create a creator media kit'; end if;
  select * into v_settings from public.frnxup_partnership_settings where id=true;
  if not coalesce(v_settings.partnerships_enabled,false) then raise exception 'Creator partnerships are not yet enabled by Frnxup'; end if;
  select * into v_page from public.frnxup_pages where id=p_page_id and owner_user_id=auth.uid() and status='active';
  if not found then raise exception 'Choose an active Frnxup Page that you own'; end if;
  if (coalesce(v_settings.require_approved_creator,true) and not exists(
    select 1 from public.frnxup_monetization_accounts a where a.page_id=p_page_id and a.owner_user_id=auth.uid() and a.status='approved' and a.risk_status='clear'
  )) or exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p_page_id and rf.status='active') then raise exception 'Your Frnxup Page must have approved creator monetization and clear account standing'; end if;
  insert into public.frnxup_partnership_creator_profiles(page_id,owner_user_id,headline,bio,categories,country,state,audience_size_claimed,collaboration_types,starting_rate_usd_cents,portfolio_urls,contact_email,is_public,verification_status)
  values(p_page_id,auth.uid(),left(trim(coalesce(p_headline,'')),120),left(trim(coalesce(p_bio,'')),2000),coalesce(p_categories,'{}'),left(trim(coalesce(p_country,'Nigeria')),80),nullif(left(trim(coalesce(p_state,'')),80),''),greatest(0,coalesce(p_audience_size_claimed,0)),coalesce(p_collaboration_types,'{}'),greatest(0,coalesce(p_starting_rate_usd_cents,0)),coalesce(p_portfolio_urls,'{}'),nullif(left(trim(coalesce(p_contact_email,'')),254),''),coalesce(p_is_public,true),'pending')
  on conflict(page_id) do update set headline=excluded.headline,bio=excluded.bio,categories=excluded.categories,country=excluded.country,state=excluded.state,audience_size_claimed=excluded.audience_size_claimed,collaboration_types=excluded.collaboration_types,starting_rate_usd_cents=excluded.starting_rate_usd_cents,portfolio_urls=excluded.portfolio_urls,contact_email=excluded.contact_email,is_public=excluded.is_public,verification_status=case when frnxup_partnership_creator_profiles.verification_status='verified' then 'pending' else frnxup_partnership_creator_profiles.verification_status end,updated_at=now()
  returning id into v_id;
  insert into public.frnxup_partnership_events(event_type,actor_user_id,event_details) values('creator_media_kit_submitted',auth.uid(),jsonb_build_object('profile_id',v_id,'page_id',p_page_id));
  return jsonb_build_object('ok',true,'profile_id',v_id,'verification_status','pending');
end $$;
revoke all on function public.frnxup_partnership_upsert_creator_profile(uuid,text,text,text[],text,text,bigint,text[],bigint,text[],text,boolean) from public,anon;
grant execute on function public.frnxup_partnership_upsert_creator_profile(uuid,text,text,text[],text,text,bigint,text[],bigint,text[],text,boolean) to authenticated;

create or replace function public.frnxup_partnership_create_campaign(
  p_business_id uuid,p_campaign_name text,p_brand_overview text,p_campaign_brief text,p_objective text,p_category text,p_target_country text,p_target_audience text,
  p_budget_usd_cents bigint,p_creator_rate_min_usd_cents bigint,p_creator_rate_max_usd_cents bigint,p_creator_slots smallint,
  p_required_deliverables jsonb,p_application_deadline timestamptz,p_delivery_deadline timestamptz
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_business public.ad_business_accounts%rowtype; v_settings public.frnxup_partnership_settings%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to create a brand campaign'; end if;
  select * into v_settings from public.frnxup_partnership_settings where id=true;
  if not coalesce(v_settings.partnerships_enabled,false) or not coalesce(v_settings.campaign_creation_enabled,false) then raise exception 'Brand partnership campaign creation is temporarily unavailable'; end if;
  select * into v_business from public.ad_business_accounts where id=p_business_id and owner_user_id=auth.uid() and verification_status='verified' and coalesce(closed_at is null,true);
  if not found then raise exception 'A verified, active Frnxup business account is required'; end if;
  if p_budget_usd_cents<1000 or p_budget_usd_cents>100000000000 then raise exception 'Campaign budget is outside the permitted range'; end if;
  if p_creator_rate_min_usd_cents<100 or p_creator_rate_max_usd_cents<p_creator_rate_min_usd_cents or p_creator_rate_max_usd_cents>p_budget_usd_cents then raise exception 'Creator compensation range is invalid'; end if;
  insert into public.frnxup_partnership_campaigns(business_id,brand_owner_id,campaign_name,brand_overview,campaign_brief,objective,category,target_country,target_audience,budget_usd_cents,creator_rate_min_usd_cents,creator_rate_max_usd_cents,creator_slots,required_deliverables,application_deadline,delivery_deadline,status)
  values(p_business_id,trim(p_campaign_name),left(coalesce(p_brand_overview,''),2000),trim(p_campaign_brief),coalesce(p_objective,'awareness'),coalesce(p_category,'General'),coalesce(p_target_country,'Nigeria'),left(coalesce(p_target_audience,''),1200),p_budget_usd_cents,p_creator_rate_min_usd_cents,p_creator_rate_max_usd_cents,greatest(1,least(500,coalesce(p_creator_slots,1))),coalesce(p_required_deliverables,'[{"key":"primary_post","label":"Primary sponsored post","type":"post"}]'::jsonb),p_application_deadline,p_delivery_deadline,'pending_review') returning id into v_id;
  insert into public.frnxup_partnership_events(campaign_id,actor_user_id,event_type,event_details) values(v_id,auth.uid(),'campaign_submitted',jsonb_build_object('business_id',p_business_id,'budget_usd_cents',p_budget_usd_cents));
  return jsonb_build_object('ok',true,'campaign_id',v_id,'status','pending_review');
end $$;
revoke all on function public.frnxup_partnership_create_campaign(uuid,text,text,text,text,text,text,text,bigint,bigint,bigint,smallint,jsonb,timestamptz,timestamptz) from public,anon;
grant execute on function public.frnxup_partnership_create_campaign(uuid,text,text,text,text,text,text,text,bigint,bigint,bigint,smallint,jsonb,timestamptz,timestamptz) to authenticated;

create or replace function public.frnxup_partnership_admin_review_campaign(p_campaign_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_action not in ('open','rejected','paused','cancelled') then raise exception 'Unsupported campaign action'; end if;
  update public.frnxup_partnership_campaigns set status=p_action,admin_note=left(nullif(trim(coalesce(p_note,'')),''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_campaign_id;
  if not found then raise exception 'Partnership campaign not found'; end if;
  insert into public.frnxup_partnership_events(campaign_id,actor_user_id,event_type,event_details) values(p_campaign_id,auth.uid(),'campaign_admin_reviewed',jsonb_build_object('action',p_action,'note',p_note));
  return jsonb_build_object('ok',true,'status',p_action);
end $$;
revoke all on function public.frnxup_partnership_admin_review_campaign(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_admin_review_campaign(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_admin_review_creator(p_profile_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_action not in ('verified','rejected','suspended','pending') then raise exception 'Unsupported creator verification action'; end if;
  update public.frnxup_partnership_creator_profiles set verification_status=p_action,verification_note=left(nullif(trim(coalesce(p_note,'')),''),1500),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_profile_id;
  if not found then raise exception 'Creator media kit not found'; end if;
  return jsonb_build_object('ok',true,'verification_status',p_action);
end $$;
revoke all on function public.frnxup_partnership_admin_review_creator(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_admin_review_creator(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_admin_update_settings(p_enabled boolean,p_campaigns_enabled boolean,p_applications_enabled boolean,p_fee_bps integer,p_minimum_deal_usd_cents bigint,p_maximum_deal_usd_cents bigint,p_max_active_deals integer)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 if p_fee_bps not between 0 and 5000 or p_minimum_deal_usd_cents<100 or p_maximum_deal_usd_cents<p_minimum_deal_usd_cents or p_max_active_deals not between 1 and 100 then raise exception 'Partnership settings are outside permitted limits'; end if;
 update public.frnxup_partnership_settings set partnerships_enabled=p_enabled,campaign_creation_enabled=p_campaigns_enabled,creator_applications_enabled=p_applications_enabled,platform_fee_bps=p_fee_bps,minimum_deal_usd_cents=p_minimum_deal_usd_cents,maximum_deal_usd_cents=p_maximum_deal_usd_cents,max_active_deals_per_creator=p_max_active_deals,updated_by=auth.uid(),updated_at=now() where id=true;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_partnership_admin_update_settings(boolean,boolean,boolean,integer,bigint,bigint,integer) from public,anon;
grant execute on function public.frnxup_partnership_admin_update_settings(boolean,boolean,boolean,integer,bigint,bigint,integer) to authenticated;

create or replace function public.frnxup_partnership_submit_application(p_campaign_id uuid,p_page_id uuid,p_pitch text,p_proposed_rate_usd_cents bigint default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_campaign public.frnxup_partnership_campaigns%rowtype; v_profile public.frnxup_partnership_creator_profiles%rowtype; v_settings public.frnxup_partnership_settings%rowtype; v_id uuid;
begin
 if auth.uid() is null then raise exception 'Sign in before applying'; end if;
 select * into v_settings from public.frnxup_partnership_settings where id=true;
 if not coalesce(v_settings.partnerships_enabled,false) or not coalesce(v_settings.creator_applications_enabled,false) then raise exception 'Creator applications are temporarily unavailable'; end if;
 select * into v_campaign from public.frnxup_partnership_campaigns where id=p_campaign_id and status='open' and (application_deadline is null or application_deadline>now());
 if not found then raise exception 'This campaign is no longer accepting applications'; end if;
 if v_campaign.brand_owner_id=auth.uid() then raise exception 'You cannot apply to your own brand campaign'; end if;
 select * into v_profile from public.frnxup_partnership_creator_profiles p where page_id=p_page_id and owner_user_id=auth.uid() and verification_status='verified' and is_public
   and exists(select 1 from public.frnxup_monetization_accounts ma where ma.page_id=p.page_id and ma.owner_user_id=p.owner_user_id and ma.status='approved' and ma.risk_status='clear')
   and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p.page_id and rf.status='active');
 if not found then raise exception 'Submit a creator media kit and maintain approved creator status before applying'; end if;
 if p_proposed_rate_usd_cents is not null and (p_proposed_rate_usd_cents<v_campaign.creator_rate_min_usd_cents or p_proposed_rate_usd_cents>v_campaign.creator_rate_max_usd_cents) then raise exception 'Your proposed rate must be within the campaign rate range'; end if;
 insert into public.frnxup_partnership_applications(campaign_id,creator_profile_id,creator_page_id,creator_user_id,brand_owner_id,pitch,proposed_rate_usd_cents)
 values(p_campaign_id,v_profile.id,p_page_id,auth.uid(),v_campaign.brand_owner_id,left(trim(coalesce(p_pitch,'')),2000),p_proposed_rate_usd_cents)
 returning id into v_id;
 insert into public.frnxup_partnership_events(campaign_id,actor_user_id,event_type,event_details) values(p_campaign_id,auth.uid(),'creator_applied',jsonb_build_object('application_id',v_id,'page_id',p_page_id));
 return jsonb_build_object('ok',true,'application_id',v_id,'status','pending');
end $$;
revoke all on function public.frnxup_partnership_submit_application(uuid,uuid,text,bigint) from public,anon;
grant execute on function public.frnxup_partnership_submit_application(uuid,uuid,text,bigint) to authenticated;

create or replace function public.frnxup_partnership_invite_creator(p_campaign_id uuid,p_page_id uuid,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_campaign public.frnxup_partnership_campaigns%rowtype; v_profile public.frnxup_partnership_creator_profiles%rowtype; v_id uuid;
begin
 select * into v_campaign from public.frnxup_partnership_campaigns where id=p_campaign_id and brand_owner_id=auth.uid() and status='open';
 if not found then raise exception 'Open campaign not found for your brand'; end if;
 select * into v_profile from public.frnxup_partnership_creator_profiles p where page_id=p_page_id and verification_status='verified' and is_public
   and exists(select 1 from public.frnxup_monetization_accounts ma where ma.page_id=p.page_id and ma.owner_user_id=p.owner_user_id and ma.status='approved' and ma.risk_status='clear')
   and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p.page_id and rf.status='active');
 if not found then raise exception 'Verified public creator profile with current approved standing not found'; end if;
 if exists(select 1 from public.frnxup_partnership_applications a where a.campaign_id=p_campaign_id and a.creator_page_id=p_page_id and (a.status in ('accepted','shortlisted') or exists(select 1 from public.frnxup_partnership_deals d where d.application_id=a.id and d.status not in ('cancelled','refunded')))) then
   raise exception 'This creator already has an active application or partnership for the campaign';
 end if;
 insert into public.frnxup_partnership_applications(campaign_id,creator_profile_id,creator_page_id,creator_user_id,brand_owner_id,pitch,status,brand_note)
 values(p_campaign_id,v_profile.id,p_page_id,v_profile.owner_user_id,auth.uid(),'', 'invited',left(coalesce(p_note,''),1200))
 on conflict(campaign_id,creator_page_id) do update set status='invited',brand_note=excluded.brand_note,updated_at=now()
 returning id into v_id;
 return jsonb_build_object('ok',true,'application_id',v_id,'status','invited');
end $$;
revoke all on function public.frnxup_partnership_invite_creator(uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_partnership_invite_creator(uuid,uuid,text) to authenticated;

create or replace function public.frnxup_partnership_review_application(p_application_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_app public.frnxup_partnership_applications%rowtype;
begin
 select * into v_app from public.frnxup_partnership_applications where id=p_application_id and brand_owner_id=auth.uid() for update;
 if not found then raise exception 'Application not found for your brand'; end if;
 if p_action not in ('shortlisted','accepted','rejected') then raise exception 'Unsupported application action'; end if;
 if v_app.status in ('withdrawn','rejected') then raise exception 'This application is already closed'; end if;
 if v_app.status='invited' and p_action='accepted' then raise exception 'The invited creator must accept the invitation before the brand can create an agreement'; end if;
 update public.frnxup_partnership_applications set status=p_action,brand_note=left(nullif(trim(coalesce(p_note,'')),''),1200),updated_at=now() where id=p_application_id;
 insert into public.frnxup_partnership_events(campaign_id,actor_user_id,event_type,event_details) values(v_app.campaign_id,auth.uid(),'application_reviewed',jsonb_build_object('application_id',p_application_id,'action',p_action));
 return jsonb_build_object('ok',true,'status',p_action);
end $$;
revoke all on function public.frnxup_partnership_review_application(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_review_application(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_creator_respond_application(p_application_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_app public.frnxup_partnership_applications%rowtype; v_next text;
begin
 select * into v_app from public.frnxup_partnership_applications where id=p_application_id and creator_user_id=auth.uid() for update;
 if not found then raise exception 'This application is not assigned to your creator account'; end if;
 if p_action='accept_invitation' and v_app.status='invited' then v_next:='accepted';
 elsif p_action='decline_invitation' and v_app.status='invited' then v_next:='withdrawn';
 elsif p_action='withdraw' and v_app.status in ('pending','shortlisted') then v_next:='withdrawn';
 else raise exception 'This application cannot be changed from its current status'; end if;
 update public.frnxup_partnership_applications set status=v_next,updated_at=now() where id=p_application_id;
 insert into public.frnxup_partnership_events(campaign_id,actor_user_id,event_type,event_details) values(v_app.campaign_id,auth.uid(),'creator_application_response',jsonb_build_object('application_id',p_application_id,'action',p_action,'note',left(coalesce(p_note,''),1000)));
 return jsonb_build_object('ok',true,'status',v_next);
end $$;
revoke all on function public.frnxup_partnership_creator_respond_application(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_creator_respond_application(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_create_deal(p_application_id uuid,p_agreed_compensation_usd_cents bigint,p_terms text,p_content_rights jsonb,p_due_at timestamptz default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_app public.frnxup_partnership_applications%rowtype; v_campaign public.frnxup_partnership_campaigns%rowtype; v_settings public.frnxup_partnership_settings%rowtype; v_id uuid; v_fee integer; v_reserved bigint; v_slots_used integer;
begin
 select * into v_app from public.frnxup_partnership_applications where id=p_application_id and brand_owner_id=auth.uid() for update;
 if not found or v_app.status<>'accepted' then raise exception 'The creator and brand must both accept the invitation or application before creating a deal'; end if;
 select * into v_campaign from public.frnxup_partnership_campaigns where id=v_app.campaign_id;
 select * into v_settings from public.frnxup_partnership_settings where id=true;
 if p_agreed_compensation_usd_cents<v_settings.minimum_deal_usd_cents or p_agreed_compensation_usd_cents>v_settings.maximum_deal_usd_cents then raise exception 'Agreed compensation is outside Frnxup limits'; end if;
 if p_agreed_compensation_usd_cents<v_campaign.creator_rate_min_usd_cents or p_agreed_compensation_usd_cents>v_campaign.creator_rate_max_usd_cents then raise exception 'Agreed compensation must be within the campaign range'; end if;
 select coalesce(sum(d.agreed_compensation_usd_cents),0),count(*)::integer into v_reserved,v_slots_used from public.frnxup_partnership_deals d where d.campaign_id=v_campaign.id and d.status not in ('cancelled','refunded');
 if v_slots_used>=v_campaign.creator_slots then raise exception 'All creator slots in this campaign are already committed'; end if;
 if v_reserved+p_agreed_compensation_usd_cents>v_campaign.budget_usd_cents then raise exception 'The campaign does not have enough uncommitted budget for this deal'; end if;
 if (select count(*) from public.frnxup_partnership_deals d where d.creator_user_id=v_app.creator_user_id and d.status in ('awaiting_creator','awaiting_funding','funded','in_progress','submitted','changes_requested','disputed'))>=v_settings.max_active_deals_per_creator then raise exception 'Creator has reached the current active deal limit'; end if;
 v_fee:=coalesce(v_settings.platform_fee_bps,1000);
 insert into public.frnxup_partnership_deals(application_id,campaign_id,business_id,brand_owner_id,creator_page_id,creator_user_id,agreed_compensation_usd_cents,platform_fee_bps,terms,content_rights,required_deliverables,due_at)
 values(v_app.id,v_campaign.id,v_campaign.business_id,v_app.brand_owner_id,v_app.creator_page_id,v_app.creator_user_id,p_agreed_compensation_usd_cents,v_fee,trim(p_terms),coalesce(p_content_rights,'{}'::jsonb),v_campaign.required_deliverables,coalesce(p_due_at,v_campaign.delivery_deadline)) returning id into v_id;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(v_id,v_campaign.id,auth.uid(),'deal_terms_issued',jsonb_build_object('application_id',p_application_id,'gross_usd_cents',p_agreed_compensation_usd_cents,'platform_fee_bps',v_fee));
 return jsonb_build_object('ok',true,'deal_id',v_id,'status','awaiting_creator');
end $$;
revoke all on function public.frnxup_partnership_create_deal(uuid,bigint,text,jsonb,timestamptz) from public,anon;
grant execute on function public.frnxup_partnership_create_deal(uuid,bigint,text,jsonb,timestamptz) to authenticated;

create or replace function public.frnxup_partnership_creator_counter_deal(p_deal_id uuid,p_counter_compensation_usd_cents bigint,p_counter_terms text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype; v_campaign public.frnxup_partnership_campaigns%rowtype; v_settings public.frnxup_partnership_settings%rowtype; v_reserved bigint;
begin
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id and creator_user_id=auth.uid() and status='awaiting_creator' for update;
 if not found then raise exception 'This deal is not currently open for your counter-offer'; end if;
 select * into v_campaign from public.frnxup_partnership_campaigns where id=v_deal.campaign_id;
 select * into v_settings from public.frnxup_partnership_settings where id=true;
 if p_counter_compensation_usd_cents<v_campaign.creator_rate_min_usd_cents or p_counter_compensation_usd_cents>v_campaign.creator_rate_max_usd_cents or p_counter_compensation_usd_cents<v_settings.minimum_deal_usd_cents or p_counter_compensation_usd_cents>v_settings.maximum_deal_usd_cents then raise exception 'Your counter-offer must stay within the Frnxup and campaign rate limits'; end if;
 select coalesce(sum(agreed_compensation_usd_cents),0) into v_reserved from public.frnxup_partnership_deals where campaign_id=v_deal.campaign_id and id<>v_deal.id and status not in ('cancelled','refunded');
 if v_reserved+p_counter_compensation_usd_cents>v_campaign.budget_usd_cents then raise exception 'The counter-offer would exceed the campaign budget'; end if;
 update public.frnxup_partnership_deals set agreed_compensation_usd_cents=p_counter_compensation_usd_cents,terms=trim(p_counter_terms),status='awaiting_brand_revision',creator_accepted_at=null,updated_at=now() where id=p_deal_id;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(p_deal_id,v_deal.campaign_id,auth.uid(),'creator_counter_offer',jsonb_build_object('proposed_usd_cents',p_counter_compensation_usd_cents,'note',left(coalesce(p_note,''),1000)));
 return jsonb_build_object('ok',true,'status','awaiting_brand_revision');
end $$;
revoke all on function public.frnxup_partnership_creator_counter_deal(uuid,bigint,text,text) from public,anon;
grant execute on function public.frnxup_partnership_creator_counter_deal(uuid,bigint,text,text) to authenticated;

create or replace function public.frnxup_partnership_brand_decide_counter(p_deal_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype;
begin
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id and brand_owner_id=auth.uid() and status='awaiting_brand_revision' for update;
 if not found then raise exception 'No creator counter-offer is waiting for your response'; end if;
 if p_action not in ('accept','decline') then raise exception 'Choose accept or decline'; end if;
 update public.frnxup_partnership_deals set status=case when p_action='accept' then 'awaiting_creator' else 'cancelled' end,brand_accepted_at=case when p_action='accept' then now() else brand_accepted_at end,updated_at=now() where id=p_deal_id;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(p_deal_id,v_deal.campaign_id,auth.uid(),'brand_counter_offer_decided',jsonb_build_object('action',p_action,'note',left(coalesce(p_note,''),1000)));
 return jsonb_build_object('ok',true,'status',case when p_action='accept' then 'awaiting_creator' else 'cancelled' end);
end $$;
revoke all on function public.frnxup_partnership_brand_decide_counter(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_brand_decide_counter(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_creator_accept_deal(p_deal_id uuid,p_accept boolean,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype;
begin
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id and creator_user_id=auth.uid() for update;
 if not found or v_deal.status<>'awaiting_creator' then raise exception 'This deal is not awaiting your response'; end if;
 if not p_accept then update public.frnxup_partnership_deals set status='cancelled',updated_at=now() where id=p_deal_id;
 else update public.frnxup_partnership_deals set creator_accepted_at=now(),status='awaiting_funding',updated_at=now() where id=p_deal_id; end if;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(p_deal_id,v_deal.campaign_id,auth.uid(),case when p_accept then 'creator_accepted_deal' else 'creator_declined_deal' end,jsonb_build_object('note',left(coalesce(p_note,''),1000)));
 return jsonb_build_object('ok',true,'status',case when p_accept then 'awaiting_funding' else 'cancelled' end);
end $$;
revoke all on function public.frnxup_partnership_creator_accept_deal(uuid,boolean,text) from public,anon;
grant execute on function public.frnxup_partnership_creator_accept_deal(uuid,boolean,text) to authenticated;

create or replace function public.frnxup_partnership_prepare_checkout(p_deal_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype; v_rate public.frnxup_monetization_fx_rates%rowtype; v_fund public.frnxup_partnership_deal_funds%rowtype; v_tx public.frnxup_payment_transactions%rowtype; v_amount bigint; v_fee bigint; v_net bigint;
begin
 if auth.uid() is null then raise exception 'Sign in to fund this partnership'; end if;
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id and brand_owner_id=auth.uid() for update;
 if not found or v_deal.status not in ('awaiting_funding') then raise exception 'This deal is not ready for brand funding'; end if;
 select * into v_rate from public.frnxup_monetization_fx_rates where target_currency_code='NGN' and status='active' and valid_from<=now() and expires_at>now() order by valid_from desc limit 1;
 if not found then raise exception 'A current USD to NGN exchange rate is required before partnership checkout'; end if;
 v_amount:=round(v_deal.agreed_compensation_usd_cents::numeric*v_rate.units_per_usd)::bigint;
 v_fee:=round(v_deal.agreed_compensation_usd_cents::numeric*v_deal.platform_fee_bps/10000)::bigint;
 v_net:=v_deal.agreed_compensation_usd_cents-v_fee;
 select * into v_fund from public.frnxup_partnership_deal_funds where deal_id=p_deal_id for update;
 if found and v_fund.status='funded' then raise exception 'This deal is already funded'; end if;
 if found and v_fund.status='pending' and v_fund.transaction_id is not null then
   select * into v_tx from public.frnxup_payment_transactions where id=v_fund.transaction_id;
   if found and v_tx.status='pending' and v_tx.checkout_url is not null then
     return jsonb_build_object('ok',true,'existing_checkout_url',v_tx.checkout_url,'existing_reference',v_tx.merchant_reference,'existing_provider',v_tx.provider,'existing_method',v_tx.payment_method,'fund_id',v_fund.id,'amount_minor',v_fund.amount_minor,'currency_code','NGN');
   elsif found and v_tx.status in ('under_review','successful') then raise exception 'A previous partnership payment is still being verified';
   elsif found and v_tx.status='pending' and v_tx.created_at>now()-interval '10 minutes' then raise exception 'A previous checkout is still being prepared; try again shortly';
   elsif found and v_tx.status='pending' then update public.frnxup_payment_transactions set status='failed',failure_reason='Partnership checkout initialization expired.',updated_at=now() where id=v_tx.id;
   end if;
 end if;
 if v_fund.id is null then
   insert into public.frnxup_partnership_deal_funds(deal_id,amount_minor,fx_units_per_usd,gross_usd_cents,platform_fee_usd_cents,creator_net_usd_cents)
   values(p_deal_id,v_amount,v_rate.units_per_usd,v_deal.agreed_compensation_usd_cents,v_fee,v_net) returning * into v_fund;
 else
   update public.frnxup_partnership_deal_funds set transaction_id=null,amount_minor=v_amount,fx_units_per_usd=v_rate.units_per_usd,gross_usd_cents=v_deal.agreed_compensation_usd_cents,platform_fee_usd_cents=v_fee,creator_net_usd_cents=v_net,status='pending',provider_reference=null,updated_at=now() where id=v_fund.id returning * into v_fund;
 end if;
 return jsonb_build_object('ok',true,'fund_id',v_fund.id,'deal_id',p_deal_id,'campaign_name',(select campaign_name from public.frnxup_partnership_campaigns where id=v_deal.campaign_id),'amount_minor',v_amount,'currency_code','NGN','gross_usd_cents',v_deal.agreed_compensation_usd_cents,'fx_units_per_usd',v_rate.units_per_usd);
end $$;
revoke all on function public.frnxup_partnership_prepare_checkout(uuid) from public,anon;
grant execute on function public.frnxup_partnership_prepare_checkout(uuid) to authenticated;

create or replace function public.frnxup_payment_confirm_partnership(p_transaction_id uuid,p_provider_reference text,p_provider_status text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_tx public.frnxup_payment_transactions%rowtype; v_fund public.frnxup_partnership_deal_funds%rowtype; v_deal public.frnxup_partnership_deals%rowtype;
begin
 select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id and product_type='creator_partnership' for update;
 if not found then raise exception 'Partnership payment transaction not found'; end if;
 if v_tx.status='successful' then return jsonb_build_object('ok',true,'already_processed',true); end if;
 if v_tx.status not in ('pending','under_review') then raise exception 'Partnership payment is not in a payable state'; end if;
 select * into v_fund from public.frnxup_partnership_deal_funds where transaction_id=p_transaction_id for update;
 if not found or v_fund.status<>'pending' or v_fund.amount_minor<>v_tx.amount_minor or v_tx.currency_code<>'NGN' then raise exception 'Partnership funding record does not match the verified payment'; end if;
 select * into v_deal from public.frnxup_partnership_deals where id=v_fund.deal_id for update;
 if not found or v_deal.status<>'awaiting_funding' then raise exception 'Partnership deal cannot accept funding in its current state'; end if;
 update public.frnxup_payment_transactions set status='successful',provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=now(),updated_at=now(),failure_reason=null where id=p_transaction_id;
 update public.frnxup_partnership_deal_funds set status='funded',provider_reference=coalesce(nullif(p_provider_reference,''),v_tx.merchant_reference),paid_at=now(),updated_at=now() where id=v_fund.id;
 update public.frnxup_partnership_deals set status='funded',updated_at=now() where id=v_deal.id;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,event_type,event_details) values(v_deal.id,v_deal.campaign_id,'deal_funding_verified',jsonb_build_object('transaction_id',p_transaction_id,'gross_usd_cents',v_fund.gross_usd_cents,'fx_units_per_usd',v_fund.fx_units_per_usd));
 return jsonb_build_object('ok',true,'deal_id',v_deal.id,'fund_status','funded');
end $$;
revoke all on function public.frnxup_payment_confirm_partnership(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_partnership(uuid,text,text) to service_role;

create or replace function public.frnxup_partnership_submit_deliverable(p_deal_id uuid,p_key text,p_title text,p_type text,p_content_url text,p_post_id uuid,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype; v_id uuid;
begin
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id and creator_user_id=auth.uid() for update;
 if not found or v_deal.status not in ('funded','in_progress','changes_requested') then raise exception 'This deal is not accepting creator deliverables'; end if;
 if not exists(select 1 from jsonb_array_elements(v_deal.required_deliverables) x where x->>'key'=p_key) then raise exception 'This deliverable is not listed in the signed agreement'; end if;
 insert into public.frnxup_partnership_deliverables(deal_id,deliverable_key,title,deliverable_type,content_url,post_id,creator_note,submitted_at,status)
 values(p_deal_id,p_key,trim(p_title),p_type,nullif(trim(coalesce(p_content_url,'')),''),p_post_id,left(coalesce(p_note,''),1500),now(),'submitted')
 on conflict(deal_id,deliverable_key) do update set title=excluded.title,deliverable_type=excluded.deliverable_type,content_url=excluded.content_url,post_id=excluded.post_id,creator_note=excluded.creator_note,submitted_at=now(),status='submitted',review_note=null,reviewed_by=null,reviewed_at=null,updated_at=now()
 returning id into v_id;
 update public.frnxup_partnership_deals set status='submitted',updated_at=now() where id=p_deal_id;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(p_deal_id,v_deal.campaign_id,auth.uid(),'deliverable_submitted',jsonb_build_object('deliverable_id',v_id,'key',p_key));
 return jsonb_build_object('ok',true,'deliverable_id',v_id,'status','submitted');
end $$;
revoke all on function public.frnxup_partnership_submit_deliverable(uuid,text,text,text,text,uuid,text) from public,anon;
grant execute on function public.frnxup_partnership_submit_deliverable(uuid,text,text,text,text,uuid,text) to authenticated;

create or replace function public.frnxup_partnership_review_deliverable(p_deliverable_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_d public.frnxup_partnership_deliverables%rowtype; v_deal public.frnxup_partnership_deals%rowtype; v_required integer; v_approved integer; v_settlement uuid; v_ledger uuid; v_net bigint;
begin
 select * into v_d from public.frnxup_partnership_deliverables where id=p_deliverable_id for update;
 if not found then raise exception 'Deliverable not found'; end if;
 select * into v_deal from public.frnxup_partnership_deals where id=v_d.deal_id and brand_owner_id=auth.uid() for update;
 if not found then raise exception 'Only the brand owner can review this deliverable'; end if;
 if p_action not in ('approved','changes_requested','rejected') then raise exception 'Unsupported deliverable review action'; end if;
 update public.frnxup_partnership_deliverables set status=p_action,review_note=left(nullif(trim(coalesce(p_note,'')),''),1500),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_deliverable_id;
 if p_action='changes_requested' then update public.frnxup_partnership_deals set status='changes_requested',updated_at=now() where id=v_deal.id;
 elsif p_action='approved' then
   select jsonb_array_length(required_deliverables) into v_required from public.frnxup_partnership_deals where id=v_deal.id;
   select count(*) into v_approved from public.frnxup_partnership_deliverables where deal_id=v_deal.id and status='approved';
   if v_approved>=v_required and exists(select 1 from public.frnxup_partnership_deal_funds where deal_id=v_deal.id and status='funded') and not exists(select 1 from public.frnxup_partnership_disputes where deal_id=v_deal.id and status in ('submitted','in_review','needs_information')) then
     v_net:=floor(v_deal.agreed_compensation_usd_cents*(10000-v_deal.platform_fee_bps)/10000.0)::bigint;
     if v_net<=0 then raise exception 'Creator settlement amount must be positive'; end if;
     insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,qualified_views,qualified_ad_impressions,description,created_by,source_partnership_deal_id)
     values(v_deal.creator_page_id,v_deal.creator_user_id,'earning',v_net,v_net,'USD',0,0,'Approved Frnxup brand partnership: '||(select campaign_name from public.frnxup_partnership_campaigns where id=v_deal.campaign_id),auth.uid(),v_deal.id)
     on conflict(source_partnership_deal_id) where source_partnership_deal_id is not null do nothing returning id into v_ledger;
     if v_ledger is null then select id into v_ledger from public.frnxup_monetization_earnings_ledger where source_partnership_deal_id=v_deal.id; end if;
     insert into public.frnxup_partnership_settlements(deal_id,creator_page_id,creator_user_id,gross_usd_cents,platform_fee_usd_cents,creator_net_usd_cents,earnings_ledger_id,status)
     values(v_deal.id,v_deal.creator_page_id,v_deal.creator_user_id,v_deal.agreed_compensation_usd_cents,v_deal.agreed_compensation_usd_cents-v_net,v_net,v_ledger,'posted')
     on conflict(deal_id) do nothing returning id into v_settlement;
     update public.frnxup_partnership_deal_funds set status='released',updated_at=now() where deal_id=v_deal.id and status='funded';
     update public.frnxup_partnership_deals set status='settled',updated_at=now() where id=v_deal.id;
     insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(v_deal.id,v_deal.campaign_id,auth.uid(),'creator_earnings_released',jsonb_build_object('ledger_id',v_ledger,'creator_net_usd_cents',v_net));
   else update public.frnxup_partnership_deals set status='in_progress',updated_at=now() where id=v_deal.id; end if;
 end if;
 return jsonb_build_object('ok',true,'status',p_action,'settled',exists(select 1 from public.frnxup_partnership_settlements where deal_id=v_deal.id and status='posted'));
end $$;
revoke all on function public.frnxup_partnership_review_deliverable(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_review_deliverable(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_raise_dispute(p_deal_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype; v_id uuid;
begin
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id and (creator_user_id=auth.uid() or brand_owner_id=auth.uid()) for update;
 if not found then raise exception 'Partnership deal not found for your account'; end if;
 if v_deal.status in ('cancelled','refunded','settled') then raise exception 'This deal cannot be disputed from its current state'; end if;
 insert into public.frnxup_partnership_disputes(deal_id,opened_by,reason) values(p_deal_id,auth.uid(),trim(p_reason)) returning id into v_id;
 update public.frnxup_partnership_deals set status='disputed',updated_at=now() where id=p_deal_id;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(p_deal_id,v_deal.campaign_id,auth.uid(),'dispute_opened',jsonb_build_object('dispute_id',v_id));
 return jsonb_build_object('ok',true,'dispute_id',v_id,'status','submitted');
end $$;
revoke all on function public.frnxup_partnership_raise_dispute(uuid,text) from public,anon;
grant execute on function public.frnxup_partnership_raise_dispute(uuid,text) to authenticated;

create or replace function public.frnxup_partnership_admin_review_dispute(p_dispute_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_d public.frnxup_partnership_disputes%rowtype; v_deal public.frnxup_partnership_deals%rowtype;
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 if p_action not in ('in_review','needs_information','resolved_creator','resolved_brand','closed') then raise exception 'Unsupported dispute action'; end if;
 select * into v_d from public.frnxup_partnership_disputes where id=p_dispute_id for update;
 if not found then raise exception 'Dispute not found'; end if;
 select * into v_deal from public.frnxup_partnership_deals where id=v_d.deal_id for update;
 update public.frnxup_partnership_disputes set status=p_action,resolution_note=left(nullif(trim(coalesce(p_note,'')),''),2500),reviewed_by=auth.uid(),reviewed_at=now(),gateway_refund_required=(p_action='resolved_brand' and exists(select 1 from public.frnxup_partnership_deal_funds where deal_id=v_deal.id and status in ('pending','funded','released','refund_pending_manual'))),updated_at=now() where id=p_dispute_id;
 if p_action='resolved_brand' then
   if exists(select 1 from public.frnxup_partnership_deal_funds where deal_id=v_deal.id and status in ('pending','funded','released','refund_pending_manual')) then
     if exists(select 1 from public.frnxup_partnership_settlements where deal_id=v_deal.id and status='posted') then
       update public.frnxup_partnership_settlements set status='reversal_pending',updated_at=now() where deal_id=v_deal.id;
     end if;
     update public.frnxup_partnership_deal_funds set status='refund_pending_manual',updated_at=now() where deal_id=v_deal.id;
     update public.frnxup_partnership_deals set status='refund_pending_manual',updated_at=now() where id=v_deal.id;
   else
     update public.frnxup_partnership_deals set status='cancelled',updated_at=now() where id=v_deal.id;
   end if;
 elsif p_action='resolved_creator' then
   if exists(select 1 from public.frnxup_partnership_settlements where deal_id=v_deal.id and status='posted') then update public.frnxup_partnership_deals set status='settled',updated_at=now() where id=v_deal.id;
   else update public.frnxup_partnership_deals set status='funded',updated_at=now() where id=v_deal.id; end if;
 elsif p_action='closed' then update public.frnxup_partnership_deals set status=case when exists(select 1 from public.frnxup_partnership_settlements where deal_id=v_deal.id and status='posted') then 'settled' else 'funded' end,updated_at=now() where id=v_deal.id;
 end if;
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(v_deal.id,v_deal.campaign_id,auth.uid(),'dispute_admin_reviewed',jsonb_build_object('dispute_id',p_dispute_id,'action',p_action,'note',p_note));
 return jsonb_build_object('ok',true,'status',p_action,'manual_gateway_refund_required',p_action='resolved_brand');
end $$;
revoke all on function public.frnxup_partnership_admin_review_dispute(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_admin_review_dispute(uuid,text,text) to authenticated;

-- This must only be called after the provider dashboard confirms a refund/recovery.
create or replace function public.frnxup_partnership_admin_confirm_refund(p_deal_id uuid,p_provider_ref text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_deal public.frnxup_partnership_deals%rowtype; v_fund public.frnxup_partnership_deal_funds%rowtype; v_set public.frnxup_partnership_settlements%rowtype; v_ledger uuid; v_amt bigint;
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 if nullif(trim(coalesce(p_provider_ref,'')),'') is null or char_length(trim(coalesce(p_note,'')))<8 then raise exception 'A provider refund reference and confirmation note are required'; end if;
 select * into v_deal from public.frnxup_partnership_deals where id=p_deal_id for update;
 select * into v_fund from public.frnxup_partnership_deal_funds where deal_id=p_deal_id for update;
 if not found or v_fund.status<>'refund_pending_manual' then raise exception 'This deal is not awaiting manual refund confirmation'; end if;
 update public.frnxup_partnership_deal_funds set status='refunded',provider_reference=coalesce(nullif(trim(p_provider_ref),''),provider_reference),refunded_at=now(),updated_at=now() where id=v_fund.id;
 select * into v_set from public.frnxup_partnership_settlements where deal_id=p_deal_id for update;
 if found and v_set.status='reversal_pending' then
  v_amt:=v_set.creator_net_usd_cents;
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,qualified_views,qualified_ad_impressions,description,created_by)
  values(v_set.creator_page_id,v_set.creator_user_id,'reversal',-v_amt,-v_amt,'USD',0,0,'Reversal of refunded brand partnership deal '||p_deal_id,auth.uid()) returning id into v_ledger;
  update public.frnxup_partnership_settlements set status='reversed',updated_at=now() where id=v_set.id;
 end if;
 update public.frnxup_partnership_deals set status='refunded',updated_at=now() where id=p_deal_id;
 update public.frnxup_partnership_disputes set gateway_refund_completed=true,updated_at=now() where deal_id=p_deal_id and status='resolved_brand';
 insert into public.frnxup_partnership_events(deal_id,campaign_id,actor_user_id,event_type,event_details) values(p_deal_id,v_deal.campaign_id,auth.uid(),'refund_confirmed_by_admin',jsonb_build_object('provider_reference',p_provider_ref,'note',p_note,'ledger_reversal_id',v_ledger));
 return jsonb_build_object('ok',true,'status','refunded','earnings_reversed',v_ledger is not null);
end $$;
revoke all on function public.frnxup_partnership_admin_confirm_refund(uuid,text,text) from public,anon;
grant execute on function public.frnxup_partnership_admin_confirm_refund(uuid,text,text) to authenticated;

create or replace function public.frnxup_partnership_dashboard()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_uid uuid:=auth.uid(); v_is_admin boolean:=public.is_admin(); v_data jsonb;
begin
 if v_uid is null then raise exception 'Sign in to view partnerships'; end if;
 select jsonb_build_object(
  'creator_profiles',(select coalesce(jsonb_agg(to_jsonb(p) order by p.updated_at desc),'[]'::jsonb) from public.frnxup_partnership_creator_profiles p where p.owner_user_id=v_uid),
  'my_campaigns',(select coalesce(jsonb_agg(to_jsonb(c) order by c.created_at desc),'[]'::jsonb) from public.frnxup_partnership_campaigns c where c.brand_owner_id=v_uid),
  'applications',(select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at desc),'[]'::jsonb) from public.frnxup_partnership_applications a where a.creator_user_id=v_uid or a.brand_owner_id=v_uid),
  'deals',(select coalesce(jsonb_agg(to_jsonb(d) order by d.updated_at desc),'[]'::jsonb) from public.frnxup_partnership_deals d where d.creator_user_id=v_uid or d.brand_owner_id=v_uid),
  'settlements',(select coalesce(jsonb_agg(to_jsonb(s) order by s.created_at desc),'[]'::jsonb) from public.frnxup_partnership_settlements s where s.creator_user_id=v_uid),
  'settings',(select to_jsonb(s) from public.frnxup_partnership_settings s where s.id=true)
 ) into v_data;
 return v_data;
end $$;
revoke all on function public.frnxup_partnership_dashboard() from public,anon;
grant execute on function public.frnxup_partnership_dashboard() to authenticated;

create or replace function public.frnxup_partnership_discover_creators(p_query text default null,p_category text default null,p_country text default null,p_limit integer default 24)
returns table(profile_id uuid,page_id uuid,page_name text,page_slug text,headline text,bio text,categories text[],country text,state text,audience_size_claimed bigint,verified_followers bigint,starting_rate_usd_cents bigint,collaboration_types text[],portfolio_urls text[])
language sql stable security definer set search_path=public,auth,pg_temp as $$
 select p.id,p.page_id,f.name,f.slug,p.headline,p.bio,p.categories,p.country,p.state,p.audience_size_claimed,
  (select count(*) from public.frnxup_page_followers pf where pf.page_id=p.page_id) as verified_followers,
  p.starting_rate_usd_cents,p.collaboration_types,p.portfolio_urls
 from public.frnxup_partnership_creator_profiles p join public.frnxup_pages f on f.id=p.page_id and f.status='active'
 join public.frnxup_partnership_settings s on s.id=true and s.partnerships_enabled
 join public.frnxup_monetization_accounts ma on ma.page_id=p.page_id and ma.owner_user_id=p.owner_user_id and ma.status='approved' and ma.risk_status='clear'
 where p.verification_status='verified' and p.is_public and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p.page_id and rf.status='active')
  and (nullif(trim(coalesce(p_query,'')),'') is null or p.headline ilike '%'||p_query||'%' or p.bio ilike '%'||p_query||'%' or f.name ilike '%'||p_query||'%')
  and (nullif(trim(coalesce(p_category,'')),'') is null or p.categories @> array[p_category])
  and (nullif(trim(coalesce(p_country,'')),'') is null or p.country ilike p_country)
 order by verified_followers desc,p.updated_at desc limit greatest(1,least(100,coalesce(p_limit,24)))
$$;
revoke all on function public.frnxup_partnership_discover_creators(text,text,text,integer) from public,anon;
grant execute on function public.frnxup_partnership_discover_creators(text,text,text,integer) to authenticated;

create or replace function public.frnxup_partnership_public_campaigns(p_query text default null,p_category text default null,p_country text default null,p_limit integer default 40)
returns table(campaign_id uuid,campaign_name text,brand_name text,brand_overview text,campaign_brief text,objective text,category text,target_country text,target_audience text,budget_usd_cents bigint,creator_rate_min_usd_cents bigint,creator_rate_max_usd_cents bigint,creator_slots smallint,application_deadline timestamptz,delivery_deadline timestamptz,required_deliverables jsonb,created_at timestamptz)
language sql stable security definer set search_path=public,auth,pg_temp as $$
 select c.id,c.campaign_name,b.business_name,c.brand_overview,c.campaign_brief,c.objective,c.category,c.target_country,c.target_audience,c.budget_usd_cents,c.creator_rate_min_usd_cents,c.creator_rate_max_usd_cents,c.creator_slots,c.application_deadline,c.delivery_deadline,c.required_deliverables,c.created_at
 from public.frnxup_partnership_campaigns c join public.ad_business_accounts b on b.id=c.business_id
 join public.frnxup_partnership_settings s on s.id=true and s.partnerships_enabled and s.creator_applications_enabled
 where c.status='open' and b.verification_status='verified' and coalesce(b.closed_at is null,true) and (c.application_deadline is null or c.application_deadline>now())
  and (nullif(trim(coalesce(p_query,'')),'') is null or c.campaign_name ilike '%'||p_query||'%' or c.campaign_brief ilike '%'||p_query||'%' or b.business_name ilike '%'||p_query||'%')
  and (nullif(trim(coalesce(p_category,'')),'') is null or c.category ilike p_category)
  and (nullif(trim(coalesce(p_country,'')),'') is null or c.target_country ilike p_country)
 order by c.created_at desc limit greatest(1,least(100,coalesce(p_limit,40)))
$$;
revoke all on function public.frnxup_partnership_public_campaigns(text,text,text,integer) from public,anon;
grant execute on function public.frnxup_partnership_public_campaigns(text,text,text,integer) to authenticated;

create or replace function public.frnxup_partnership_admin_dashboard()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 return jsonb_build_object(
  'settings',(select to_jsonb(s) from public.frnxup_partnership_settings s where s.id=true),
  'pending_creators',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'page_id',p.page_id,'page_name',f.name,'owner_user_id',p.owner_user_id,'headline',p.headline,'country',p.country,'audience_size_claimed',p.audience_size_claimed,'verification_status',p.verification_status,'created_at',p.created_at) order by p.created_at),'[]'::jsonb) from public.frnxup_partnership_creator_profiles p join public.frnxup_pages f on f.id=p.page_id where p.verification_status in ('pending','rejected')),
  'campaigns',(select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'campaign_name',c.campaign_name,'brand_name',b.business_name,'budget_usd_cents',c.budget_usd_cents,'status',c.status,'created_at',c.created_at) order by c.created_at desc),'[]'::jsonb) from public.frnxup_partnership_campaigns c join public.ad_business_accounts b on b.id=c.business_id),
  'disputes',(select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'deal_id',x.deal_id,'reason',x.reason,'status',x.status,'opened_by',x.opened_by,'created_at',x.created_at,'campaign_name',c.campaign_name) order by x.created_at),'[]'::jsonb) from public.frnxup_partnership_disputes x join public.frnxup_partnership_deals d on d.id=x.deal_id join public.frnxup_partnership_campaigns c on c.id=d.campaign_id where x.status in ('submitted','in_review','needs_information')),
  'settlements',(select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'deal_id',s.deal_id,'creator_user_id',s.creator_user_id,'gross_usd_cents',s.gross_usd_cents,'platform_fee_usd_cents',s.platform_fee_usd_cents,'creator_net_usd_cents',s.creator_net_usd_cents,'status',s.status,'created_at',s.created_at) order by s.created_at desc),'[]'::jsonb) from public.frnxup_partnership_settlements s),
  'refunds_pending',(select coalesce(jsonb_agg(jsonb_build_object('deal_id',f.deal_id,'provider_reference',f.provider_reference,'gross_usd_cents',f.gross_usd_cents,'status',f.status,'brand_owner_id',d.brand_owner_id,'creator_user_id',d.creator_user_id,'campaign_name',c.campaign_name) order by f.updated_at),'[]'::jsonb) from public.frnxup_partnership_deal_funds f join public.frnxup_partnership_deals d on d.id=f.deal_id join public.frnxup_partnership_campaigns c on c.id=d.campaign_id where f.status='refund_pending_manual')
 );
end $$;
revoke all on function public.frnxup_partnership_admin_dashboard() from public,anon;
grant execute on function public.frnxup_partnership_admin_dashboard() to authenticated;

commit;
