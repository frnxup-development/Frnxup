-- Frnxup individual-media interactions and administrator-controlled presentation flow.
-- Additive migration: existing post-level actions and saved posts are not modified.
begin;

-- Persist a single platform-wide presentation choice. Default is the gallery + viewer.
insert into public.site_settings(key,value)
values ('posts_interactions_flow', '"gallery"'::jsonb)
on conflict (key) do nothing;

create or replace function public.frnxup_get_posts_interactions_flow()
returns text
language sql stable security definer
set search_path=public,pg_temp
as $$
  select case
    when value #>> '{}' in ('gallery','stacked') then value #>> '{}'
    else 'gallery'
  end
  from public.site_settings where key='posts_interactions_flow'
  union all
  select 'gallery' where not exists(select 1 from public.site_settings where key='posts_interactions_flow')
  limit 1;
$$;
revoke all on function public.frnxup_get_posts_interactions_flow() from public;
grant execute on function public.frnxup_get_posts_interactions_flow() to anon,authenticated;

create or replace function public.frnxup_set_posts_interactions_flow(p_mode text)
returns text
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare v_role text;
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'Sign in with an active administrator account.';
  end if;
  select lower(coalesce(role,'member')) into v_role from public.profiles where id=auth.uid();
  if v_role not in ('owner','admin') then
    raise exception 'Only Frnxup administrators and the platform owner can change Posts Interactions Flow.';
  end if;
  if p_mode is null or p_mode not in ('gallery','stacked') then
    raise exception 'Choose Gallery + Full-screen Viewer or Individual Stacked Media Cards.';
  end if;
  insert into public.site_settings(key,value,updated_by,updated_at)
  values('posts_interactions_flow',to_jsonb(p_mode),auth.uid(),now())
  on conflict(key) do update set value=excluded.value,updated_by=excluded.updated_by,updated_at=excluded.updated_at;
  if to_regclass('public.admin_audit_logs') is not null then
    insert into public.admin_audit_logs(actor_id,action,target_type,target_id,details)
    values(auth.uid(),'set_posts_interactions_flow','site_setting',null,jsonb_build_object('mode',p_mode));
  end if;
  return p_mode;
end;
$$;
revoke all on function public.frnxup_set_posts_interactions_flow(text) from public,anon;
grant execute on function public.frnxup_set_posts_interactions_flow(text) to authenticated;

-- Allow mixed photo/video sets, up to 20 items, without changing existing media rows.
create or replace function public.enforce_post_media_limits()
returns trigger language plpgsql security invoker set search_path=public as $$
declare current_count integer;
begin
  select count(*) into current_count from public.post_media where post_id=new.post_id;
  if current_count >= 20 then
    raise exception 'A post can contain at most 20 photos and videos.';
  end if;
  return new;
end $$;

-- Post media likes, saves and shares are independent from the parent post.
create or replace function public.frnxup_can_access_post_media(p_media_id uuid,p_for_write boolean default false)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
begin
  if p_media_id is null then return false; end if;
  if p_for_write and (auth.uid() is null or not public.user_is_active(auth.uid())) then return false; end if;
  return exists(
    select 1 from public.post_media pm join public.posts p on p.id=pm.post_id
    where pm.id=p_media_id and p.status='published'
      and (
        (p.page_id is null and (p.user_id=auth.uid() or p.visibility='public' or (p.visibility='friends' and public.are_friends(auth.uid(),p.user_id)))
          and not exists(select 1 from public.user_blocks b where (b.blocker_id=auth.uid() and b.blocked_id=p.user_id) or (b.blocker_id=p.user_id and b.blocked_id=auth.uid())))
        or (p.page_id is not null and exists(
          select 1 from public.frnxup_pages pg where pg.id=p.page_id and pg.status='active'
            and (pg.owner_user_id=auth.uid() or (pg.visibility_mode='public' and (p.visibility='public' or public.frnxup_is_page_follower(pg.id))))
            and (pg.owner_user_id=auth.uid() or not public.frnxup_is_page_post_archived(pg.id,p.id))
        ))
      )
  );
end $$;
revoke all on function public.frnxup_can_access_post_media(uuid,boolean) from public;
grant execute on function public.frnxup_can_access_post_media(uuid,boolean) to anon,authenticated,service_role;

