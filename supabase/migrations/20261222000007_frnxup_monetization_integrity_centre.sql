-- FRNXUP MONETIZATION INTEGRITY CENTRE
-- Evidence-led, server-side integrity assessments, case management, creator appeals
-- and USD earnings holds. This is rules-based review support, not an opaque ban engine.
-- It intentionally does not use device fingerprinting, private messages or raw IP storage.

begin;

-- Automated flags are distinguishable from administrator-created flags. The event
-- itself is aggregate evidence; no browser-supplied risk score is ever accepted.
alter table public.frnxup_monetization_risk_flags
  alter column created_by drop not null;
alter table public.frnxup_monetization_risk_flags
  add column if not exists origin text not null default 'manual';
do $$ begin
  if not exists(select 1 from pg_constraint where conname='frnxup_monetization_risk_flags_origin_check') then
    alter table public.frnxup_monetization_risk_flags
      add constraint frnxup_monetization_risk_flags_origin_check
      check(origin in ('manual','automated_integrity'));
  end if;
end $$;

create table if not exists public.frnxup_monetization_integrity_events (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  signal_key text not null check(signal_key in (
    'supporter_burst','new_supporter_cohort','ad_viewer_burst',
    'ad_impression_concentration','new_account_ad_traffic',
    'watch_viewer_concentration','watch_session_churn','engagement_burst'
  )),
  event_day date not null default current_date,
  severity text not null check(severity in ('low','medium','high','critical')),
  points integer not null check(points between 0 and 40),
  observed_count bigint not null default 0 check(observed_count>=0),
  source text not null default 'database_trigger' check(source in ('database_trigger','admin_scan')),
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(page_id,signal_key,event_day)
);
create index if not exists frnxup_integrity_events_page_day_idx
  on public.frnxup_monetization_integrity_events(page_id,event_day desc);
create index if not exists frnxup_integrity_events_severity_idx
  on public.frnxup_monetization_integrity_events(severity,created_at desc);

