-- Feed-style interactions for full-size profile and cover media.
-- This migration extends the existing profile-media likes/comments tables; it
-- does not alter account deletion, profile upload, or cover upload behaviour.
begin;

alter table public.frnxup_profile_media_comments
  add column if not exists parent_id uuid references public.frnxup_profile_media_comments(id) on delete cascade;
create index if not exists frnxup_profile_media_comments_parent_idx
  on public.frnxup_profile_media_comments(profile_id,media_kind,parent_id,created_at);

create or replace function public.frnxup_validate_profile_media_comment_parent()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare parent_row record;
begin
  if new.parent_id is null then return new; end if;
  select profile_id,media_kind into parent_row
  from public.frnxup_profile_media_comments where id=new.parent_id;
  if parent_row.profile_id is null
     or parent_row.profile_id<>new.profile_id
     or parent_row.media_kind<>new.media_kind then
    raise exception 'A reply must belong to the same profile photo discussion as its parent comment';
  end if;
  return new;
end $$;
drop trigger if exists frnxup_validate_profile_media_comment_parent_trigger on public.frnxup_profile_media_comments;
create trigger frnxup_validate_profile_media_comment_parent_trigger
before insert or update of parent_id,profile_id,media_kind
on public.frnxup_profile_media_comments
for each row execute function public.frnxup_validate_profile_media_comment_parent();

create table if not exists public.frnxup_profile_media_comment_likes (
  comment_id uuid not null references public.frnxup_profile_media_comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(comment_id,user_id)
);
create index if not exists frnxup_profile_media_comment_likes_user_idx
  on public.frnxup_profile_media_comment_likes(user_id,comment_id);
alter table public.frnxup_profile_media_comment_likes enable row level security;

drop policy if exists frnxup_profile_media_comment_likes_read on public.frnxup_profile_media_comment_likes;
create policy frnxup_profile_media_comment_likes_read
on public.frnxup_profile_media_comment_likes for select to anon,authenticated
using (exists (
  select 1 from public.frnxup_profile_media_comments c
  where c.id=comment_id
));
drop policy if exists frnxup_profile_media_comment_likes_insert on public.frnxup_profile_media_comment_likes;
create policy frnxup_profile_media_comment_likes_insert
on public.frnxup_profile_media_comment_likes for insert to authenticated
with check (
  user_id=auth.uid() and public.user_is_active(auth.uid())
  and exists (select 1 from public.frnxup_profile_media_comments c where c.id=comment_id)
);
drop policy if exists frnxup_profile_media_comment_likes_delete on public.frnxup_profile_media_comment_likes;
create policy frnxup_profile_media_comment_likes_delete
on public.frnxup_profile_media_comment_likes for delete to authenticated
using (user_id=auth.uid());
grant select on public.frnxup_profile_media_comment_likes to anon,authenticated;
grant insert,delete on public.frnxup_profile_media_comment_likes to authenticated;

