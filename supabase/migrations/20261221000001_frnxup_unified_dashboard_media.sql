-- Unified personal-profile, Page and Room dashboard media.
-- Additive migration: existing uploaded media and dashboard records are preserved.
begin;

alter table public.profiles
  add column if not exists avatar_secondary_path text;
alter table public.frnxup_pages
  add column if not exists avatar_secondary_path text;
alter table public.rooms
  add column if not exists avatar_path text,
  add column if not exists avatar_secondary_path text;

-- Anonymous visitors can read the additional image path only through the existing
-- profile visibility policy; online_visibility remains private to signed-in readers.
grant select (avatar_secondary_path) on public.profiles to anon;
grant select on public.profiles to authenticated;
grant update (avatar_secondary_path) on public.profiles to authenticated;
grant select on public.frnxup_pages to anon,authenticated;
grant select on public.rooms to anon,authenticated;

create or replace function public.frnxup_dashboard_media_is_visible(
  p_entity_type text,
  p_entity_id uuid,
  p_media_kind text
) returns boolean
language plpgsql stable security definer set search_path=public
as $$
declare
  v_owner uuid;
  v_visibility text;
  v_status text;
  v_path text;
begin
  if p_entity_type not in ('profile','page','room')
     or p_media_kind not in ('avatar','avatar_secondary','cover')
     or p_entity_id is null then
    return false;
  end if;

  if p_entity_type='profile' then
    select p.id,p.profile_visibility,p.account_status,
      case p_media_kind
        when 'avatar' then p.avatar_path
        when 'avatar_secondary' then p.avatar_secondary_path
        else p.cover_path
      end
    into v_owner,v_visibility,v_status,v_path
    from public.profiles p where p.id=p_entity_id;
    if v_owner is null or v_status<>'active' or nullif(v_path,'') is null then return false; end if;
    return (v_owner=auth.uid() or v_visibility='public'
      or (v_visibility='friends' and public.are_friends(auth.uid(),v_owner)))
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=v_owner)
           or (b.blocker_id=v_owner and b.blocked_id=auth.uid())
      );
  elsif p_entity_type='page' then
    select p.owner_user_id,p.visibility_mode,p.status,
      case p_media_kind
        when 'avatar' then p.avatar_path
        when 'avatar_secondary' then p.avatar_secondary_path
        else p.cover_path
      end
    into v_owner,v_visibility,v_status,v_path
    from public.frnxup_pages p where p.id=p_entity_id;
    if v_owner is null or v_status<>'active' or nullif(v_path,'') is null then return false; end if;
    return (v_owner=auth.uid() or v_visibility='public')
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=v_owner)
           or (b.blocker_id=v_owner and b.blocked_id=auth.uid())
      );
  else
    select r.created_by,r.visibility,r.status,
      case p_media_kind
        when 'avatar' then r.avatar_path
        when 'avatar_secondary' then r.avatar_secondary_path
        else r.cover_path
      end
    into v_owner,v_visibility,v_status,v_path
    from public.rooms r where r.id=p_entity_id;
    if v_owner is null or v_status<>'active' or nullif(v_path,'') is null then return false; end if;
    return (v_owner=auth.uid() or v_visibility='public' or public.is_room_member(p_entity_id))
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=v_owner)
           or (b.blocker_id=v_owner and b.blocked_id=auth.uid())
      );
  end if;
end;
$$;

create or replace function public.frnxup_dashboard_media_path_visible(p_path text)
returns boolean language sql stable security definer set search_path=public
as $$
  select exists (
    select 1 from public.profiles p
    where p.avatar_path=p_path and public.frnxup_dashboard_media_is_visible('profile',p.id,'avatar')
  ) or exists (
    select 1 from public.profiles p
    where p.avatar_secondary_path=p_path and public.frnxup_dashboard_media_is_visible('profile',p.id,'avatar_secondary')
  ) or exists (
    select 1 from public.profiles p
    where p.cover_path=p_path and public.frnxup_dashboard_media_is_visible('profile',p.id,'cover')
  ) or exists (
    select 1 from public.frnxup_pages p
    where p.avatar_path=p_path and public.frnxup_dashboard_media_is_visible('page',p.id,'avatar')
  ) or exists (
    select 1 from public.frnxup_pages p
    where p.avatar_secondary_path=p_path and public.frnxup_dashboard_media_is_visible('page',p.id,'avatar_secondary')
  ) or exists (
    select 1 from public.frnxup_pages p
    where p.cover_path=p_path and public.frnxup_dashboard_media_is_visible('page',p.id,'cover')
  ) or exists (
    select 1 from public.rooms r
    where r.avatar_path=p_path and public.frnxup_dashboard_media_is_visible('room',r.id,'avatar')
  ) or exists (
    select 1 from public.rooms r
    where r.avatar_secondary_path=p_path and public.frnxup_dashboard_media_is_visible('room',r.id,'avatar_secondary')
  ) or exists (
    select 1 from public.rooms r
    where r.cover_path=p_path and public.frnxup_dashboard_media_is_visible('room',r.id,'cover')
  );
$$;

create or replace function public.frnxup_dashboard_media_owner(p_entity_type text,p_entity_id uuid)
returns boolean language plpgsql stable security definer set search_path=public
as $$
declare v_owner uuid;
begin
  if p_entity_type='profile' then
    select id into v_owner from public.profiles where id=p_entity_id;
  elsif p_entity_type='page' then
    select owner_user_id into v_owner from public.frnxup_pages where id=p_entity_id;
  elsif p_entity_type='room' then
    select created_by into v_owner from public.rooms where id=p_entity_id;
  else
    return false;
  end if;
  return v_owner=auth.uid();
