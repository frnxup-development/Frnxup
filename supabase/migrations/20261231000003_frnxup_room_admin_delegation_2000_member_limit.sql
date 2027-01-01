-- Frnxup Room Chat: 2,000-member hard limit and delegated admin appointment.
-- Existing Room terminology is retained in all user-facing messages. The
-- underlying conversation kind remains 'group' for schema compatibility.

create or replace function public.frnxup_create_message_room(
  p_title text,
  p_description text default '',
  p_member_ids uuid[] default '{}'::uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_actor uuid := auth.uid();
  v_ids uuid[];
  v_count integer;
  v_room_id uuid;
  v_title text := btrim(coalesce(p_title, ''));
begin
  if v_actor is null or not public.user_is_active(v_actor) then
    raise exception 'Sign in with an active Frnxup account to create a Room.';
  end if;
  if not public.site_setting_enabled('messaging_enabled', true) then
    raise exception 'Messaging is temporarily disabled.';
  end if;
  if not public.site_setting_enabled('rooms_enabled', true) then
    raise exception 'Room Chat is temporarily unavailable.';
  end if;
  if char_length(v_title) < 3 or char_length(v_title) > 60 then
    raise exception 'Room names must contain between 3 and 60 characters.';
  end if;
  if char_length(coalesce(p_description, '')) > 300 then
    raise exception 'Room descriptions must be 300 characters or fewer.';
  end if;

  select array_agg(distinct member_id order by member_id)
    into v_ids
  from unnest(coalesce(p_member_ids, '{}'::uuid[]) || v_actor) as picked(member_id);
  v_count := coalesce(cardinality(v_ids), 0);
  if v_count < 2 then
    raise exception 'Add at least one Frnxup friend to create a Room.';
  end if;
  if v_count > 2000 then
    raise exception 'A Room can contain at most 2,000 members, including its creator.';
  end if;

  if exists (
    select 1 from unnest(v_ids) as picked(member_id)
    left join public.profiles p on p.id = member_id
    where p.id is null or p.account_status <> 'active'
  ) then
    raise exception 'One or more selected members are unavailable.';
  end if;
  if exists (
    select 1 from unnest(v_ids) as picked(member_id)
    where member_id <> v_actor and not public.are_friends(v_actor, member_id)
  ) then
    raise exception 'You can only add accepted Frnxup friends to a Room.';
  end if;
  if exists (
    select 1 from unnest(v_ids) as picked(member_id)
    where member_id <> v_actor and exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = v_actor and b.blocked_id = member_id)
         or (b.blocker_id = member_id and b.blocked_id = v_actor)
    )
  ) then
    raise exception 'One or more selected friends cannot be added to this Room.';
  end if;

  insert into public.conversations(kind, title, created_by, room_chat, room_description)
  values ('group', v_title, v_actor, true, coalesce(p_description, ''))
  returning id into v_room_id;

  insert into public.conversation_members(conversation_id, user_id, role)
  select v_room_id, member_id, case when member_id = v_actor then 'admin' else 'member' end
  from unnest(v_ids) as picked(member_id);

  return v_room_id;
end;
$$;
revoke all on function public.frnxup_create_message_room(text, text, uuid[]) from public, anon;
grant execute on function public.frnxup_create_message_room(text, text, uuid[]) to authenticated;

