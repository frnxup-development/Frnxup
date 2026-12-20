-- Frnxup profile media upgrade: second avatar, profile-photo likes/comments,
-- and storage access for the additional image.

alter table public.profiles
  add column if not exists avatar_secondary_path text;

-- Public profile reads are column-granted, so explicitly include the new path.
revoke select on public.profiles from anon;
grant select (id,username,display_name,bio,avatar_path,avatar_secondary_path,cover_path,profile_visibility,account_status,is_verified,created_at)
  on public.profiles to anon;
grant update (avatar_secondary_path) on public.profiles to authenticated;

drop policy if exists frnxup_media_read_secondary_avatar on storage.objects;
create policy frnxup_media_read_secondary_avatar
on storage.objects for select to anon, authenticated
using (
  bucket_id='frnxup-media'
  and exists (
    select 1
    from public.profiles p
    where p.avatar_secondary_path=name
      and p.account_status='active'
      and (
        p.id=auth.uid()
        or p.profile_visibility='public'
        or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id))
      )
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=auth.uid())
      )
  )
);

create table if not exists public.frnxup_profile_media_likes (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  media_kind text not null check (media_kind in ('avatar','avatar_secondary','cover')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(profile_id,media_kind,user_id)
);
create index if not exists frnxup_profile_media_likes_count_idx
  on public.frnxup_profile_media_likes(profile_id,media_kind);

create table if not exists public.frnxup_profile_media_comments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  media_kind text not null check (media_kind in ('avatar','avatar_secondary','cover')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists frnxup_profile_media_comments_thread_idx
  on public.frnxup_profile_media_comments(profile_id,media_kind,created_at desc);

alter table public.frnxup_profile_media_likes enable row level security;
alter table public.frnxup_profile_media_comments enable row level security;

drop policy if exists frnxup_profile_media_likes_read on public.frnxup_profile_media_likes;
create policy frnxup_profile_media_likes_read
on public.frnxup_profile_media_likes for select to anon,authenticated
using (exists (select 1 from public.profiles p where p.id=profile_id));

drop policy if exists frnxup_profile_media_likes_insert on public.frnxup_profile_media_likes;
create policy frnxup_profile_media_likes_insert
on public.frnxup_profile_media_likes for insert to authenticated
with check (
  user_id=auth.uid()
  and public.user_is_active(auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id=profile_id and p.account_status='active'
      and (p.id=auth.uid() or p.profile_visibility='public'
        or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=auth.uid())
      )
  )
);

drop policy if exists frnxup_profile_media_likes_delete on public.frnxup_profile_media_likes;
create policy frnxup_profile_media_likes_delete
on public.frnxup_profile_media_likes for delete to authenticated
using (user_id=auth.uid());

drop policy if exists frnxup_profile_media_comments_read on public.frnxup_profile_media_comments;
create policy frnxup_profile_media_comments_read
on public.frnxup_profile_media_comments for select to anon,authenticated
using (exists (select 1 from public.profiles p where p.id=profile_id));

drop policy if exists frnxup_profile_media_comments_insert on public.frnxup_profile_media_comments;
create policy frnxup_profile_media_comments_insert
on public.frnxup_profile_media_comments for insert to authenticated
with check (
  user_id=auth.uid()
  and public.user_is_active(auth.uid())
  and char_length(trim(body)) between 1 and 2000
  and exists (
    select 1 from public.profiles p
    where p.id=profile_id and p.account_status='active'
      and (p.id=auth.uid() or p.profile_visibility='public'
        or (p.profile_visibility='friends' and public.are_friends(auth.uid(),p.id)))
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id=auth.uid() and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=auth.uid())
      )
  )
);

drop policy if exists frnxup_profile_media_comments_delete on public.frnxup_profile_media_comments;
create policy frnxup_profile_media_comments_delete
on public.frnxup_profile_media_comments for delete to authenticated
using (user_id=auth.uid() or profile_id=auth.uid() or public.is_admin());

grant select on public.frnxup_profile_media_likes, public.frnxup_profile_media_comments to anon,authenticated;
grant insert,delete on public.frnxup_profile_media_likes to authenticated;
grant insert,delete on public.frnxup_profile_media_comments to authenticated;
