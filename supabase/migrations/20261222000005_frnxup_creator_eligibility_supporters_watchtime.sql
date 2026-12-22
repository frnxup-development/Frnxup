-- Frnxup Creator Monetization: supporter terminology, qualified video watch-time,
-- richer creator applications and a formal application appeal workflow.
-- Existing legacy relationship table/function identifiers are retained internally
-- for backward compatibility; all creator-facing language uses "supporters".

begin;

alter table public.frnxup_monetization_settings
  add column if not exists min_supporters integer;
alter table public.frnxup_monetization_settings
  add column if not exists min_qualified_watch_minutes integer not null default 120
  check (min_qualified_watch_minutes between 0 and 10000000);
update public.frnxup_monetization_settings
set min_supporters = coalesce(min_supporters, min_followers, 500)
where min_supporters is null;
alter table public.frnxup_monetization_settings
  alter column min_supporters set default 500,
  alter column min_supporters set not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname='frnxup_monetization_min_supporters_range') then
    alter table public.frnxup_monetization_settings add constraint frnxup_monetization_min_supporters_range
      check (min_supporters between 0 and 10000000);
  end if;
end $$;

create or replace function public.frnxup_monetization_sync_supporter_threshold()
returns trigger language plpgsql set search_path=public as $$
begin
  if tg_op='UPDATE' then
    if new.min_supporters is distinct from old.min_supporters
       and new.min_followers is not distinct from old.min_followers then
      new.min_followers:=new.min_supporters;
    elsif new.min_followers is distinct from old.min_followers
       and new.min_supporters is not distinct from old.min_supporters then
      new.min_supporters:=new.min_followers;
    end if;
  else
    new.min_supporters:=coalesce(new.min_supporters,new.min_followers,500);
    new.min_followers:=new.min_supporters;
  end if;
  return new;
end $$;
drop trigger if exists trg_frnxup_monetization_sync_supporter_threshold on public.frnxup_monetization_settings;
create trigger trg_frnxup_monetization_sync_supporter_threshold
before insert or update of min_supporters,min_followers on public.frnxup_monetization_settings
for each row execute function public.frnxup_monetization_sync_supporter_threshold();

alter table public.frnxup_monetization_applications
  add column if not exists content_category text not null default 'other'
    check (content_category in ('education','entertainment','lifestyle','business','technology','news_commentary','arts_culture','sports','gaming','other'));
alter table public.frnxup_monetization_applications
  add column if not exists content_format text not null default 'mixed'
    check (content_format in ('video','photo','writing','mixed'));
alter table public.frnxup_monetization_applications
  add column if not exists portfolio_url text not null default ''
    check (char_length(portfolio_url)<=500 and (portfolio_url='' or portfolio_url ~ '^https://'));

create table if not exists public.frnxup_monetization_watch_sessions (
  id uuid primary key,
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  viewer_user_id uuid not null references public.profiles(id) on delete cascade,
  watch_day date not null default current_date,
  watch_seconds integer not null default 0 check (watch_seconds between 0 and 3600),
  last_heartbeat_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (viewer_user_id is not null)
);
create index if not exists frnxup_monetization_watch_page_day_idx
  on public.frnxup_monetization_watch_sessions(page_id,watch_day desc);
create index if not exists frnxup_monetization_watch_viewer_day_idx
  on public.frnxup_monetization_watch_sessions(viewer_user_id,page_id,watch_day desc);
alter table public.frnxup_monetization_watch_sessions enable row level security;
revoke all on public.frnxup_monetization_watch_sessions from public,anon,authenticated;
grant all on public.frnxup_monetization_watch_sessions to service_role;

