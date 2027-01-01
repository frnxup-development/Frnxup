-- FRNXUP ADS PHASE 3: idempotent CPM billing, daily pacing, balances and financial reporting.
-- Every paid impression is billed in the same transaction that consumes its one-use delivery token.
begin;

-- Ensure the Phase 1/2 delivery-token dependency exists even when the earlier
-- viewability migration was omitted during deployment. Safe to run repeatedly.
create table if not exists public.ad_delivery_tokens (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  creative_id uuid not null references public.ad_creatives(id) on delete cascade,
  viewer_user_id uuid not null references public.profiles(id) on delete cascade,
  feed_destination text not null check (feed_destination in ('general_live','creator_feeds')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes'),
  consumed_at timestamptz,
  reported_visible_ms integer check (reported_visible_ms is null or reported_visible_ms between 0 and 120000),
  check (expires_at > created_at)
);
create index if not exists ad_delivery_tokens_expiry_idx
  on public.ad_delivery_tokens(expires_at) where consumed_at is null;
create index if not exists ad_delivery_tokens_viewer_idx
  on public.ad_delivery_tokens(viewer_user_id, created_at desc);
alter table public.ad_delivery_tokens enable row level security;
revoke all on public.ad_delivery_tokens from public, anon, authenticated;

-- Ensure viewability columns used by Phase 3 exist before function compilation.
alter table public.ad_impressions
  add column if not exists delivery_token_id uuid references public.ad_delivery_tokens(id) on delete set null,
  add column if not exists is_viewable boolean not null default false,
  add column if not exists viewable_ms integer not null default 0,
  add column if not exists viewable_at timestamptz,
  add column if not exists measurement_version smallint not null default 0,
  add column if not exists billing_status text not null default 'unbilled';
create unique index if not exists ad_impressions_delivery_token_unique
  on public.ad_impressions(delivery_token_id) where delivery_token_id is not null;


alter table public.ad_platform_settings
  add column if not exists cpm_rate_ngn_kobo_per_1000 bigint not null default 50000,
  add column if not exists cpm_rate_usd_cents_per_1000 bigint not null default 500,
  add column if not exists ads_cpm_billing_enabled boolean not null default false;

alter table public.ad_platform_settings drop constraint if exists ad_platform_settings_cpm_rates_check;
alter table public.ad_platform_settings add constraint ad_platform_settings_cpm_rates_check
  check (cpm_rate_ngn_kobo_per_1000 > 0 and cpm_rate_usd_cents_per_1000 > 0);

alter table public.ad_campaigns
  add column if not exists cpm_rate_minor_per_1000 bigint;
update public.ad_campaigns set daily_budget_kobo=least(daily_budget_kobo,total_budget_kobo) where daily_budget_kobo>total_budget_kobo;
do $$ begin
  if not exists (select 1 from pg_constraint where conname='ad_campaigns_cpm_rate_check') then
    alter table public.ad_campaigns add constraint ad_campaigns_cpm_rate_check
      check (cpm_rate_minor_per_1000 is null or cpm_rate_minor_per_1000 > 0);
  end if;
  if not exists (select 1 from pg_constraint where conname='ad_campaigns_daily_budget_limit_check') then
    alter table public.ad_campaigns add constraint ad_campaigns_daily_budget_limit_check
      check (daily_budget_kobo <= total_budget_kobo);
  end if;
end $$;

alter table public.ad_impressions
  add column if not exists billed_amount_minor bigint not null default 0,
  add column if not exists billing_rate_minor_per_1000 bigint,
  add column if not exists billed_at timestamptz;
do $$ begin
  if not exists (select 1 from pg_constraint where conname='ad_impressions_billed_amount_check') then
    alter table public.ad_impressions add constraint ad_impressions_billed_amount_check
      check (billed_amount_minor >= 0);
  end if;
end $$;

alter table public.ad_budget_ledger
  add column if not exists source_impression_id uuid references public.ad_impressions(id) on delete set null;
create unique index if not exists ad_budget_ledger_source_impression_unique
  on public.ad_budget_ledger(source_impression_id)
  where source_impression_id is not null and entry_type='spend';
create index if not exists ad_impressions_billed_campaign_day_idx
  on public.ad_impressions(campaign_id,billed_at desc) where billing_status='billed';
create index if not exists ad_budget_ledger_campaign_currency_type_created_idx
  on public.ad_budget_ledger(campaign_id,currency_code,entry_type,created_at desc);
create index if not exists ad_impressions_campaign_billing_created_idx
  on public.ad_impressions(campaign_id,billing_status,created_at desc);

comment on column public.ad_budget_ledger.amount_kobo is
  'Minor currency units: funding and positive credits are positive; spend and refunds are negative; adjustments may be either sign.';
comment on column public.ad_campaigns.cpm_rate_minor_per_1000 is
  'Campaign CPM snapshot in minor currency units per 1,000 verified impressions. NULL uses current platform rate until first billable impression locks it.';

-- Internal eligibility helper. It is deliberately not executable by browser roles.
create or replace function public.frnxup_ads_campaign_has_budget(p_campaign_id uuid)
returns boolean
language plpgsql stable security definer
set search_path=public,pg_temp
as $$
declare
  v_campaign public.ad_campaigns%rowtype;
  v_enabled boolean;
  v_rate bigint;
  v_funded bigint;
  v_balance bigint;
  v_spent bigint;
  v_daily_spent bigint;
  v_billed_count bigint;
  v_next_charge bigint;
  v_day_start timestamptz;
begin
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id;
  if not found then return false; end if;
  select ads_cpm_billing_enabled,
         case when coalesce(v_campaign.currency_code,'NGN')='USD' then cpm_rate_usd_cents_per_1000 else cpm_rate_ngn_kobo_per_1000 end
    into v_enabled,v_rate from public.ad_platform_settings where id=true;
  if not coalesce(v_enabled,false) or coalesce(v_rate,0)<=0 then return false; end if;
  v_rate:=coalesce(v_campaign.cpm_rate_minor_per_1000,v_rate);

  select coalesce(sum(case when entry_type='funding' then amount_kobo when entry_type='adjustment' and amount_kobo>0 then amount_kobo else 0 end),0) into v_funded from public.ad_budget_ledger
    where campaign_id=p_campaign_id and entry_type in ('funding','adjustment') and currency_code=coalesce(v_campaign.currency_code,'NGN');
  if v_funded < v_campaign.total_budget_kobo then return false; end if;
  select coalesce(sum(amount_kobo),0) into v_balance from public.ad_budget_ledger
    where campaign_id=p_campaign_id and currency_code=coalesce(v_campaign.currency_code,'NGN');
  select coalesce(sum(-amount_kobo),0) into v_spent from public.ad_budget_ledger
    where campaign_id=p_campaign_id and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN');
  select count(*) into v_billed_count from public.ad_impressions
    where campaign_id=p_campaign_id and billing_status='billed';
  v_next_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
  if v_balance<=0 or v_campaign.total_budget_kobo-v_spent<=0 then return false; end if;
  if least(v_balance,v_campaign.total_budget_kobo-v_spent)<v_next_charge then return false; end if;

  if coalesce(v_campaign.daily_budget_kobo,0)>0 then
    v_day_start:=date_trunc('day',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';
    select coalesce(sum(-amount_kobo),0) into v_daily_spent from public.ad_budget_ledger
      where campaign_id=p_campaign_id and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN')
        and created_at>=v_day_start and created_at<v_day_start+interval '1 day';
    if v_daily_spent>=v_campaign.daily_budget_kobo or v_daily_spent+v_next_charge>v_campaign.daily_budget_kobo then return false; end if;
  end if;
  return true;
end;
$$;
revoke all on function public.frnxup_ads_campaign_has_budget(uuid) from public,anon,authenticated;

-- Rebuild feed selection with budget exhaustion and daily cap checks.
drop function if exists public.frnxup_ads_get_feed(integer,text);
create function public.frnxup_ads_get_feed(
  p_limit integer default 2,
  p_destination text default 'general_live'
)
returns table(
  campaign_id uuid, creative_id uuid, business_name text, business_avatar_path text,
  business_verified boolean, headline text, body text, media_path text, media_type text,
  call_to_action text, destination_url text, delivery_token uuid
)
language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_ad record;
  v_token uuid;
begin
  if v_user is null or p_destination not in ('general_live','creator_feeds') then return; end if;
  for v_ad in
    select c.id as campaign_id,cr.id as creative_id,b.business_name,p.avatar_path as business_avatar_path,
      (b.verification_status='verified') as business_verified,
      coalesce(nullif(cr.headline,''),nullif(left(post.body,100),''),c.campaign_name) as headline,
      coalesce(nullif(cr.body,''),post.body,'') as body,
      coalesce(nullif(cr.media_path,''),post.media_path) as media_path,
      case when nullif(cr.media_path,'') is null then coalesce(post.media_type,cr.media_type) else cr.media_type end as media_type,
      cr.call_to_action,coalesce(cr.destination_url,c.destination_url) as destination_url
    from public.ad_campaigns c
    join public.ad_business_accounts b on b.id=c.business_id and b.closed_at is null
    left join public.profiles p on p.id=b.owner_user_id
    join lateral (select x.* from public.ad_creatives x where x.campaign_id=c.id and x.review_status='approved' order by x.created_at desc limit 1) cr on true
    left join public.posts post on post.id=c.source_post_id
    where p_destination=any(c.delivery_destinations)
      and c.status in ('approved','active') and b.verification_status='verified'
      and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
      and coalesce((select s.ads_cpm_billing_enabled from public.ad_platform_settings s where s.id=true),false)
      and (c.starts_at is null or c.starts_at<=now()) and (c.ends_at is null or c.ends_at>now())
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
        and l.currency_code=coalesce(c.currency_code,'NGN') group by l.campaign_id having sum(case when l.entry_type='funding' or (l.entry_type='adjustment' and l.amount_kobo>0) then l.amount_kobo else 0 end)>=c.total_budget_kobo)
      and public.frnxup_ads_campaign_has_budget(c.id)
      and (c.owner_user_id=v_user or public.is_admin() or not exists(select 1 from public.ad_hidden_campaigns h where h.campaign_id=c.id and h.user_id=v_user))
      and (c.owner_user_id=v_user or public.is_admin() or c.target_country is null or lower(c.target_country) in ('all','global')
        or not exists(select 1 from public.profile_locations pl where pl.profile_id=v_user and pl.location_visibility='public' and pl.country is not null)
        or exists(select 1 from public.profile_locations pl where pl.profile_id=v_user and pl.location_visibility='public'
          and lower(pl.country)=lower(c.target_country) and (c.target_state is null or lower(pl.state)=lower(c.target_state))))
      and (c.owner_user_id=v_user or public.is_admin() or c.target_category is null or c.target_category=''
        or not exists(select 1 from public.profile_details pd where pd.profile_id=v_user and pd.details_visibility='public' and cardinality(pd.interests)>0)
        or exists(select 1 from public.profile_details pd where pd.profile_id=v_user and pd.details_visibility='public'
          and exists(select 1 from unnest(pd.interests) interest where lower(interest) like '%'||lower(c.target_category)||'%')))
      and (c.owner_user_id=v_user or public.is_admin() or not exists(select 1 from public.ad_impressions seen
        where seen.campaign_id=c.id and seen.viewer_user_id=v_user and seen.impression_day=current_date and seen.feed_destination=p_destination))
    order by c.created_at desc limit greatest(1,least(coalesce(p_limit,2),10))
  loop
    insert into public.ad_delivery_tokens(campaign_id,creative_id,viewer_user_id,feed_destination)
      values(v_ad.campaign_id,v_ad.creative_id,v_user,p_destination) returning id into v_token;
    return query select v_ad.campaign_id,v_ad.creative_id,v_ad.business_name,v_ad.business_avatar_path,
      v_ad.business_verified,v_ad.headline,v_ad.body,v_ad.media_path,v_ad.media_type,
      v_ad.call_to_action,v_ad.destination_url,v_token;
  end loop;
end;
$$;
revoke all on function public.frnxup_ads_get_feed(integer,text) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer,text) to authenticated;

