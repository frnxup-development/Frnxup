-- Frnxup: Saved Posts destination and Room cover/feed repair.
-- Additive migration. Run once in Supabase SQL Editor after deploying the patch.
begin;

alter table public.rooms add column if not exists cover_path text;
grant select on public.rooms, public.room_members, public.room_messages to authenticated;
grant insert, update, delete on public.room_messages to authenticated;

-- Permit owners and site admins to update Room cover metadata.
drop policy if exists rooms_update on public.rooms;
create policy rooms_update on public.rooms
for update to authenticated
using (created_by = auth.uid() or public.is_moderator() or public.is_admin())
with check (created_by = auth.uid() or public.is_moderator() or public.is_admin());

-- Members can read Room content; non-members cannot read private Room messages.
drop policy if exists room_messages_read on public.room_messages;
create policy room_messages_read on public.room_messages
for select to authenticated
using (status='published' and (public.is_room_member(room_id) or public.is_admin()));

-- Room cover files are public for public Rooms and member-only for private Rooms.
drop policy if exists frnxup_room_cover_read on storage.objects;
create policy frnxup_room_cover_read on storage.objects
for select to anon, authenticated
using (
  bucket_id='frnxup-media'
  and exists (
    select 1 from public.rooms r
    where r.cover_path=name and r.status='active'
      and (r.visibility='public' or public.is_room_member(r.id) or public.is_admin())
  )
);

-- Keep the Room reaction-bar bookmark table available to Saved Posts.
create table if not exists public.room_message_bookmarks (
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(room_message_id,user_id)
);
alter table public.room_message_bookmarks enable row level security;
drop policy if exists room_message_bookmarks_read_own on public.room_message_bookmarks;
drop policy if exists room_message_bookmarks_insert_member on public.room_message_bookmarks;
drop policy if exists room_message_bookmarks_delete_own on public.room_message_bookmarks;
create policy room_message_bookmarks_read_own on public.room_message_bookmarks
for select to authenticated using(user_id=auth.uid());
create policy room_message_bookmarks_insert_member on public.room_message_bookmarks
for insert to authenticated with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and exists(select 1 from public.room_messages rm where rm.id=room_message_id and rm.status='published' and public.is_room_member(rm.room_id)));
create policy room_message_bookmarks_delete_own on public.room_message_bookmarks
for delete to authenticated using(user_id=auth.uid());
grant select,insert,delete on public.room_message_bookmarks to authenticated;

-- Room three-dot-menu saves are stored separately; expose them in Saved Posts too.
create table if not exists public.frnxup_saved_room_messages (
  user_id uuid not null references public.profiles(id) on delete cascade,
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id,room_message_id)
);
alter table public.frnxup_saved_room_messages enable row level security;
drop policy if exists frnxup_saved_room_messages_read on public.frnxup_saved_room_messages;
drop policy if exists frnxup_saved_room_messages_insert on public.frnxup_saved_room_messages;
drop policy if exists frnxup_saved_room_messages_delete on public.frnxup_saved_room_messages;
create policy frnxup_saved_room_messages_read on public.frnxup_saved_room_messages for select to authenticated using(user_id=auth.uid());
create policy frnxup_saved_room_messages_insert on public.frnxup_saved_room_messages for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.room_messages rm where rm.id=room_message_id and rm.status='published' and public.is_room_member(rm.room_id)));
create policy frnxup_saved_room_messages_delete on public.frnxup_saved_room_messages for delete to authenticated using(user_id=auth.uid());
grant select,insert,delete on public.frnxup_saved_room_messages to authenticated;

grant select,insert,delete on public.bookmarks to authenticated;
commit;