create or replace function public.frnxup_monetization_record_watch_heartbeat(
  p_page_id uuid,p_post_id uuid,p_session_id uuid,p_action text
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_page public.frnxup_pages%rowtype; v_post public.posts%rowtype;
  v_settings public.frnxup_monetization_settings%rowtype; v_session public.frnxup_monetization_watch_sessions%rowtype;
  v_profile public.profiles%rowtype; v_email_confirmed boolean:=false;
  v_elapsed integer:=0; v_existing_today integer:=0; v_increment integer:=0;
begin
  if v_user is null then raise exception 'Sign in to record qualified video viewing'; end if;
  if p_action not in ('start','heartbeat') or p_session_id is null then raise exception 'Invalid viewing session'; end if;
  select * into v_page from public.frnxup_pages where id=p_page_id and status='active' and visibility_mode='public';
  if not found then raise exception 'This Page is not available for qualified viewing'; end if;
  select * into v_post from public.posts where id=p_post_id and page_id=p_page_id and status='published' and visibility='public';
  if not found or not (v_post.media_type='video' or exists(select 1 from public.post_media pm where pm.post_id=p_post_id and pm.media_type='video')) then
    raise exception 'Only public video posts from an active Page can record qualified watch time';
  end if;
  if v_user=v_page.owner_user_id or exists(
    select 1 from public.user_blocks b where (b.blocker_id=v_user and b.blocked_id=v_page.owner_user_id)
      or (b.blocker_id=v_page.owner_user_id and b.blocked_id=v_user)
  ) then raise exception 'This viewing activity is not eligible'; end if;
  select * into v_profile from public.profiles where id=v_user and account_status='active';
  if not found then raise exception 'An active Frnxup account is required'; end if;
  select (email_confirmed_at is not null) into v_email_confirmed from auth.users where id=v_user;
  if not coalesce(v_email_confirmed,false) then raise exception 'Verify your email before recording qualified watch time'; end if;
  select * into v_settings from public.frnxup_monetization_settings where id=true;
  if v_profile.created_at > now()-make_interval(days=>v_settings.min_viewer_account_age_days) then
    raise exception 'New accounts do not count toward qualified watch time yet';
  end if;

  if p_action='start' then
    insert into public.frnxup_monetization_watch_sessions(id,page_id,post_id,viewer_user_id,watch_day)
    values(p_session_id,p_page_id,p_post_id,v_user,current_date)
    on conflict(id) do nothing;
    if not exists(select 1 from public.frnxup_monetization_watch_sessions where id=p_session_id and viewer_user_id=v_user and page_id=p_page_id and post_id=p_post_id) then
      raise exception 'Viewing session could not be verified';
    end if;
    return jsonb_build_object('ok',true,'recorded_seconds',0);
  end if;

  select * into v_session from public.frnxup_monetization_watch_sessions
  where id=p_session_id and page_id=p_page_id and post_id=p_post_id and viewer_user_id=v_user
  for update;
  if not found then raise exception 'Viewing session was not initialized'; end if;
  if v_session.watch_day<>current_date then
    update public.frnxup_monetization_watch_sessions
      set watch_day=current_date,watch_seconds=0,last_heartbeat_at=now(),updated_at=now()
      where id=p_session_id;
    return jsonb_build_object('ok',true,'recorded_seconds',0,'day_rolled_over',true);
  end if;
  v_elapsed:=greatest(0,floor(extract(epoch from (now()-v_session.last_heartbeat_at)))::integer);
  if v_elapsed between 8 and 45 then
    perform pg_advisory_xact_lock(hashtextextended(p_page_id::text||':'||v_user::text||':'||current_date::text,0));
    select coalesce(sum(watch_seconds),0)::integer into v_existing_today
    from public.frnxup_monetization_watch_sessions
    where page_id=p_page_id and viewer_user_id=v_user and watch_day=current_date and id<>p_session_id;
    v_increment:=greatest(0,least(v_elapsed,30,3600-v_existing_today-v_session.watch_seconds));
  end if;
  update public.frnxup_monetization_watch_sessions
  set watch_day=current_date,watch_seconds=least(3600,watch_seconds+v_increment),last_heartbeat_at=now(),updated_at=now()
  where id=p_session_id;
  return jsonb_build_object('ok',true,'recorded_seconds',v_increment);
end $$;
revoke all on function public.frnxup_monetization_record_watch_heartbeat(uuid,uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_record_watch_heartbeat(uuid,uuid,uuid,text) to authenticated;

-- Server-derived eligibility. The legacy table name remains an internal storage detail;
-- the API and all visible labels return supporter terminology only.
create or replace function public.frnxup_monetization_page_metrics(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  s public.frnxup_monetization_settings%rowtype; p public.frnxup_pages%rowtype;
  v_profile_active boolean:=false; v_email_verified boolean:=false; v_age integer:=0;
  v_supporters bigint:=0; v_views bigint:=0; v_watch_minutes bigint:=0; v_video_posts bigint:=0;
  v_watch_required integer:=0; v_post_days bigint:=0; v_integrity_clear boolean:=true;
  v_eligible boolean:=false; v_reqs jsonb;
begin
  select * into s from public.frnxup_monetization_settings where id=true;
  select * into p from public.frnxup_pages where id=p_page_id;
  if not found then raise exception 'Frnxup Page not found'; end if;
  select (pr.account_status='active'),(au.email_confirmed_at is not null)
    into v_profile_active,v_email_verified
  from public.profiles pr join auth.users au on au.id=pr.id where pr.id=p.owner_user_id;
  v_age:=greatest(0,floor(extract(epoch from (now()-p.created_at))/86400)::integer);

  select count(*) into v_supporters
  from public.frnxup_page_followers f
  join public.profiles pr on pr.id=f.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where f.page_id=p_page_id and f.user_id<>p.owner_user_id
    and pr.created_at<=now()-make_interval(days=>s.min_viewer_account_age_days);

  select count(*) into v_views
  from public.frnxup_page_analytics_viewers v
  join public.profiles pr on pr.id=v.user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where v.page_id=p_page_id and v.user_id<>p.owner_user_id
    and v.day>=current_date-(s.activity_window_days-1)
    and pr.created_at<=now()-make_interval(days=>s.min_viewer_account_age_days);

  select count(*) into v_video_posts
  from public.posts p2
  where p2.page_id=p_page_id and p2.status='published' and p2.visibility='public'
    and p2.created_at>=now()-make_interval(days=>s.activity_window_days)
    and (p2.media_type='video' or exists(select 1 from public.post_media pm where pm.post_id=p2.id and pm.media_type='video'));
  v_watch_required:=case when v_video_posts>0 then s.min_qualified_watch_minutes else 0 end;

  select coalesce(floor(sum(w.watch_seconds)::numeric/60),0)::bigint into v_watch_minutes
  from public.frnxup_monetization_watch_sessions w
  join public.profiles pr on pr.id=w.viewer_user_id and pr.account_status='active'
  join auth.users au on au.id=pr.id and au.email_confirmed_at is not null
  where w.page_id=p_page_id and w.viewer_user_id<>p.owner_user_id
    and w.watch_day>=current_date-(s.activity_window_days-1)
    and pr.created_at<=w.created_at-make_interval(days=>s.min_viewer_account_age_days);

  select not exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=p_page_id and f.status='active')
    into v_integrity_clear;
  select count(distinct p2.created_at::date) into v_post_days
  from public.posts p2
  where p2.page_id=p_page_id and p2.status='published' and p2.visibility='public'
    and p2.created_at>=now()-make_interval(days=>s.activity_window_days);

  v_eligible:=p.status='active' and p.visibility_mode='public'
    and coalesce(v_profile_active,false) and coalesce(v_email_verified,false)
    and v_age>=s.min_page_age_days and v_supporters>=s.min_supporters
    and v_views>=s.min_qualified_views and v_watch_minutes>=v_watch_required
    and v_post_days>=s.min_public_posting_days and v_integrity_clear;

  v_reqs:=jsonb_build_array(
    jsonb_build_object('key','page_age','label','Page age','current',v_age,'required',s.min_page_age_days,'unit','days','passed',v_age>=s.min_page_age_days),
    jsonb_build_object('key','supporters','label','Qualified Page supporters','current',v_supporters,'required',s.min_supporters,'unit','people','passed',v_supporters>=s.min_supporters),
    jsonb_build_object('key','qualified_views','label','Qualified Page visitor-days','current',v_views,'required',s.min_qualified_views,'unit','visitor-days','passed',v_views>=s.min_qualified_views),
    jsonb_build_object('key','watch_time','label','Qualified video watch time','current',v_watch_minutes,'required',v_watch_required,'unit','minutes','passed',v_watch_minutes>=v_watch_required,'note',case when v_video_posts=0 then 'No public video posts in the review window; this requirement does not apply.' else 'Only verified, established viewers on public Page videos count.' end),
    jsonb_build_object('key','posting_days','label','Public posting days','current',v_post_days,'required',s.min_public_posting_days,'unit','days','passed',v_post_days>=s.min_public_posting_days),
    jsonb_build_object('key','account','label','Active account and verified email','current',case when coalesce(v_profile_active,false) and coalesce(v_email_verified,false) then 1 else 0 end,'required',1,'unit','check','passed',coalesce(v_profile_active,false) and coalesce(v_email_verified,false)),
    jsonb_build_object('key','page_status','label','Public, active Page','current',case when p.status='active' and p.visibility_mode='public' then 1 else 0 end,'required',1,'unit','check','passed',p.status='active' and p.visibility_mode='public'),
    jsonb_build_object('key','integrity','label','No unresolved authenticity or content-rights review','current',case when v_integrity_clear then 1 else 0 end,'required',1,'unit','check','passed',v_integrity_clear)
  );
  return jsonb_build_object('eligible',v_eligible,
    'metrics',jsonb_build_object('page_age_days',v_age,'qualified_supporters',v_supporters,'qualified_views',v_views,
      'qualified_watch_minutes',v_watch_minutes,'video_post_count',v_video_posts,'watch_time_required_minutes',v_watch_required,
      'public_posting_days',v_post_days,'activity_window_days',s.activity_window_days,'integrity_clear',v_integrity_clear),
    'requirements',v_reqs);
end $$;
revoke all on function public.frnxup_monetization_page_metrics(uuid) from public,anon,authenticated;

create or replace function public.frnxup_monetization_apply_v2(
  p_page_id uuid,p_content_category text,p_content_format text,p_portfolio_url text,
  p_confirm_content_rights boolean,p_confirm_authentic_engagement boolean,p_confirm_policy_compliance boolean,p_application_note text default ''
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_result jsonb; v_id uuid; v_category text:=lower(coalesce(p_content_category,'other'));
  v_format text:=lower(coalesce(p_content_format,'mixed')); v_url text:=trim(coalesce(p_portfolio_url,''));
begin
  if v_category not in ('education','entertainment','lifestyle','business','technology','news_commentary','arts_culture','sports','gaming','other') then
    raise exception 'Choose a valid primary content category';
  end if;
  if v_format not in ('video','photo','writing','mixed') then raise exception 'Choose a valid primary content format'; end if;
  if char_length(v_url)>500 or (v_url<>'' and v_url !~ '^https://') then raise exception 'Portfolio links must use HTTPS'; end if;
  v_result:=public.frnxup_monetization_apply(p_page_id,p_confirm_content_rights,p_confirm_authentic_engagement,p_confirm_policy_compliance,p_application_note);
  v_id:=(v_result->>'application_id')::uuid;
  update public.frnxup_monetization_applications
  set content_category=v_category,content_format=v_format,portfolio_url=v_url
  where id=v_id and owner_user_id=auth.uid();
  return v_result||jsonb_build_object('content_category',v_category,'content_format',v_format);
end $$;
revoke all on function public.frnxup_monetization_apply_v2(uuid,text,text,text,boolean,boolean,boolean,text) from public,anon;
grant execute on function public.frnxup_monetization_apply_v2(uuid,text,text,text,boolean,boolean,boolean,text) to authenticated;

create table if not exists public.frnxup_monetization_appeals (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.frnxup_monetization_applications(id) on delete cascade,
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  appeal_note text not null check (char_length(trim(appeal_note)) between 10 and 2000),
  status text not null default 'submitted' check (status in ('submitted','accepted','declined','withdrawn')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_monetization_appeals_queue_idx
  on public.frnxup_monetization_appeals(status,created_at desc);
create unique index if not exists frnxup_monetization_one_open_appeal_idx
  on public.frnxup_monetization_appeals(application_id) where status='submitted';
alter table public.frnxup_monetization_appeals enable row level security;
revoke all on public.frnxup_monetization_appeals from public,anon,authenticated;
grant all on public.frnxup_monetization_appeals to service_role;

create or replace function public.frnxup_monetization_submit_appeal(p_application_id uuid,p_appeal_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare a public.frnxup_monetization_applications%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to submit an appeal'; end if;
  if char_length(trim(coalesce(p_appeal_note,'')))<10 or char_length(p_appeal_note)>2000 then raise exception 'Explain your appeal in at least 10 characters'; end if;
  select * into a from public.frnxup_monetization_applications where id=p_application_id and owner_user_id=auth.uid() for update;
  if not found or a.status<>'rejected' then raise exception 'Only a rejected application can be appealed'; end if;
  if a.reviewed_at is null or a.reviewed_at<now()-interval '30 days' then raise exception 'The 30-day appeal period has expired'; end if;
  if exists(select 1 from public.frnxup_monetization_appeals where application_id=p_application_id) then raise exception 'Only one appeal is permitted for each monetization application'; end if;
  insert into public.frnxup_monetization_appeals(application_id,page_id,owner_user_id,appeal_note)
  values(a.id,a.page_id,a.owner_user_id,trim(p_appeal_note)) returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'application_appeal_submitted','application_appeal',v_id,jsonb_build_object('application_id',a.id,'page_id',a.page_id));
  return jsonb_build_object('ok',true,'appeal_id',v_id,'status','submitted');
end $$;
revoke all on function public.frnxup_monetization_submit_appeal(uuid,text) from public,anon;
grant execute on function public.frnxup_monetization_submit_appeal(uuid,text) to authenticated;

create or replace function public.frnxup_monetization_admin_review_appeal(p_appeal_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare a public.frnxup_monetization_appeals%rowtype; v_status text; v_application_status text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('reopen','uphold') then raise exception 'Choose reopen or uphold'; end if;
  select * into a from public.frnxup_monetization_appeals where id=p_appeal_id for update;
  if not found or a.status<>'submitted' then raise exception 'This appeal is no longer awaiting review'; end if;
  if p_action='reopen' then
    update public.frnxup_monetization_applications
    set status='submitted',review_note=null,reviewed_by=null,reviewed_at=null,updated_at=now()
    where id=a.application_id and status='rejected';
    if not found then raise exception 'The original application cannot be reopened'; end if;
    v_status:='accepted'; v_application_status:='submitted';
  else
    v_status:='declined'; v_application_status:='rejected';
  end if;
  update public.frnxup_monetization_appeals set status=v_status,review_note=left(coalesce(p_note,''),2000),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now()
  where id=p_appeal_id;
  insert into public.notifications(user_id,type,title,body,target_type,target_id)
  values(a.owner_user_id,'creator_monetization_appeal','Monetization appeal reviewed',
    case when p_action='reopen' then 'Frnxup accepted your appeal and reopened your monetization application for another review.' else 'Frnxup reviewed your appeal and upheld the original application decision.' end,'page',a.page_id);
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'application_appeal_'||p_action,'application_appeal',p_appeal_id,jsonb_build_object('application_id',a.application_id,'note',p_note));
  return jsonb_build_object('ok',true,'status',v_status,'application_status',v_application_status);
end $$;
revoke all on function public.frnxup_monetization_admin_review_appeal(uuid,text,text) from public,anon;
grant execute on function public.frnxup_monetization_admin_review_appeal(uuid,text,text) to authenticated;

create or replace function public.frnxup_monetization_creator_dashboard_v2(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_data jsonb; v_app public.frnxup_monetization_applications%rowtype; v_appeal jsonb; v_can_appeal boolean:=false;
begin
  v_data:=public.frnxup_monetization_creator_dashboard(p_page_id);
  select * into v_app from public.frnxup_monetization_applications where page_id=p_page_id and owner_user_id=auth.uid() order by created_at desc limit 1;
  if found then
    select coalesce(jsonb_build_object('id',ap.id,'status',ap.status,'created_at',ap.created_at,'reviewed_at',ap.reviewed_at,
      'review_note',ap.review_note,'content_category',ap.content_category,'content_format',ap.content_format,'portfolio_url',ap.portfolio_url),null)
      into v_appeal from public.frnxup_monetization_appeals ap where ap.application_id=v_app.id order by ap.created_at desc limit 1;
    v_can_appeal:=v_app.status='rejected' and v_app.reviewed_at is not null and v_app.reviewed_at>now()-interval '30 days'
      and not exists(select 1 from public.frnxup_monetization_appeals ap where ap.application_id=v_app.id and ap.status='submitted');
    v_data:=v_data||jsonb_build_object('application',jsonb_build_object('id',v_app.id,'status',v_app.status,'created_at',v_app.created_at,
      'reviewed_at',v_app.reviewed_at,'review_note',v_app.review_note,'content_category',v_app.content_category,
      'content_format',v_app.content_format,'portfolio_url',v_app.portfolio_url),'appeal',v_appeal,'can_appeal',v_can_appeal);
  else
    v_data:=v_data||jsonb_build_object('appeal',null,'can_appeal',false);
  end if;
  return v_data;
end $$;
revoke all on function public.frnxup_monetization_creator_dashboard_v2(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_dashboard_v2(uuid) to authenticated;

create or replace function public.frnxup_monetization_admin_overview_v2()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_data jsonb; v_apps jsonb; v_appeals jsonb;
begin
  v_data:=public.frnxup_monetization_admin_overview();
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',a.id,'page_id',a.page_id,'page_name',p.name,'owner_user_id',a.owner_user_id,'username',pr.username,'display_name',pr.display_name,
    'status',a.status,'application_note',a.application_note,'content_category',a.content_category,'content_format',a.content_format,
    'portfolio_url',a.portfolio_url,'created_at',a.created_at,'review_note',a.review_note,
    'eligibility',public.frnxup_monetization_page_metrics(a.page_id)
  ) order by a.created_at desc),'[]'::jsonb) into v_apps
  from public.frnxup_monetization_applications a
  join public.frnxup_pages p on p.id=a.page_id join public.profiles pr on pr.id=a.owner_user_id;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',ap.id,'application_id',ap.application_id,'page_id',ap.page_id,'page_name',p.name,'owner_user_id',ap.owner_user_id,
    'username',pr.username,'appeal_note',ap.appeal_note,'status',ap.status,'review_note',ap.review_note,
    'created_at',ap.created_at,'reviewed_at',ap.reviewed_at
  ) order by ap.created_at desc),'[]'::jsonb) into v_appeals
  from public.frnxup_monetization_appeals ap
  join public.frnxup_pages p on p.id=ap.page_id join public.profiles pr on pr.id=ap.owner_user_id;
  return v_data||jsonb_build_object('applications',v_apps,'appeals',v_appeals);
end $$;
revoke all on function public.frnxup_monetization_admin_overview_v2() from public,anon;
grant execute on function public.frnxup_monetization_admin_overview_v2() to authenticated;

create or replace function public.frnxup_monetization_admin_save_settings_v2(
  p_program_enabled boolean,p_applications_open boolean,p_automatic_payouts_enabled boolean,p_paystack_transfers_enabled boolean,
  p_min_page_age_days integer,p_min_supporters integer,p_min_qualified_views integer,p_min_public_posting_days integer,
  p_activity_window_days integer,p_min_viewer_account_age_days integer,p_minimum_payout_kobo bigint,
  p_creator_pool_percent numeric,p_min_qualified_watch_minutes integer
)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_min_page_age_days not between 30 and 730 or p_min_supporters not between 0 and 10000000
     or p_min_qualified_views not between 0 and 100000000 or p_min_public_posting_days not between 0 and 90
     or p_activity_window_days not between 30 and 365 or p_min_viewer_account_age_days not between 0 and 365
     or p_minimum_payout_kobo<10000 or p_creator_pool_percent not between 0 and 90
     or p_min_qualified_watch_minutes not between 0 and 10000000 then
    raise exception 'One or more monetization settings are outside the permitted range';
  end if;
  if p_automatic_payouts_enabled and not p_paystack_transfers_enabled then raise exception 'Enable Paystack transfers before enabling automatic payouts'; end if;
  update public.frnxup_monetization_settings set
    program_enabled=p_program_enabled,applications_open=p_applications_open,
    automatic_payouts_enabled=p_automatic_payouts_enabled,paystack_transfers_enabled=p_paystack_transfers_enabled,
    min_page_age_days=p_min_page_age_days,min_supporters=p_min_supporters,min_followers=p_min_supporters,
    min_qualified_views=p_min_qualified_views,min_public_posting_days=p_min_public_posting_days,
    activity_window_days=p_activity_window_days,min_viewer_account_age_days=p_min_viewer_account_age_days,
    minimum_payout_kobo=p_minimum_payout_kobo,creator_pool_percent=p_creator_pool_percent,
    min_qualified_watch_minutes=p_min_qualified_watch_minutes,updated_by=auth.uid(),updated_at=now()
  where id=true;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'settings_updated_v2','settings',jsonb_build_object('program_enabled',p_program_enabled,
    'applications_open',p_applications_open,'min_supporters',p_min_supporters,'min_qualified_watch_minutes',p_min_qualified_watch_minutes,
    'automatic_payouts_enabled',p_automatic_payouts_enabled,'paystack_transfers_enabled',p_paystack_transfers_enabled));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_monetization_admin_save_settings_v2(boolean,boolean,boolean,boolean,integer,integer,integer,integer,integer,integer,bigint,numeric,integer) from public,anon;