create table if not exists public.frnxup_monetization_integrity_assessments (
  page_id uuid primary key references public.frnxup_pages(id) on delete cascade,
  risk_score integer not null default 0 check(risk_score between 0 and 100),
  risk_band text not null default 'clear' check(risk_band in ('clear','low','review','high','critical')),
  factors jsonb not null default '{}'::jsonb,
  assessment_window_start timestamptz not null default now()-interval '7 days',
  assessment_window_end timestamptz not null default now(),
  assessed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.frnxup_monetization_integrity_cases (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'open' check(status in ('open','in_review','awaiting_creator','confirmed_violation','closed_no_action')),
  severity text not null default 'medium' check(severity in ('low','medium','high','critical')),
  risk_score integer not null default 0 check(risk_score between 0 and 100),
  title text not null default 'Monetization integrity review',
  summary text not null default '',
  previous_account_status text,
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz
);
create index if not exists frnxup_integrity_cases_queue_idx
  on public.frnxup_monetization_integrity_cases(status,severity desc,updated_at desc);
create index if not exists frnxup_integrity_cases_page_idx
  on public.frnxup_monetization_integrity_cases(page_id,created_at desc);
create unique index if not exists frnxup_integrity_one_active_case_page_idx
  on public.frnxup_monetization_integrity_cases(page_id)
  where status in ('open','in_review','awaiting_creator','confirmed_violation');

create table if not exists public.frnxup_monetization_integrity_case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.frnxup_monetization_integrity_cases(id) on delete cascade,
  actor_user_id uuid references public.profiles(id),
  action text not null,
  note text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_integrity_case_events_case_idx
  on public.frnxup_monetization_integrity_case_events(case_id,created_at desc);

-- Holds are separate from the USD ledger: the creator's earned amount is never
-- rewritten or deleted. An active hold merely excludes a specified amount from
-- the amount that may later be paid out.
create table if not exists public.frnxup_monetization_integrity_holds (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.frnxup_monetization_integrity_cases(id) on delete restrict,
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  currency_code text not null default 'USD' check(currency_code='USD'),
  amount_usd_cents bigint not null check(amount_usd_cents>0),
  status text not null default 'active' check(status in ('active','released')),
  reason text not null,
  created_by uuid references public.profiles(id),
  released_by uuid references public.profiles(id),
  released_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists frnxup_integrity_one_active_hold_case_idx
  on public.frnxup_monetization_integrity_holds(case_id) where status='active';
create index if not exists frnxup_integrity_holds_page_idx
  on public.frnxup_monetization_integrity_holds(page_id,status,created_at desc);

create table if not exists public.frnxup_monetization_integrity_appeals (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.frnxup_monetization_integrity_cases(id) on delete cascade,
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  appeal_note text not null check(char_length(trim(appeal_note)) between 10 and 2000),
  status text not null default 'submitted' check(status in ('submitted','accepted','declined')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(case_id)
);
create index if not exists frnxup_integrity_appeals_queue_idx
  on public.frnxup_monetization_integrity_appeals(status,created_at desc);

-- Keep all integrity evidence, cases, appeals and holds private. Access is only
-- through the permission-checked SECURITY DEFINER RPCs below.
do $$ declare t text; begin
  foreach t in array array[
    'frnxup_monetization_integrity_events','frnxup_monetization_integrity_assessments',
    'frnxup_monetization_integrity_cases','frnxup_monetization_integrity_case_events',
    'frnxup_monetization_integrity_holds','frnxup_monetization_integrity_appeals'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public,anon,authenticated',t);
    execute format('grant all on public.%I to service_role',t);
  end loop;
end $$;

-- Trigger-captured signals are aggregated per Page/day. They do not store device
-- IDs, IP addresses, private communications or raw browser fingerprints.
create or replace function public.frnxup_monetization_integrity_capture_supporter_burst()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_recent bigint:=0; v_new bigint:=0; v_share numeric:=0;
begin
  select count(*),count(*) filter(where pr.created_at>=now()-interval '7 days')
    into v_recent,v_new
  from public.frnxup_page_followers f
  join public.profiles pr on pr.id=f.user_id and pr.account_status='active'
  where f.page_id=new.page_id and f.created_at>=now()-interval '24 hours';
  if v_recent>=20 then
    v_share:=v_new::numeric/greatest(v_recent,1);
    if v_share>=0.50 then
      insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
      values(new.page_id,'supporter_burst','medium',20,v_recent,'database_trigger',
        jsonb_build_object('window_hours',24,'recent_supporters',v_recent,'new_account_share',round(v_share,4)))
      on conflict(page_id,signal_key,event_day) do update set
        points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
        observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),
        evidence=excluded.evidence;
    end if;
  end if;
  return new;
end $$;
revoke all on function public.frnxup_monetization_integrity_capture_supporter_burst() from public,anon,authenticated;
drop trigger if exists trg_frnxup_integrity_supporter_burst on public.frnxup_page_followers;
create trigger trg_frnxup_integrity_supporter_burst
after insert on public.frnxup_page_followers
for each row execute function public.frnxup_monetization_integrity_capture_supporter_burst();

-- Detect unusually rapid reaction/comment bursts on approved monetized Page posts.
-- Only aggregate counts are retained; a burst is an investigation signal, not proof.
create or replace function public.frnxup_monetization_integrity_capture_engagement_burst()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_page uuid; v_owner uuid; v_count bigint:=0;
begin
  select mc.page_id,p.owner_user_id into v_page,v_owner
  from public.frnxup_monetization_content mc
  join public.frnxup_pages p on p.id=mc.page_id
  where mc.post_id=new.post_id and mc.status='monetized';
  if v_page is null or new.user_id=v_owner then return new; end if;
  select
    (select count(*) from public.post_reactions r
      join public.frnxup_monetization_content mc on mc.post_id=r.post_id and mc.page_id=v_page and mc.status='monetized'
      where r.user_id=new.user_id and r.created_at>=now()-interval '10 minutes')
    +
    (select count(*) from public.post_comments c
      join public.frnxup_monetization_content mc on mc.post_id=c.post_id and mc.page_id=v_page and mc.status='monetized'
      where c.user_id=new.user_id and c.status='published' and c.created_at>=now()-interval '10 minutes')
    into v_count;
  if v_count>=20 then
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(v_page,'engagement_burst','medium',15,v_count,'database_trigger',
      jsonb_build_object('window_minutes',10,'monetized_post_actions',v_count))
    on conflict(page_id,signal_key,event_day) do update set
      points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),
      evidence=excluded.evidence;
  end if;
  return new;
end $$;
revoke all on function public.frnxup_monetization_integrity_capture_engagement_burst() from public,anon,authenticated;
drop trigger if exists trg_frnxup_integrity_reaction_burst on public.post_reactions;
create trigger trg_frnxup_integrity_reaction_burst after insert on public.post_reactions
for each row execute function public.frnxup_monetization_integrity_capture_engagement_burst();
drop trigger if exists trg_frnxup_integrity_comment_burst on public.post_comments;
create trigger trg_frnxup_integrity_comment_burst after insert on public.post_comments
for each row execute function public.frnxup_monetization_integrity_capture_engagement_burst();

create or replace function public.frnxup_monetization_integrity_capture_ad_burst()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_total bigint:=0; v_campaigns bigint:=0;
begin
  if new.feed_destination<>'creator_feeds' or new.monetized_page_id is null or new.viewer_user_id is null then return new; end if;
  select count(*),count(distinct ai.campaign_id) into v_total,v_campaigns
  from public.ad_impressions ai
  where ai.monetized_page_id=new.monetized_page_id and ai.viewer_user_id=new.viewer_user_id
    and ai.feed_destination='creator_feeds' and ai.created_at>=now()-interval '15 minutes';
  if v_total>=20 and v_campaigns>=10 then
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(new.monetized_page_id,'ad_viewer_burst','high',25,v_total,'database_trigger',
      jsonb_build_object('window_minutes',15,'viewer_impressions',v_total,'distinct_campaigns',v_campaigns))
    on conflict(page_id,signal_key,event_day) do update set
      points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),
      evidence=excluded.evidence;
  end if;
  return new;
end $$;
revoke all on function public.frnxup_monetization_integrity_capture_ad_burst() from public,anon,authenticated;
drop trigger if exists trg_frnxup_integrity_ad_burst on public.ad_impressions;
create trigger trg_frnxup_integrity_ad_burst
after insert on public.ad_impressions
for each row execute function public.frnxup_monetization_integrity_capture_ad_burst();

create or replace function public.frnxup_monetization_integrity_capture_watch_churn()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_sessions bigint:=0;
begin
  select count(*) into v_sessions from (
    select id from public.frnxup_monetization_watch_sessions
      where page_id=new.page_id and viewer_user_id=new.viewer_user_id and watch_day=current_date
    union all
    select id from public.frnxup_monetization_content_sessions
      where page_id=new.page_id and viewer_user_id=new.viewer_user_id and watch_day=current_date
  ) s;
  if v_sessions>=40 then
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(new.page_id,'watch_session_churn','medium',15,v_sessions,'database_trigger',
      jsonb_build_object('window_hours',24,'sessions_for_one_viewer',v_sessions))
    on conflict(page_id,signal_key,event_day) do update set
      points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),
      evidence=excluded.evidence;
  end if;
  return new;
end $$;
revoke all on function public.frnxup_monetization_integrity_capture_watch_churn() from public,anon,authenticated;
drop trigger if exists trg_frnxup_integrity_watch_churn_video on public.frnxup_monetization_watch_sessions;
create trigger trg_frnxup_integrity_watch_churn_video
after insert on public.frnxup_monetization_watch_sessions
for each row execute function public.frnxup_monetization_integrity_capture_watch_churn();
drop trigger if exists trg_frnxup_integrity_watch_churn_content on public.frnxup_monetization_content_sessions;
create trigger trg_frnxup_integrity_watch_churn_content
after insert on public.frnxup_monetization_content_sessions
for each row execute function public.frnxup_monetization_integrity_capture_watch_churn();

