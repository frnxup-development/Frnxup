-- Frnxup Rooms repair migration.
-- Safe to run on an existing schema: preserves Rooms, memberships and messages.
-- Repairs table grants/RLS, membership RPCs, creator membership, member counts and Realtime.

begin;

-- Ensure the Room tables exist when a project was deployed from incremental migrations.
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 60),
  description text not null default '' check (char_length(description) <= 500),
  category text not null default 'General',
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_by uuid not null references public.profiles(id) on delete cascade,
  member_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'moderator', 'owner')),
  status text not null default 'active' check (status in ('pending', 'active', 'removed', 'banned')),
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 3000),
  status text not null default 'published' check (status in ('published', 'hidden', 'deleted')),
  created_at timestamptz not null default now()
);

-- Add any columns absent from older partial deployments without replacing existing rows.
alter table public.rooms
  add column if not exists name text,
  add column if not exists description text not null default '',
  add column if not exists category text not null default 'General',
  add column if not exists visibility text not null default 'public',
  add column if not exists status text not null default 'active',
  add column if not exists created_by uuid references public.profiles(id) on delete cascade,
  add column if not exists member_count integer not null default 0,
  add column if not exists created_at timestamptz not null default now();

alter table public.room_members
  add column if not exists room_id uuid references public.rooms(id) on delete cascade,
  add column if not exists user_id uuid references public.profiles(id) on delete cascade,
  add column if not exists role text not null default 'member',
  add column if not exists status text not null default 'active',
  add column if not exists joined_at timestamptz not null default now();

alter table public.room_messages
  add column if not exists id uuid default gen_random_uuid(),
  add column if not exists room_id uuid references public.rooms(id) on delete cascade,
  add column if not exists user_id uuid references public.profiles(id) on delete cascade,
  add column if not exists body text,
  add column if not exists status text not null default 'published',
  add column if not exists created_at timestamptz not null default now();

create index if not exists rooms_public_discovery_idx
  on public.rooms(status, visibility, member_count desc, created_at desc);
create unique index if not exists room_members_room_user_uidx
  on public.room_members(room_id, user_id);
create index if not exists room_members_user_status_idx
  on public.room_members(user_id, status, room_id);
create index if not exists room_members_room_status_idx
  on public.room_members(room_id, status, joined_at);
create index if not exists room_messages_room_idx
  on public.room_messages(room_id, created_at desc);

-- Room owner/moderator roles cannot be changed directly by ordinary members.
create or replace function public.prevent_room_member_role_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') not in ('service_role', 'postgres')
     and current_user <> 'postgres' then
    raise exception 'Room owner/moderator roles are controlled by Frnxup administrators';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_room_member_role on public.room_members;
create trigger guard_room_member_role
before update on public.room_members
for each row execute function public.prevent_room_member_role_change();

-- RLS helper functions are SECURITY DEFINER to avoid recursive membership policies.
create or replace function public.is_room_member(p_room uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.room_members
    where room_id = p_room and user_id = auth.uid() and status = 'active'
  );
$$;

create or replace function public.is_room_moderator(p_room uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.room_members
    where room_id = p_room
      and user_id = auth.uid()
      and status = 'active'
      and role in ('owner', 'moderator')
  );
$$;

-- A private Room link may show safe preview details to a signed-in active member,
-- so they can submit a join request without exposing its members or messages.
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
set search_path = public
as $$
  select r.id, r.name, r.description, r.category, r.visibility,
         r.status, r.created_by, r.member_count, r.created_at
  from public.rooms r
  where r.id = p_room_id
    and r.status = 'active'
    and (r.visibility = 'public' or public.user_is_active(auth.uid()))
  limit 1;
$$;