-- Atomically consume delivery token, record verified impression, and debit the campaign ledger.
create or replace function public.frnxup_ads_record_viewable_impression(
  p_delivery_token uuid,p_visible_ms integer,p_monetized_page_id uuid default null,p_monetized_post_id uuid default null
)
returns boolean language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_token public.ad_delivery_tokens%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_impression_id uuid;
  v_now timestamptz:=now();
  v_enabled boolean;
  v_rate bigint;
  v_funded bigint;
  v_balance bigint;
  v_spent bigint;
  v_daily_spent bigint;
  v_billed_count bigint;
  v_charge bigint;
  v_can_bill boolean:=false;
  v_billing_status text:='excluded';
  v_day_start timestamptz;
begin
  if auth.uid() is null or p_delivery_token is null then return false; end if;
  if p_visible_ms is null or p_visible_ms<1000 or p_visible_ms>120000 then return false; end if;
  select * into v_token from public.ad_delivery_tokens where id=p_delivery_token and viewer_user_id=auth.uid() for update;
  if not found or v_token.consumed_at is not null or v_token.expires_at<=v_now or v_token.created_at>v_now-interval '1 second' then return false; end if;

  if exists(select 1 from public.ad_campaigns c where c.id=v_token.campaign_id and c.owner_user_id=auth.uid()) or public.is_admin() then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;
  if (p_monetized_page_id is null)<>(p_monetized_post_id is null) then return false; end if;
  if p_monetized_page_id is not null and (v_token.feed_destination<>'creator_feeds' or not exists(
    select 1 from public.frnxup_monetization_content mc
    join public.posts p on p.id=mc.post_id and p.page_id=mc.page_id and p.user_id=mc.owner_user_id and p.status='published' and p.visibility='public'
    join public.frnxup_pages pg on pg.id=mc.page_id and pg.owner_user_id=mc.owner_user_id and pg.status='active' and pg.visibility_mode='public'
    join public.frnxup_monetization_accounts a on a.page_id=mc.page_id and a.owner_user_id=mc.owner_user_id and a.status='approved' and a.risk_status='clear'
    where mc.page_id=p_monetized_page_id and mc.post_id=p_monetized_post_id and mc.status='monetized'
      and (exists(select 1 from public.frnxup_monetization_watch_sessions ws where ws.page_id=mc.page_id and ws.post_id=mc.post_id and ws.viewer_user_id=auth.uid() and ws.watch_seconds>=8 and ws.last_heartbeat_at>=v_now-interval '30 minutes')
        or exists(select 1 from public.frnxup_monetization_content_sessions cs where cs.page_id=mc.page_id and cs.post_id=mc.post_id and cs.viewer_user_id=auth.uid() and cs.qualified_seconds>=8 and cs.last_heartbeat_at>=v_now-interval '30 minutes'))
      and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=mc.page_id and rf.status='active')
  )) then return false; end if;

  select * into v_campaign from public.ad_campaigns where id=v_token.campaign_id for update;
  if not found then return false; end if;
  select ads_cpm_billing_enabled,
    case when coalesce(v_campaign.currency_code,'NGN')='USD' then cpm_rate_usd_cents_per_1000 else cpm_rate_ngn_kobo_per_1000 end
    into v_enabled,v_rate from public.ad_platform_settings where id=true;
  if not coalesce(v_enabled,false) then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;
  v_rate:=coalesce(v_campaign.cpm_rate_minor_per_1000,v_rate);
  if coalesce(v_rate,0)<=0 then raise exception 'Advertising CPM rate is not configured'; end if;

  if not exists(select 1 from public.ad_campaigns c join public.ad_creatives cr on cr.campaign_id=c.id
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=v_campaign.id and cr.id=v_token.creative_id and c.status in ('approved','active')
      and v_token.feed_destination=any(c.delivery_destinations) and cr.review_status='approved'
      and b.closed_at is null and b.verification_status='verified'
      and (c.starts_at is null or c.starts_at<=v_now) and (c.ends_at is null or c.ends_at>v_now)
      and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
        and l.currency_code=coalesce(c.currency_code,'NGN') group by l.campaign_id having sum(case when l.entry_type='funding' or (l.entry_type='adjustment' and l.amount_kobo>0) then l.amount_kobo else 0 end)>=c.total_budget_kobo)
  ) then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  select coalesce(sum(amount_kobo),0) into v_balance from public.ad_budget_ledger
    where campaign_id=v_campaign.id and currency_code=coalesce(v_campaign.currency_code,'NGN');
  select coalesce(sum(-amount_kobo),0) into v_spent from public.ad_budget_ledger
    where campaign_id=v_campaign.id and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN');
  select coalesce(sum(case when entry_type='funding' then amount_kobo when entry_type='adjustment' and amount_kobo>0 then amount_kobo else 0 end),0) into v_funded from public.ad_budget_ledger
    where campaign_id=v_campaign.id and entry_type in ('funding','adjustment') and currency_code=coalesce(v_campaign.currency_code,'NGN');
  select count(*) into v_billed_count from public.ad_impressions where campaign_id=v_campaign.id and billing_status='billed';
  v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
  v_day_start:=date_trunc('day',v_now at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';
  select coalesce(sum(-amount_kobo),0) into v_daily_spent from public.ad_budget_ledger
    where campaign_id=v_campaign.id and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN')
      and created_at>=v_day_start and created_at<v_day_start+interval '1 day';

  v_can_bill:=v_funded>=v_campaign.total_budget_kobo and v_balance>0
    and (v_campaign.total_budget_kobo-v_spent)>0 and (v_campaign.total_budget_kobo-v_spent)>=v_charge and v_balance>=v_charge
    and (coalesce(v_campaign.daily_budget_kobo,0)=0 or (v_daily_spent<v_campaign.daily_budget_kobo and v_daily_spent+v_charge<=v_campaign.daily_budget_kobo));
  if v_can_bill then
    v_billing_status:='billed';
    if v_campaign.cpm_rate_minor_per_1000 is null then
      update public.ad_campaigns set cpm_rate_minor_per_1000=v_rate,updated_at=v_now where id=v_campaign.id;
      v_campaign.cpm_rate_minor_per_1000:=v_rate;
    end if;
  end if;

  insert into public.ad_impressions(
    campaign_id,creative_id,viewer_user_id,feed_destination,monetized_page_id,monetized_post_id,delivery_token_id,
    is_viewable,viewable_ms,viewable_at,measurement_version,billing_status,billed_amount_minor,billing_rate_minor_per_1000,billed_at
  ) values(
    v_token.campaign_id,v_token.creative_id,auth.uid(),v_token.feed_destination,p_monetized_page_id,p_monetized_post_id,v_token.id,
    true,p_visible_ms,v_now,1,v_billing_status,case when v_can_bill then v_charge else 0 end,v_rate,case when v_can_bill then v_now else null end
  ) on conflict do nothing returning id into v_impression_id;
  update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
  if v_impression_id is null then return false; end if;

  if v_can_bill and v_charge>0 then
    insert into public.ad_budget_ledger(
      business_id,campaign_id,payment_id,source_impression_id,entry_type,amount_kobo,currency_code,description,created_by
    ) values(
      v_campaign.business_id,v_campaign.id,null,v_impression_id,'spend',-v_charge,coalesce(v_campaign.currency_code,'NGN'),
      'CPM charge for verified viewable ad impression at rate '||v_rate||' minor units per 1,000.',null
    ) on conflict do nothing;
  elsif v_funded>=v_campaign.total_budget_kobo and (v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge) then
    update public.ad_campaigns set status='completed',updated_at=v_now where id=v_campaign.id and status in ('approved','active');
  end if;

  -- Mark a campaign completed on the same transaction that spends its last usable balance.
  -- If a tiny remainder cannot cover the next fractional-CPM increment, it is also closed out.
  if v_can_bill then
    v_balance:=v_balance-v_charge;
    v_spent:=v_spent+v_charge;
    v_billed_count:=v_billed_count+1;
    v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    if v_balance<=0 or (v_campaign.total_budget_kobo-v_spent)<=0
       or v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge then
      update public.ad_campaigns set status='completed',updated_at=v_now where id=v_campaign.id and status in ('approved','active');
    end if;
  end if;
  return true;
end;
$$;
revoke all on function public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid) from public,anon;
grant execute on function public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid) to authenticated;