create or replace function public.frnxup_monetization_integrity_assess_page(p_page_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_owner uuid; v_account public.frnxup_monetization_accounts%rowtype;
  v_supporters_24h bigint:=0; v_supporters_7d bigint:=0; v_new_supporters_7d bigint:=0;
  v_ad_24h bigint:=0; v_ad_viewers_24h bigint:=0; v_ad_top_24h bigint:=0;
  v_ad_7d bigint:=0; v_ad_new_7d bigint:=0;
  v_watch_seconds_7d bigint:=0; v_watch_viewers_7d bigint:=0; v_watch_top_7d bigint:=0;
  v_points_supporter_burst integer:=0; v_points_new_supporters integer:=0;
  v_points_ad_burst integer:=0; v_points_ad_concentration integer:=0;
  v_points_new_ad integer:=0; v_points_watch_concentration integer:=0; v_points_watch_churn integer:=0; v_points_engagement integer:=0;
  v_score integer:=0; v_band text:='clear'; v_severity text:='low'; v_details jsonb;
  v_case_id uuid; v_case_status text; v_available bigint:=0; v_existing_hold bigint:=0;
  v_paid bigint:=0; v_reserved bigint:=0; v_ledger bigint:=0; v_flag_id uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id and status='active';
  if v_owner is null then raise exception 'Active Frnxup Page not found'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=p_page_id;
  if not found then raise exception 'This Page does not have an approved monetization account'; end if;

  select count(*) filter(where f.created_at>=now()-interval '24 hours'),
         count(*) filter(where f.created_at>=now()-interval '7 days'),
         count(*) filter(where pr.created_at>=now()-interval '7 days')
    into v_supporters_24h,v_supporters_7d,v_new_supporters_7d
  from public.frnxup_page_followers f
  join public.profiles pr on pr.id=f.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where f.page_id=p_page_id and f.user_id<>v_owner;

  select count(*),count(distinct ai.viewer_user_id) into v_ad_24h,v_ad_viewers_24h
  from public.ad_impressions ai
  where ai.monetized_page_id=p_page_id and ai.feed_destination='creator_feeds'
    and ai.viewer_user_id is not null and ai.created_at>=now()-interval '24 hours';
  select coalesce(max(n),0) into v_ad_top_24h from (
    select count(*) n from public.ad_impressions ai
    where ai.monetized_page_id=p_page_id and ai.feed_destination='creator_feeds'
      and ai.viewer_user_id is not null and ai.created_at>=now()-interval '24 hours'
    group by ai.viewer_user_id
  ) q;
  select count(*),count(*) filter(where pr.created_at>=now()-interval '7 days')
    into v_ad_7d,v_ad_new_7d
  from public.ad_impressions ai
  join public.profiles pr on pr.id=ai.viewer_user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where ai.monetized_page_id=p_page_id and ai.feed_destination='creator_feeds'
    and ai.viewer_user_id is not null and ai.created_at>=now()-interval '7 days';

  with watch_rows as (
    select viewer_user_id,watch_seconds::bigint seconds from public.frnxup_monetization_watch_sessions
      where page_id=p_page_id and watch_day>=current_date-6 and watch_seconds>0
    union all
    select viewer_user_id,qualified_seconds::bigint seconds from public.frnxup_monetization_content_sessions
      where page_id=p_page_id and watch_day>=current_date-6 and qualified_seconds>0
  ), per_viewer as (
    select wr.viewer_user_id,sum(wr.seconds)::bigint seconds
    from watch_rows wr join public.profiles pr on pr.id=wr.viewer_user_id and pr.account_status='active'
    join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
    where wr.viewer_user_id<>v_owner group by wr.viewer_user_id
  )
  select coalesce(sum(seconds),0),count(*),coalesce(max(seconds),0)
    into v_watch_seconds_7d,v_watch_viewers_7d,v_watch_top_7d from per_viewer;

  select coalesce(max(points),0) into v_points_supporter_burst from public.frnxup_monetization_integrity_events
    where page_id=p_page_id and signal_key='supporter_burst' and event_day>=current_date-6;
  select coalesce(max(points),0) into v_points_ad_burst from public.frnxup_monetization_integrity_events
    where page_id=p_page_id and signal_key='ad_viewer_burst' and event_day>=current_date-6;
  select coalesce(max(points),0) into v_points_watch_churn from public.frnxup_monetization_integrity_events
    where page_id=p_page_id and signal_key='watch_session_churn' and event_day>=current_date-6;
  select coalesce(max(points),0) into v_points_engagement from public.frnxup_monetization_integrity_events
    where page_id=p_page_id and signal_key='engagement_burst' and event_day>=current_date-6;

  if v_supporters_7d>=10 and v_new_supporters_7d::numeric/greatest(v_supporters_7d,1)>=0.45 then
    v_points_new_supporters:=15;
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(p_page_id,'new_supporter_cohort','medium',15,v_new_supporters_7d,'admin_scan',
      jsonb_build_object('supporters_last_7d',v_supporters_7d,'new_account_share',round(v_new_supporters_7d::numeric/greatest(v_supporters_7d,1),4)))
    on conflict(page_id,signal_key,event_day) do update set points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),evidence=excluded.evidence;
  end if;
  if v_ad_24h>=20 and v_ad_viewers_24h>=5 and v_ad_top_24h::numeric/greatest(v_ad_24h,1)>=0.30 then
    v_points_ad_concentration:=20;
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(p_page_id,'ad_impression_concentration','high',20,v_ad_24h,'admin_scan',
      jsonb_build_object('impressions_last_24h',v_ad_24h,'unique_viewers',v_ad_viewers_24h,'top_viewer_share',round(v_ad_top_24h::numeric/greatest(v_ad_24h,1),4)))
    on conflict(page_id,signal_key,event_day) do update set points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),evidence=excluded.evidence;
  end if;
  if v_ad_7d>=20 and v_ad_new_7d::numeric/greatest(v_ad_7d,1)>=0.40 then
    v_points_new_ad:=15;
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(p_page_id,'new_account_ad_traffic','medium',15,v_ad_new_7d,'admin_scan',
      jsonb_build_object('impressions_last_7d',v_ad_7d,'new_account_impression_share',round(v_ad_new_7d::numeric/greatest(v_ad_7d,1),4)))
    on conflict(page_id,signal_key,event_day) do update set points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),evidence=excluded.evidence;
  end if;
  if v_watch_seconds_7d>=600 and v_watch_viewers_7d>=5 and v_watch_top_7d::numeric/greatest(v_watch_seconds_7d,1)>=0.40 then
    v_points_watch_concentration:=15;
    insert into public.frnxup_monetization_integrity_events(page_id,signal_key,severity,points,observed_count,source,evidence)
    values(p_page_id,'watch_viewer_concentration','medium',15,v_watch_viewers_7d,'admin_scan',
      jsonb_build_object('qualified_seconds_last_7d',v_watch_seconds_7d,'unique_viewers',v_watch_viewers_7d,'top_viewer_share',round(v_watch_top_7d::numeric/greatest(v_watch_seconds_7d,1),4)))
    on conflict(page_id,signal_key,event_day) do update set points=greatest(frnxup_monetization_integrity_events.points,excluded.points),
      observed_count=greatest(frnxup_monetization_integrity_events.observed_count,excluded.observed_count),evidence=excluded.evidence;
  end if;

  -- Refresh event maxima after the current scan has stored its snapshots.
  -- This makes the score reflect the whole rolling review window, not only today's scan.
  select greatest(v_points_new_supporters,coalesce(max(points),0)) into v_points_new_supporters
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='new_supporter_cohort' and event_day>=current_date-6;
  select greatest(v_points_ad_concentration,coalesce(max(points),0)) into v_points_ad_concentration
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='ad_impression_concentration' and event_day>=current_date-6;
  select greatest(v_points_new_ad,coalesce(max(points),0)) into v_points_new_ad
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='new_account_ad_traffic' and event_day>=current_date-6;
  select greatest(v_points_watch_concentration,coalesce(max(points),0)) into v_points_watch_concentration
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='watch_viewer_concentration' and event_day>=current_date-6;
  select greatest(v_points_supporter_burst,coalesce(max(points),0)) into v_points_supporter_burst
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='supporter_burst' and event_day>=current_date-6;
  select greatest(v_points_ad_burst,coalesce(max(points),0)) into v_points_ad_burst
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='ad_viewer_burst' and event_day>=current_date-6;
  select greatest(v_points_watch_churn,coalesce(max(points),0)) into v_points_watch_churn
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='watch_session_churn' and event_day>=current_date-6;
  select greatest(v_points_engagement,coalesce(max(points),0)) into v_points_engagement
    from public.frnxup_monetization_integrity_events where page_id=p_page_id and signal_key='engagement_burst' and event_day>=current_date-6;

  v_score:=least(100,v_points_supporter_burst+v_points_new_supporters+v_points_ad_burst+v_points_ad_concentration+v_points_new_ad+v_points_watch_concentration+v_points_watch_churn+v_points_engagement);
  v_band:=case when v_score>=80 then 'critical' when v_score>=60 then 'high' when v_score>=40 then 'review' when v_score>=20 then 'low' else 'clear' end;
  v_severity:=case when v_band='critical' then 'critical' when v_band='high' then 'high' when v_band='review' then 'medium' else 'low' end;
  v_details:=jsonb_build_object(
    'window_days',7,'supporters_last_24h',v_supporters_24h,'supporters_last_7d',v_supporters_7d,
    'new_account_supporters_last_7d',v_new_supporters_7d,
    'new_account_supporter_share',case when v_supporters_7d>0 then round(v_new_supporters_7d::numeric/v_supporters_7d,4) else 0 end,
    'creator_feeds_ad_impressions_last_24h',v_ad_24h,'unique_ad_viewers_last_24h',v_ad_viewers_24h,
    'top_viewer_ad_impressions_last_24h',v_ad_top_24h,
    'creator_feeds_ad_impressions_last_7d',v_ad_7d,'new_account_ad_impressions_last_7d',v_ad_new_7d,
    'new_account_ad_impression_share',case when v_ad_7d>0 then round(v_ad_new_7d::numeric/v_ad_7d,4) else 0 end,
    'qualified_watch_seconds_last_7d',v_watch_seconds_7d,'unique_watch_viewers_last_7d',v_watch_viewers_7d,
    'top_viewer_watch_seconds_last_7d',v_watch_top_7d,
    'points',jsonb_build_object('supporter_burst',v_points_supporter_burst,'new_supporter_cohort',v_points_new_supporters,
      'ad_viewer_burst',v_points_ad_burst,'ad_impression_concentration',v_points_ad_concentration,
      'new_account_ad_traffic',v_points_new_ad,'watch_viewer_concentration',v_points_watch_concentration,
      'watch_session_churn',v_points_watch_churn,'engagement_burst',v_points_engagement));

  insert into public.frnxup_monetization_integrity_assessments(page_id,risk_score,risk_band,factors,assessment_window_start,assessment_window_end,assessed_at,updated_at)
  values(p_page_id,v_score,v_band,v_details,now()-interval '7 days',now(),now(),now())
  on conflict(page_id) do update set risk_score=excluded.risk_score,risk_band=excluded.risk_band,factors=excluded.factors,
    assessment_window_start=excluded.assessment_window_start,assessment_window_end=excluded.assessment_window_end,assessed_at=now(),updated_at=now();

  if v_score>=20 then
    select id,status into v_case_id,v_case_status from public.frnxup_monetization_integrity_cases
      where page_id=p_page_id and status in ('open','in_review','awaiting_creator','confirmed_violation')
      order by created_at desc limit 1 for update;
    if v_case_id is null then
      insert into public.frnxup_monetization_integrity_cases(page_id,owner_user_id,status,severity,risk_score,title,summary,previous_account_status)
      values(p_page_id,v_owner,'open',v_severity,v_score,'Monetization integrity review',
        'Frnxup detected activity patterns that need a human review. These signals are not a final finding and may have an innocent explanation.',v_account.status)
      returning id into v_case_id;
      insert into public.frnxup_monetization_integrity_case_events(case_id,action,note,details)
      values(v_case_id,'case_opened','Automated assessment created a review case.',v_details);
      insert into public.notifications(user_id,type,title,body,target_type,target_id)
      values(v_owner,'monetization_integrity_review','Creator monetization review','Frnxup needs to review some monetization activity on your Page. Your Creator Monetization dashboard has the review status and appeal information.','page',p_page_id);
    else
      update public.frnxup_monetization_integrity_cases set risk_score=v_score,severity=v_severity,summary=
        'Frnxup detected activity patterns that need a human review. These signals are not a final finding and may have an innocent explanation.',updated_at=now()
      where id=v_case_id and status<>'confirmed_violation';
    end if;
  end if;

  if v_score>=40 and not exists(select 1 from public.frnxup_monetization_risk_flags
      where page_id=p_page_id and status='active' and origin='automated_integrity') then
    insert into public.frnxup_monetization_risk_flags(page_id,owner_user_id,reason_code,severity,details,status,created_by,origin)
    values(p_page_id,v_owner,
      case when v_points_supporter_burst+v_points_new_supporters>=15 then 'artificial_supporters' else 'invalid_traffic' end,
      case when v_score>=80 then 'critical' when v_score>=60 then 'high' else 'medium' end,
      'Automated integrity assessment requires human review. Evidence: '||left(v_details::text,1500),
      'active',null,'automated_integrity') returning id into v_flag_id;
  end if;
  if v_score>=60 then
    update public.frnxup_monetization_accounts set risk_status=case when v_score>=80 then 'high' else 'review' end,updated_at=now()
      where page_id=p_page_id;
  elsif v_score>=40 then
    update public.frnxup_monetization_accounts set risk_status='review',updated_at=now()
      where page_id=p_page_id;
  elsif not exists(select 1 from public.frnxup_monetization_risk_flags where page_id=p_page_id and status='active') then
    update public.frnxup_monetization_accounts set risk_status='clear',updated_at=now()
      where page_id=p_page_id;
  end if;

  -- High and critical cases hold only the currently available USD amount. The
  -- ledger itself stays untouched; hold release is separately audited.
  if v_score>=60 and v_case_id is not null then
    select coalesce(sum(amount_usd_cents),0) into v_ledger from public.frnxup_monetization_earnings_ledger
      where page_id=p_page_id and currency_code='USD';
    select coalesce(sum(amount_kobo),0) into v_paid from public.frnxup_monetization_payouts
      where page_id=p_page_id and currency_code='USD' and status='paid';
    select coalesce(sum(amount_kobo),0) into v_reserved from public.frnxup_monetization_payouts
      where page_id=p_page_id and currency_code='USD' and status in ('under_review','approved','processing','requires_action');
    select coalesce(sum(amount_usd_cents),0) into v_existing_hold from public.frnxup_monetization_integrity_holds
      where page_id=p_page_id and status='active';
    v_available:=greatest(0,v_ledger-v_paid-v_reserved-v_existing_hold);
    if v_available>0 and not exists(select 1 from public.frnxup_monetization_integrity_holds where case_id=v_case_id and status='active') then
      insert into public.frnxup_monetization_integrity_holds(case_id,page_id,amount_usd_cents,reason,created_by)
      values(v_case_id,p_page_id,v_available,'Temporary USD earnings hold pending integrity review.',null);
      insert into public.frnxup_monetization_integrity_case_events(case_id,action,note,details)
      values(v_case_id,'usd_earnings_held','Available USD creator earnings placed on a temporary review hold.',jsonb_build_object('amount_usd_cents',v_available,'currency_code','USD'));
    end if;
  end if;

  return jsonb_build_object('ok',true,'page_id',p_page_id,'risk_score',v_score,'risk_band',v_band,
    'case_id',v_case_id,'factors',v_details,'currency_code','USD');