-- Joining a public Room activates membership immediately; private Rooms create a pending request.
-- Existing member roles are retained when a removed member rejoins.
create or replace function public.join_room(p_room_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  room_row public.rooms;
  member_state text;
  next_state text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to join a Room.';
  end if;
  if not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  if not public.site_setting_enabled('rooms_enabled', true) then
    raise exception 'Rooms are temporarily disabled.';
  end if;

  select * into room_row
  from public.rooms
  where id = p_room_id and status = 'active'
  for update;
  if not found then
    raise exception 'Room unavailable.';
  end if;

  select status into member_state
  from public.room_members
  where room_id = p_room_id and user_id = auth.uid();

  if member_state = 'banned' then
    raise exception 'You are not allowed to join this Room.';
  end if;
  if member_state = 'active' then
    return 'active';
  end if;
  if member_state = 'pending' and room_row.visibility = 'private' then
    return 'pending';
  end if;

  next_state := case when room_row.visibility = 'public' then 'active' else 'pending' end;
  insert into public.room_members(room_id, user_id, role, status)
  values (p_room_id, auth.uid(), 'member', next_state)
  on conflict (room_id, user_id)
  do update set status = excluded.status;

  return next_state;
end;
$$;

-- Every newly created Room automatically has its creator as owner and an active member.
create or replace function public.add_room_creator()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.room_members(room_id, user_id, role, status)
  values (new.id, new.created_by, 'owner', 'active')
  on conflict (room_id, user_id)
  do update set role = 'owner', status = 'active';
  return new;
end;
$$;

drop trigger if exists add_room_creator_member on public.rooms;
create trigger add_room_creator_member
after insert on public.rooms
for each row execute function public.add_room_creator();

-- Count active members accurately, including status changes and room transfers.
create or replace function public.refresh_room_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  affected_room_id uuid;
begin
  if tg_op = 'DELETE' then
    affected_room_id := old.room_id;
    update public.rooms
       set member_count = (select count(*) from public.room_members where room_id = affected_room_id and status = 'active')
     where id = affected_room_id;
    return old;
  end if;

  affected_room_id := new.room_id;
  update public.rooms
     set member_count = (select count(*) from public.room_members where room_id = affected_room_id and status = 'active')
   where id = affected_room_id;

  if tg_op = 'UPDATE' and old.room_id is distinct from new.room_id then
    update public.rooms
       set member_count = (select count(*) from public.room_members where room_id = old.room_id and status = 'active')
     where id = old.room_id;
  end if;
  return new;
end;
$$;

drop trigger if exists room_member_count_trigger on public.room_members;
create trigger room_member_count_trigger
after insert or update or delete on public.room_members
for each row execute function public.refresh_room_count();

-- Keep historical Rooms intact and make sure older rooms have their owner membership.
insert into public.room_members(room_id, user_id, role, status)
select r.id, r.created_by, 'owner', 'active'
from public.rooms r
where r.created_by is not null
on conflict (room_id, user_id)
do update set role = 'owner', status = 'active';

update public.rooms r
set member_count = (
  select count(*) from public.room_members m
  where m.room_id = r.id and m.status = 'active'
)
where r.member_count is distinct from (
  select count(*) from public.room_members m
  where m.room_id = r.id and m.status = 'active'
);

-- A moderator or site administrator may invite an active member to a Room.
-- Existing owner/moderator roles are never demoted by an invitation.
create or replace function public.invite_room_member(p_room_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  if not public.site_setting_enabled('rooms_enabled', true) then
    raise exception 'Rooms are temporarily disabled.';
  end if;
  if not (public.is_room_moderator(p_room_id) or public.is_admin()) then
    raise exception 'Only Room moderators can invite members.';
  end if;
  if not exists (select 1 from public.rooms where id = p_room_id and status = 'active') then
    raise exception 'Room unavailable.';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'You are already a Room moderator.';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id and account_status = 'active') then
    raise exception 'Member is unavailable.';
  end if;
  if exists (
    select 1 from public.room_members
    where room_id = p_room_id and user_id = p_user_id and status = 'banned'
  ) then
    raise exception 'This member is banned from the Room.';
  end if;

  insert into public.room_members(room_id, user_id, role, status)
  values (p_room_id, p_user_id, 'member', 'active')
  on conflict (room_id, user_id)
  do update set status = 'active'
  where public.room_members.role = 'member';
end;
$$;

-- Rebuild Room policies explicitly. Table grants below are still subject to these policies.
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_messages enable row level security;

drop policy if exists rooms_read on public.rooms;
create policy rooms_read on public.rooms
for select to anon, authenticated
using (
  status = 'active'
  and (visibility = 'public' or public.is_room_member(id) or created_by = auth.uid() or public.is_admin())
);

drop policy if exists rooms_create on public.rooms;
create policy rooms_create on public.rooms
for insert to authenticated
with check (
  created_by = auth.uid()
  and public.user_is_active(auth.uid())
  and public.site_setting_enabled('rooms_enabled', true)
);

drop policy if exists rooms_update on public.rooms;
create policy rooms_update on public.rooms
for update to authenticated
using (created_by = auth.uid() or public.is_moderator())
with check (created_by = auth.uid() or public.is_moderator());

drop policy if exists rooms_delete on public.rooms;
create policy rooms_delete on public.rooms
for delete to authenticated
using (created_by = auth.uid() or public.is_admin());

drop policy if exists room_members_read on public.room_members;
create policy room_members_read on public.room_members
for select to authenticated
using (user_id = auth.uid() or public.is_room_member(room_id) or public.is_admin());

drop policy if exists room_members_join on public.room_members;
create policy room_members_join on public.room_members
for insert to authenticated
with check (
  user_id = auth.uid()
  and role = 'member'
  and status = 'pending'
  and public.user_is_active(auth.uid())
  and public.site_setting_enabled('rooms_enabled', true)
);

drop policy if exists room_members_update on public.room_members;
create policy room_members_update on public.room_members
for update to authenticated
using (public.is_room_moderator(room_id) or public.is_admin())
with check (public.is_room_moderator(room_id) or public.is_admin());

drop policy if exists room_members_leave on public.room_members;
create policy room_members_leave on public.room_members
for delete to authenticated
using (
  (user_id = auth.uid() and role <> 'owner')
  or (public.is_room_moderator(room_id) and role <> 'owner')
  or public.is_admin()
);

drop policy if exists room_messages_read on public.room_messages;
create policy room_messages_read on public.room_messages
for select to authenticated
using (status = 'published' and (public.is_room_member(room_id) or public.is_admin()));

drop policy if exists room_messages_insert on public.room_messages;
create policy room_messages_insert on public.room_messages
for insert to authenticated
with check (
  user_id = auth.uid()
  and char_length(body) between 1 and 3000
  and public.user_is_active(auth.uid())
  and public.is_room_member(room_id)
  and public.site_setting_enabled('rooms_enabled', true)
);

drop policy if exists room_messages_update on public.room_messages;
create policy room_messages_update on public.room_messages
for update to authenticated
using (
  (user_id = auth.uid() and status = 'published' and public.is_room_member(room_id))
  or public.is_room_moderator(room_id)
  or public.is_admin()
)
with check (
  (user_id = auth.uid() and status = 'published' and public.is_room_member(room_id))
  or public.is_room_moderator(room_id)
  or public.is_admin()
);

drop policy if exists room_messages_delete on public.room_messages;
create policy room_messages_delete on public.room_messages
for delete to authenticated
using (user_id = auth.uid() or public.is_room_moderator(room_id) or public.is_admin());

-- The Room screens use the Supabase REST API directly; grants are required in addition to RLS.
grant select on public.rooms to anon, authenticated;
grant insert, update, delete on public.rooms to authenticated;
grant select, insert, update, delete on public.room_members to authenticated;
grant select, insert, update, delete on public.room_messages to authenticated;

revoke all on function public.is_room_member(uuid) from public;
revoke all on function public.is_room_moderator(uuid) from public;
revoke all on function public.frnxup_room_preview(uuid) from public;
revoke all on function public.join_room(uuid) from public;
revoke all on function public.invite_room_member(uuid, uuid) from public;
grant execute on function public.is_room_member(uuid) to anon, authenticated;
grant execute on function public.is_room_moderator(uuid) to authenticated;
grant execute on function public.frnxup_room_preview(uuid) to authenticated;
grant execute on function public.join_room(uuid) to authenticated;
grant execute on function public.invite_room_member(uuid, uuid) to authenticated;

-- Restore a default Rooms feature switch on older deployments without overriding an admin choice.
insert into public.site_settings(key, value)
values ('rooms_enabled', 'true'::jsonb)
on conflict (key) do nothing;

-- Publish all Room tables so member lists, messages and Room status stay live.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rooms'
    ) then
      alter publication supabase_realtime add table public.rooms;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_members'
    ) then
      alter publication supabase_realtime add table public.room_members;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_messages'
    ) then
      alter publication supabase_realtime add table public.room_messages;
    end if;
  end if;
end;
$$;

commit;