-- Page media must follow the same visibility and archive rules as its parent Page post.
drop policy if exists frnxup_page_post_media_read on public.post_media;
create policy frnxup_page_post_media_read on public.post_media for select to anon,authenticated
using(public.frnxup_can_access_post_media(id,false));

create table if not exists public.post_media_reactions (
  media_id uuid not null references public.post_media(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction text not null default 'like' check(reaction='like'),
  created_at timestamptz not null default now(),
  primary key(media_id,user_id)
);
create table if not exists public.post_media_bookmarks (
  media_id uuid not null references public.post_media(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(media_id,user_id)
);
create table if not exists public.post_media_share_events (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.post_media(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists post_media_share_events_media_idx on public.post_media_share_events(media_id,created_at desc);

alter table public.post_media_reactions enable row level security;
alter table public.post_media_bookmarks enable row level security;
alter table public.post_media_share_events enable row level security;
drop policy if exists post_media_reactions_read_own on public.post_media_reactions;
drop policy if exists post_media_reactions_insert_own on public.post_media_reactions;
drop policy if exists post_media_reactions_delete_own on public.post_media_reactions;
create policy post_media_reactions_read_own on public.post_media_reactions for select to authenticated using(user_id=auth.uid() and public.frnxup_can_access_post_media(media_id,false));
create policy post_media_reactions_insert_own on public.post_media_reactions for insert to authenticated with check(user_id=auth.uid() and public.frnxup_can_access_post_media(media_id,true) and public.site_setting_enabled('reactions_enabled',true) and public.site_setting_enabled('posting_enabled',true));
create policy post_media_reactions_delete_own on public.post_media_reactions for delete to authenticated using(user_id=auth.uid());
drop policy if exists post_media_bookmarks_read_own on public.post_media_bookmarks;
drop policy if exists post_media_bookmarks_insert_own on public.post_media_bookmarks;
drop policy if exists post_media_bookmarks_delete_own on public.post_media_bookmarks;
create policy post_media_bookmarks_read_own on public.post_media_bookmarks for select to authenticated using(user_id=auth.uid() and public.frnxup_can_access_post_media(media_id,false));
create policy post_media_bookmarks_insert_own on public.post_media_bookmarks for insert to authenticated with check(user_id=auth.uid() and public.frnxup_can_access_post_media(media_id,true));
create policy post_media_bookmarks_delete_own on public.post_media_bookmarks for delete to authenticated using(user_id=auth.uid());
drop policy if exists post_media_share_events_insert_own on public.post_media_share_events;
create policy post_media_share_events_insert_own on public.post_media_share_events for insert to authenticated with check(user_id=auth.uid() and public.frnxup_can_access_post_media(media_id,true));
grant select,insert,delete on public.post_media_reactions,public.post_media_bookmarks to authenticated;
grant insert on public.post_media_share_events to authenticated;

create or replace function public.frnxup_post_media_action_counts(p_media_ids uuid[])
returns table(media_id uuid,likes_count bigint,comments_count bigint,saves_count bigint,shares_count bigint,user_liked boolean,user_saved boolean)
language sql stable security definer set search_path=public,pg_temp as $$
  select pm.id,
    (select count(*) from public.post_media_reactions r where r.media_id=pm.id),
    (select count(*) from public.post_comments c where c.context_type='media' and c.context_id=pm.id and c.status='published'),
    (select count(*) from public.post_media_bookmarks b where b.media_id=pm.id),
    (select count(*) from public.post_media_share_events s where s.media_id=pm.id),
    exists(select 1 from public.post_media_reactions r where r.media_id=pm.id and r.user_id=auth.uid()),
    exists(select 1 from public.post_media_bookmarks b where b.media_id=pm.id and b.user_id=auth.uid())
  from public.post_media pm where pm.id=any(coalesce(p_media_ids,array[]::uuid[])) and public.frnxup_can_access_post_media(pm.id,false);
$$;
revoke all on function public.frnxup_post_media_action_counts(uuid[]) from public;
grant execute on function public.frnxup_post_media_action_counts(uuid[]) to anon,authenticated;

-- Rooms currently store text messages only. This table adds multiple media to a Room message.
create table if not exists public.room_message_media (
  id uuid primary key default gen_random_uuid(),
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  media_path text not null unique,
  media_type text not null check(media_type in ('image','video')),
  sort_order smallint not null check(sort_order between 1 and 20),
  created_at timestamptz not null default now(),
  unique(room_message_id,sort_order)
);
create index if not exists room_message_media_message_order_idx on public.room_message_media(room_message_id,sort_order);
alter table public.room_message_media enable row level security;
drop policy if exists room_message_media_read on public.room_message_media;
drop policy if exists room_message_media_insert on public.room_message_media;
drop policy if exists room_message_media_delete on public.room_message_media;
create policy room_message_media_read on public.room_message_media for select to authenticated
using(exists(select 1 from public.room_messages rm where rm.id=room_message_id and rm.status='published' and public.is_room_member(rm.room_id)));
create policy room_message_media_insert on public.room_message_media for insert to authenticated
with check(exists(select 1 from public.room_messages rm where rm.id=room_message_id and rm.user_id=auth.uid() and rm.status='published' and public.is_room_member(rm.room_id) and public.user_is_active(auth.uid()) and public.site_setting_enabled('rooms_enabled',true) and public.site_setting_enabled('uploads_enabled',true)));
create policy room_message_media_delete on public.room_message_media for delete to authenticated
using(exists(select 1 from public.room_messages rm where rm.id=room_message_id and (rm.user_id=auth.uid() or public.is_room_moderator(rm.room_id) or public.is_admin())));
grant select,insert,delete on public.room_message_media to authenticated;

create or replace function public.enforce_room_message_media_limits()
returns trigger language plpgsql security invoker set search_path=public as $$
declare current_count integer;
begin
  select count(*) into current_count from public.room_message_media where room_message_id=new.room_message_id;
  if current_count>=20 then raise exception 'A Room post can contain at most 20 photos and videos.'; end if;
  return new;
end $$;
drop trigger if exists trg_enforce_room_message_media_limits on public.room_message_media;
create trigger trg_enforce_room_message_media_limits before insert on public.room_message_media for each row execute function public.enforce_room_message_media_limits();

create or replace function public.frnxup_can_access_room_message_media(p_media_id uuid,p_for_write boolean default false)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
begin
  if p_media_id is null then return false; end if;
  if p_for_write and (auth.uid() is null or not public.user_is_active(auth.uid())) then return false; end if;
  return exists(select 1 from public.room_message_media rmm join public.room_messages rm on rm.id=rmm.room_message_id join public.rooms r on r.id=rm.room_id and r.status='active' where rmm.id=p_media_id and rm.status='published' and public.is_room_member(rm.room_id));
end $$;
revoke all on function public.frnxup_can_access_room_message_media(uuid,boolean) from public;
grant execute on function public.frnxup_can_access_room_message_media(uuid,boolean) to authenticated,service_role;

create table if not exists public.room_message_media_reactions (
  media_id uuid not null references public.room_message_media(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction text not null default 'like' check(reaction='like'),
  created_at timestamptz not null default now(),
  primary key(media_id,user_id)
);
create table if not exists public.room_message_media_bookmarks (
  media_id uuid not null references public.room_message_media(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(media_id,user_id)
);
create table if not exists public.room_message_media_share_events (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.room_message_media(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists room_message_media_share_events_media_idx on public.room_message_media_share_events(media_id,created_at desc);
alter table public.room_message_media_reactions enable row level security;
alter table public.room_message_media_bookmarks enable row level security;
alter table public.room_message_media_share_events enable row level security;
drop policy if exists room_message_media_reactions_read_own on public.room_message_media_reactions;
drop policy if exists room_message_media_reactions_insert_own on public.room_message_media_reactions;
drop policy if exists room_message_media_reactions_delete_own on public.room_message_media_reactions;
drop policy if exists room_message_media_bookmarks_read_own on public.room_message_media_bookmarks;
drop policy if exists room_message_media_bookmarks_insert_own on public.room_message_media_bookmarks;
drop policy if exists room_message_media_bookmarks_delete_own on public.room_message_media_bookmarks;
drop policy if exists room_message_media_share_events_insert_own on public.room_message_media_share_events;
create policy room_message_media_reactions_read_own on public.room_message_media_reactions for select to authenticated using(user_id=auth.uid() and public.frnxup_can_access_room_message_media(media_id,false));
create policy room_message_media_reactions_insert_own on public.room_message_media_reactions for insert to authenticated with check(user_id=auth.uid() and public.frnxup_can_access_room_message_media(media_id,true) and public.site_setting_enabled('reactions_enabled',true));
create policy room_message_media_reactions_delete_own on public.room_message_media_reactions for delete to authenticated using(user_id=auth.uid());
create policy room_message_media_bookmarks_read_own on public.room_message_media_bookmarks for select to authenticated using(user_id=auth.uid() and public.frnxup_can_access_room_message_media(media_id,false));
create policy room_message_media_bookmarks_insert_own on public.room_message_media_bookmarks for insert to authenticated with check(user_id=auth.uid() and public.frnxup_can_access_room_message_media(media_id,true));
create policy room_message_media_bookmarks_delete_own on public.room_message_media_bookmarks for delete to authenticated using(user_id=auth.uid());
create policy room_message_media_share_events_insert_own on public.room_message_media_share_events for insert to authenticated with check(user_id=auth.uid() and public.frnxup_can_access_room_message_media(media_id,true));
grant select,insert,delete on public.room_message_media_reactions,public.room_message_media_bookmarks to authenticated;
grant insert on public.room_message_media_share_events to authenticated;

create or replace function public.frnxup_room_message_media_action_counts(p_media_ids uuid[])
returns table(media_id uuid,likes_count bigint,comments_count bigint,saves_count bigint,shares_count bigint,user_liked boolean,user_saved boolean)
language sql stable security definer set search_path=public,pg_temp as $$
  select rmm.id,
    (select count(*) from public.room_message_media_reactions r where r.media_id=rmm.id),
    (select count(*) from public.post_comments c where c.context_type='room_media' and c.context_id=rmm.id and c.status='published'),
    (select count(*) from public.room_message_media_bookmarks b where b.media_id=rmm.id),
    (select count(*) from public.room_message_media_share_events s where s.media_id=rmm.id),
    exists(select 1 from public.room_message_media_reactions r where r.media_id=rmm.id and r.user_id=auth.uid()),
    exists(select 1 from public.room_message_media_bookmarks b where b.media_id=rmm.id and b.user_id=auth.uid())
  from public.room_message_media rmm where rmm.id=any(coalesce(p_media_ids,array[]::uuid[])) and public.frnxup_can_access_room_message_media(rmm.id,false);
$$;
revoke all on function public.frnxup_room_message_media_action_counts(uuid[]) from public;
grant execute on function public.frnxup_room_message_media_action_counts(uuid[]) to authenticated;

-- Extend the existing unified comment contexts for an individual Feed/Page or Room media item.
alter table public.post_comments drop constraint if exists post_comments_context_type_check;
alter table public.post_comments add constraint post_comments_context_type_check check(context_type in ('post','reel','room','group','media','room_media'));
alter table public.post_comments drop constraint if exists post_comments_context_target_check;
alter table public.post_comments add constraint post_comments_context_target_check check(
  (context_type in ('post','reel') and post_id=context_id)
  or (context_type in ('room','group','media','room_media') and post_id is null)
);

create or replace function public.frnxup_can_access_comment_context(p_context_type text,p_context_id uuid,p_for_write boolean default false)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
begin
  if p_context_type not in ('post','reel','room','group','media','room_media') or p_context_id is null then return false; end if;
  if p_for_write and (auth.uid() is null or not public.user_is_active(auth.uid()) or not public.site_setting_enabled('comments_enabled',true)) then return false; end if;
  if p_context_type in ('post','reel') then
    return exists(select 1 from public.posts p where p.id=p_context_id and p.status='published'
      and (p.user_id=auth.uid() or p.visibility='public' or (p.visibility='friends' and public.are_friends(auth.uid(),p.user_id)))
      and not exists(select 1 from public.user_blocks b where (b.blocker_id=auth.uid() and b.blocked_id=p.user_id) or (b.blocker_id=p.user_id and b.blocked_id=auth.uid())));
  elsif p_context_type='media' then
    return public.frnxup_can_access_post_media(p_context_id,false);
  elsif p_context_type='room_media' then
    return public.frnxup_can_access_room_message_media(p_context_id,false);
  elsif p_context_type='room' then
    return auth.uid() is not null and exists(select 1 from public.room_messages rm join public.rooms r on r.id=rm.room_id and r.status='active' join public.room_members m on m.room_id=rm.room_id and m.user_id=auth.uid() and m.status='active' where rm.id=p_context_id and rm.status='published');
  elsif p_context_type='group' then
    return auth.uid() is not null and exists(select 1 from public.frnxup_group_comment_members gm where gm.group_id=p_context_id and gm.user_id=auth.uid() and gm.status='active');
  end if;
  return false;
end $$;
revoke all on function public.frnxup_can_access_comment_context(text,uuid,boolean) from public,anon;
grant execute on function public.frnxup_can_access_comment_context(text,uuid,boolean) to anon,authenticated,service_role;

create or replace function public.frnxup_prepare_comment_context()
returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
  if new.context_type is null then new.context_type:='post'; end if;
  if new.context_id is null and new.post_id is not null then new.context_id:=new.post_id; end if;
  if new.context_type in ('post','reel') then
    if new.post_id is null then new.post_id:=new.context_id; end if;
    if new.context_id is null then new.context_id:=new.post_id; end if;
  else
    new.post_id:=null;
  end if;
  if new.attachments is null then new.attachments:='[]'::jsonb; end if;
  if new.mentions is null then new.mentions:='[]'::jsonb; end if;
  return new;
end $$;

-- Keep the comment checks aligned with the expanded context types.
drop policy if exists comments_read on public.post_comments;
create policy comments_read on public.post_comments for select to anon,authenticated
using(status in ('published','deleted') and public.frnxup_can_access_comment_context(context_type,context_id,false));
drop policy if exists comments_insert on public.post_comments;
create policy comments_insert on public.post_comments for insert to authenticated
with check(user_id=auth.uid() and public.frnxup_can_access_comment_context(context_type,context_id,true)
  and (context_type in ('room','group','room_media') or public.site_setting_enabled('posting_enabled',true)));
drop policy if exists comments_update on public.post_comments;
create policy comments_update on public.post_comments for update to authenticated
using(user_id=auth.uid() and status='published' and public.user_is_active(auth.uid()))
with check(user_id=auth.uid() and status in ('published','deleted') and public.frnxup_can_access_comment_context(context_type,context_id,true));
drop policy if exists comment_reactions_read on public.comment_reactions;
create policy comment_reactions_read on public.comment_reactions for select to authenticated
using(exists(select 1 from public.post_comments c where c.id=comment_id and c.status in ('published','deleted') and public.frnxup_can_access_comment_context(c.context_type,c.context_id,false)));
drop policy if exists comment_reactions_insert on public.comment_reactions;
create policy comment_reactions_insert on public.comment_reactions for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and exists(select 1 from public.post_comments c where c.id=comment_id and c.status='published' and public.frnxup_can_access_comment_context(c.context_type,c.context_id,true)));
drop policy if exists comment_reactions_update on public.comment_reactions;
create policy comment_reactions_update on public.comment_reactions for update to authenticated
using(user_id=auth.uid()) with check(user_id=auth.uid() and exists(select 1 from public.post_comments c where c.id=comment_id and c.status='published' and public.frnxup_can_access_comment_context(c.context_type,c.context_id,true)));

-- Room media objects are readable only to members of that Room.
drop policy if exists frnxup_room_message_media_storage_read on storage.objects;
create policy frnxup_room_message_media_storage_read on storage.objects for select to authenticated
using(bucket_id='frnxup-media' and exists(
  select 1 from public.room_message_media rmm join public.room_messages rm on rm.id=rmm.room_message_id
  where rmm.media_path=storage.objects.name and rm.status='published' and public.is_room_member(rm.room_id)
));

drop policy if exists frnxup_individual_page_post_media_storage_read on storage.objects;
create policy frnxup_individual_page_post_media_storage_read on storage.objects for select to anon,authenticated
using(bucket_id='frnxup-media' and exists(
  select 1 from public.post_media pm where pm.media_path=storage.objects.name
    and public.frnxup_can_access_post_media(pm.id,false)
));

commit;