-- Owner-only campaign billing detail. Aggregates are computed in SQL; only the
-- latest ten ledger rows are returned for each campaign to keep payloads bounded.
create or replace function public.frnxup_ads_business_billing_summary()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp
as $$
declare v_business public.ad_business_accounts%rowtype; v_rows jsonb;
begin
  select * into v_business from public.ad_business_accounts where owner_user_id=auth.uid() and closed_at is null;
  if not found then return jsonb_build_object('has_business',false,'campaigns','[]'::jsonb); end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'campaign_id',c.id,'campaign_name',c.campaign_name,'currency_code',coalesce(c.currency_code,'NGN'),
    'total_budget_minor',c.total_budget_kobo,'daily_budget_minor',c.daily_budget_kobo,
    'cpm_rate_minor_per_1000',coalesce(c.cpm_rate_minor_per_1000,case when coalesce(c.currency_code,'NGN')='USD' then s.cpm_rate_usd_cents_per_1000 else s.cpm_rate_ngn_kobo_per_1000 end),
    'funded_minor',coalesce((select sum(l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type in ('funding','adjustment') and (l.entry_type='funding' or l.amount_kobo>0) and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'available_minor',coalesce((select sum(l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'spent_minor',coalesce((select sum(-l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='spend' and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'today_spent_minor',coalesce((select sum(-l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='spend' and l.currency_code=coalesce(c.currency_code,'NGN') and l.created_at >= date_trunc('day',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos' and l.created_at < (date_trunc('day',now() at time zone 'Africa/Lagos')+interval '1 day') at time zone 'Africa/Lagos'),0),
    'billed_impressions',coalesce((select count(*) from public.ad_impressions i where i.campaign_id=c.id and i.billing_status='billed'),0),
    'excluded_impressions',coalesce((select count(*) from public.ad_impressions i where i.campaign_id=c.id and i.billing_status='excluded'),0),
    'recent_entries',coalesce((select jsonb_agg(jsonb_build_object('entry_type',r.entry_type,'amount_minor',r.amount_kobo,'currency_code',r.currency_code,'description',r.description,'created_at',r.created_at) order by r.created_at desc) from (select l.entry_type,l.amount_kobo,l.currency_code,l.description,l.created_at from public.ad_budget_ledger l where l.campaign_id=c.id order by l.created_at desc limit 10) r),'[]'::jsonb)
  ) order by c.created_at desc),'[]'::jsonb) into v_rows
  from public.ad_campaigns c cross join public.ad_platform_settings s
  where c.business_id=v_business.id and s.id=true;
  return jsonb_build_object('has_business',true,'campaigns',v_rows);
end;
$$;
revoke all on function public.frnxup_ads_business_billing_summary() from public,anon;
grant execute on function public.frnxup_ads_business_billing_summary() to authenticated;

-- Keep the legacy advertiser summary labels accurate after CPM billing starts.
create or replace function public.frnxup_ads_business_summary()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp
as $$
declare
  v_business public.ad_business_accounts%rowtype;
  v_campaigns bigint:=0; v_spend_ngn bigint:=0; v_spend_usd bigint:=0;
  v_impressions bigint:=0; v_viewable_impressions bigint:=0; v_billed_impressions bigint:=0;
  v_unbilled_viewable bigint:=0; v_clicks bigint:=0; v_likes bigint:=0;
  v_comments bigint:=0; v_saves bigint:=0; v_shares bigint:=0;
begin
  select * into v_business from public.ad_business_accounts where owner_user_id=auth.uid() and closed_at is null;
  if not found then return jsonb_build_object('has_business',false); end if;
  select count(*) into v_campaigns from public.ad_campaigns where business_id=v_business.id;
  select coalesce(sum(-amount_kobo),0) into v_spend_ngn from public.ad_budget_ledger where business_id=v_business.id and currency_code='NGN' and entry_type='spend';
  select coalesce(sum(-amount_kobo),0) into v_spend_usd from public.ad_budget_ledger where business_id=v_business.id and currency_code='USD' and entry_type='spend';
  select count(*) into v_impressions from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) filter (where i.is_viewable=true),count(*) filter (where i.billing_status='billed'),count(*) filter (where i.is_viewable=true and i.billing_status<>'billed')
    into v_viewable_impressions,v_billed_impressions,v_unbilled_viewable from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_clicks from public.ad_clicks i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_likes from public.ad_reactions r join public.ad_campaigns c on c.id=r.campaign_id where c.business_id=v_business.id;
  select count(*) into v_comments from public.post_comments pc join public.ad_campaigns c on c.id=pc.context_id where c.business_id=v_business.id and pc.context_type='ad' and pc.status='published';
  select count(*) into v_saves from public.ad_saves s join public.ad_campaigns c on c.id=s.campaign_id where c.business_id=v_business.id;
  select count(*) into v_shares from public.ad_share_events sh join public.ad_campaigns c on c.id=sh.campaign_id where c.business_id=v_business.id;
  return jsonb_build_object('has_business',true,'business',to_jsonb(v_business),'campaign_count',v_campaigns,
    'spend_kobo',v_spend_ngn,'spend_ngn_minor',v_spend_ngn,'spend_usd_cents',v_spend_usd,
    'impressions',v_impressions,'viewable_impressions',v_viewable_impressions,
    'billed_impressions',v_billed_impressions,'unbilled_viewable_impressions',v_unbilled_viewable,
    'legacy_unverified_impressions',greatest(0,v_impressions-v_viewable_impressions),
    'clicks',v_clicks,'likes',v_likes,'comments',v_comments,'saves',v_saves,'shares',v_shares);
end;
$$;
revoke all on function public.frnxup_ads_business_summary() from public,anon;
grant execute on function public.frnxup_ads_business_summary() to authenticated;

-- Admin-only billing report across both currencies.
create or replace function public.frnxup_ads_admin_billing_report()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp
as $$
declare v_rows jsonb; v_ledger jsonb; v_ngn bigint; v_usd bigint; v_billed bigint; v_unbilled bigint;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select coalesce(sum(-amount_kobo),0) into v_ngn from public.ad_budget_ledger where entry_type='spend' and currency_code='NGN';
  select coalesce(sum(-amount_kobo),0) into v_usd from public.ad_budget_ledger where entry_type='spend' and currency_code='USD';
  select count(*) into v_billed from public.ad_impressions where billing_status='billed';
  select count(*) into v_unbilled from public.ad_impressions where is_viewable=true and billing_status='unbilled';
  select coalesce(jsonb_agg(jsonb_build_object(
    'campaign_id',c.id,'campaign_name',c.campaign_name,'business_name',b.business_name,'status',c.status,
    'currency_code',coalesce(c.currency_code,'NGN'),'total_budget_minor',c.total_budget_kobo,'daily_budget_minor',c.daily_budget_kobo,
    'cpm_rate_minor_per_1000',coalesce(c.cpm_rate_minor_per_1000,case when coalesce(c.currency_code,'NGN')='USD' then (select s.cpm_rate_usd_cents_per_1000 from public.ad_platform_settings s where s.id=true) else (select s.cpm_rate_ngn_kobo_per_1000 from public.ad_platform_settings s where s.id=true) end),
    'available_minor',coalesce((select sum(l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'spent_minor',coalesce((select sum(-l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='spend' and l.currency_code=coalesce(c.currency_code,'NGN')),0),
    'today_spent_minor',coalesce((select sum(-l.amount_kobo) from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='spend' and l.currency_code=coalesce(c.currency_code,'NGN') and l.created_at >= date_trunc('day',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos' and l.created_at < (date_trunc('day',now() at time zone 'Africa/Lagos')+interval '1 day') at time zone 'Africa/Lagos'),0),
    'billed_impressions',coalesce((select count(*) from public.ad_impressions i where i.campaign_id=c.id and i.billing_status='billed'),0),
    'unbilled_viewable',coalesce((select count(*) from public.ad_impressions i where i.campaign_id=c.id and i.is_viewable=true and i.billing_status='unbilled'),0)
  ) order by c.created_at desc),'[]'::jsonb) into v_rows from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id;
  select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'campaign_id',x.campaign_id,'source_impression_id',x.source_impression_id,'campaign_name',x.campaign_name,'business_name',x.business_name,'entry_type',x.entry_type,'amount_minor',x.amount_kobo,'currency_code',x.currency_code,'description',x.description,'created_at',x.created_at) order by x.created_at desc),'[]'::jsonb) into v_ledger from (
    select l.id,l.campaign_id,l.source_impression_id,c.campaign_name,b.business_name,l.entry_type,l.amount_kobo,l.currency_code,l.description,l.created_at
    from public.ad_budget_ledger l left join public.ad_campaigns c on c.id=l.campaign_id left join public.ad_business_accounts b on b.id=l.business_id
    order by l.created_at desc limit 200
  ) x;
  return jsonb_build_object('spend_ngn_minor',v_ngn,'spend_usd_cents',v_usd,'billed_impressions',v_billed,'historical_unbilled_viewable',v_unbilled,'campaigns',v_rows,'recent_entries',v_ledger);
end;
$$;
revoke all on function public.frnxup_ads_admin_billing_report() from public,anon;
grant execute on function public.frnxup_ads_admin_billing_report() to authenticated;

-- Record a manually processed refund or an auditable credit/debit adjustment.
-- A provider/bank payout must still be completed outside Frnxup before recording a refund.
create or replace function public.frnxup_ads_admin_budget_adjustment(
  p_campaign_id uuid,p_entry_type text,p_amount_minor bigint,p_reason text
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp
as $$
declare v_campaign public.ad_campaigns%rowtype; v_balance bigint; v_amount bigint; v_currency text;
  v_rate bigint; v_spent bigint; v_billed_count bigint; v_next_charge bigint;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_reason is null or length(trim(p_reason))<8 or length(p_reason)>500 then raise exception 'Enter an audit reason between 8 and 500 characters'; end if;
  if p_entry_type not in ('refund','adjustment') then raise exception 'Only refunds and adjustments may be recorded here'; end if;
  if p_amount_minor=0 or p_amount_minor is null then raise exception 'Enter a non-zero amount in minor currency units'; end if;
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id for update;
  if not found then raise exception 'Campaign not found'; end if;
  v_currency:=coalesce(v_campaign.currency_code,'NGN');
  select coalesce(sum(amount_kobo),0) into v_balance from public.ad_budget_ledger where campaign_id=p_campaign_id and currency_code=v_currency;
  if p_entry_type='refund' then
    if p_amount_minor<0 then raise exception 'Enter refund amount as a positive value'; end if;
    if p_amount_minor>v_balance then raise exception 'Refund exceeds the remaining unspent campaign balance'; end if;
    v_amount:=-p_amount_minor;
  else
    v_amount:=p_amount_minor;
    if v_balance+v_amount<0 then raise exception 'This debit would make the campaign balance negative'; end if;
  end if;
  if p_entry_type='adjustment' and p_amount_minor>0 then
    update public.ad_campaigns set total_budget_kobo=total_budget_kobo+p_amount_minor,updated_at=now() where id=p_campaign_id returning * into v_campaign;
  end if;
  insert into public.ad_budget_ledger(business_id,campaign_id,entry_type,amount_kobo,currency_code,description,created_by)
    values(v_campaign.business_id,v_campaign.id,p_entry_type,v_amount,v_currency,
      case when p_entry_type='refund' then 'Admin-recorded refund (external payout separately processed): ' else 'Admin budget adjustment: ' end||trim(p_reason),auth.uid());
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),case when p_entry_type='refund' then 'ads_budget_refund_recorded' else 'ads_budget_adjusted' end,'campaign',p_campaign_id,
      jsonb_build_object('amount_minor',v_amount,'currency_code',v_currency,'reason',trim(p_reason),'previous_balance_minor',v_balance,'new_balance_minor',v_balance+v_amount));
  if v_balance+v_amount<=0 and v_campaign.status in ('approved','active') then
    update public.ad_campaigns set status='paused',updated_at=now() where id=p_campaign_id;
  elsif v_campaign.status in ('approved','active') and coalesce((select ads_cpm_billing_enabled from public.ad_platform_settings where id=true),false) then
    select case when v_currency='USD' then cpm_rate_usd_cents_per_1000 else cpm_rate_ngn_kobo_per_1000 end
      into v_rate from public.ad_platform_settings where id=true;
    v_rate:=coalesce(v_campaign.cpm_rate_minor_per_1000,v_rate);
    select coalesce(sum(-amount_kobo),0) into v_spent from public.ad_budget_ledger
      where campaign_id=p_campaign_id and entry_type='spend' and currency_code=v_currency;
    select count(*) into v_billed_count from public.ad_impressions
      where campaign_id=p_campaign_id and billing_status='billed';
    v_next_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    if (v_balance+v_amount)<v_next_charge or (v_campaign.total_budget_kobo-v_spent)<v_next_charge then
      update public.ad_campaigns set status='paused',updated_at=now() where id=p_campaign_id;
    end if;
  elsif p_entry_type='adjustment' and p_amount_minor>0 and v_campaign.status='completed' then
    -- Credit a depleted campaign back into an admin-resumable state; it never
    -- silently republishes without an explicit admin Resume action.
    update public.ad_campaigns set status='paused',updated_at=now() where id=p_campaign_id;
  end if;
  return jsonb_build_object('ok',true,'campaign_id',p_campaign_id,'currency_code',v_currency,'balance_minor',v_balance+v_amount,'entry_amount_minor',v_amount);
end;
$$;
revoke all on function public.frnxup_ads_admin_budget_adjustment(uuid,text,bigint,text) from public,anon;
grant execute on function public.frnxup_ads_admin_budget_adjustment(uuid,text,bigint,text) to authenticated;



-- Campaign distribution approval counts reconciled positive credits as funding
-- and confirms there is remaining usable budget before allowing publication.
create or replace function public.frnxup_ads_admin_approve_campaign(
  p_campaign_id uuid,p_destination text,p_starts_at timestamptz,p_ends_at timestamptz,p_note text default null
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp
as $$
declare
  v_campaign public.ad_campaigns%rowtype; v_funded_minor bigint; v_destinations text[];
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_destination is null or p_destination not in ('general_live','creator_feeds','both') then
    raise exception 'Choose General Live Feed, Creator Feeds, or Both';
  end if;
  if p_starts_at is null or p_ends_at is null or p_ends_at<=p_starts_at then
    raise exception 'Choose valid campaign start and end dates';
  end if;
  if p_ends_at<=now() then raise exception 'The campaign end date must be in the future'; end if;
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status not in ('pending_review','approved') then
    raise exception 'Only a payment-confirmed campaign awaiting review can be approved';
  end if;
  if not exists(select 1 from public.ad_business_accounts b where b.id=v_campaign.business_id and b.closed_at is null and b.verification_status='verified') then
    raise exception 'The advertiser business must be verified and open';
  end if;
  select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
    into v_funded_minor from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.currency_code=coalesce(v_campaign.currency_code,'NGN') and l.entry_type in ('funding','adjustment');
  if v_funded_minor<v_campaign.total_budget_kobo then raise exception 'Campaign must be fully funded before approval'; end if;
  update public.ad_creatives set review_status='approved',
    review_notes=coalesce(nullif(review_notes,''),'Approved with campaign distribution by administrator')
    where campaign_id=p_campaign_id and review_status='pending';
  if not exists(select 1 from public.ad_creatives cr where cr.campaign_id=p_campaign_id and cr.review_status='approved') then
    raise exception 'This campaign has no approvable creative. Replace or review the rejected creative first.';
  end if;
  if coalesce((select ads_cpm_billing_enabled from public.ad_platform_settings where id=true),false)
     and not public.frnxup_ads_campaign_has_budget(p_campaign_id) then
    raise exception 'Campaign has insufficient available balance or its daily spending cap is already reached';
  end if;
  v_destinations:=case p_destination when 'general_live' then array['general_live']::text[]
    when 'creator_feeds' then array['creator_feeds']::text[] else array['general_live','creator_feeds']::text[] end;
  update public.ad_campaigns set status='approved',delivery_destinations=v_destinations,
    starts_at=p_starts_at,ends_at=p_ends_at,approved_by=auth.uid(),approved_at=now(),
    admin_notes=coalesce(nullif(left(coalesce(p_note,''),1000),''),admin_notes),updated_at=now()
    where id=p_campaign_id;
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'approve_and_distribute','campaign',p_campaign_id,
      jsonb_build_object('destination',p_destination,'delivery_destinations',v_destinations,
        'starts_at',p_starts_at,'ends_at',p_ends_at,'note',left(coalesce(p_note,''),1000)));
  return jsonb_build_object('ok',true,'status','approved','destination',p_destination,
    'delivery_destinations',v_destinations,'starts_at',p_starts_at,'ends_at',p_ends_at);
end;
$$;
revoke all on function public.frnxup_ads_admin_approve_campaign(uuid,text,timestamptz,timestamptz,text) from public,anon;
grant execute on function public.frnxup_ads_admin_approve_campaign(uuid,text,timestamptz,timestamptz,text) to authenticated;

-- Updated review/activation gate: positive audited budget credits count as
-- funding, and reactivation also requires enough available balance for a CPM view.
create or replace function public.frnxup_ads_admin_review(
  p_entity text,p_id uuid,p_action text,p_note text default null
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp
as $$
declare
  v_status text; v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype; v_funded bigint;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_entity='business' then
    v_status:=case p_action when 'approve' then 'verified' when 'reject' then 'rejected' when 'suspend' then 'suspended' else null end;
    if v_status is null then raise exception 'Invalid business action'; end if;
    update public.ad_business_accounts set verification_status=v_status,verification_notes=p_note,updated_at=now() where id=p_id and closed_at is null;
  elsif p_entity='campaign' then
    if p_action='approve' then raise exception 'Use the campaign distribution approval controls to select a feed and campaign dates'; end if;
    v_status:=case p_action when 'activate' then 'active' when 'pause' then 'paused' when 'reject' then 'rejected' when 'complete' then 'completed' else null end;
    if v_status is null then raise exception 'Invalid campaign action'; end if;
    if p_action='activate' and not exists(
      select 1 from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id
      where c.id=p_id and c.status in ('approved','paused') and cardinality(c.delivery_destinations)>0
        and b.closed_at is null and b.verification_status='verified'
    ) then raise exception 'Campaign must be destination-approved and belong to an open verified business'; end if;
    if p_action in ('activate','complete') then
      select coalesce(sum(case when l.entry_type='funding' then l.amount_kobo when l.entry_type='adjustment' and l.amount_kobo>0 then l.amount_kobo else 0 end),0)
        into v_funded from public.ad_budget_ledger l join public.ad_campaigns c on c.id=l.campaign_id
        where c.id=p_id and l.currency_code=coalesce(c.currency_code,'NGN') and l.entry_type in ('funding','adjustment');
      if not exists(select 1 from public.ad_campaigns c where c.id=p_id and exists(select 1 from public.ad_creatives cr where cr.campaign_id=c.id and cr.review_status='approved'))
         or not exists(select 1 from public.ad_campaigns c where c.id=p_id and v_funded>=c.total_budget_kobo) then
        raise exception 'Campaign needs an approved creative and fully confirmed funding';
      end if;
    end if;
    if p_action='activate' and coalesce((select ads_cpm_billing_enabled from public.ad_platform_settings where id=true),false)
       and not public.frnxup_ads_campaign_has_budget(p_id) then
      raise exception 'Campaign has insufficient available balance or its daily spending cap is already reached';
    end if;
    update public.ad_campaigns set status=v_status,admin_notes=p_note,updated_at=now() where id=p_id;
  elsif p_entity='creative' then
    v_status:=case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid creative action'; end if;
    update public.ad_creatives set review_status=v_status,review_notes=p_note where id=p_id;
  elsif p_entity='payment' then
    v_status:=case p_action when 'confirm' then 'confirmed' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid payment action'; end if;
    select * into v_payment from public.ad_campaign_payments where id=p_id for update;
    if not found then raise exception 'Advertiser payment not found'; end if;
    if v_payment.status not in ('submitted','under_review') then raise exception 'Only submitted or under-review payments can be confirmed or rejected'; end if;
    update public.ad_campaign_payments set status=v_status,reviewed_by=auth.uid(),reviewed_at=now(),admin_note=p_note where id=p_id;
    if p_action='confirm' then
      insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by)
        values(v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,v_payment.currency_code,
          'Confirmed advertiser campaign funding ('||v_payment.currency_code||')',auth.uid())
        on conflict (payment_id) where payment_id is not null and entry_type='funding'
        do update set amount_kobo=excluded.amount_kobo,currency_code=excluded.currency_code;
      select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
      if not found then raise exception 'Campaign not found'; end if;
      select coalesce(sum(case when entry_type='funding' then amount_kobo when entry_type='adjustment' and amount_kobo>0 then amount_kobo else 0 end),0)
        into v_funded from public.ad_budget_ledger
        where campaign_id=v_campaign.id and currency_code=coalesce(v_campaign.currency_code,'NGN') and entry_type in ('funding','adjustment');
      if v_funded>=v_campaign.total_budget_kobo then
        update public.ad_campaigns set status='pending_review',updated_at=now()
          where id=v_campaign.id and status in ('draft','pending_payment','pending_review','cancelled');
      elsif v_campaign.status in ('draft','pending_payment','pending_review') then
        update public.ad_campaigns set status='pending_payment',updated_at=now() where id=v_campaign.id;
      end if;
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
