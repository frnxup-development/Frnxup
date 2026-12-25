-- FRNXUP CREATOR MONETIZATION — PHASE 9: EXCLUSIVE CONTENT & MEMBER COMMUNITY
-- Depends on Phase 8: frnxup_creator_membership_subscriptions and
-- frnxup_memberships_member_has_access(uuid).
-- Private content is served only through authenticated, membership-checked RPCs.

begin;

create table if not exists public.frnxup_membership_exclusive_content (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  content_type text not null default 'post' check (content_type in ('post','announcement','video')),
  media_url text check (media_url is null or media_url ~ '^https://'),
  title text not null check (char_length(trim(title)) between 3 and 140),
  body text not null check (char_length(trim(body)) between 1 and 15000),
  status text not null default 'draft' check (status in ('draft','published','archived','removed')),
  allow_comments boolean not null default true,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_membership_exclusive_content_page_idx
  on public.frnxup_membership_exclusive_content(page_id,status,published_at desc,created_at desc);

create table if not exists public.frnxup_membership_content_comments (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.frnxup_membership_exclusive_content(id) on delete cascade,
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  author_user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 3000),
  status text not null default 'visible' check (status in ('visible','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_membership_content_comments_content_idx
  on public.frnxup_membership_content_comments(content_id,status,created_at asc);
create index if not exists frnxup_membership_content_comments_page_idx
  on public.frnxup_membership_content_comments(page_id,created_at desc);

create table if not exists public.frnxup_membership_live_sessions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 120),
  description text not null default '' check (char_length(description) <= 1500),
  starts_at timestamptz not null,
  ends_at timestamptz,
  join_url text,
  status text not null default 'scheduled' check (status in ('scheduled','live','ended','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at),
  check (join_url is null or join_url ~ '^https://')
);
create index if not exists frnxup_membership_live_sessions_page_idx
  on public.frnxup_membership_live_sessions(page_id,status,starts_at asc);

alter table public.frnxup_membership_exclusive_content enable row level security;
alter table public.frnxup_membership_content_comments enable row level security;
alter table public.frnxup_membership_live_sessions enable row level security;
revoke all on public.frnxup_membership_exclusive_content,public.frnxup_membership_content_comments,
  public.frnxup_membership_live_sessions from public,anon,authenticated;
grant all on public.frnxup_membership_exclusive_content,public.frnxup_membership_content_comments,
  public.frnxup_membership_live_sessions to service_role;

-- Creator dashboard: private content and session inventory for the Page owner.
create or replace function public.frnxup_memberships_creator_content_dashboard(p_page_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_content jsonb; v_sessions jsonb; v_active integer:=0;
begin
  if v_user is null then raise exception 'Sign in to manage subscriber content'; end if;
  if not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user) then
    raise exception 'This Page is not owned by your signed-in account';
  end if;
  update public.frnxup_creator_membership_subscriptions set status='expired',updated_at=now()
    where page_id=p_page_id and status='active' and current_period_end<=now();
  select count(*) into v_active from public.frnxup_creator_membership_subscriptions
    where page_id=p_page_id and status='active' and current_period_start<=now() and current_period_end>now();
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',c.id,'content_type',c.content_type,'media_url',c.media_url,'title',c.title,'body',c.body,'status',c.status,
    'allow_comments',c.allow_comments,'published_at',c.published_at,'created_at',c.created_at,
    'updated_at',c.updated_at,'comments_count',(select count(*) from public.frnxup_membership_content_comments cm where cm.content_id=c.id and cm.status='visible')
  ) order by coalesce(c.published_at,c.created_at) desc),'[]'::jsonb)
  into v_content from public.frnxup_membership_exclusive_content c where c.page_id=p_page_id and c.owner_user_id=v_user;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',s.id,'title',s.title,'description',s.description,'starts_at',s.starts_at,
    'ends_at',s.ends_at,'join_url',s.join_url,'status',s.status,'created_at',s.created_at
  ) order by s.starts_at desc),'[]'::jsonb)
  into v_sessions from public.frnxup_membership_live_sessions s where s.page_id=p_page_id and s.owner_user_id=v_user;
  return jsonb_build_object('ok',true,'page_id',p_page_id,'active_members',v_active,
    'content',v_content,'sessions',v_sessions,
    'member_feed_url','/Pages/monetization-subscriber-feed.html?page_id='||p_page_id::text,
    'community_url','/Pages/monetization-subscriber-community.html?page_id='||p_page_id::text);