create or replace function public.frnxup_message_room_manage_member(
  p_conversation_id uuid,
  p_user_id uuid,
  p_action text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_actor uuid := auth.uid();
  v_owner uuid;
  v_actor_role text;
  v_target_role text;
  v_count integer;
begin
  if v_actor is null or not public.user_is_active(v_actor) then
    raise exception 'Active Frnxup account required.';
  end if;
  if not public.site_setting_enabled('rooms_enabled', true) then
    raise exception 'Room Chat is temporarily unavailable.';
  end if;

  -- Lock the Room row so simultaneous invitations cannot exceed 2,000 members.
  select created_by into v_owner
  from public.conversations
  where id = p_conversation_id
    and room_chat = true
    and kind = 'group'
    and status = 'active'
  for update;
  if not found then raise exception 'Room not found or no longer active.'; end if;

  select role into v_actor_role
  from public.conversation_members
  where conversation_id = p_conversation_id and user_id = v_actor;
  if v_actor_role is null then raise exception 'You are not a member of this Room.'; end if;

  select role into v_target_role
  from public.conversation_members
  where conversation_id = p_conversation_id and user_id = p_user_id;

  if p_action = 'add' then
    if v_actor_role <> 'admin' and v_actor <> v_owner then
      raise exception 'Only Room admins can add members.';
    end if;
    if v_target_role is not null then return true; end if;
    if not exists (
      select 1 from public.profiles
      where id = p_user_id and account_status = 'active'
    ) then
      raise exception 'This Frnxup member is unavailable.';
    end if;
    if not public.are_friends(v_actor, p_user_id) then
      raise exception 'You can only invite accepted Frnxup friends.';
    end if;
    if exists (
      select 1 from public.user_blocks
      where (blocker_id = v_actor and blocked_id = p_user_id)
         or (blocker_id = p_user_id and blocked_id = v_actor)
    ) then
      raise exception 'This friend cannot be added to the Room.';
    end if;
    select count(*) into v_count
    from public.conversation_members
    where conversation_id = p_conversation_id;
    if v_count >= 2000 then
      raise exception 'This Room has reached its 2,000-member limit.';
    end if;
    insert into public.conversation_members(conversation_id, user_id, role)
    values (p_conversation_id, p_user_id, 'member')
    on conflict do nothing;
    return true;

  elsif p_action = 'remove' then
    if v_actor_role <> 'admin' and v_actor <> v_owner then
      raise exception 'Only Room admins can remove members.';
    end if;
    if p_user_id = v_owner then
      raise exception 'The Room creator cannot be removed.';
    end if;
    if v_target_role is null then return false; end if;
    if v_target_role = 'admin' and v_actor <> v_owner then
      raise exception 'Only the Room owner can remove another admin.';
    end if;
    delete from public.conversation_members
    where conversation_id = p_conversation_id and user_id = p_user_id;
    return true;

  elsif p_action = 'promote' then
    -- Owners and existing admins may appoint additional admins.
    if v_actor_role <> 'admin' and v_actor <> v_owner then
      raise exception 'Only Room admins can appoint another Room admin.';
    end if;
    if p_user_id = v_owner then
      raise exception 'The Room creator is already an admin.';
    end if;
    if v_target_role is null then
      raise exception 'This person is no longer a Room member.';
    end if;
    if v_target_role = 'admin' then return true; end if;
    update public.conversation_members
    set role = 'admin'
    where conversation_id = p_conversation_id and user_id = p_user_id;
    return true;

  elsif p_action = 'demote' then
    -- Only the owner may demote another administrator.
    if v_actor <> v_owner then
      raise exception 'Only the Room owner can demote an administrator.';
    end if;
    if p_user_id = v_owner then
      raise exception 'The Room creator is always an admin.';
    end if;
    if v_target_role is null then
      raise exception 'This person is no longer a Room member.';
    end if;
    update public.conversation_members
    set role = 'member'
    where conversation_id = p_conversation_id and user_id = p_user_id;
    return true;

  else
    raise exception 'Invalid Room member action.';
  end if;
end;
$$;
revoke all on function public.frnxup_message_room_manage_member(uuid, uuid, text) from public, anon;
grant execute on function public.frnxup_message_room_manage_member(uuid, uuid, text) to authenticated;

comment on function public.frnxup_create_message_room(text, text, uuid[]) is
  'Creates a Frnxup Room with a hard maximum of 2,000 members including its owner.';
comment on function public.frnxup_message_room_manage_member(uuid, uuid, text) is
  'Manages Frnxup Room membership. Owners and admins can appoint admins; only the owner can demote admins. Room capacity is capped at 2,000.';
