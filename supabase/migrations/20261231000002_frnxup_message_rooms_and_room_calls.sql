-- Frnxup Room Chat: named multi-member conversations inside Messages.
-- Existing group-style conversations are surfaced as Rooms in the product UI.
-- The underlying conversation/member/message tables are reused to preserve
-- message history, receipts, uploads and notifications.

alter table public.conversations
  add column if not exists room_chat boolean not null default false,
  add column if not exists room_description text not null default '',
  add column if not exists room_avatar_path text;

-- Existing private multi-member chats are now shown as Rooms in Frnxup.
update public.conversations
set room_chat = true
where kind = 'group' and room_chat = false;

create index if not exists conversations_room_chat_recent_idx
  on public.conversations(last_message_at desc)
  where room_chat = true and status = 'active';

-- Messages can still be sent in Rooms even when the retired "groups" feature
-- flag is disabled. Legacy non-Room group conversations continue to respect it.
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and c.status = 'active'
        and (
          c.kind = 'dm'
          or (c.room_chat = true and public.site_setting_enabled('rooms_enabled', true))
          or (coalesce(c.room_chat, false) = false and public.site_setting_enabled('groups_enabled', true))
        )
    )
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = messages.conversation_id and r.status = 'pending'
    )
    and public.user_is_active(auth.uid())
    and public.site_setting_enabled('messaging_enabled', true)
    and not exists (
      select 1 from public.conversation_members cm
      join public.user_blocks b
        on ((b.blocker_id = auth.uid() and b.blocked_id = cm.user_id)
          or (b.blocker_id = cm.user_id and b.blocked_id = auth.uid()))
      where cm.conversation_id = messages.conversation_id and cm.user_id <> auth.uid()
    )
  );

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
  if v_count > 50 then
    raise exception 'A Room can contain at most 50 members, including its creator.';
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
  if v_actor is null or not public.user_is_active(v_actor) then raise exception 'Active Frnxup account required.'; end if;
  if not public.site_setting_enabled('rooms_enabled', true) then raise exception 'Room Chat is temporarily unavailable.'; end if;
  select created_by into v_owner from public.conversations
   where id = p_conversation_id and room_chat = true and kind = 'group' and status = 'active' for update;
  if not found then raise exception 'Room not found or no longer active.'; end if;
  select role into v_actor_role from public.conversation_members
   where conversation_id = p_conversation_id and user_id = v_actor;
  if v_actor_role is null then raise exception 'You are not a member of this Room.'; end if;
  select role into v_target_role from public.conversation_members
   where conversation_id = p_conversation_id and user_id = p_user_id;

  if p_action = 'add' then
    if v_actor_role <> 'admin' and v_actor <> v_owner then raise exception 'Only Room admins can add members.'; end if;
    if v_target_role is not null then return true; end if;
    if not exists (select 1 from public.profiles where id = p_user_id and account_status = 'active') then
      raise exception 'This Frnxup member is unavailable.';
    end if;
    if not public.are_friends(v_actor, p_user_id) then raise exception 'You can only invite accepted Frnxup friends.'; end if;
    if exists (select 1 from public.user_blocks where (blocker_id=v_actor and blocked_id=p_user_id) or (blocker_id=p_user_id and blocked_id=v_actor)) then
      raise exception 'This friend cannot be added to the Room.';
    end if;
    select count(*) into v_count from public.conversation_members where conversation_id=p_conversation_id;
    if v_count >= 50 then raise exception 'This Room has reached its 50-member limit.'; end if;
    insert into public.conversation_members(conversation_id,user_id,role)
    values (p_conversation_id,p_user_id,'member') on conflict do nothing;
    return true;
  elsif p_action = 'remove' then
    if v_actor_role <> 'admin' and v_actor <> v_owner then raise exception 'Only Room admins can remove members.'; end if;
    if p_user_id = v_owner then raise exception 'The Room creator cannot be removed.'; end if;
    if v_target_role is null then return false; end if;
    if v_target_role = 'admin' and v_actor <> v_owner then raise exception 'Only the Room creator can remove another admin.'; end if;
    delete from public.conversation_members where conversation_id=p_conversation_id and user_id=p_user_id;
    return true;
  elsif p_action in ('promote','demote') then
    if v_actor <> v_owner then raise exception 'Only the Room creator can appoint or remove Room admins.'; end if;
    if p_user_id = v_owner then raise exception 'The Room creator is always an admin.'; end if;
    if v_target_role is null then raise exception 'This person is no longer a Room member.'; end if;
    update public.conversation_members set role = case when p_action='promote' then 'admin' else 'member' end
     where conversation_id=p_conversation_id and user_id=p_user_id;
    return true;
  else
    raise exception 'Invalid Room member action.';
  end if;
