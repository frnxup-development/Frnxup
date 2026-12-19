-- Connected Like / Comment / Save / Share counters for Feed, Pages and Rooms.
-- Safe, additive migration. Existing posts, bookmarks, comments and reactions are preserved.
begin;

create table if not exists public.post_share_events (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists post_share_events_post_idx on public.post_share_events(post_id, created_at desc);
alter table public.post_share_events enable row level security;
drop policy if exists post_share_events_insert_own on public.post_share_events;
create policy post_share_events_insert_own on public.post_share_events
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.user_is_active(auth.uid())
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.status = 'published'
        and (p.user_id = auth.uid() or p.visibility = 'public'
          or (p.visibility = 'friends' and public.are_friends(auth.uid(), p.user_id)))
    )
  );
grant insert on public.post_share_events to authenticated;

create table if not exists public.room_message_reactions (
  id uuid primary key default gen_random_uuid(),
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction text not null default 'like' check (reaction = 'like'),
  created_at timestamptz not null default now(),
  unique(room_message_id, user_id)
);
create index if not exists room_message_reactions_message_idx on public.room_message_reactions(room_message_id);
alter table public.room_message_reactions enable row level security;
drop policy if exists room_message_reactions_read_own on public.room_message_reactions;
drop policy if exists room_message_reactions_insert_member on public.room_message_reactions;
drop policy if exists room_message_reactions_delete_own on public.room_message_reactions;
create policy room_message_reactions_read_own on public.room_message_reactions
  for select to authenticated using (user_id = auth.uid() and public.is_room_member((select room_id from public.room_messages where id = room_message_id)));
create policy room_message_reactions_insert_member on public.room_message_reactions
  for insert to authenticated with check (
    user_id = auth.uid() and public.user_is_active(auth.uid())
    and public.site_setting_enabled('rooms_enabled', true)
    and public.site_setting_enabled('reactions_enabled', true)
    and exists (select 1 from public.room_messages rm where rm.id = room_message_id and rm.status = 'published' and public.is_room_member(rm.room_id))
  );
create policy room_message_reactions_delete_own on public.room_message_reactions
  for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.room_message_reactions to authenticated;

create table if not exists public.room_message_bookmarks (
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(room_message_id, user_id)
);
alter table public.room_message_bookmarks enable row level security;
drop policy if exists room_message_bookmarks_read_own on public.room_message_bookmarks;
drop policy if exists room_message_bookmarks_insert_member on public.room_message_bookmarks;
drop policy if exists room_message_bookmarks_delete_own on public.room_message_bookmarks;
create policy room_message_bookmarks_read_own on public.room_message_bookmarks
  for select to authenticated using (user_id = auth.uid() and public.is_room_member((select room_id from public.room_messages where id = room_message_id)));
create policy room_message_bookmarks_insert_member on public.room_message_bookmarks
  for insert to authenticated with check (
    user_id = auth.uid() and public.user_is_active(auth.uid())
    and exists (select 1 from public.room_messages rm where rm.id = room_message_id and rm.status = 'published' and public.is_room_member(rm.room_id))
  );
create policy room_message_bookmarks_delete_own on public.room_message_bookmarks
  for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.room_message_bookmarks to authenticated;

create table if not exists public.room_message_share_events (
  id uuid primary key default gen_random_uuid(),
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists room_message_share_events_message_idx on public.room_message_share_events(room_message_id, created_at desc);
alter table public.room_message_share_events enable row level security;
drop policy if exists room_message_share_events_insert_member on public.room_message_share_events;
create policy room_message_share_events_insert_member on public.room_message_share_events
  for insert to authenticated with check (
    user_id = auth.uid() and public.user_is_active(auth.uid())
    and exists (select 1 from public.room_messages rm where rm.id = room_message_id and rm.status = 'published' and public.is_room_member(rm.room_id))
  );
grant insert on public.room_message_share_events to authenticated;

create or replace function public.frnxup_post_action_counts(p_post_ids uuid[])
returns table (
  post_id uuid,
  likes_count bigint,
  comments_count bigint,
  saves_count bigint,
  shares_count bigint,
  user_liked boolean,
  user_saved boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select p.id,
    (select count(*) from public.post_reactions r where r.post_id = p.id),
    (select count(*) from public.post_comments c where c.post_id = p.id and c.status = 'published'),
    (select count(*) from public.bookmarks b where b.post_id = p.id),
    (select count(*) from public.post_share_events s where s.post_id = p.id),
    exists(select 1 from public.post_reactions r where r.post_id = p.id and r.user_id = auth.uid()),
    exists(select 1 from public.bookmarks b where b.post_id = p.id and b.user_id = auth.uid())
  from public.posts p
  where p.id = any(coalesce(p_post_ids, array[]::uuid[]))
    and p.status = 'published'
    and (p.user_id = auth.uid() or p.visibility = 'public'
      or (p.visibility = 'friends' and public.are_friends(auth.uid(), p.user_id)));
$$;
revoke all on function public.frnxup_post_action_counts(uuid[]) from public;
grant execute on function public.frnxup_post_action_counts(uuid[]) to anon, authenticated;

create or replace function public.frnxup_room_message_action_counts(p_message_ids uuid[])
returns table (
  message_id uuid,
  likes_count bigint,
  comments_count bigint,
  saves_count bigint,
  shares_count bigint,
  user_liked boolean,
  user_saved boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select rm.id,
    (select count(*) from public.room_message_reactions r where r.room_message_id = rm.id),
    (select count(*) from public.post_comments c where c.context_type = 'room' and c.context_id = rm.id and c.status = 'published'),
    (select count(*) from public.room_message_bookmarks b where b.room_message_id = rm.id),
    (select count(*) from public.room_message_share_events s where s.room_message_id = rm.id),
    exists(select 1 from public.room_message_reactions r where r.room_message_id = rm.id and r.user_id = auth.uid()),
    exists(select 1 from public.room_message_bookmarks b where b.room_message_id = rm.id and b.user_id = auth.uid())
  from public.room_messages rm
  where rm.id = any(coalesce(p_message_ids, array[]::uuid[]))
    and rm.status = 'published'
    and public.is_room_member(rm.room_id);
$$;
revoke all on function public.frnxup_room_message_action_counts(uuid[]) from public;
grant execute on function public.frnxup_room_message_action_counts(uuid[]) to authenticated;

commit;
