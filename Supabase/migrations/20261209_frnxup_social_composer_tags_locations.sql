-- Frnxup social composer: multi-friend tags and map location metadata.
-- Idempotent migration. Run after the base Frnxup schema and Rooms migrations.
begin;

alter table public.posts
  add column if not exists location_lat double precision,
  add column if not exists location_lon double precision;

alter table public.room_messages
  add column if not exists location_label text,
  add column if not exists location_lat double precision,
  add column if not exists location_lon double precision;

create table if not exists public.frnxup_post_tags (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  tagged_user_id uuid not null references public.profiles(id) on delete cascade,
  tagged_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint frnxup_post_tags_unique unique (post_id, tagged_user_id),
  constraint frnxup_post_tags_not_self check (tagged_by <> tagged_user_id)
);

create table if not exists public.frnxup_room_message_tags (
  id uuid primary key default gen_random_uuid(),
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  tagged_user_id uuid not null references public.profiles(id) on delete cascade,
  tagged_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint frnxup_room_tags_unique unique (room_message_id, tagged_user_id),
  constraint frnxup_room_tags_not_self check (tagged_by <> tagged_user_id)
);

create index if not exists frnxup_post_tags_user_idx
  on public.frnxup_post_tags(tagged_user_id, created_at desc);
create index if not exists frnxup_room_message_tags_user_idx
  on public.frnxup_room_message_tags(tagged_user_id, created_at desc);

alter table public.frnxup_post_tags enable row level security;
alter table public.frnxup_room_message_tags enable row level security;
grant select, insert, delete on public.frnxup_post_tags to authenticated;
grant select, insert, delete on public.frnxup_room_message_tags to authenticated;

drop policy if exists frnxup_post_tags_read on public.frnxup_post_tags;
create policy frnxup_post_tags_read on public.frnxup_post_tags
  for select to authenticated
  using (
    tagged_user_id = auth.uid()
    or exists (
      select 1 from public.posts p
      where p.id = frnxup_post_tags.post_id
        and p.status = 'published'
        and (p.user_id = auth.uid() or p.visibility = 'public'
          or (p.visibility = 'friends' and public.are_friends(auth.uid(), p.user_id)))
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id = auth.uid() and b.blocked_id = p.user_id)
             or (b.blocker_id = p.user_id and b.blocked_id = auth.uid())
        )
    )
  );

drop policy if exists frnxup_post_tags_insert on public.frnxup_post_tags;
create policy frnxup_post_tags_insert on public.frnxup_post_tags
  for insert to authenticated
  with check (
    tagged_by = auth.uid()
    and tagged_user_id <> auth.uid()
    and public.are_friends(auth.uid(), tagged_user_id)
    and public.user_is_active(auth.uid())
    and exists (
      select 1 from public.posts p
      where p.id = frnxup_post_tags.post_id
        and p.user_id = auth.uid() and p.status = 'published'
        and p.visibility in ('public','friends')
    )
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = tagged_user_id)
         or (b.blocker_id = tagged_user_id and b.blocked_id = auth.uid())
    )
  );

drop policy if exists frnxup_post_tags_delete on public.frnxup_post_tags;
create policy frnxup_post_tags_delete on public.frnxup_post_tags
  for delete to authenticated
  using (
    tagged_by = auth.uid()
    or exists (select 1 from public.posts p where p.id = frnxup_post_tags.post_id and p.user_id = auth.uid())
  );

drop policy if exists frnxup_room_message_tags_read on public.frnxup_room_message_tags;
create policy frnxup_room_message_tags_read on public.frnxup_room_message_tags
  for select to authenticated
  using (
    tagged_user_id = auth.uid()
    or exists (
      select 1 from public.room_messages rm
      where rm.id = frnxup_room_message_tags.room_message_id
        and public.is_room_member(rm.room_id)
    )
  );

drop policy if exists frnxup_room_message_tags_insert on public.frnxup_room_message_tags;
create policy frnxup_room_message_tags_insert on public.frnxup_room_message_tags
  for insert to authenticated
  with check (
    tagged_by = auth.uid()
    and tagged_user_id <> auth.uid()
    and public.are_friends(auth.uid(), tagged_user_id)
    and public.user_is_active(auth.uid())
    and exists (
      select 1 from public.room_messages rm
      join public.room_members tagged_member
        on tagged_member.room_id = rm.room_id
       and tagged_member.user_id = frnxup_room_message_tags.tagged_user_id
       and tagged_member.status = 'active'
      where rm.id = frnxup_room_message_tags.room_message_id
        and rm.user_id = auth.uid()
        and public.is_room_member(rm.room_id)
    )
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = tagged_user_id)
         or (b.blocker_id = tagged_user_id and b.blocked_id = auth.uid())
    )
  );

drop policy if exists frnxup_room_message_tags_delete on public.frnxup_room_message_tags;
create policy frnxup_room_message_tags_delete on public.frnxup_room_message_tags
  for delete to authenticated
  using (
    tagged_by = auth.uid()
    or exists (select 1 from public.room_messages rm where rm.id = frnxup_room_message_tags.room_message_id and rm.user_id = auth.uid())
  );

create or replace function public.frnxup_notify_post_tag()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare actor_name text;
begin
  select coalesce(nullif(display_name,''), nullif(username,''), 'A friend')
    into actor_name from public.profiles where id = new.tagged_by;
  insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
  values (new.tagged_user_id, new.tagged_by, 'post_tag', 'You were tagged in a post',
    coalesce(actor_name,'A friend') || ' tagged you in a Frnxup post.', 'post', new.post_id);
  return new;
end;
$$;

drop trigger if exists frnxup_post_tag_notification on public.frnxup_post_tags;
create trigger frnxup_post_tag_notification
after insert on public.frnxup_post_tags
for each row execute function public.frnxup_notify_post_tag();

create or replace function public.frnxup_notify_room_tag()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare actor_name text; target_room_id uuid;
begin
  select coalesce(nullif(display_name,''), nullif(username,''), 'A friend')
    into actor_name from public.profiles where id = new.tagged_by;
  select room_id into target_room_id from public.room_messages where id = new.room_message_id;
  insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
  values (new.tagged_user_id, new.tagged_by, 'room_tag', 'You were tagged in a Room post',
    coalesce(actor_name,'A friend') || ' tagged you in a Frnxup Room post.', 'room', target_room_id);
  return new;
end;
$$;

drop trigger if exists frnxup_room_tag_notification on public.frnxup_room_message_tags;
create trigger frnxup_room_tag_notification
after insert on public.frnxup_room_message_tags
for each row execute function public.frnxup_notify_room_tag();

commit;