end;
$$;

revoke all on function public.frnxup_dashboard_media_is_visible(text,uuid,text) from public;
revoke all on function public.frnxup_dashboard_media_path_visible(text) from public;
revoke all on function public.frnxup_dashboard_media_owner(text,uuid) from public;
grant execute on function public.frnxup_dashboard_media_is_visible(text,uuid,text) to anon,authenticated;
grant execute on function public.frnxup_dashboard_media_path_visible(text) to anon,authenticated;
grant execute on function public.frnxup_dashboard_media_owner(text,uuid) to authenticated;

create table if not exists public.frnxup_dashboard_media_likes (
  entity_type text not null check (entity_type in ('profile','page','room')),
  entity_id uuid not null,
  media_kind text not null check (media_kind in ('avatar','avatar_secondary','cover')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(entity_type,entity_id,media_kind,user_id)
);
create index if not exists frnxup_dashboard_media_likes_lookup_idx
  on public.frnxup_dashboard_media_likes(entity_type,entity_id,media_kind);

create table if not exists public.frnxup_dashboard_media_comments (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('profile','page','room')),
  entity_id uuid not null,
  media_kind text not null check (media_kind in ('avatar','avatar_secondary','cover')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists frnxup_dashboard_media_comments_thread_idx
  on public.frnxup_dashboard_media_comments(entity_type,entity_id,media_kind,created_at desc);

alter table public.frnxup_dashboard_media_likes enable row level security;
alter table public.frnxup_dashboard_media_comments enable row level security;

drop policy if exists frnxup_dashboard_media_likes_read on public.frnxup_dashboard_media_likes;
create policy frnxup_dashboard_media_likes_read on public.frnxup_dashboard_media_likes
  for select to anon,authenticated
  using (public.frnxup_dashboard_media_is_visible(entity_type,entity_id,media_kind));
drop policy if exists frnxup_dashboard_media_likes_insert on public.frnxup_dashboard_media_likes;
create policy frnxup_dashboard_media_likes_insert on public.frnxup_dashboard_media_likes
  for insert to authenticated
  with check (user_id=auth.uid() and public.user_is_active(auth.uid())
    and public.frnxup_dashboard_media_is_visible(entity_type,entity_id,media_kind));
drop policy if exists frnxup_dashboard_media_likes_delete on public.frnxup_dashboard_media_likes;
create policy frnxup_dashboard_media_likes_delete on public.frnxup_dashboard_media_likes
  for delete to authenticated using (user_id=auth.uid());

drop policy if exists frnxup_dashboard_media_comments_read on public.frnxup_dashboard_media_comments;
create policy frnxup_dashboard_media_comments_read on public.frnxup_dashboard_media_comments
  for select to anon,authenticated
  using (public.frnxup_dashboard_media_is_visible(entity_type,entity_id,media_kind));
drop policy if exists frnxup_dashboard_media_comments_insert on public.frnxup_dashboard_media_comments;
create policy frnxup_dashboard_media_comments_insert on public.frnxup_dashboard_media_comments
  for insert to authenticated
  with check (user_id=auth.uid() and public.user_is_active(auth.uid())
    and char_length(trim(body)) between 1 and 2000
    and public.frnxup_dashboard_media_is_visible(entity_type,entity_id,media_kind));
drop policy if exists frnxup_dashboard_media_comments_delete on public.frnxup_dashboard_media_comments;
create policy frnxup_dashboard_media_comments_delete on public.frnxup_dashboard_media_comments
  for delete to authenticated
  using (user_id=auth.uid() or public.frnxup_dashboard_media_owner(entity_type,entity_id) or public.is_admin());

grant select on public.frnxup_dashboard_media_likes,public.frnxup_dashboard_media_comments to anon,authenticated;
grant insert,delete on public.frnxup_dashboard_media_likes to authenticated;
grant insert,delete on public.frnxup_dashboard_media_comments to authenticated;

-- Public/private media access is checked against the owning profile, Page or Room.
drop policy if exists frnxup_dashboard_media_storage_read on storage.objects;
create policy frnxup_dashboard_media_storage_read on storage.objects
  for select to anon,authenticated
  using (bucket_id='frnxup-media' and public.frnxup_dashboard_media_path_visible(name));

-- Room brand pictures are changed through a permission-checked RPC, never by direct row update.
create or replace function public.frnxup_room_set_dashboard_media(
  p_room_id uuid,
  p_media_kind text,
  p_media_path text
) returns void language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  if p_media_kind is null or p_media_kind not in ('avatar','avatar_secondary','cover') then
    raise exception 'Invalid Room media type.';
  end if;
  if nullif(trim(coalesce(p_media_path,'')),'') is null
     or split_part(p_media_path,'/',1)<>auth.uid()::text then
    raise exception 'The uploaded Room image path is invalid.';
  end if;
  if not public.frnxup_room_can_manage(p_room_id,'edit_room_info') then
    raise exception 'You do not have permission to update this Room profile.';
  end if;
  if p_media_kind='avatar' then
    update public.rooms set avatar_path=p_media_path where id=p_room_id;
  elsif p_media_kind='avatar_secondary' then
    update public.rooms set avatar_secondary_path=p_media_path where id=p_room_id;
  else
    update public.rooms set cover_path=p_media_path where id=p_room_id;
  end if;
  if not found then raise exception 'The Room could not be found.'; end if;
end;
$$;
revoke all on function public.frnxup_room_set_dashboard_media(uuid,text,text) from public,anon;
grant execute on function public.frnxup_room_set_dashboard_media(uuid,text,text) to authenticated;

commit;