grant execute on function public.frnxup_monetization_admin_save_settings_v2(boolean,boolean,boolean,boolean,integer,integer,integer,integer,integer,integer,bigint,numeric,integer) to authenticated;

-- Keep Page support notifications creator-facing; legacy event identifiers stay internal.
create or replace function public.frnxup_notify_page_follow()
returns trigger language plpgsql security definer set search_path=public as $$
declare owner_id uuid; page_name text;
begin
  select owner_user_id,name into owner_id,page_name from public.frnxup_pages where id=new.page_id;
  if owner_id is not null and owner_id<>new.user_id then
    insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(owner_id,new.user_id,'page_follow','New Page supporter',
      coalesce((select display_name from public.profiles where id=new.user_id),'Someone')||' is now supporting '||coalesce(page_name,'your Page'),'page',new.page_id);
  end if;
  return new;
end $$;

-- Bring previously stored Page support notifications in line with the current product language.
update public.notifications
set title='New Page supporter',
    body=replace(body,' followed ',' is now supporting ')
where type='page_follow' and (title ilike '%follower%' or body ilike '% followed %');

-- User-facing profile support counts; the old table stays private to the implementation.
create or replace function public.frnxup_user_support_counts(p_profile_id uuid)
returns table(supporters bigint,supporting bigint)
language sql stable security definer set search_path=public as $$
  select
    (select count(*) from public.user_follows f where f.following_id=p_profile_id),
    (select count(*) from public.user_follows f where f.follower_id=p_profile_id)
  where exists(select 1 from public.profiles p where p.id=p_profile_id and p.account_status='active');
$$;
revoke all on function public.frnxup_user_support_counts(uuid) from public;
grant execute on function public.frnxup_user_support_counts(uuid) to anon,authenticated;

commit;
