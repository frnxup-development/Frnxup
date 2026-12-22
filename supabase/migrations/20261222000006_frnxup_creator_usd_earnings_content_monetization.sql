-- FRNXUP CREATOR EARNINGS & CONTENT MONETIZATION (USD ONLY)
-- Creator revenue is always denominated and credited in USD. NGN advertiser
-- settlements may fund the USD creator pool only through an explicit, audited
-- FX snapshot entered during finance reconciliation.
-- Creator allocation is based on server-validated Creator Feeds ad impressions
-- attributed to approved monetized Page content. Qualified view time and
-- audience quality are fraud safeguards, never a direct payment unit. Likes,
-- comments, shares, saves and supporter counts never generate creator revenue.

begin;

-- Revenue periods keep the original minor-unit columns for compatibility with
-- the existing ledger code. For all new creator periods, currency_code='USD'
-- and those minor units are US cents. The explicit USD columns remove ambiguity.
alter table public.frnxup_monetization_revenue_periods
  add column if not exists source_currency_code text,
  add column if not exists source_net_revenue_minor bigint,
  add column if not exists fx_rate_to_usd numeric(20,10),
  add column if not exists net_ad_revenue_usd_cents bigint not null default 0,
  add column if not exists creator_pool_usd_cents bigint not null default 0;

-- Give USD ledger entries an explicitly named cents column. The inherited
-- amount_kobo column remains for compatibility with historic NGN records and
-- old reports, but it is mirrored for USD entries and never mixed with NGN.
alter table public.frnxup_monetization_earnings_ledger
  add column if not exists amount_usd_cents bigint;
update public.frnxup_monetization_earnings_ledger
set amount_usd_cents=amount_kobo
where currency_code='USD' and amount_usd_cents is null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname='frnxup_monetization_earnings_usd_cents_check') then
    alter table public.frnxup_monetization_earnings_ledger add constraint frnxup_monetization_earnings_usd_cents_check
      check ((currency_code='USD' and amount_usd_cents=amount_kobo) or (currency_code='NGN' and amount_usd_cents is null));
  end if;
end $$;
comment on column public.frnxup_monetization_earnings_ledger.amount_usd_cents is
  'Explicit USD cents for creator revenue. Mirrors the legacy amount_kobo field only for backward compatibility.';

update public.frnxup_monetization_revenue_periods
set source_currency_code=coalesce(source_currency_code,currency_code),
    source_net_revenue_minor=coalesce(source_net_revenue_minor,net_ad_revenue_kobo),
    fx_rate_to_usd=coalesce(fx_rate_to_usd,case when currency_code='USD' then 1::numeric else null end),
    net_ad_revenue_usd_cents=case when currency_code='USD' then net_ad_revenue_kobo else 0 end,
    creator_pool_usd_cents=case when currency_code='USD' then creator_pool_kobo else 0 end;

alter table public.frnxup_monetization_revenue_periods
  alter column source_currency_code set not null,
  alter column source_net_revenue_minor set not null;

do $$ begin
  if not exists (select 1 from pg_constraint where conname='frnxup_monetization_revenue_source_currency_check') then
    alter table public.frnxup_monetization_revenue_periods add constraint frnxup_monetization_revenue_source_currency_check
      check (source_currency_code in ('NGN','USD'));
  end if;
  if not exists (select 1 from pg_constraint where conname='frnxup_monetization_revenue_usd_amounts_check') then
    alter table public.frnxup_monetization_revenue_periods add constraint frnxup_monetization_revenue_usd_amounts_check
      check (net_ad_revenue_usd_cents>=0 and creator_pool_usd_cents>=0);
  end if;
  if not exists (select 1 from pg_constraint where conname='frnxup_monetization_revenue_fx_check') then
    alter table public.frnxup_monetization_revenue_periods add constraint frnxup_monetization_revenue_fx_check
      check (fx_rate_to_usd is null or fx_rate_to_usd>0);
  end if;
end $$;

comment on column public.frnxup_monetization_revenue_periods.net_ad_revenue_usd_cents is
  'Reconciled Creator Feeds net ad revenue converted into USD cents. This is the creator programme revenue basis.';
comment on column public.frnxup_monetization_revenue_periods.creator_pool_usd_cents is
  'Creator pool in USD cents. Creator earnings are USD-only.';
comment on column public.frnxup_monetization_revenue_periods.fx_rate_to_usd is
  'Immutable reconciliation snapshot: USD major units per one source-currency major unit. For NGN source this is USD per NGN.';

-- Every Creator Feeds sponsored impression may be attributed to the approved
-- monetized Page post displayed immediately before the ad. General Live Feed
-- impressions remain unattributed and never enter creator allocation.
alter table public.ad_impressions
  add column if not exists monetized_page_id uuid references public.frnxup_pages(id) on delete set null,
  add column if not exists monetized_post_id uuid references public.posts(id) on delete set null;