end $$;
revoke all on function public.frnxup_memberships_creator_content_dashboard(uuid) from public,anon;
grant execute on function public.frnxup_memberships_creator_content_dashboard(uuid) to authenticated;

-- Save only the creator's content. Published items are still hidden from non-members by the feed RPC.
create or replace function public.frnxup_memberships_save_exclusive_content(
  p_page_id uuid,p_content_id uuid,p_content_type text,p_title text,p_body text,
  p_status text,p_allow_comments boolean default true,p_media_url text default null
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_id uuid; v_published timestamptz;
begin
  if v_user is null then raise exception 'Sign in to publish subscriber content'; end if;
  if not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user and status='active') then
    raise exception 'You must own an active Frnxup Page';
  end if;
  if p_content_type not in ('post','announcement','video') then raise exception 'Choose a valid subscriber content type'; end if;
  if p_media_url is not null and p_media_url !~ '^https://' then raise exception 'Video links must use HTTPS'; end if;
  if p_content_type='video' and coalesce(trim(p_media_url),'')='' then raise exception 'Add an HTTPS video link for this video post'; end if;
  if p_status not in ('draft','published') then raise exception 'Choose draft or published status'; end if;
  if char_length(trim(coalesce(p_title,''))) not between 3 and 140 then raise exception 'Content title must be between 3 and 140 characters'; end if;
  if char_length(trim(coalesce(p_body,''))) not between 1 and 15000 then raise exception 'Content must contain between 1 and 15000 characters'; end if;
  if p_content_id is null then
    insert into public.frnxup_membership_exclusive_content(page_id,owner_user_id,content_type,media_url,title,body,status,allow_comments,published_at)
    values(p_page_id,v_user,p_content_type,nullif(trim(p_media_url),''),trim(p_title),trim(p_body),p_status,coalesce(p_allow_comments,true),case when p_status='published' then now() else null end)
    returning id into v_id;
  else
    update public.frnxup_membership_exclusive_content set content_type=p_content_type,media_url=nullif(trim(p_media_url),''),title=trim(p_title),body=trim(p_body),
      status=p_status,allow_comments=coalesce(p_allow_comments,true),
      published_at=case when p_status='published' then coalesce(published_at,now()) else null end,updated_at=now()
    where id=p_content_id and page_id=p_page_id and owner_user_id=v_user returning id into v_id;
    if v_id is null then raise exception 'Subscriber content item was not found'; end if;
  end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'membership_exclusive_content_saved','membership_exclusive_content',v_id,
    jsonb_build_object('page_id',p_page_id,'content_type',p_content_type,'status',p_status));
  return jsonb_build_object('ok',true,'content_id',v_id,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_save_exclusive_content(uuid,uuid,text,text,text,text,boolean,text) from public,anon;
grant execute on function public.frnxup_memberships_save_exclusive_content(uuid,uuid,text,text,text,text,boolean,text) to authenticated;

create or replace function public.frnxup_memberships_set_content_status(p_page_id uuid,p_content_id uuid,p_status text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to update subscriber content'; end if;
  if p_status not in ('draft','published','archived') then raise exception 'Invalid creator content status'; end if;
  update public.frnxup_membership_exclusive_content set status=p_status,
    published_at=case when p_status='published' then coalesce(published_at,now()) else null end,updated_at=now()
  where id=p_content_id and page_id=p_page_id and owner_user_id=v_user;
  if not found then raise exception 'Subscriber content item was not found'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'membership_exclusive_content_status_changed','membership_exclusive_content',p_content_id,
    jsonb_build_object('page_id',p_page_id,'status',p_status));
  return jsonb_build_object('ok',true,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_set_content_status(uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_memberships_set_content_status(uuid,uuid,text) to authenticated;

-- The feed returns the same shape to an active member and the Page owner.
create or replace function public.frnxup_memberships_member_feed(p_page_id uuid,p_limit integer default 30)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_owner uuid; v_page_name text; v_rows jsonb;
begin
  if v_user is null then raise exception 'Sign in to open subscriber content'; end if;
  select owner_user_id,name into v_owner,v_page_name from public.frnxup_pages where id=p_page_id and status='active';
  if not found then raise exception 'This creator Page is not available'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(p_page_id) then
    raise exception 'An active paid membership is required to view this subscriber feed';
  end if;
  select coalesce(jsonb_agg(to_jsonb(q) order by q.published_at desc),'[]'::jsonb) into v_rows
  from (
    select c.id,c.content_type,c.media_url,c.title,c.body,c.allow_comments,c.published_at,
      coalesce(pr.display_name,pr.username,'Frnxup creator') as author_name,
      (select count(*) from public.frnxup_membership_content_comments cm where cm.content_id=c.id and cm.status='visible') as comments_count
    from public.frnxup_membership_exclusive_content c
    left join public.profiles pr on pr.id=c.owner_user_id
    where c.page_id=p_page_id and c.status='published'
    order by c.published_at desc limit greatest(1,least(coalesce(p_limit,30),50))
  ) q;
  return jsonb_build_object('ok',true,'page_id',p_page_id,'page_name',v_page_name,'is_owner',v_owner=v_user,'items',v_rows);
end $$;
revoke all on function public.frnxup_memberships_member_feed(uuid,integer) from public,anon;
grant execute on function public.frnxup_memberships_member_feed(uuid,integer) to authenticated;

create or replace function public.frnxup_memberships_content_comments(p_content_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid; v_owner uuid; v_rows jsonb;
begin
  if v_user is null then raise exception 'Sign in to view subscriber discussions'; end if;
  select page_id,owner_user_id into v_page,v_owner from public.frnxup_membership_exclusive_content
    where id=p_content_id and status='published';
  if not found then raise exception 'Subscriber content is unavailable'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(v_page) then
    raise exception 'An active paid membership is required to view this discussion';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',cm.id,'body',cm.body,'created_at',cm.created_at,'author_name',coalesce(pr.display_name,pr.username,'Frnxup member'),
    'author_username',pr.username,'is_member',exists(select 1 from public.frnxup_creator_membership_subscriptions s
      where s.page_id=v_page and s.member_user_id=cm.author_user_id and s.status='active'
        and s.current_period_start<=now() and s.current_period_end>now())
  ) order by cm.created_at asc),'[]'::jsonb)
  into v_rows from public.frnxup_membership_content_comments cm
  join public.profiles pr on pr.id=cm.author_user_id
  where cm.content_id=p_content_id and cm.status='visible';
  return jsonb_build_object('ok',true,'content_id',p_content_id,'comments',v_rows);
end $$;
revoke all on function public.frnxup_memberships_content_comments(uuid) from public,anon;
grant execute on function public.frnxup_memberships_content_comments(uuid) to authenticated;

create or replace function public.frnxup_memberships_comment_content(p_content_id uuid,p_body text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid; v_owner uuid; v_comment uuid;
begin
  if v_user is null then raise exception 'Sign in to join the subscriber discussion'; end if;
  if char_length(trim(coalesce(p_body,''))) not between 1 and 3000 then raise exception 'Comment must be between 1 and 3000 characters'; end if;
  select page_id,owner_user_id into v_page,v_owner from public.frnxup_membership_exclusive_content
    where id=p_content_id and status='published' and allow_comments=true;
  if not found then raise exception 'Comments are closed for this subscriber post'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(v_page) then
    raise exception 'An active paid membership is required to comment';
  end if;
  insert into public.frnxup_membership_content_comments(content_id,page_id,author_user_id,body)
  values(p_content_id,v_page,v_user,trim(p_body)) returning id into v_comment;
  return jsonb_build_object('ok',true,'comment_id',v_comment);
end $$;
revoke all on function public.frnxup_memberships_comment_content(uuid,text) from public,anon;
grant execute on function public.frnxup_memberships_comment_content(uuid,text) to authenticated;

create or replace function public.frnxup_memberships_moderate_comment(p_comment_id uuid,p_status text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid; v_owner uuid;
begin
  if v_user is null then raise exception 'Sign in to moderate subscriber discussions'; end if;
  if p_status not in ('visible','hidden','removed') then raise exception 'Invalid comment moderation status'; end if;
  select page_id into v_page from public.frnxup_membership_content_comments where id=p_comment_id;
  if not found then raise exception 'Subscriber comment was not found'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=v_page;
  if v_owner is distinct from v_user and not public.is_admin() then raise exception 'Only the creator or Frnxup administrator can moderate this discussion'; end if;
  update public.frnxup_membership_content_comments set status=p_status,updated_at=now() where id=p_comment_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'membership_comment_moderated','membership_content_comment',p_comment_id,
    jsonb_build_object('page_id',v_page,'status',p_status));
  return jsonb_build_object('ok',true,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_moderate_comment(uuid,text) from public,anon;
grant execute on function public.frnxup_memberships_moderate_comment(uuid,text) to authenticated;

-- Schedule a member-only event. The external HTTPS link is revealed only by the member session RPC when status is live.
create or replace function public.frnxup_memberships_save_live_session(
  p_page_id uuid,p_session_id uuid,p_title text,p_description text,p_starts_at timestamptz,
  p_ends_at timestamptz,p_join_url text,p_status text default 'scheduled'
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_id uuid;
begin
  if v_user is null then raise exception 'Sign in to manage subscriber live sessions'; end if;
  if not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user and status='active') then
    raise exception 'You must own an active Frnxup Page';
  end if;
  if char_length(trim(coalesce(p_title,''))) not between 3 and 120 then raise exception 'Session title must be between 3 and 120 characters'; end if;
  if p_starts_at is null then raise exception 'Choose a session date and time'; end if;
  if p_status='scheduled' and p_starts_at<=now() then raise exception 'Choose a future date and time for a scheduled session'; end if;
  if p_ends_at is not null and p_ends_at<=p_starts_at then raise exception 'Session end must be after its start'; end if;
  if p_join_url is not null and p_join_url !~ '^https://' then raise exception 'The join link must use HTTPS'; end if;
  if p_status not in ('scheduled','live','ended','cancelled') then raise exception 'Invalid subscriber session status'; end if;
  if p_status='live' and coalesce(trim(p_join_url),'')='' then raise exception 'Add the HTTPS join link before marking a session live'; end if;
  if p_session_id is null then
    insert into public.frnxup_membership_live_sessions(page_id,owner_user_id,title,description,starts_at,ends_at,join_url,status)
    values(p_page_id,v_user,trim(p_title),trim(coalesce(p_description,'')),p_starts_at,p_ends_at,nullif(trim(p_join_url),''),p_status)
    returning id into v_id;
  else
    update public.frnxup_membership_live_sessions set title=trim(p_title),description=trim(coalesce(p_description,'')),
      starts_at=p_starts_at,ends_at=p_ends_at,join_url=nullif(trim(p_join_url),''),status=p_status,updated_at=now()
    where id=p_session_id and page_id=p_page_id and owner_user_id=v_user returning id into v_id;
    if v_id is null then raise exception 'Subscriber live session was not found'; end if;
  end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'membership_live_session_saved','membership_live_session',v_id,
    jsonb_build_object('page_id',p_page_id,'status',p_status));
  return jsonb_build_object('ok',true,'session_id',v_id,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_save_live_session(uuid,uuid,text,text,timestamptz,timestamptz,text,text) from public,anon;
grant execute on function public.frnxup_memberships_save_live_session(uuid,uuid,text,text,timestamptz,timestamptz,text,text) to authenticated;

create or replace function public.frnxup_memberships_member_live_sessions(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_owner uuid; v_rows jsonb;
begin
  if v_user is null then raise exception 'Sign in to view subscriber live sessions'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id and status='active';
  if not found then raise exception 'This creator Page is not available'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(p_page_id) then
    raise exception 'An active paid membership is required to view subscriber live sessions';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',s.id,'title',s.title,'description',s.description,'starts_at',s.starts_at,'ends_at',s.ends_at,
    'status',s.status,'join_url',case when v_owner=v_user or s.status='live' then s.join_url else null end
  ) order by s.starts_at asc),'[]'::jsonb)
  into v_rows from public.frnxup_membership_live_sessions s
  where s.page_id=p_page_id and s.status in ('scheduled','live') and s.starts_at>now()-interval '1 day';
  return jsonb_build_object('ok',true,'sessions',v_rows);
end $$;
revoke all on function public.frnxup_memberships_member_live_sessions(uuid) from public,anon;
grant execute on function public.frnxup_memberships_member_live_sessions(uuid) to authenticated;

-- Admin moderation queue is restricted by public.is_admin().
create or replace function public.frnxup_memberships_admin_content_queue(p_limit integer default 100)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_content jsonb; v_comments jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',c.id,'page_id',c.page_id,'page_name',pg.name,'title',c.title,'body',c.body,'media_url',c.media_url,
    'content_type',c.content_type,'status',c.status,'created_at',c.created_at,
    'owner_name',coalesce(pr.display_name,pr.username,'Creator')
  ) order by c.created_at desc),'[]'::jsonb) into v_content
  from (select * from public.frnxup_membership_exclusive_content order by created_at desc limit greatest(1,least(coalesce(p_limit,100),200))) c
  join public.frnxup_pages pg on pg.id=c.page_id join public.profiles pr on pr.id=c.owner_user_id;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',cm.id,'content_id',cm.content_id,'page_id',cm.page_id,'page_name',pg.name,
    'body',cm.body,'status',cm.status,'created_at',cm.created_at,
    'author_name',coalesce(pr.display_name,pr.username,'Member')
  ) order by cm.created_at desc),'[]'::jsonb) into v_comments
  from (select * from public.frnxup_membership_content_comments order by created_at desc limit greatest(1,least(coalesce(p_limit,100),200))) cm
  join public.frnxup_pages pg on pg.id=cm.page_id join public.profiles pr on pr.id=cm.author_user_id;
  return jsonb_build_object('ok',true,'content',v_content,'comments',v_comments);