end;
$$;
revoke all on function public.frnxup_message_room_manage_member(uuid, uuid, text) from public, anon;
grant execute on function public.frnxup_message_room_manage_member(uuid, uuid, text) to authenticated;


create or replace function public.frnxup_message_room_available_friends(
  p_conversation_id uuid,
  p_query text default '',
  p_limit integer default 50,
  p_offset integer default 0
)
returns table(id uuid, username text, display_name text, avatar_path text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_actor uuid := auth.uid();
  v_role text;
  v_query text := left(btrim(coalesce(p_query,'')), 80);
begin
  if v_actor is null or not public.user_is_active(v_actor) then raise exception 'An active Frnxup account is required.'; end if;
  if not public.site_setting_enabled('rooms_enabled',true) then raise exception 'Room Chat is temporarily unavailable.'; end if;
  select cm.role into v_role
  from public.conversation_members cm
  join public.conversations c on c.id=cm.conversation_id
  where cm.conversation_id=p_conversation_id and cm.user_id=v_actor
    and c.room_chat=true and c.kind='group' and c.status='active';
  if v_role is null or v_role <> 'admin' then raise exception 'Only Room admins can invite friends.'; end if;
  return query
    select p.id, p.username, p.display_name, p.avatar_path
    from public.profiles p
    where p.account_status='active'
      and p.id<>v_actor
      and public.are_friends(v_actor,p.id)
      and not exists(select 1 from public.conversation_members cm where cm.conversation_id=p_conversation_id and cm.user_id=p.id)
      and not exists(select 1 from public.user_blocks b where (b.blocker_id=v_actor and b.blocked_id=p.id) or (b.blocker_id=p.id and b.blocked_id=v_actor))
      and (v_query='' or coalesce(p.username,'') ilike '%'||v_query||'%' or coalesce(p.display_name,'') ilike '%'||v_query||'%')
    order by coalesce(p.display_name,p.username), p.username
    limit least(greatest(coalesce(p_limit,50),1),100)
    offset greatest(coalesce(p_offset,0),0);
end;
$$;
revoke all on function public.frnxup_message_room_available_friends(uuid,text,integer,integer) from public,anon;
grant execute on function public.frnxup_message_room_available_friends(uuid,text,integer,integer) to authenticated;

create or replace function public.frnxup_message_room_update(
  p_conversation_id uuid,
  p_title text default null,
  p_description text default null,
  p_avatar_path text default null
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_actor uuid := auth.uid();
  v_role text;
begin
  if v_actor is null then raise exception 'Sign in required.'; end if;
  select cm.role into v_role
  from public.conversation_members cm
  join public.conversations c on c.id=cm.conversation_id
  where cm.conversation_id=p_conversation_id and cm.user_id=v_actor and c.room_chat=true and c.kind='group' and c.status='active';
  if v_role is null or v_role <> 'admin' then raise exception 'Only Room admins can update Room details.'; end if;
  if p_title is not null and (char_length(btrim(p_title)) < 3 or char_length(btrim(p_title)) > 60) then raise exception 'Room names must contain between 3 and 60 characters.'; end if;
  if p_description is not null and char_length(p_description) > 300 then raise exception 'Room descriptions must be 300 characters or fewer.'; end if;
  if p_avatar_path is not null and split_part(p_avatar_path,'/',1) <> v_actor::text then raise exception 'Upload the Room picture from your own Frnxup account.'; end if;
  update public.conversations set
    title=coalesce(nullif(btrim(p_title),''),title),
    room_description=coalesce(p_description,room_description),
    room_avatar_path=coalesce(p_avatar_path,room_avatar_path)
  where id=p_conversation_id and room_chat=true;
  return found;
end;
$$;
revoke all on function public.frnxup_message_room_update(uuid, text, text, text) from public, anon;
grant execute on function public.frnxup_message_room_update(uuid, text, text, text) to authenticated;

create or replace function public.frnxup_message_room_leave(p_conversation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare v_owner uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  select created_by into v_owner from public.conversations where id=p_conversation_id and room_chat=true and kind='group';
  if not found then raise exception 'Room not found.'; end if;
  if v_owner=auth.uid() then raise exception 'The Room creator cannot leave. Delete the Room or appoint another owner first.'; end if;
  delete from public.conversation_members where conversation_id=p_conversation_id and user_id=auth.uid();
  return found;
end;
$$;
revoke all on function public.frnxup_message_room_leave(uuid) from public, anon;
grant execute on function public.frnxup_message_room_leave(uuid) to authenticated;

create or replace function public.frnxup_message_room_delete(p_conversation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  delete from public.conversations where id=p_conversation_id and room_chat=true and kind='group' and created_by=auth.uid();
  if not found then raise exception 'Only the Room creator can delete this Room.'; end if;
  return true;
end;
$$;
revoke all on function public.frnxup_message_room_delete(uuid) from public, anon;
grant execute on function public.frnxup_message_room_delete(uuid) to authenticated;

-- Room pinned messages.
create table if not exists public.message_room_pins (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  message_id uuid not null references public.messages(id) on delete cascade,
  pinned_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(conversation_id,message_id)
);
create index if not exists message_room_pins_recent_idx on public.message_room_pins(conversation_id,created_at desc);
alter table public.message_room_pins enable row level security;
revoke all on public.message_room_pins from anon, authenticated;
grant select on public.message_room_pins to authenticated;
drop policy if exists message_room_pins_read on public.message_room_pins;
create policy message_room_pins_read on public.message_room_pins for select to authenticated
  using (public.is_conversation_member(conversation_id) and exists(select 1 from public.conversations c where c.id=conversation_id and c.room_chat=true));
create or replace function public.frnxup_message_room_pin(p_conversation_id uuid,p_message_id uuid,p_pin boolean default true)
returns boolean language plpgsql security definer set search_path=public,pg_temp set row_security=off as $$
declare v_role text;
begin
  select cm.role into v_role from public.conversation_members cm join public.conversations c on c.id=cm.conversation_id
  where cm.conversation_id=p_conversation_id and cm.user_id=auth.uid() and c.room_chat=true and c.kind='group';
  if v_role is null or v_role<>'admin' then raise exception 'Only Room admins can pin or unpin messages.'; end if;
  if not exists(select 1 from public.messages where id=p_message_id and conversation_id=p_conversation_id and deleted_at is null) then raise exception 'Message not found.'; end if;
  if p_pin then
    insert into public.message_room_pins(conversation_id,message_id,pinned_by) values(p_conversation_id,p_message_id,auth.uid()) on conflict do nothing;
  else
    delete from public.message_room_pins where conversation_id=p_conversation_id and message_id=p_message_id;
  end if;
  return true;
end; $$;
revoke all on function public.frnxup_message_room_pin(uuid,uuid,boolean) from public,anon;
grant execute on function public.frnxup_message_room_pin(uuid,uuid,boolean) to authenticated;

-- Mesh WebRTC room calls. Media stays peer-to-peer; Supabase stores only call state
-- and short-lived SDP/ICE signalling payloads. Eight participants is a practical
-- browser-mesh ceiling without a paid SFU/relay service.
create table if not exists public.message_room_calls (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  call_type text not null check(call_type in ('voice','video')),
  status text not null default 'active' check(status in ('active','ended')),
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create unique index if not exists message_room_one_active_call_idx on public.message_room_calls(conversation_id) where status='active';
create index if not exists message_room_calls_recent_idx on public.message_room_calls(conversation_id,created_at desc);

create table if not exists public.message_room_call_participants (
  call_id uuid not null references public.message_room_calls(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'joined' check(status in ('joined','left')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key(call_id,user_id)
);
create index if not exists message_room_call_participants_status_idx on public.message_room_call_participants(call_id,status);

create table if not exists public.message_room_call_signals (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null references public.message_room_calls(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  signal_type text not null check(signal_type in ('offer','answer','ice_candidate','bye')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint message_room_signal_payload_object check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=160000),
  constraint message_room_signal_distinct check(sender_id<>recipient_id)
);
create index if not exists message_room_signals_recipient_idx on public.message_room_call_signals(call_id,recipient_id,created_at);

alter table public.message_room_calls enable row level security;
alter table public.message_room_call_participants enable row level security;
alter table public.message_room_call_signals enable row level security;
revoke all on public.message_room_calls,public.message_room_call_participants,public.message_room_call_signals from anon,authenticated;
grant select on public.message_room_calls,public.message_room_call_participants,public.message_room_call_signals to authenticated;
grant insert,delete on public.message_room_call_signals to authenticated;

drop policy if exists message_room_calls_read on public.message_room_calls;
create policy message_room_calls_read on public.message_room_calls for select to authenticated
  using(public.is_conversation_member(conversation_id) and exists(select 1 from public.conversations c where c.id=conversation_id and c.room_chat=true));
drop policy if exists message_room_call_participants_read on public.message_room_call_participants;
create policy message_room_call_participants_read on public.message_room_call_participants for select to authenticated
  using(exists(select 1 from public.message_room_calls rc where rc.id=call_id and public.is_conversation_member(rc.conversation_id)));
drop policy if exists message_room_call_signals_read on public.message_room_call_signals;
create policy message_room_call_signals_read on public.message_room_call_signals for select to authenticated
  using(recipient_id=auth.uid() and exists(select 1 from public.message_room_call_participants cp where cp.call_id=message_room_call_signals.call_id and cp.user_id=auth.uid() and cp.status='joined'));
drop policy if exists message_room_call_signals_insert on public.message_room_call_signals;
create policy message_room_call_signals_insert on public.message_room_call_signals for insert to authenticated
  with check(sender_id=auth.uid() and exists(
    select 1 from public.message_room_calls rc
    join public.message_room_call_participants sender on sender.call_id=rc.id and sender.user_id=auth.uid() and sender.status='joined'
    join public.message_room_call_participants recipient on recipient.call_id=rc.id and recipient.user_id=recipient_id and recipient.status='joined'
    where rc.id=message_room_call_signals.call_id and rc.status='active'
  ));
drop policy if exists message_room_call_signals_delete on public.message_room_call_signals;
create policy message_room_call_signals_delete on public.message_room_call_signals for delete to authenticated using(recipient_id=auth.uid());

create or replace function public.frnxup_message_room_call_start(p_conversation_id uuid,p_call_type text)
returns uuid language plpgsql security definer set search_path=public,pg_temp set row_security=off as $$
declare v_call_id uuid;
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then raise exception 'An active Frnxup account is required.'; end if;
  if not public.site_setting_enabled('messaging_enabled',true) or not public.site_setting_enabled('rooms_enabled',true) then raise exception 'Room Chat is currently unavailable.'; end if;
  if p_call_type not in ('voice','video') then raise exception 'Choose a valid call type.'; end if;
  if not exists(select 1 from public.conversations c join public.conversation_members cm on cm.conversation_id=c.id where c.id=p_conversation_id and c.kind='group' and c.room_chat=true and c.status='active' and cm.user_id=auth.uid()) then
    raise exception 'You must be an active member of this Room to start a call.';
  end if;
  insert into public.message_room_calls(conversation_id,created_by,call_type,status)
  values(p_conversation_id,auth.uid(),p_call_type,'active') returning id into v_call_id;
  insert into public.message_room_call_participants(call_id,user_id,status) values(v_call_id,auth.uid(),'joined');
  return v_call_id;
exception when unique_violation then
  raise exception 'A voice or video call is already active in this Room. Join that call instead.';
end; $$;
revoke all on function public.frnxup_message_room_call_start(uuid,text) from public,anon;
grant execute on function public.frnxup_message_room_call_start(uuid,text) to authenticated;

create or replace function public.frnxup_message_room_call_join(p_call_id uuid)
returns uuid language plpgsql security definer set search_path=public,pg_temp set row_security=off as $$
declare v_room_id uuid; v_count integer;
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then raise exception 'An active Frnxup account is required.'; end if;
  perform pg_advisory_xact_lock(hashtext(p_call_id::text),8);
  select conversation_id into v_room_id from public.message_room_calls where id=p_call_id and status='active' for update;
  if not found then raise exception 'This Room call has already ended.'; end if;
  if not exists(select 1 from public.conversation_members where conversation_id=v_room_id and user_id=auth.uid()) then raise exception 'You are not a member of this Room.'; end if;
  select count(*) into v_count from public.message_room_call_participants where call_id=p_call_id and status='joined' and user_id<>auth.uid();
  if v_count>=8 and not exists(select 1 from public.message_room_call_participants where call_id=p_call_id and user_id=auth.uid() and status='joined') then
    raise exception 'This Room call has reached its eight-person limit.';
  end if;
  insert into public.message_room_call_participants(call_id,user_id,status,joined_at,left_at)
  values(p_call_id,auth.uid(),'joined',now(),null)
  on conflict(call_id,user_id) do update set status='joined',joined_at=now(),left_at=null;
  return p_call_id;
end; $$;
revoke all on function public.frnxup_message_room_call_join(uuid) from public,anon;
grant execute on function public.frnxup_message_room_call_join(uuid) to authenticated;

create or replace function public.frnxup_message_room_call_leave(p_call_id uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp set row_security=off as $$
declare v_room uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  update public.message_room_call_participants set status='left',left_at=now() where call_id=p_call_id and user_id=auth.uid() and status='joined';
  select conversation_id into v_room from public.message_room_calls where id=p_call_id;
  if v_room is null then return false; end if;
  if not exists(select 1 from public.message_room_call_participants where call_id=p_call_id and status='joined') then
    update public.message_room_calls set status='ended',ended_at=now() where id=p_call_id and status='active';
  end if;
  return true;
end; $$;
revoke all on function public.frnxup_message_room_call_leave(uuid) from public,anon;
grant execute on function public.frnxup_message_room_call_leave(uuid) to authenticated;

create or replace function public.frnxup_message_room_call_end(p_call_id uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp set row_security=off as $$
declare v_room uuid; v_owner uuid; v_role text;
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  select rc.conversation_id,c.created_by,cm.role into v_room,v_owner,v_role
  from public.message_room_calls rc join public.conversations c on c.id=rc.conversation_id
  left join public.conversation_members cm on cm.conversation_id=c.id and cm.user_id=auth.uid()
  where rc.id=p_call_id and rc.status='active' and c.room_chat=true;
  if v_room is null then return false; end if;
  if auth.uid()<>v_owner and coalesce(v_role,'')<>'admin' then raise exception 'Only the Room creator or an admin can end the call for everyone.'; end if;
  update public.message_room_calls set status='ended',ended_at=now() where id=p_call_id;
  update public.message_room_call_participants set status='left',left_at=now() where call_id=p_call_id and status='joined';
  return true;
end; $$;
revoke all on function public.frnxup_message_room_call_end(uuid) from public,anon;
grant execute on function public.frnxup_message_room_call_end(uuid) to authenticated;

-- Enable Supabase Realtime for call state, participants and recipient-targeted signalling.
do $$ begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_room_calls') then alter publication supabase_realtime add table public.message_room_calls; end if;
    if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_room_call_participants') then alter publication supabase_realtime add table public.message_room_call_participants; end if;
    if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_room_call_signals') then alter publication supabase_realtime add table public.message_room_call_signals; end if;
  end if;
end $$;


drop policy if exists frnxup_message_room_avatar_read on storage.objects;
create policy frnxup_message_room_avatar_read on storage.objects
  for select to authenticated
  using (bucket_id='frnxup-media' and exists (
    select 1 from public.conversations c
    where c.room_chat=true and c.room_avatar_path=storage.objects.name
      and public.is_conversation_member(c.id)
  ));

comment on column public.conversations.room_chat is 'Marks this multi-member conversation as a Frnxup Room Chat, rather than a legacy group chat.';
comment on table public.message_room_calls is 'Live peer-to-peer voice/video call sessions for Frnxup Room Chat. Media is not stored here.';
comment on table public.message_room_call_signals is 'Short-lived SDP/ICE signalling messages for Frnxup Room Chat WebRTC mesh calls.';