end $$;
revoke all on function public.frnxup_monetization_integrity_assess_page(uuid) from public,anon,authenticated;
grant execute on function public.frnxup_monetization_integrity_assess_page(uuid) to authenticated;

create or replace function public.frnxup_monetization_admin_run_integrity_scan(p_limit integer default 250)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_page record; v_result jsonb; v_scanned integer:=0; v_flagged integer:=0; v_held integer:=0;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  for v_page in
    select a.page_id from public.frnxup_monetization_accounts a
    join public.frnxup_pages p on p.id=a.page_id and p.status='active'
    where a.status in ('approved','restricted','suspended')
    order by a.updated_at desc limit greatest(1,least(coalesce(p_limit,250),1000))
  loop
    v_result:=public.frnxup_monetization_integrity_assess_page(v_page.page_id);
    v_scanned:=v_scanned+1;
    if coalesce((v_result->>'risk_score')::integer,0)>=20 then v_flagged:=v_flagged+1; end if;
    if exists(select 1 from public.frnxup_monetization_integrity_holds h where h.page_id=v_page.page_id and h.status='active') then v_held:=v_held+1; end if;
  end loop;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'integrity_scan_completed','monetization_integrity',jsonb_build_object('pages_scanned',v_scanned,'pages_flagged',v_flagged,'pages_with_usd_holds',v_held));
  return jsonb_build_object('ok',true,'pages_scanned',v_scanned,'pages_flagged',v_flagged,'pages_with_usd_holds',v_held);