end $$;
revoke all on function public.frnxup_memberships_admin_content_queue(integer) from public,anon;
grant execute on function public.frnxup_memberships_admin_content_queue(integer) to authenticated;

create or replace function public.frnxup_memberships_admin_moderate_content(p_content_id uuid,p_status text,p_note text default '')
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_status not in ('published','archived','removed') then raise exception 'Invalid administrator content action'; end if;
  select page_id into v_page from public.frnxup_membership_exclusive_content where id=p_content_id;
  if not found then raise exception 'Subscriber content item was not found'; end if;
  update public.frnxup_membership_exclusive_content set status=p_status,
    published_at=case when p_status='published' then coalesce(published_at,now()) else null end,updated_at=now()
  where id=p_content_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'membership_content_admin_moderated','membership_exclusive_content',p_content_id,
    jsonb_build_object('page_id',v_page,'status',p_status,'note',left(coalesce(p_note,''),500)));
  return jsonb_build_object('ok',true,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_admin_moderate_content(uuid,text,text) from public,anon;
grant execute on function public.frnxup_memberships_admin_moderate_content(uuid,text,text) to authenticated;

create or replace function public.frnxup_memberships_admin_moderate_comment(p_comment_id uuid,p_status text,p_note text default '')
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_status not in ('visible','hidden','removed') then raise exception 'Invalid comment moderation action'; end if;
  select page_id into v_page from public.frnxup_membership_content_comments where id=p_comment_id;
  if not found then raise exception 'Subscriber comment was not found'; end if;
  update public.frnxup_membership_content_comments set status=p_status,updated_at=now() where id=p_comment_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(v_user,'membership_comment_admin_moderated','membership_content_comment',p_comment_id,
    jsonb_build_object('page_id',v_page,'status',p_status,'note',left(coalesce(p_note,''),500)));
  return jsonb_build_object('ok',true,'status',p_status);
end $$;
revoke all on function public.frnxup_memberships_admin_moderate_comment(uuid,text,text) from public,anon;
grant execute on function public.frnxup_memberships_admin_moderate_comment(uuid,text,text) to authenticated;

commit;