-- A creator must have a reviewed content record before a post can contribute
-- to creator revenue. Existing public posts are queued for review after approval.
create table if not exists public.frnxup_monetization_content (
  post_id uuid primary key references public.posts(id) on delete cascade,
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'under_review'
    check (status in ('under_review','monetized','limited','not_eligible','suspended','appeal_pending')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(page_id,post_id)
);
create index if not exists frnxup_monetization_content_page_status_idx
  on public.frnxup_monetization_content(page_id,status,created_at desc);
create index if not exists frnxup_monetization_content_queue_idx
  on public.frnxup_monetization_content(status,updated_at desc);

create table if not exists public.frnxup_monetization_content_appeals (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  previous_status text not null check (previous_status in ('limited','not_eligible','suspended')),
  appeal_note text not null check (char_length(trim(appeal_note)) between 10 and 2000),
  status text not null default 'submitted' check (status in ('submitted','accepted','declined','withdrawn')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists frnxup_monetization_one_open_content_appeal_idx
  on public.frnxup_monetization_content_appeals(post_id) where status='submitted';
create index if not exists frnxup_monetization_content_appeals_queue_idx
  on public.frnxup_monetization_content_appeals(status,created_at desc);

-- The five-argument RPC records monetized context only after validating it
-- server-side. The optional arguments preserve callers that record non-context
-- ad impressions, although Frnxup's feed now always supplies them when possible.
drop function if exists public.frnxup_ads_record_impression(uuid,uuid,text);
create or replace function public.frnxup_ads_record_impression(
  p_campaign_id uuid,p_creative_id uuid,p_destination text default 'general_live',
  p_monetized_page_id uuid default null,p_monetized_post_id uuid default null
)
returns boolean language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if auth.uid() is null or p_destination not in ('general_live','creator_feeds') then return false; end if;
  if exists(select 1 from public.ad_campaigns c where c.id=p_campaign_id and (c.owner_user_id=auth.uid() or public.is_admin())) then
    return true;
  end if;
  if (p_monetized_page_id is null)<>(p_monetized_post_id is null) then return false; end if;
  if p_monetized_page_id is not null then
    if p_destination<>'creator_feeds' or not exists(
      select 1
      from public.frnxup_monetization_content mc
      join public.posts p on p.id=mc.post_id and p.page_id=mc.page_id and p.user_id=mc.owner_user_id
        and p.status='published' and p.visibility='public'
      join public.frnxup_pages pg on pg.id=mc.page_id and pg.owner_user_id=mc.owner_user_id
        and pg.status='active' and pg.visibility_mode='public'
      join public.frnxup_monetization_accounts a on a.page_id=mc.page_id and a.owner_user_id=mc.owner_user_id
        and a.status='approved' and a.risk_status='clear'
      where mc.page_id=p_monetized_page_id and mc.post_id=p_monetized_post_id and mc.status='monetized'
        and (exists(select 1 from public.frnxup_monetization_watch_sessions ws
          where ws.page_id=mc.page_id and ws.post_id=mc.post_id and ws.viewer_user_id=auth.uid()
            and ws.watch_seconds>=8 and ws.last_heartbeat_at>=now()-interval '30 minutes')
          or exists(select 1 from public.frnxup_monetization_content_sessions cs
          where cs.page_id=mc.page_id and cs.post_id=mc.post_id and cs.viewer_user_id=auth.uid()
            and cs.qualified_seconds>=8 and cs.last_heartbeat_at>=now()-interval '30 minutes'))
        and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=mc.page_id and rf.status='active')
    ) then return false; end if;
  end if;
  if not exists(
    select 1 from public.ad_campaigns c
    join public.ad_creatives cr on cr.campaign_id=c.id
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=p_campaign_id and cr.id=p_creative_id
      and c.status in ('approved','active')
      and p_destination=any(c.delivery_destinations)
      and cr.review_status='approved'
      and b.closed_at is null and b.verification_status='verified'
      and (c.starts_at is null or c.starts_at<=now())
      and (c.ends_at is null or c.ends_at>now())
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
        and l.currency_code=c.currency_code group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
  ) then return false; end if;
  insert into public.ad_impressions(campaign_id,creative_id,viewer_user_id,feed_destination,monetized_page_id,monetized_post_id)
  values(p_campaign_id,p_creative_id,auth.uid(),p_destination,p_monetized_page_id,p_monetized_post_id)
  on conflict do nothing;
  return true;
end $$;
revoke all on function public.frnxup_ads_record_impression(uuid,uuid,text,uuid,uuid) from public,anon;
grant execute on function public.frnxup_ads_record_impression(uuid,uuid,text,uuid,uuid) to authenticated;

-- Qualified non-video content dwell sessions complement the already-secured
-- video watch sessions. They are not raw page loads and are capped per viewer.
create table if not exists public.frnxup_monetization_content_sessions (
  id uuid primary key,
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  viewer_user_id uuid not null references public.profiles(id) on delete cascade,
  watch_day date not null default current_date,
  qualified_seconds integer not null default 0 check (qualified_seconds between 0 and 3600),
  last_heartbeat_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_content_sessions_post_day_idx
  on public.frnxup_monetization_content_sessions(post_id,watch_day desc);
create index if not exists frnxup_monetization_content_sessions_page_day_idx
  on public.frnxup_monetization_content_sessions(page_id,watch_day desc);

-- Persist the part of each USD creator allocation attributable to each approved
-- Page post. The per-post amounts reconcile exactly to the Page ledger credit.
create table if not exists public.frnxup_monetization_content_earnings (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null references public.frnxup_monetization_revenue_periods(id) on delete restrict,
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  post_id uuid not null references public.posts(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  amount_usd_cents bigint not null check (amount_usd_cents>0),
  qualified_seconds bigint not null check (qualified_seconds>=0),
  qualified_viewers bigint not null default 0 check (qualified_viewers>=0),
  qualified_ad_impressions bigint not null default 0 check (qualified_ad_impressions>=0),
  created_at timestamptz not null default now(),
  unique(period_id,post_id)
);
create index if not exists frnxup_monetization_content_earnings_page_idx
  on public.frnxup_monetization_content_earnings(page_id,created_at desc);
create index if not exists frnxup_monetization_content_earnings_post_idx
  on public.frnxup_monetization_content_earnings(post_id,created_at desc);
-- Keep the attributed inventory events on the original ad impression record.
-- A Creator Feeds ad is only attributed when the server validates the adjacent
-- Page post is approved for monetization at impression time.
do $$ begin
  if not exists (select 1 from pg_constraint where conname='ad_impressions_monetized_content_pair_check') then
    alter table public.ad_impressions add constraint ad_impressions_monetized_content_pair_check
      check ((monetized_page_id is null and monetized_post_id is null) or (monetized_page_id is not null and monetized_post_id is not null));
  end if;
end $$;
create index if not exists ad_impressions_monetized_content_idx
  on public.ad_impressions(monetized_page_id,monetized_post_id,impression_day desc)
  where monetized_page_id is not null and monetized_post_id is not null;

alter table public.frnxup_monetization_earnings_ledger
  add column if not exists qualified_ad_impressions bigint not null default 0;
do $$ begin
  if not exists (select 1 from pg_constraint where conname='frnxup_monetization_ledger_ad_impressions_nonnegative') then
    alter table public.frnxup_monetization_earnings_ledger add constraint frnxup_monetization_ledger_ad_impressions_nonnegative
      check (qualified_ad_impressions>=0);
  end if;
end $$;

alter table public.frnxup_monetization_content_earnings enable row level security;
revoke all on public.frnxup_monetization_content_earnings from public,anon,authenticated;
grant all on public.frnxup_monetization_content_earnings to service_role;

alter table public.frnxup_monetization_content enable row level security;
alter table public.frnxup_monetization_content_appeals enable row level security;
alter table public.frnxup_monetization_content_sessions enable row level security;
revoke all on public.frnxup_monetization_content from public,anon,authenticated;
revoke all on public.frnxup_monetization_content_appeals from public,anon,authenticated;
revoke all on public.frnxup_monetization_content_sessions from public,anon,authenticated;
grant all on public.frnxup_monetization_content to service_role;
grant all on public.frnxup_monetization_content_appeals to service_role;
grant all on public.frnxup_monetization_content_sessions to service_role;

create or replace function public.frnxup_monetization_sync_page_content()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_account_status text;
begin
  if tg_op='DELETE' then
    update public.frnxup_monetization_content
      set status='limited',review_note='The source post was removed.',updated_at=now()
      where post_id=old.id and status='monetized';
    return old;
  end if;
  if new.page_id is null then return new; end if;
  select status into v_account_status from public.frnxup_monetization_accounts where page_id=new.page_id;
  if new.status='published' and new.visibility='public' and v_account_status='approved' then
    insert into public.frnxup_monetization_content(post_id,page_id,owner_user_id,status)
    values(new.id,new.page_id,new.user_id,'under_review')
    on conflict(post_id) do nothing;
  elsif new.status<>'published' or new.visibility<>'public' then
    update public.frnxup_monetization_content
      set status=case when status='monetized' then 'limited' else status end,
          review_note='This post is no longer publicly available.',updated_at=now()
      where post_id=new.id;
  end if;
  return new;
end $$;

drop trigger if exists trg_frnxup_monetization_sync_page_content on public.posts;
create trigger trg_frnxup_monetization_sync_page_content
after insert or update of page_id,status,visibility on public.posts
for each row execute function public.frnxup_monetization_sync_page_content();

create or replace function public.frnxup_monetization_queue_existing_page_content()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if new.status='approved' and (tg_op='INSERT' or old.status is distinct from new.status) then
    insert into public.frnxup_monetization_content(post_id,page_id,owner_user_id,status)
    select p.id,p.page_id,p.user_id,'under_review'
    from public.posts p
    where p.page_id=new.page_id and p.status='published' and p.visibility='public'
    on conflict(post_id) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists trg_frnxup_monetization_queue_existing_page_content on public.frnxup_monetization_accounts;
create trigger trg_frnxup_monetization_queue_existing_page_content
after insert or update of status on public.frnxup_monetization_accounts
for each row execute function public.frnxup_monetization_queue_existing_page_content();

-- Backfill public Page posts for creators already approved before this phase.
insert into public.frnxup_monetization_content(post_id,page_id,owner_user_id,status)
select p.id,p.page_id,p.user_id,'under_review'
from public.posts p
join public.frnxup_monetization_accounts a on a.page_id=p.page_id and a.status='approved'
where p.page_id is not null and p.status='published' and p.visibility='public'
on conflict(post_id) do nothing;

create or replace function public.frnxup_monetization_record_content_heartbeat(
  p_page_id uuid,p_post_id uuid,p_session_id uuid,p_action text
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_page public.frnxup_pages%rowtype; v_post public.posts%rowtype;
  v_profile public.profiles%rowtype; v_email_confirmed boolean:=false;
  v_session public.frnxup_monetization_content_sessions%rowtype;
  v_settings public.frnxup_monetization_settings%rowtype;
  v_elapsed integer:=0; v_existing_today integer:=0; v_increment integer:=0;
begin
  if v_user is null then raise exception 'Sign in to record qualified content activity'; end if;
  if p_action not in ('start','heartbeat') or p_session_id is null then raise exception 'Invalid content viewing session'; end if;
  select * into v_page from public.frnxup_pages where id=p_page_id and status='active' and visibility_mode='public';
  if not found then raise exception 'This Page is not eligible for qualified content activity'; end if;
  if v_user=v_page.owner_user_id or exists(
    select 1 from public.user_blocks b where (b.blocker_id=v_user and b.blocked_id=v_page.owner_user_id)
      or (b.blocker_id=v_page.owner_user_id and b.blocked_id=v_user)
  ) then raise exception 'This viewing activity is not eligible'; end if;
  select * into v_post from public.posts where id=p_post_id and page_id=p_page_id and status='published' and visibility='public';
  if not found then raise exception 'Only public Page posts can record qualified content activity'; end if;
  if v_post.media_type='video' or v_post.content_type in ('video','reel') or exists(
    select 1 from public.post_media pm where pm.post_id=p_post_id and pm.media_type='video'
  ) then raise exception 'Video activity is measured by the secure video watch-time tracker'; end if;
  if not exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=p_page_id and a.status='approved' and a.risk_status='clear')
     or not exists(select 1 from public.frnxup_monetization_content c where c.post_id=p_post_id and c.status='monetized')
     or exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p_page_id and rf.status='active') then
    raise exception 'This post is not currently eligible for monetized content activity';
  end if;
  select * into v_profile from public.profiles where id=v_user and account_status='active';
  if not found then raise exception 'An active Frnxup account is required'; end if;
  select (email_confirmed_at is not null) into v_email_confirmed from auth.users where id=v_user;
  if not coalesce(v_email_confirmed,false) then raise exception 'Verify your email before recording qualified content activity'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  if v_profile.created_at>now()-make_interval(days=>v_settings.min_viewer_account_age_days) then
    raise exception 'New accounts do not count toward qualified content activity yet';
  end if;

  if p_action='start' then
    insert into public.frnxup_monetization_content_sessions(id,page_id,post_id,viewer_user_id,watch_day)
    values(p_session_id,p_page_id,p_post_id,v_user,current_date) on conflict(id) do nothing;
    if not exists(select 1 from public.frnxup_monetization_content_sessions where id=p_session_id and viewer_user_id=v_user and page_id=p_page_id and post_id=p_post_id) then
      raise exception 'Content viewing session could not be verified';
    end if;
    return jsonb_build_object('ok',true,'recorded_seconds',0);
  end if;

  select * into v_session from public.frnxup_monetization_content_sessions
  where id=p_session_id and page_id=p_page_id and post_id=p_post_id and viewer_user_id=v_user for update;
  if not found then raise exception 'Content viewing session was not initialized'; end if;
  if v_session.watch_day<>current_date then
    update public.frnxup_monetization_content_sessions set watch_day=current_date,qualified_seconds=0,last_heartbeat_at=now(),updated_at=now() where id=p_session_id;
    return jsonb_build_object('ok',true,'recorded_seconds',0,'day_rolled_over',true);
  end if;
  v_elapsed:=greatest(0,floor(extract(epoch from (now()-v_session.last_heartbeat_at)))::integer);
  if v_elapsed between 8 and 45 then
    perform pg_advisory_xact_lock(hashtextextended(p_page_id::text||':'||v_user::text||':'||current_date::text,0));
    select coalesce(sum(qualified_seconds),0)::integer into v_existing_today
    from public.frnxup_monetization_content_sessions
    where page_id=p_page_id and viewer_user_id=v_user and watch_day=current_date and id<>p_session_id;
    v_increment:=greatest(0,least(v_elapsed,30,3600-v_existing_today-v_session.qualified_seconds));
  end if;
  update public.frnxup_monetization_content_sessions
  set watch_day=current_date,qualified_seconds=least(3600,qualified_seconds+v_increment),last_heartbeat_at=now(),updated_at=now()
  where id=p_session_id;
  return jsonb_build_object('ok',true,'recorded_seconds',v_increment);
end $$;
revoke all on function public.frnxup_monetization_record_content_heartbeat(uuid,uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_record_content_heartbeat(uuid,uuid,uuid,text) to authenticated;

create or replace function public.frnxup_monetization_creator_dashboard_v3(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_data jsonb; v_user uuid:=auth.uid(); v_owner uuid;
  v_usd_balance bigint:=0; v_usd_paid bigint:=0; v_usd_reserved bigint:=0;
  v_history jsonb:='[]'::jsonb; v_content jsonb:='[]'::jsonb; v_content_summary jsonb:='{}'::jsonb; v_daily jsonb:='[]'::jsonb;
begin
  if v_user is null then raise exception 'Sign in to access creator monetization'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner<>v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  v_data:=public.frnxup_monetization_creator_dashboard_v2(p_page_id);

  select coalesce(sum(amount_usd_cents),0) into v_usd_balance
    from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and currency_code='USD';
  select coalesce(sum(amount_kobo),0) into v_usd_paid
    from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='USD' and status='paid';
  select coalesce(sum(amount_kobo),0) into v_usd_reserved
    from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='USD' and status in ('under_review','approved','processing','requires_action');

  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_history from (
    select jsonb_build_object('id',l.id,'entry_type',l.entry_type,'amount_usd_cents',l.amount_usd_cents,
      'qualified_ad_impressions',l.qualified_ad_impressions,'currency_code','USD','description',l.description,'created_at',l.created_at,'period_id',l.period_id) x
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id and l.currency_code='USD'
    order by l.created_at desc limit 20
  ) q;

  select coalesce(jsonb_agg(x order by x->>'day'),'[]'::jsonb) into v_daily from (
    select jsonb_build_object('day',l.created_at::date,'amount_usd_cents',sum(l.amount_usd_cents)::bigint,
      'qualified_ad_impressions',sum(l.qualified_ad_impressions)::bigint) x
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id and l.currency_code='USD' and l.entry_type='earning'
      and l.created_at>=now()-interval '30 days'
    group by l.created_at::date
  ) q;

  if exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=p_page_id and a.status='approved') then
    select coalesce(jsonb_agg(x),'[]'::jsonb) into v_content from (
      select jsonb_build_object(
        'post_id',c.post_id,'status',c.status,'review_note',c.review_note,'created_at',c.created_at,
        'updated_at',c.updated_at,'post_created_at',p.created_at,'body_preview',left(coalesce(p.body,''),180),
        'content_type',coalesce(p.content_type,p.media_type,'text'),'media_type',coalesce(p.media_type,'text'),
        'qualified_watch_seconds',coalesce((
          select sum(t.seconds)::bigint from (
            select w.watch_seconds as seconds from public.frnxup_monetization_watch_sessions w where w.post_id=c.post_id and w.watch_seconds>0
            union all
            select cs.qualified_seconds as seconds from public.frnxup_monetization_content_sessions cs where cs.post_id=c.post_id and cs.qualified_seconds>0
          ) t
        ),0),
        'qualified_unique_viewers',coalesce((
          select count(distinct t.viewer_user_id) from (
            select w.viewer_user_id from public.frnxup_monetization_watch_sessions w where w.post_id=c.post_id and w.watch_seconds>0
            union
            select cs.viewer_user_id from public.frnxup_monetization_content_sessions cs where cs.post_id=c.post_id and cs.qualified_seconds>0
          ) t
        ),0),
        'qualified_ad_impressions',coalesce((select count(*) from public.ad_impressions ai
          where ai.monetized_page_id=c.page_id and ai.monetized_post_id=c.post_id and ai.feed_destination='creator_feeds'
            and ai.viewer_user_id is not null),0),
        'lifetime_earned_usd_cents',coalesce((select sum(ce.amount_usd_cents) from public.frnxup_monetization_content_earnings ce where ce.post_id=c.post_id),0),
        'can_appeal',c.status in ('limited','not_eligible','suspended') and c.updated_at>now()-interval '30 days'
      ) x
      from public.frnxup_monetization_content c
      join public.posts p on p.id=c.post_id
      where c.page_id=p_page_id
      order by c.updated_at desc limit 60
    ) q;
    select coalesce(jsonb_object_agg(status,total),'{}'::jsonb) into v_content_summary from (
      select status,count(*)::integer total from public.frnxup_monetization_content where page_id=p_page_id group by status
    ) q;
  end if;

  return v_data||jsonb_build_object(
    'earnings',jsonb_build_object('currency_code','USD','available_usd_cents',greatest(0,v_usd_balance-v_usd_paid-v_usd_reserved),
      'lifetime_usd_cents',v_usd_balance,'paid_usd_cents',v_usd_paid,'reserved_usd_cents',v_usd_reserved,
      'minimum_payout_usd_cents',coalesce((v_data->>'minimum_payout_usd_cents')::bigint,5000),'payouts_enabled',false),
    'earning_history',v_history,'daily_earnings',v_daily,'payouts','[]'::jsonb,'payouts_enabled',false,
    'payout_note','Creator revenue is recorded in USD. USD withdrawals will be enabled when Frnxup completes and verifies the USD disbursement rail.',
    'content',v_content,'content_summary',v_content_summary
  );
end $$;
revoke all on function public.frnxup_monetization_creator_dashboard_v3(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_dashboard_v3(uuid) to authenticated;

create or replace function public.frnxup_monetization_submit_content_appeal(p_post_id uuid,p_appeal_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare c public.frnxup_monetization_content%rowtype; v_id uuid; v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in before appealing a content decision'; end if;
  if char_length(trim(coalesce(p_appeal_note,''))) not between 10 and 2000 then raise exception 'Explain your appeal in 10 to 2,000 characters'; end if;
  select * into c from public.frnxup_monetization_content where post_id=p_post_id for update;
  if not found or c.owner_user_id<>v_user then raise exception 'This monetized content does not belong to your Page'; end if;
  if c.status not in ('limited','not_eligible','suspended') or c.updated_at<now()-interval '30 days' then raise exception 'This content decision is not eligible for appeal'; end if;
  insert into public.frnxup_monetization_content_appeals(post_id,page_id,owner_user_id,previous_status,appeal_note)
  values(c.post_id,c.page_id,v_user,c.status,left(trim(p_appeal_note),2000)) returning id into v_id;
  update public.frnxup_monetization_content set status='appeal_pending',review_note='A creator appeal is awaiting administrator review.',updated_at=now() where post_id=p_post_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'content_appeal_submitted','monetized_content',p_post_id,jsonb_build_object('appeal_id',v_id));
  return jsonb_build_object('ok',true,'appeal_id',v_id,'status','submitted');
end $$;
revoke all on function public.frnxup_monetization_submit_content_appeal(uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_submit_content_appeal(uuid,text) to authenticated;

create or replace function public.frnxup_monetization_admin_review_content(p_post_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare c public.frnxup_monetization_content%rowtype; p public.posts%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into c from public.frnxup_monetization_content where post_id=p_post_id for update;
  if not found then raise exception 'Creator content record not found'; end if;
  select * into p from public.posts where id=p_post_id;
  if not found then raise exception 'The source post no longer exists'; end if;
  if p_action='monetize' then
    if p.status<>'published' or p.visibility<>'public' then raise exception 'Only published public Page content can be monetized'; end if;
    if not exists(select 1 from public.frnxup_pages pg where pg.id=c.page_id and pg.status='active' and pg.visibility_mode='public') then raise exception 'The Page must remain active and public'; end if;
    if not exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=c.page_id and a.status='approved' and a.risk_status='clear') then raise exception 'The Page must have approved monetization status and clear risk standing'; end if;
    if exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=c.page_id and f.status='active') then raise exception 'Resolve active authenticity flags before monetizing content'; end if;
    if exists(select 1 from public.frnxup_monetization_content_appeals ap where ap.post_id=p_post_id and ap.status='submitted') then raise exception 'Resolve the open content appeal first'; end if;
    update public.frnxup_monetization_content set status='monetized',review_note=left(coalesce(p_note,'Content approved for monetization.'),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where post_id=p_post_id;
  elsif p_action='limit' then
    update public.frnxup_monetization_content set status='limited',review_note=left(coalesce(p_note,'Content has limited monetization eligibility.'),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where post_id=p_post_id;
  elsif p_action='reject' then
    update public.frnxup_monetization_content set status='not_eligible',review_note=left(coalesce(p_note,'This content does not meet monetization requirements.'),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where post_id=p_post_id;
  elsif p_action='suspend' then
    update public.frnxup_monetization_content set status='suspended',review_note=left(coalesce(p_note,'Content monetization was suspended pending review.'),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where post_id=p_post_id;
  elsif p_action='restore' then
    update public.frnxup_monetization_content set status='under_review',review_note=left(coalesce(p_note,'Content returned to review.'),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where post_id=p_post_id;
  else raise exception 'Choose a valid content review action'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'content_'||p_action,'monetized_content',p_post_id,jsonb_build_object('page_id',c.page_id,'previous_status',c.status,'note',left(coalesce(p_note,''),2000)));
  return jsonb_build_object('ok',true,'post_id',p_post_id,'status',case p_action when 'monetize' then 'monetized' when 'limit' then 'limited' when 'reject' then 'not_eligible' when 'suspend' then 'suspended' else 'under_review' end);
end $$;
revoke all on function public.frnxup_monetization_admin_review_content(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_content(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_admin_review_content_appeal(p_appeal_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare ap public.frnxup_monetization_content_appeals%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into ap from public.frnxup_monetization_content_appeals where id=p_appeal_id for update;
  if not found or ap.status<>'submitted' then raise exception 'Open content appeal not found'; end if;
  if p_action='restore' then
    update public.frnxup_monetization_content set status='under_review',review_note=left(coalesce(p_note,'Appeal accepted. Content returned to a fresh review.'),2000),updated_at=now() where post_id=ap.post_id;
    update public.frnxup_monetization_content_appeals set status='accepted',review_note=left(coalesce(p_note,''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_appeal_id;
  elsif p_action='uphold' then
    update public.frnxup_monetization_content set status=ap.previous_status,review_note=left(coalesce(p_note,'The original content decision was upheld.'),2000),updated_at=now() where post_id=ap.post_id;
    update public.frnxup_monetization_content_appeals set status='declined',review_note=left(coalesce(p_note,''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_appeal_id;
  else raise exception 'Choose restore or uphold'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'content_appeal_'||p_action,'content_appeal',p_appeal_id,jsonb_build_object('post_id',ap.post_id,'note',left(coalesce(p_note,''),2000)));
  return jsonb_build_object('ok',true,'appeal_id',p_appeal_id,'status',case p_action when 'restore' then 'accepted' else 'declined' end);
end $$;
revoke all on function public.frnxup_monetization_admin_review_content_appeal(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_content_appeal(uuid,text,text) to authenticated;

-- Finance must reconcile Creator Feeds revenue into USD. For NGN collections,
-- the USD-per-NGN exchange rate is captured on the revenue period and never
-- recalculated later. USD source settlements use an exact 1.0 rate.
create or replace function public.frnxup_monetization_admin_create_usd_revenue_period(
  p_start date,p_end date,p_source_currency_code text,p_source_net_revenue_minor bigint,
  p_fx_rate_to_usd numeric,p_note text
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  s public.frnxup_monetization_settings%rowtype; v_id uuid; v_source text:=upper(coalesce(p_source_currency_code,''));
  v_rate numeric(20,10); v_usd_cents bigint; v_pool bigint;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if v_source not in ('NGN','USD') then raise exception 'Choose NGN or USD as the original settlement currency'; end if;
  if p_start is null or p_end is null or p_end<p_start or p_end>current_date then raise exception 'Choose a valid completed revenue period'; end if;
  if p_source_net_revenue_minor is null or p_source_net_revenue_minor<=0 then raise exception 'Enter a positive, reconciled Creator Feeds net revenue amount'; end if;
  if char_length(trim(coalesce(p_note,'')))<10 then raise exception 'Enter the provider settlement report, fees/refunds and accounting reference'; end if;
  if v_source='USD' then
    if p_fx_rate_to_usd is not null and abs(p_fx_rate_to_usd-1)>0.00000001 then raise exception 'USD source revenue must use an FX snapshot of exactly 1.0'; end if;
    v_rate:=1;
    v_usd_cents:=p_source_net_revenue_minor;
  else
    if p_fx_rate_to_usd is null or p_fx_rate_to_usd<=0 then raise exception 'Enter the approved USD-per-NGN rate used for this reconciliation'; end if;
    v_rate:=round(p_fx_rate_to_usd,10);
    -- Source NGN minor units are kobo; USD minor units are cents.
    v_usd_cents:=round(p_source_net_revenue_minor*v_rate)::bigint;
  end if;
  if v_usd_cents<=0 then raise exception 'The USD-equivalent Creator Feeds revenue is too small to allocate'; end if;
  if exists(select 1 from public.frnxup_monetization_revenue_periods rp where rp.status<>'voided' and rp.currency_code='USD'
    and daterange(rp.period_start,rp.period_end,'[]') && daterange(p_start,p_end,'[]')) then
    raise exception 'This period overlaps an existing USD creator revenue reconciliation';
  end if;
  select * into s from public.frnxup_monetization_settings where id=true;
  v_pool:=floor(v_usd_cents*s.creator_pool_percent/100)::bigint;
  if v_pool<=0 then raise exception 'The configured USD creator pool is zero. Set a positive creator pool share.'; end if;
  insert into public.frnxup_monetization_revenue_periods(
    period_start,period_end,net_ad_revenue_kobo,creator_pool_percent,creator_pool_kobo,currency_code,
    source_currency_code,source_net_revenue_minor,fx_rate_to_usd,net_ad_revenue_usd_cents,creator_pool_usd_cents,
    reconciliation_note,created_by
  ) values(p_start,p_end,v_usd_cents,s.creator_pool_percent,v_pool,'USD',v_source,p_source_net_revenue_minor,v_rate,
    v_usd_cents,v_pool,left(trim(p_note),2000),auth.uid()) returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'usd_revenue_period_created','revenue_period',v_id,jsonb_build_object(
    'source_currency_code',v_source,'source_net_revenue_minor',p_source_net_revenue_minor,'fx_rate_to_usd',v_rate,
    'net_ad_revenue_usd_cents',v_usd_cents,'creator_pool_usd_cents',v_pool,'period_start',p_start,'period_end',p_end));
  return jsonb_build_object('ok',true,'period_id',v_id,'source_currency_code',v_source,
    'source_net_revenue_minor',p_source_net_revenue_minor,'fx_rate_to_usd',v_rate,
    'net_ad_revenue_usd_cents',v_usd_cents,'creator_pool_usd_cents',v_pool,'currency_code','USD');
end $$;
revoke all on function public.frnxup_monetization_admin_create_usd_revenue_period(date,date,text,bigint,numeric,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_create_usd_revenue_period(date,date,text,bigint,numeric,text) to authenticated;

-- One canonical activity definition is shared by Page and per-post allocation.
-- It excludes Page owners, inactive/unverified/new accounts, blocked pairs,
-- non-public/unpublished or unapproved content and Pages with active risk flags.
create or replace function public.frnxup_monetization_qualified_content_activity(p_start date,p_end date)
returns table(page_id uuid,post_id uuid,viewer_user_id uuid,activity_seconds bigint,qualified_ad_impressions bigint)
language sql stable security definer set search_path=public,auth,pg_temp as $$
  select w.page_id,w.post_id,w.viewer_user_id,w.watch_seconds::bigint,0::bigint
  from public.frnxup_monetization_watch_sessions w
  join public.frnxup_monetization_content mc on mc.post_id=w.post_id and mc.status='monetized'
  join public.posts p on p.id=w.post_id and p.page_id=w.page_id and p.status='published' and p.visibility='public'
  join public.frnxup_monetization_accounts a on a.page_id=w.page_id and a.status='approved' and a.risk_status='clear'
  join public.frnxup_pages pg on pg.id=a.page_id and pg.status='active' and pg.visibility_mode='public'
  join public.profiles owner_pr on owner_pr.id=a.owner_user_id and owner_pr.account_status='active'
  join auth.users owner_au on owner_au.id=owner_pr.id and owner_au.email_confirmed_at is not null
  join public.profiles viewer_pr on viewer_pr.id=w.viewer_user_id and viewer_pr.account_status='active'
  join auth.users viewer_au on viewer_au.id=w.viewer_user_id and viewer_au.email_confirmed_at is not null
  join public.frnxup_monetization_settings ms on ms.id=true
  where w.watch_day between p_start and p_end and w.watch_seconds>0
    and w.viewer_user_id<>a.owner_user_id
    and viewer_pr.created_at<=w.watch_day::timestamptz-make_interval(days=>ms.min_viewer_account_age_days)
    and not exists(select 1 from public.user_blocks b where (b.blocker_id=w.viewer_user_id and b.blocked_id=a.owner_user_id) or (b.blocker_id=a.owner_user_id and b.blocked_id=w.viewer_user_id))
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=a.page_id and rf.status='active')
  union all
  select cs.page_id,cs.post_id,cs.viewer_user_id,cs.qualified_seconds::bigint,0::bigint
  from public.frnxup_monetization_content_sessions cs
  join public.frnxup_monetization_content mc on mc.post_id=cs.post_id and mc.status='monetized'
  join public.posts p on p.id=cs.post_id and p.page_id=cs.page_id and p.status='published' and p.visibility='public'
  join public.frnxup_monetization_accounts a on a.page_id=cs.page_id and a.status='approved' and a.risk_status='clear'
  join public.frnxup_pages pg on pg.id=a.page_id and pg.status='active' and pg.visibility_mode='public'
  join public.profiles owner_pr on owner_pr.id=a.owner_user_id and owner_pr.account_status='active'
  join auth.users owner_au on owner_au.id=owner_pr.id and owner_au.email_confirmed_at is not null
  join public.profiles viewer_pr on viewer_pr.id=cs.viewer_user_id and viewer_pr.account_status='active'
  join auth.users viewer_au on viewer_au.id=cs.viewer_user_id and viewer_au.email_confirmed_at is not null
  join public.frnxup_monetization_settings ms on ms.id=true
  where cs.watch_day between p_start and p_end and cs.qualified_seconds>0
    and cs.viewer_user_id<>a.owner_user_id
    and viewer_pr.created_at<=cs.watch_day::timestamptz-make_interval(days=>ms.min_viewer_account_age_days)
    and not exists(select 1 from public.user_blocks b where (b.blocker_id=cs.viewer_user_id and b.blocked_id=a.owner_user_id) or (b.blocker_id=a.owner_user_id and b.blocked_id=cs.viewer_user_id))
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=a.page_id and rf.status='active')
  union all
  select ai.monetized_page_id,ai.monetized_post_id,ai.viewer_user_id,0::bigint,1::bigint
  from public.ad_impressions ai
  join public.ad_campaigns ac on ac.id=ai.campaign_id
  join public.frnxup_monetization_content mc on mc.post_id=ai.monetized_post_id and mc.page_id=ai.monetized_page_id and mc.status='monetized'
  join public.posts p on p.id=ai.monetized_post_id and p.page_id=ai.monetized_page_id and p.status='published' and p.visibility='public'
  join public.frnxup_monetization_accounts a on a.page_id=ai.monetized_page_id and a.status='approved' and a.risk_status='clear'
  join public.frnxup_pages pg on pg.id=a.page_id and pg.status='active' and pg.visibility_mode='public'
  join public.profiles owner_pr on owner_pr.id=a.owner_user_id and owner_pr.account_status='active'
  join auth.users owner_au on owner_au.id=owner_pr.id and owner_au.email_confirmed_at is not null
  join public.profiles viewer_pr on viewer_pr.id=ai.viewer_user_id and viewer_pr.account_status='active'
  join auth.users viewer_au on viewer_au.id=ai.viewer_user_id and viewer_au.email_confirmed_at is not null
  join public.frnxup_monetization_settings ms on ms.id=true
  where ai.feed_destination='creator_feeds' and ai.impression_day between p_start and p_end
    and ai.monetized_page_id is not null and ai.monetized_post_id is not null and ai.viewer_user_id is not null
    and ai.viewer_user_id<>a.owner_user_id and ac.status in ('approved','active')
    and viewer_pr.created_at<=ai.created_at-make_interval(days=>ms.min_viewer_account_age_days)
    and not exists(select 1 from public.user_blocks b where (b.blocker_id=ai.viewer_user_id and b.blocked_id=a.owner_user_id) or (b.blocker_id=a.owner_user_id and b.blocked_id=ai.viewer_user_id))
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=a.page_id and rf.status='active')
$$;
revoke all on function public.frnxup_monetization_qualified_content_activity(date,date) from public,anon,authenticated;

create or replace function public.frnxup_monetization_admin_finalize_revenue_period(p_period_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare r public.frnxup_monetization_revenue_periods%rowtype; v_creators integer:=0; v_content_rows integer:=0; v_seconds bigint:=0; v_impressions bigint:=0;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select * into r from public.frnxup_monetization_revenue_periods where id=p_period_id for update;
  if not found or r.status<>'draft' then raise exception 'Only a draft revenue period can be finalized'; end if;
  if r.currency_code<>'USD' or r.net_ad_revenue_usd_cents<=0 or r.creator_pool_usd_cents<=0 then
    raise exception 'Creator revenue periods must be reconciled and allocated in USD';
  end if;

  with page_activity as (
    select qa.page_id,sum(qa.activity_seconds)::bigint as total_seconds,
      sum(qa.qualified_ad_impressions)::bigint as total_ad_impressions,
      count(distinct qa.viewer_user_id)::bigint as qualified_viewers
    from public.frnxup_monetization_qualified_content_activity(r.period_start,r.period_end) qa
    group by qa.page_id having sum(qa.qualified_ad_impressions)>0
  ), activity_total as (
    select nullif(sum(total_ad_impressions),0)::numeric as all_impressions from page_activity
  ), allocation_base as (
    select pa.page_id,pa.total_seconds,pa.total_ad_impressions,pa.qualified_viewers,
      floor(r.creator_pool_usd_cents*pa.total_ad_impressions::numeric/tot.all_impressions)::bigint as base_cents,
      row_number() over(order by pa.total_ad_impressions desc,pa.page_id) as allocation_rank,
      sum(floor(r.creator_pool_usd_cents*pa.total_ad_impressions::numeric/tot.all_impressions)) over()::bigint as allocated_cents
    from page_activity pa cross join activity_total tot
  ), allocation as (
    select page_id,total_seconds,total_ad_impressions,qualified_viewers,
      base_cents+case when allocation_rank=1 then r.creator_pool_usd_cents-allocated_cents else 0 end as amount_usd_cents
    from allocation_base
  )
  insert into public.frnxup_monetization_earnings_ledger(
    page_id,owner_user_id,period_id,entry_type,amount_kobo,amount_usd_cents,currency_code,qualified_views,qualified_ad_impressions,description,created_by
  )
  select al.page_id,a.owner_user_id,r.id,'earning',al.amount_usd_cents,al.amount_usd_cents,'USD',al.qualified_viewers,al.total_ad_impressions,
    'Creator share of reconciled Creator Feeds advertising revenue · USD',auth.uid()
  from allocation al
  join public.frnxup_monetization_accounts a on a.page_id=al.page_id and a.status='approved' and a.risk_status='clear'
  where al.amount_usd_cents>0
  on conflict(period_id,page_id) where period_id is not null and entry_type='earning' do nothing;
  get diagnostics v_creators=row_count;
  if v_creators=0 then raise exception 'No qualified activity on monetized Page content exists in this period; no creator earnings were created'; end if;

  with post_activity as (
    select qa.page_id,qa.post_id,sum(qa.activity_seconds)::bigint as post_seconds,
      sum(qa.qualified_ad_impressions)::bigint as post_ad_impressions,
      count(distinct qa.viewer_user_id)::bigint as qualified_viewers
    from public.frnxup_monetization_qualified_content_activity(r.period_start,r.period_end) qa
    group by qa.page_id,qa.post_id having sum(qa.qualified_ad_impressions)>0
  ), page_totals as (
    select page_id,sum(post_ad_impressions)::numeric as page_impressions from post_activity group by page_id
  ), page_earnings as (
    select page_id,amount_usd_cents from public.frnxup_monetization_earnings_ledger
    where period_id=r.id and currency_code='USD' and entry_type='earning'
  ), content_base as (
    select pa.page_id,pa.post_id,pa.post_seconds,pa.post_ad_impressions,pa.qualified_viewers,pe.amount_usd_cents as page_amount,
      floor(pe.amount_usd_cents*pa.post_ad_impressions::numeric/pt.page_impressions)::bigint as base_cents,
      row_number() over(partition by pa.page_id order by pa.post_ad_impressions desc,pa.post_id) as allocation_rank,
      sum(floor(pe.amount_usd_cents*pa.post_ad_impressions::numeric/pt.page_impressions)) over(partition by pa.page_id)::bigint as allocated_cents
    from post_activity pa join page_totals pt on pt.page_id=pa.page_id
    join page_earnings pe on pe.page_id=pa.page_id
  ), content_allocation as (
    select page_id,post_id,post_seconds,post_ad_impressions,qualified_viewers,
      base_cents+case when allocation_rank=1 then page_amount-allocated_cents else 0 end as amount_usd_cents
    from content_base
  )
  insert into public.frnxup_monetization_content_earnings(
    period_id,page_id,post_id,owner_user_id,amount_usd_cents,qualified_seconds,qualified_viewers,qualified_ad_impressions
  )
  select r.id,ca.page_id,ca.post_id,a.owner_user_id,ca.amount_usd_cents,ca.post_seconds,ca.qualified_viewers,ca.post_ad_impressions
  from content_allocation ca
  join public.frnxup_monetization_accounts a on a.page_id=ca.page_id and a.status='approved' and a.risk_status='clear'
  where ca.amount_usd_cents>0
  on conflict(period_id,post_id) do nothing;
  get diagnostics v_content_rows=row_count;
  if v_content_rows=0 then raise exception 'No monetized content earnings could be recorded for this USD allocation'; end if;

  select coalesce(sum(activity_seconds),0)::bigint,coalesce(sum(qualified_ad_impressions),0)::bigint into v_seconds,v_impressions
  from public.frnxup_monetization_qualified_content_activity(r.period_start,r.period_end);

  update public.frnxup_monetization_revenue_periods set status='finalized',finalized_by=auth.uid(),finalized_at=now() where id=p_period_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'usd_revenue_period_finalized','revenue_period',p_period_id,jsonb_build_object(
    'currency_code','USD','creator_count',v_creators,'content_rows',v_content_rows,'qualified_content_seconds',v_seconds,'qualified_ad_impressions',v_impressions,
    'net_ad_revenue_usd_cents',r.net_ad_revenue_usd_cents,'creator_pool_usd_cents',r.creator_pool_usd_cents));
  return jsonb_build_object('ok',true,'currency_code','USD','creator_count',v_creators,'content_rows',v_content_rows,
    'qualified_content_seconds',v_seconds,'qualified_ad_impressions',v_impressions,'net_ad_revenue_usd_cents',r.net_ad_revenue_usd_cents,'creator_pool_usd_cents',r.creator_pool_usd_cents);
end $$;
revoke all on function public.frnxup_monetization_admin_finalize_revenue_period(uuid) from public,anon;
grant execute on function public.frnxup_monetization_admin_finalize_revenue_period(uuid) to authenticated;

-- Only USD ledger adjustments are permitted for current creator revenue.
create or replace function public.frnxup_monetization_admin_adjust_earnings(
  p_page_id uuid,p_amount_minor bigint,p_currency_code text,p_description text
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_owner uuid; v_id uuid; v_currency text:=upper(coalesce(p_currency_code,''));
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if v_currency<>'USD' then raise exception 'Creator earnings are USD-only. NGN cannot be posted to the creator revenue ledger.'; end if;
  if p_amount_minor is null or p_amount_minor=0 then raise exception 'Enter a non-zero signed USD adjustment'; end if;
  if char_length(trim(coalesce(p_description,'')))<5 then raise exception 'Enter an accounting reason for this adjustment'; end if;
  select owner_user_id into v_owner from public.frnxup_monetization_accounts where page_id=p_page_id and status='approved';
  if v_owner is null then raise exception 'Approved creator Page not found'; end if;
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,description,created_by)
  values(p_page_id,v_owner,case when p_amount_minor>0 then 'adjustment' else 'reversal' end,p_amount_minor,p_amount_minor,'USD',left(trim(p_description),500),auth.uid()) returning id into v_id;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(v_owner,'creator_earnings_adjustment','Creator USD earnings updated','A Frnxup administrator posted a USD ledger adjustment. Review your Monetization earnings history.','page',p_page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'usd_earnings_adjustment','earnings_ledger',v_id,jsonb_build_object('page_id',p_page_id,'amount_usd_cents',p_amount_minor,'currency_code','USD','description',p_description));
  return jsonb_build_object('ok',true,'ledger_entry_id',v_id,'currency_code','USD','amount_usd_cents',p_amount_minor);
end $$;
revoke all on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text,text) to authenticated;

-- The former NGN payout request entry points must not create new NGN creator
-- liabilities. USD payouts are intentionally held for the dedicated USD payout
-- rail phase; existing historical payout records remain untouched.
revoke all on function public.frnxup_monetization_request_payout(uuid,bigint) from public,anon,authenticated;
revoke all on function public.frnxup_monetization_request_payout(uuid,bigint,text) from public,anon,authenticated;
revoke all on function public.frnxup_monetization_admin_adjust_earnings(uuid,bigint,text) from public,anon,authenticated;

create or replace function public.frnxup_monetization_admin_overview_v3()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_data jsonb; v_content jsonb; v_content_appeals jsonb; v_periods jsonb; v_balances jsonb; v_finance jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  v_data:=public.frnxup_monetization_admin_overview_v2();

  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_content from (
    select jsonb_build_object('post_id',c.post_id,'page_id',c.page_id,'page_name',pg.name,'owner_user_id',c.owner_user_id,
      'username',pr.username,'post_body',left(coalesce(p.body,''),220),'content_type',coalesce(p.content_type,p.media_type,'text'),
      'status',c.status,'review_note',c.review_note,'created_at',c.created_at,'updated_at',c.updated_at,
      'qualified_watch_seconds',coalesce((select sum(t.seconds)::bigint from (
        select w.watch_seconds as seconds from public.frnxup_monetization_watch_sessions w where w.post_id=c.post_id and w.watch_seconds>0
        union all select cs.qualified_seconds as seconds from public.frnxup_monetization_content_sessions cs where cs.post_id=c.post_id and cs.qualified_seconds>0
      ) t),0),
      'qualified_unique_viewers',coalesce((select count(distinct t.viewer_user_id) from (
        select w.viewer_user_id from public.frnxup_monetization_watch_sessions w where w.post_id=c.post_id and w.watch_seconds>0
        union select cs.viewer_user_id from public.frnxup_monetization_content_sessions cs where cs.post_id=c.post_id and cs.qualified_seconds>0
      ) t),0),
      'qualified_ad_impressions',coalesce((select count(*) from public.ad_impressions ai where ai.monetized_page_id=c.page_id and ai.monetized_post_id=c.post_id and ai.feed_destination='creator_feeds'),0),
      'lifetime_earned_usd_cents',coalesce((select sum(ce.amount_usd_cents) from public.frnxup_monetization_content_earnings ce where ce.post_id=c.post_id),0)) x
    from public.frnxup_monetization_content c
    join public.posts p on p.id=c.post_id
    join public.frnxup_pages pg on pg.id=c.page_id
    join public.profiles pr on pr.id=c.owner_user_id
    order by c.updated_at desc limit 200
  ) q;

  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_content_appeals from (
    select jsonb_build_object('id',ap.id,'post_id',ap.post_id,'page_id',ap.page_id,'page_name',pg.name,
      'username',pr.username,'appeal_note',ap.appeal_note,'previous_status',ap.previous_status,
      'status',ap.status,'created_at',ap.created_at,'review_note',ap.review_note) x
    from public.frnxup_monetization_content_appeals ap
    join public.frnxup_pages pg on pg.id=ap.page_id
    join public.profiles pr on pr.id=ap.owner_user_id
    where ap.status='submitted'
    order by ap.created_at asc limit 100
  ) q;

  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_periods from (
    select jsonb_build_object('id',id,'period_start',period_start,'period_end',period_end,'status',status,
      'currency_code','USD','source_currency_code',source_currency_code,'source_net_revenue_minor',source_net_revenue_minor,
      'fx_rate_to_usd',fx_rate_to_usd,'net_ad_revenue_usd_cents',net_ad_revenue_usd_cents,
      'creator_pool_percent',creator_pool_percent,'creator_pool_usd_cents',creator_pool_usd_cents,
      'reconciliation_note',reconciliation_note,'created_at',created_at,'finalized_at',finalized_at)
    from public.frnxup_monetization_revenue_periods
    where currency_code='USD' and net_ad_revenue_usd_cents>0
    order by period_start desc limit 36
  ) q;

  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_balances from (
    select jsonb_build_object('page_id',a.page_id,'page_name',p.name,'username',pr.username,'currency_code','USD',
      'lifetime_usd_cents',coalesce((select sum(l.amount_usd_cents) from public.frnxup_monetization_earnings_ledger l where l.page_id=a.page_id and l.currency_code='USD'),0),
      'paid_usd_cents',coalesce((select sum(po.amount_kobo) from public.frnxup_monetization_payouts po where po.page_id=a.page_id and po.currency_code='USD' and po.status='paid'),0),
      'reserved_usd_cents',coalesce((select sum(po.amount_kobo) from public.frnxup_monetization_payouts po where po.page_id=a.page_id and po.currency_code='USD' and po.status in ('under_review','approved','processing','requires_action')),0)) x
    from public.frnxup_monetization_accounts a
    join public.frnxup_pages p on p.id=a.page_id
    join public.profiles pr on pr.id=a.owner_user_id
    order by p.name limit 200
  ) q;

  select jsonb_build_object(
    'finalized_net_revenue_usd_cents',coalesce(sum(net_ad_revenue_usd_cents) filter(where status='finalized'),0),
    'draft_net_revenue_usd_cents',coalesce(sum(net_ad_revenue_usd_cents) filter(where status='draft'),0),
    'finalized_creator_pool_usd_cents',coalesce(sum(creator_pool_usd_cents) filter(where status='finalized'),0),
    'draft_creator_pool_usd_cents',coalesce(sum(creator_pool_usd_cents) filter(where status='draft'),0),
    'allocated_usd_cents',(select coalesce(sum(amount_usd_cents),0) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and entry_type='earning'),
    'qualified_ad_impressions',(select coalesce(sum(qualified_ad_impressions),0) from public.frnxup_monetization_earnings_ledger where currency_code='USD' and entry_type='earning')
  ) into v_finance from public.frnxup_monetization_revenue_periods where currency_code='USD';

  return v_data||jsonb_build_object('content_queue',v_content,'content_appeals',v_content_appeals,
    'revenue_periods',v_periods,'creator_usd_balances',v_balances,'usd_finance_summary',v_finance);
end $$;
revoke all on function public.frnxup_monetization_admin_overview_v3() from public,anon;
grant execute on function public.frnxup_monetization_admin_overview_v3() to authenticated;

commit;