create table if not exists public.frnxup_profile_media_saves (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  media_kind text not null check (media_kind in ('avatar','avatar_secondary','cover')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(profile_id,media_kind,user_id)
);
alter table public.frnxup_profile_media_saves enable row level security;
drop policy if exists frnxup_profile_media_saves_read_own on public.frnxup_profile_media_saves;
create policy frnxup_profile_media_saves_read_own
on public.frnxup_profile_media_saves for select to authenticated
using (user_id=auth.uid());
drop policy if exists frnxup_profile_media_saves_insert on public.frnxup_profile_media_saves;
create policy frnxup_profile_media_saves_insert
on public.frnxup_profile_media_saves for insert to authenticated
with check (
  user_id=auth.uid() and public.user_is_active(auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id=profile_id and p.account_status='active'
      and (p.id=auth.uid() or p.profile_visibility='public'
        or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
      and not exists (select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=auth.uid()))
  )
);
drop policy if exists frnxup_profile_media_saves_delete on public.frnxup_profile_media_saves;
create policy frnxup_profile_media_saves_delete
on public.frnxup_profile_media_saves for delete to authenticated
using (user_id=auth.uid());
grant select,insert,delete on public.frnxup_profile_media_saves to authenticated;

create table if not exists public.frnxup_profile_media_shares (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  media_kind text not null check (media_kind in ('avatar','avatar_secondary','cover')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(profile_id,media_kind,user_id)
);
alter table public.frnxup_profile_media_shares enable row level security;
drop policy if exists frnxup_profile_media_shares_read_own on public.frnxup_profile_media_shares;
create policy frnxup_profile_media_shares_read_own
on public.frnxup_profile_media_shares for select to authenticated
using (user_id=auth.uid());
drop policy if exists frnxup_profile_media_shares_insert on public.frnxup_profile_media_shares;
create policy frnxup_profile_media_shares_insert
on public.frnxup_profile_media_shares for insert to authenticated
with check (
  user_id=auth.uid() and public.user_is_active(auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id=profile_id and p.account_status='active'
      and (p.id=auth.uid() or p.profile_visibility='public'
        or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
      and not exists (select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=auth.uid()))
  )
);
grant select,insert on public.frnxup_profile_media_shares to authenticated;

-- Align existing media interaction reads with the same profile visibility and
-- block rules used by profile views.
drop policy if exists frnxup_profile_media_likes_read on public.frnxup_profile_media_likes;
create policy frnxup_profile_media_likes_read
on public.frnxup_profile_media_likes for select to anon,authenticated
using (exists (
  select 1 from public.profiles p
  where p.id=profile_id and p.account_status='active'
    and (p.id=auth.uid() or p.profile_visibility='public'
      or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
    and not exists (select 1 from public.user_blocks b
      where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
         or (b.blocker_id=p.id and b.blocked_id=auth.uid()))
));
drop policy if exists frnxup_profile_media_comments_read on public.frnxup_profile_media_comments;
create policy frnxup_profile_media_comments_read
on public.frnxup_profile_media_comments for select to anon,authenticated
using (exists (
  select 1 from public.profiles p
  where p.id=profile_id and p.account_status='active'
    and (p.id=auth.uid() or p.profile_visibility='public'
      or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
    and not exists (select 1 from public.user_blocks b
      where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
         or (b.blocker_id=p.id and b.blocked_id=auth.uid()))
));

-- Counts are exposed without revealing the identities of everyone who saved
-- or shared a picture. The current viewer's own save state is returned too.
create or replace function public.frnxup_profile_media_summary(
  p_profile_id uuid,
  p_media_kind text
) returns table(likes_count bigint,comments_count bigint,shares_count bigint,user_liked boolean,user_saved boolean)
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare visible_profile boolean;
begin
  if p_media_kind not in ('avatar','avatar_secondary','cover') then return; end if;
  select exists (
    select 1 from public.profiles p
    where p.id=p_profile_id and p.account_status='active'
      and (p.id=auth.uid() or p.profile_visibility='public'
        or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
      and not exists (select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=auth.uid()))
  ) into visible_profile;
  if not visible_profile then return; end if;
  return query
  select
    (select count(*) from public.frnxup_profile_media_likes l where l.profile_id=p_profile_id and l.media_kind=p_media_kind),
    (select count(*) from public.frnxup_profile_media_comments c where c.profile_id=p_profile_id and c.media_kind=p_media_kind),
    (select count(*) from public.frnxup_profile_media_shares s where s.profile_id=p_profile_id and s.media_kind=p_media_kind),
    exists(select 1 from public.frnxup_profile_media_likes l where l.profile_id=p_profile_id and l.media_kind=p_media_kind and l.user_id=auth.uid()),
    exists(select 1 from public.frnxup_profile_media_saves s where s.profile_id=p_profile_id and s.media_kind=p_media_kind and s.user_id=auth.uid());
end $$;
revoke all on function public.frnxup_profile_media_summary(uuid,text) from public;
grant execute on function public.frnxup_profile_media_summary(uuid,text) to anon,authenticated;

commit;