end $$;
revoke all on function public.frnxup_monetization_admin_run_integrity_scan(integer) from public,anon;
grant execute on function public.frnxup_monetization_admin_run_integrity_scan(integer) to authenticated;

create or replace function public.frnxup_monetization_admin_integrity_overview()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_cases jsonb; v_events jsonb; v_appeals jsonb; v_holds jsonb; v_assessments jsonb; v_summary jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_cases from (
    select jsonb_build_object('id',c.id,'page_id',c.page_id,'page_name',p.name,'username',pr.username,
      'owner_user_id',c.owner_user_id,'status',c.status,'severity',c.severity,'risk_score',c.risk_score,
      'title',c.title,'summary',c.summary,'assigned_to',c.assigned_to,'created_at',c.created_at,'updated_at',c.updated_at,
      'closed_at',c.closed_at,'factors',coalesce(a.factors,'{}'::jsonb),
      'case_events',coalesce((select jsonb_agg(jsonb_build_object('action',ev.action,'note',ev.note,'actor',coalesce(actor.username,'Frnxup system'),'created_at',ev.created_at) order by ev.created_at desc)
        from (select ce.action,ce.note,ce.actor_user_id,ce.created_at from public.frnxup_monetization_integrity_case_events ce where ce.case_id=c.id order by ce.created_at desc limit 12) ev
        left join public.profiles actor on actor.id=ev.actor_user_id),'[]'::jsonb),
      'active_hold_usd_cents',coalesce((select sum(h.amount_usd_cents) from public.frnxup_monetization_integrity_holds h where h.case_id=c.id and h.status='active'),0)) x
    from public.frnxup_monetization_integrity_cases c
    join public.frnxup_pages p on p.id=c.page_id
    join public.profiles pr on pr.id=c.owner_user_id
    left join public.frnxup_monetization_integrity_assessments a on a.page_id=c.page_id
    where c.status<>'closed_no_action'
    order by case c.severity when 'critical' then 1 when 'high' then 2 when 'medium' then 3 else 4 end,c.updated_at desc
    limit 200
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_events from (
    select jsonb_build_object('id',e.id,'page_id',e.page_id,'page_name',p.name,'signal_key',e.signal_key,
      'severity',e.severity,'points',e.points,'observed_count',e.observed_count,'source',e.source,
      'evidence',e.evidence,'event_day',e.event_day,'created_at',e.created_at) x
    from public.frnxup_monetization_integrity_events e join public.frnxup_pages p on p.id=e.page_id
    where e.event_day>=current_date-30 order by e.created_at desc limit 250
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_appeals from (
    select jsonb_build_object('id',ap.id,'case_id',ap.case_id,'page_id',ap.page_id,'page_name',p.name,
      'username',pr.username,'appeal_note',ap.appeal_note,'status',ap.status,'created_at',ap.created_at,
      'case_status',c.status,'risk_score',c.risk_score,'severity',c.severity) x
    from public.frnxup_monetization_integrity_appeals ap
    join public.frnxup_pages p on p.id=ap.page_id join public.profiles pr on pr.id=ap.owner_user_id
    join public.frnxup_monetization_integrity_cases c on c.id=ap.case_id
    where ap.status='submitted' order by ap.created_at asc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_holds from (
    select jsonb_build_object('id',h.id,'case_id',h.case_id,'page_id',h.page_id,'page_name',p.name,
      'username',pr.username,'currency_code','USD','amount_usd_cents',h.amount_usd_cents,
      'reason',h.reason,'created_at',h.created_at) x
    from public.frnxup_monetization_integrity_holds h
    join public.frnxup_pages p on p.id=h.page_id join public.profiles pr on pr.id=p.owner_user_id
    where h.status='active' order by h.created_at desc limit 200
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_assessments from (
    select jsonb_build_object('page_id',a.page_id,'page_name',p.name,'username',pr.username,
      'risk_score',a.risk_score,'risk_band',a.risk_band,'assessed_at',a.assessed_at,'factors',a.factors) x
    from public.frnxup_monetization_integrity_assessments a
    join public.frnxup_pages p on p.id=a.page_id join public.profiles pr on pr.id=p.owner_user_id
    order by a.assessed_at desc limit 200
  ) q;
  select jsonb_build_object(
    'open_cases',(select count(*) from public.frnxup_monetization_integrity_cases where status in ('open','in_review','awaiting_creator')),
    'confirmed_cases',(select count(*) from public.frnxup_monetization_integrity_cases where status='confirmed_violation'),
    'high_risk_pages',(select count(*) from public.frnxup_monetization_integrity_assessments where risk_band in ('high','critical')),
    'active_holds',(select count(*) from public.frnxup_monetization_integrity_holds where status='active'),
    'held_usd_cents',(select coalesce(sum(amount_usd_cents),0) from public.frnxup_monetization_integrity_holds where status='active'),
    'appeals_waiting',(select count(*) from public.frnxup_monetization_integrity_appeals where status='submitted')
  ) into v_summary;
  return jsonb_build_object('summary',v_summary,'cases',v_cases,'events',v_events,'appeals',v_appeals,'holds',v_holds,'assessments',v_assessments);
end $$;
revoke all on function public.frnxup_monetization_admin_integrity_overview() from public,anon;
grant execute on function public.frnxup_monetization_admin_integrity_overview() to authenticated;

create or replace function public.frnxup_monetization_admin_review_integrity_case(
  p_case_id uuid,p_action text,p_note text default null
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare c public.frnxup_monetization_integrity_cases%rowtype; v_next text; v_flag record;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action is null or p_action not in ('start_review','request_information','confirm_violation','clear','dismiss','escalate') then raise exception 'Unsupported integrity review action'; end if;
  if p_action in ('request_information','confirm_violation','clear','dismiss','escalate') and char_length(trim(coalesce(p_note,'')))<5 then
    raise exception 'Enter an evidence-based review note';
  end if;
  select * into c from public.frnxup_monetization_integrity_cases where id=p_case_id for update;
  if not found then raise exception 'Integrity case not found'; end if;
  if c.status='closed_no_action' then raise exception 'This integrity case is already closed'; end if;

  if p_action='start_review' then
    if c.status not in ('open','awaiting_creator') then raise exception 'This case is not available for review'; end if;
    v_next:='in_review';
  elsif p_action='request_information' then
    if c.status not in ('open','in_review') then raise exception 'Additional information can only be requested from an open or in-review case'; end if;
    v_next:='awaiting_creator';
    insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(c.owner_user_id,'monetization_integrity_information','Frnxup needs more information','Frnxup has requested additional information about your monetization review. Open Creator Monetization to read the notice and submit an appeal or response.','page',c.page_id);
  elsif p_action='confirm_violation' then
    v_next:='confirmed_violation';
    update public.frnxup_monetization_accounts set status='suspended',status_reason='Integrity review: '||left(trim(p_note),900),suspended_at=now(),risk_status='high',updated_at=now()
      where page_id=c.page_id;
    insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(c.owner_user_id,'monetization_integrity_action','Creator monetization suspended','Frnxup completed an integrity review and suspended monetization access. You may submit an appeal from Creator Monetization.','page',c.page_id);
  elsif p_action in ('clear','dismiss') then
    v_next:='closed_no_action';
    update public.frnxup_monetization_integrity_holds set status='released',released_by=auth.uid(),released_at=now()
      where case_id=c.id and status='active';
    update public.frnxup_monetization_risk_flags set status='resolved',resolved_by=auth.uid(),resolved_at=now()
      where page_id=c.page_id and status='active' and origin='automated_integrity';
    update public.frnxup_monetization_accounts set
      status=case when status='suspended' and coalesce(status_reason,'') like 'Integrity review:%' then 'approved' else status end,
      status_reason=case when status='suspended' and coalesce(status_reason,'') like 'Integrity review:%' then null else status_reason end,
      suspended_at=case when status='suspended' and coalesce(status_reason,'') like 'Integrity review:%' then null else suspended_at end,
      risk_status=case when exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=c.page_id and rf.status='active' and rf.severity in ('high','critical')) then 'high'
        when exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=c.page_id and rf.status='active') then 'review' else 'clear' end,
      updated_at=now() where page_id=c.page_id;
    insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(c.owner_user_id,'monetization_integrity_cleared','Monetization review completed',
      case when p_action='clear' then 'Frnxup cleared the integrity review. Any associated USD earnings hold has been released.' else 'Frnxup closed the integrity review with no further action. Any associated USD earnings hold has been released.' end,'page',c.page_id);
  elsif p_action='escalate' then
    v_next:=c.status;
    update public.frnxup_monetization_accounts set risk_status='high',updated_at=now() where page_id=c.page_id;
  end if;

  update public.frnxup_monetization_integrity_cases set status=v_next,
    severity=case when p_action='escalate' then 'critical' else severity end,
    risk_score=case when p_action='escalate' then least(100,risk_score+15) else risk_score end,
    assigned_to=auth.uid(),updated_at=now(),closed_at=case when v_next='closed_no_action' then now() else closed_at end
  where id=c.id;
  insert into public.frnxup_monetization_integrity_case_events(case_id,actor_user_id,action,note,details)
  values(c.id,auth.uid(),p_action,coalesce(p_note,''),jsonb_build_object('previous_status',c.status,'next_status',v_next));
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'integrity_case_'||p_action,'integrity_case',c.id,jsonb_build_object('page_id',c.page_id,'note',p_note));
  return jsonb_build_object('ok',true,'case_id',c.id,'status',v_next);
end $$;
revoke all on function public.frnxup_monetization_admin_review_integrity_case(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_integrity_case(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_submit_integrity_appeal(p_case_id uuid,p_appeal_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare c public.frnxup_monetization_integrity_cases%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in before submitting an integrity appeal'; end if;
  if char_length(trim(coalesce(p_appeal_note,''))) not between 10 and 2000 then raise exception 'Explain your appeal in 10 to 2,000 characters'; end if;
  select * into c from public.frnxup_monetization_integrity_cases where id=p_case_id and owner_user_id=auth.uid() for update;
  if not found then raise exception 'This integrity case does not belong to your Page'; end if;
  if c.status not in ('awaiting_creator','confirmed_violation') then raise exception 'This case is not currently eligible for an appeal'; end if;
  if exists(select 1 from public.frnxup_monetization_integrity_appeals where case_id=p_case_id) then raise exception 'Only one appeal is permitted for each integrity case'; end if;
  insert into public.frnxup_monetization_integrity_appeals(case_id,page_id,owner_user_id,appeal_note)
    values(c.id,c.page_id,c.owner_user_id,trim(p_appeal_note)) returning id into v_id;
  insert into public.frnxup_monetization_integrity_case_events(case_id,actor_user_id,action,note)
    values(c.id,auth.uid(),'creator_appeal_submitted',trim(p_appeal_note));
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'integrity_appeal_submitted','integrity_appeal',v_id,jsonb_build_object('case_id',c.id,'page_id',c.page_id));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(c.owner_user_id,'monetization_integrity_appeal','Integrity appeal submitted','Your monetization integrity appeal has been submitted for administrator review.','page',c.page_id);
  return jsonb_build_object('ok',true,'appeal_id',v_id,'status','submitted');
end $$;
revoke all on function public.frnxup_monetization_submit_integrity_appeal(uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_submit_integrity_appeal(uuid,text) to authenticated;

create or replace function public.frnxup_monetization_admin_review_integrity_appeal(p_appeal_id uuid,p_action text,p_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare ap public.frnxup_monetization_integrity_appeals%rowtype; c public.frnxup_monetization_integrity_cases%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('overturn','uphold') then raise exception 'Choose overturn or uphold'; end if;
  if char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter the appeal decision and supporting reason'; end if;
  select * into ap from public.frnxup_monetization_integrity_appeals where id=p_appeal_id for update;
  if not found or ap.status<>'submitted' then raise exception 'This integrity appeal is no longer awaiting review'; end if;
  select * into c from public.frnxup_monetization_integrity_cases where id=ap.case_id for update;
  if p_action='overturn' then
    update public.frnxup_monetization_integrity_appeals set status='accepted',review_note=left(trim(p_note),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=ap.id;
    update public.frnxup_monetization_integrity_cases set status='closed_no_action',closed_at=now(),updated_at=now() where id=c.id;
    update public.frnxup_monetization_integrity_holds set status='released',released_by=auth.uid(),released_at=now() where case_id=c.id and status='active';
    update public.frnxup_monetization_risk_flags set status='resolved',resolved_by=auth.uid(),resolved_at=now()
      where page_id=c.page_id and status='active' and origin='automated_integrity';
    update public.frnxup_monetization_accounts set
      status=case when status='suspended' and coalesce(status_reason,'') like 'Integrity review:%' then 'approved' else status end,
      status_reason=case when status='suspended' and coalesce(status_reason,'') like 'Integrity review:%' then null else status_reason end,
      suspended_at=case when status='suspended' and coalesce(status_reason,'') like 'Integrity review:%' then null else suspended_at end,
      risk_status=case when exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=c.page_id and rf.status='active' and rf.severity in ('high','critical')) then 'high'
        when exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=c.page_id and rf.status='active') then 'review' else 'clear' end,
      updated_at=now() where page_id=c.page_id;
  else
    update public.frnxup_monetization_integrity_appeals set status='declined',review_note=left(trim(p_note),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=ap.id;
    update public.frnxup_monetization_integrity_cases set status='confirmed_violation',updated_at=now() where id=c.id;
    update public.frnxup_monetization_accounts set status='suspended',status_reason='Integrity review: '||left(trim(p_note),900),suspended_at=coalesce(suspended_at,now()),risk_status='high',updated_at=now()
      where page_id=c.page_id;
  end if;
  insert into public.frnxup_monetization_integrity_case_events(case_id,actor_user_id,action,note,details)
    values(c.id,auth.uid(),'appeal_'||p_action,trim(p_note),jsonb_build_object('appeal_id',ap.id));
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'integrity_appeal_'||p_action,'integrity_appeal',ap.id,jsonb_build_object('case_id',c.id,'page_id',c.page_id,'note',p_note));
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
    values(ap.owner_user_id,'monetization_integrity_appeal_decision','Integrity appeal reviewed',
      case when p_action='overturn' then 'Frnxup accepted your appeal. The associated USD earnings hold has been released.' else 'Frnxup reviewed your appeal and upheld the monetization integrity decision.' end,'page',ap.page_id);
  return jsonb_build_object('ok',true,'status',case when p_action='overturn' then 'accepted' else 'declined' end,'case_status',case when p_action='overturn' then 'closed_no_action' else 'confirmed_violation' end);
end $$;
revoke all on function public.frnxup_monetization_admin_review_integrity_appeal(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_integrity_appeal(uuid,text,text) to authenticated;

-- Creator-facing read model: reveals only the creator's own Page status and the
-- amount currently held, never raw event evidence or other viewers' information.
create or replace function public.frnxup_monetization_creator_dashboard_v4(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_data jsonb; v_owner uuid; v_case jsonb; v_held bigint:=0; v_base_available bigint:=0; v_appeal jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in to access creator monetization'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if v_owner is distinct from auth.uid() then raise exception 'This Page is not owned by your signed-in account'; end if;
  v_data:=public.frnxup_monetization_creator_dashboard_v3(p_page_id);
  select coalesce(sum(amount_usd_cents),0) into v_held from public.frnxup_monetization_integrity_holds where page_id=p_page_id and status='active';
  v_base_available:=coalesce((v_data#>>'{earnings,available_usd_cents}')::bigint,0);
  select jsonb_build_object('id',c.id,'status',c.status,'severity',c.severity,'risk_score',c.risk_score,
    'title',c.title,'summary',c.summary,'created_at',c.created_at,
    'held_usd_cents',v_held,'can_appeal',c.status in ('awaiting_creator','confirmed_violation') and not exists(
      select 1 from public.frnxup_monetization_integrity_appeals ap where ap.case_id=c.id),
    'appeal_status',(select ap.status from public.frnxup_monetization_integrity_appeals ap where ap.case_id=c.id))
    into v_case
  from public.frnxup_monetization_integrity_cases c
  where c.page_id=p_page_id and c.status in ('open','in_review','awaiting_creator','confirmed_violation')
  order by c.created_at desc limit 1;
  if v_case is null then v_case:='{}'::jsonb; end if;
  v_data:=jsonb_set(v_data,'{earnings,available_usd_cents}',to_jsonb(greatest(0,v_base_available-v_held)),true);
  v_data:=jsonb_set(v_data,'{earnings,held_usd_cents}',to_jsonb(v_held),true);
  return v_data||jsonb_build_object('integrity',v_case);
end $$;
revoke all on function public.frnxup_monetization_creator_dashboard_v4(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_dashboard_v4(uuid) to authenticated;

-- Automatic payout checks must also reject any active integrity hold. This guard
-- is intentionally retained even though USD withdrawal execution is not live yet.
create or replace function public.frnxup_monetization_can_process_payout(p_payout_id uuid)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_p public.frnxup_monetization_payouts%rowtype; v_s public.frnxup_monetization_settings%rowtype;
begin
  if auth.uid() is null then return false; end if;
  select * into v_p from public.frnxup_monetization_payouts where id=p_payout_id;
  if not found or v_p.status<>'approved' or v_p.currency_code<>'USD' then return false; end if;
  if exists(select 1 from public.frnxup_monetization_integrity_holds h where h.page_id=v_p.page_id and h.status='active') then return false; end if;
  if exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=v_p.page_id and rf.status='active') then return false; end if;
  if not exists(select 1 from public.frnxup_monetization_payout_methods m where m.id=v_p.payout_method_id and m.verification_status='verified') then return false; end if;
  select * into v_s from public.frnxup_monetization_settings where id=true;
  if public.is_admin() then return true; end if;
  return v_p.owner_user_id=auth.uid() and v_p.auto_approved and v_s.automatic_payouts_enabled
    and exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=v_p.page_id and a.status='approved' and a.risk_status='clear' and a.payout_trust_level='trusted');
end $$;
revoke all on function public.frnxup_monetization_can_process_payout(uuid) from public,anon;
grant execute on function public.frnxup_monetization_can_process_payout(uuid) to authenticated;

commit;
