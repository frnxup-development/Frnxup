-- Frnxup Room ownership controls and per-post comment controls.
-- Additive and data-preserving: existing Rooms, members, messages and comments remain.
begin;

-- Per-post comment preference. Existing posts remain commentable by default.
alter table public.posts
  add column if not exists comments_enabled boolean not null default true;

-- Keep all existing comment RLS policies working while respecting each post owner's choice.
create or replace function public.frnxup_can_access_comment_context(
  p_context_type text,
  p_context_id uuid,
  p_for_write boolean default false
) returns boolean
language plpgsql stable security definer
set search_path=public,pg_temp
as $$
begin
  if p_context_type not in ('post','reel','room','group') or p_context_id is null then
    return false;
  end if;

  if p_for_write and (
    auth.uid() is null
    or not public.user_is_active(auth.uid())
    or not public.site_setting_enabled('comments_enabled',true)
  ) then
    return false;
  end if;

  if p_context_type in ('post','reel') then
    return exists (
      select 1
      from public.posts p
      where p.id=p_context_id
        and p.status='published'
        and coalesce(p.comments_enabled,true)=true
        and (
          p.user_id=auth.uid()
          or p.visibility='public'
          or (p.visibility='friends' and public.are_friends(auth.uid(),p.user_id))
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id=auth.uid() and b.blocked_id=p.user_id)
             or (b.blocker_id=p.user_id and b.blocked_id=auth.uid())
        )
    );
  elsif p_context_type='room' then
    return auth.uid() is not null and exists (
      select 1
      from public.room_messages rm
      join public.rooms r on r.id=rm.room_id and r.status='active'
      join public.room_members m on m.room_id=rm.room_id and m.user_id=auth.uid() and m.status='active'
      where rm.id=p_context_id and rm.status='published'
    );
  elsif p_context_type='group' then
    return auth.uid() is not null and exists (
      select 1 from public.frnxup_group_comment_members gm
      where gm.group_id=p_context_id and gm.user_id=auth.uid() and gm.status='active'
    );
  end if;
  return false;
end;
$$;
revoke all on function public.frnxup_can_access_comment_context(text,uuid,boolean) from public,anon;
grant execute on function public.frnxup_can_access_comment_context(text,uuid,boolean) to anon,authenticated,service_role;

-- Ensure the Room detail page can resolve a safe preview before membership is known.
-- This is intentionally a SECURITY DEFINER lookup because private Room previews are
-- limited to signed-in active accounts while public previews remain discoverable.
create or replace function public.frnxup_room_preview(p_room_id uuid)
returns table (
  id uuid,
  name text,
  description text,
  category text,
  visibility text,
  status text,
  created_by uuid,
  member_count integer,
  created_at timestamptz
)
language sql
stable
security definer
set search_path=public,pg_temp
as $$
  select r.id,r.name,r.description,r.category,r.visibility,r.status,
         r.created_by,r.member_count,r.created_at
  from public.rooms r
  where r.id=p_room_id
    and r.status='active'
    and (r.visibility='public' or public.user_is_active(auth.uid()))
  limit 1;
$$;
revoke all on function public.frnxup_room_preview(uuid) from public,anon;
grant execute on function public.frnxup_room_preview(uuid) to authenticated;

-- Room administrators are stored as the existing moderator role, while the UI
-- presents the more understandable label "Room administrator". Only the Room
-- owner (or a Frnxup site administrator) can grant or remove this role.
create or replace function public.frnxup_set_room_admin(
  p_room_id uuid,
  p_user_id uuid,
  p_make_admin boolean
) returns text
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_owner uuid;
  v_role text;
  v_status text;
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;

  select r.created_by into v_owner
  from public.rooms r
  where r.id=p_room_id and r.status='active'
  for update;
  if not found then raise exception 'Room unavailable.'; end if;
  if v_owner<>auth.uid() and not public.is_admin() then
    raise exception 'Only the Room owner can manage Room administrators.';
  end if;
  if p_user_id is null or p_user_id=v_owner then
    raise exception 'The Room owner cannot be assigned or removed as an administrator.';
  end if;

  select m.role,m.status into v_role,v_status
  from public.room_members m
  where m.room_id=p_room_id and m.user_id=p_user_id
  for update;
  if not found or v_status<>'active' then
    raise exception 'Only an active Room member can be made an administrator.';
  end if;

  if p_make_admin then
    if v_role='moderator' then return 'already_admin'; end if;
    if v_role<>'member' then raise exception 'This member cannot be assigned as a Room administrator.'; end if;
    update public.room_members set role='moderator'
    where room_id=p_room_id and user_id=p_user_id and status='active';
    return 'admin_assigned';
  else
    if v_role<>'moderator' then return 'not_admin'; end if;
    update public.room_members set role='member'
    where room_id=p_room_id and user_id=p_user_id and status='active';
    return 'admin_removed';
  end if;
end;
$$;

create or replace function public.frnxup_delete_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_owner uuid;
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  select r.created_by into v_owner
  from public.rooms r
  where r.id=p_room_id
  for update;
  if not found then raise exception 'This Room is already unavailable.'; end if;
  if v_owner<>auth.uid() and not public.is_admin() then
    raise exception 'Only the Room owner can delete this Room.';
  end if;
  -- Room comments use a polymorphic context_id, so remove them explicitly
  -- before cascading the Room's message rows to avoid orphaned discussions.
  delete from public.post_comments c
  where c.context_type='room'
    and c.context_id in (select rm.id from public.room_messages rm where rm.room_id=p_room_id);
  delete from public.rooms where id=p_room_id;
end;
$$;

revoke all on function public.frnxup_set_room_admin(uuid,uuid,boolean) from public,anon;
revoke all on function public.frnxup_delete_room(uuid) from public,anon;
grant execute on function public.frnxup_set_room_admin(uuid,uuid,boolean) to authenticated;
grant execute on function public.frnxup_delete_room(uuid) to authenticated;

commit;
