-- FRNXUP PHASE 9.1 — subscriber feed engagement and Frnxup-style feed metadata.
-- Apply only after the Phase 8 membership schema and the Phase 9 base migration.
-- All mutations go through membership-checked SECURITY DEFINER RPCs; raw tables stay private.
begin;

create table if not exists public.frnxup_membership_content_reactions (
  content_id uuid not null references public.frnxup_membership_exclusive_content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (content_id,user_id)
);
create index if not exists frnxup_membership_content_reactions_content_idx
  on public.frnxup_membership_content_reactions(content_id,created_at desc);

create table if not exists public.frnxup_membership_content_bookmarks (
  content_id uuid not null references public.frnxup_membership_exclusive_content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (content_id,user_id)
);
create index if not exists frnxup_membership_content_bookmarks_user_idx
  on public.frnxup_membership_content_bookmarks(user_id,created_at desc);

create table if not exists public.frnxup_membership_content_share_events (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.frnxup_membership_exclusive_content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists frnxup_membership_content_share_events_content_idx
  on public.frnxup_membership_content_share_events(content_id,created_at desc);

alter table public.frnxup_membership_content_reactions enable row level security;
alter table public.frnxup_membership_content_bookmarks enable row level security;
alter table public.frnxup_membership_content_share_events enable row level security;
revoke all on public.frnxup_membership_content_reactions,public.frnxup_membership_content_bookmarks,
  public.frnxup_membership_content_share_events from public,anon,authenticated;
grant all on public.frnxup_membership_content_reactions,public.frnxup_membership_content_bookmarks,
  public.frnxup_membership_content_share_events to service_role;

-- Ensure the page picker RPC exists even if the earlier standalone helper was not installed.
create or replace function public.frnxup_memberships_member_pages()
returns table(page_id uuid,page_name text,page_slug text)
language sql stable security definer set search_path=public,auth,pg_temp as $$
  select distinct pg.id,pg.name::text,pg.slug::text
  from public.frnxup_creator_membership_subscriptions s
  join public.frnxup_pages pg on pg.id=s.page_id
  where auth.uid() is not null and s.member_user_id=auth.uid() and s.status='active'
    and s.current_period_start<=now() and s.current_period_end>now() and pg.status='active'
  order by pg.name::text;
$$;
revoke all on function public.frnxup_memberships_member_pages() from public,anon;
grant execute on function public.frnxup_memberships_member_pages() to authenticated;

-- Return the Page identity needed for a familiar Frnxup creator-feed header.
create or replace function public.frnxup_memberships_member_feed(p_page_id uuid,p_limit integer default 30)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_owner uuid; v_page_name text; v_page_slug text; v_avatar_path text; v_rows jsonb;
begin
  if v_user is null then raise exception 'Sign in to open subscriber content'; end if;
  select owner_user_id,name,slug,avatar_path into v_owner,v_page_name,v_page_slug,v_avatar_path
  from public.frnxup_pages where id=p_page_id and status='active';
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
  return jsonb_build_object('ok',true,'page_id',p_page_id,'page_name',v_page_name,'page_slug',v_page_slug,
    'page_avatar_path',v_avatar_path,'page_owner_id',v_owner,'is_owner',v_owner=v_user,'items',v_rows);
end;
$$;
revoke all on function public.frnxup_memberships_member_feed(uuid,integer) from public,anon;
grant execute on function public.frnxup_memberships_member_feed(uuid,integer) to authenticated;

create or replace function public.frnxup_memberships_content_action_counts(p_content_ids uuid[])
returns table(content_id uuid,likes_count bigint,comments_count bigint,saves_count bigint,shares_count bigint,user_liked boolean,user_saved boolean)
language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to view subscriber post activity'; end if;
  return query
  select c.id,
    (select count(*) from public.frnxup_membership_content_reactions r where r.content_id=c.id),
    (select count(*) from public.frnxup_membership_content_comments cm where cm.content_id=c.id and cm.status='visible'),
    (select count(*) from public.frnxup_membership_content_bookmarks b where b.content_id=c.id),
    (select count(*) from public.frnxup_membership_content_share_events sh where sh.content_id=c.id),
    exists(select 1 from public.frnxup_membership_content_reactions r where r.content_id=c.id and r.user_id=v_user),
    exists(select 1 from public.frnxup_membership_content_bookmarks b where b.content_id=c.id and b.user_id=v_user)
  from public.frnxup_membership_exclusive_content c
  where c.id=any(coalesce(p_content_ids,array[]::uuid[])) and c.status='published'
    and (c.owner_user_id=v_user or public.frnxup_memberships_member_has_access(c.page_id));
end;
$$;
revoke all on function public.frnxup_memberships_content_action_counts(uuid[]) from public,anon;
grant execute on function public.frnxup_memberships_content_action_counts(uuid[]) to authenticated;

create or replace function public.frnxup_memberships_toggle_content_like(p_content_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid; v_owner uuid; v_liked boolean; v_count bigint;
begin
  if v_user is null then raise exception 'Sign in to like subscriber posts'; end if;
  select page_id,owner_user_id into v_page,v_owner from public.frnxup_membership_exclusive_content where id=p_content_id and status='published';
  if not found then raise exception 'Subscriber content is unavailable'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(v_page) then raise exception 'An active paid membership is required to like this post'; end if;
  select exists(select 1 from public.frnxup_membership_content_reactions where content_id=p_content_id and user_id=v_user) into v_liked;
  if v_liked then
    delete from public.frnxup_membership_content_reactions where content_id=p_content_id and user_id=v_user;
    v_liked:=false;
  else
    insert into public.frnxup_membership_content_reactions(content_id,user_id) values(p_content_id,v_user) on conflict do nothing;
    v_liked:=true;
  end if;
  select count(*) into v_count from public.frnxup_membership_content_reactions where content_id=p_content_id;
  return jsonb_build_object('ok',true,'liked',v_liked,'likes_count',v_count);
end;
$$;
revoke all on function public.frnxup_memberships_toggle_content_like(uuid) from public,anon;
grant execute on function public.frnxup_memberships_toggle_content_like(uuid) to authenticated;

create or replace function public.frnxup_memberships_toggle_content_save(p_content_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid; v_owner uuid; v_saved boolean; v_count bigint;
begin
  if v_user is null then raise exception 'Sign in to save subscriber posts'; end if;
  select page_id,owner_user_id into v_page,v_owner from public.frnxup_membership_exclusive_content where id=p_content_id and status='published';
  if not found then raise exception 'Subscriber content is unavailable'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(v_page) then raise exception 'An active paid membership is required to save this post'; end if;
  select exists(select 1 from public.frnxup_membership_content_bookmarks where content_id=p_content_id and user_id=v_user) into v_saved;
  if v_saved then
    delete from public.frnxup_membership_content_bookmarks where content_id=p_content_id and user_id=v_user;
    v_saved:=false;
  else
    insert into public.frnxup_membership_content_bookmarks(content_id,user_id) values(p_content_id,v_user) on conflict do nothing;
    v_saved:=true;
  end if;
  select count(*) into v_count from public.frnxup_membership_content_bookmarks where content_id=p_content_id;
  return jsonb_build_object('ok',true,'saved',v_saved,'saves_count',v_count);
end;
$$;
revoke all on function public.frnxup_memberships_toggle_content_save(uuid) from public,anon;
grant execute on function public.frnxup_memberships_toggle_content_save(uuid) to authenticated;

create or replace function public.frnxup_memberships_record_content_share(p_content_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page uuid; v_owner uuid; v_count bigint;
begin
  if v_user is null then raise exception 'Sign in to share subscriber posts'; end if;
  select page_id,owner_user_id into v_page,v_owner from public.frnxup_membership_exclusive_content where id=p_content_id and status='published';
  if not found then raise exception 'Subscriber content is unavailable'; end if;
  if v_owner is distinct from v_user and not public.frnxup_memberships_member_has_access(v_page) then raise exception 'An active paid membership is required to share this post'; end if;
  insert into public.frnxup_membership_content_share_events(content_id,user_id) values(p_content_id,v_user);
  select count(*) into v_count from public.frnxup_membership_content_share_events where content_id=p_content_id;
  return jsonb_build_object('ok',true,'shares_count',v_count);
end;
$$;
revoke all on function public.frnxup_memberships_record_content_share(uuid) from public,anon;
grant execute on function public.frnxup_memberships_record_content_share(uuid) to authenticated;

notify pgrst,'reload schema';
commit;
