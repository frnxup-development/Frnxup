-- Frnxup Story Creator upgrades
-- Run after the existing Frnxup Pages and Frnxup Music Library migrations.
-- Adds story background presets/photo backgrounds, music attachment and Page audience rules.

begin;

-- Personal stories: 20 selectable backgrounds, optional photo background, music and private audience.
alter table public.statuses
  add column if not exists background_color text,
  add column if not exists background_photo boolean not null default false,
  add column if not exists music_track_id uuid;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.statuses'::regclass
      and conname = 'statuses_music_track_id_fkey'
  ) then
    alter table public.statuses
      add constraint statuses_music_track_id_fkey
      foreign key (music_track_id) references public.music_tracks(id) on delete set null;
  end if;
end $$;

alter table public.statuses drop constraint if exists statuses_visibility_check;
alter table public.statuses
  add constraint statuses_visibility_check check (visibility in ('public','friends','private'));

alter table public.statuses drop constraint if exists statuses_background_photo_check;
alter table public.statuses
  add constraint statuses_background_photo_check check (not background_photo or (media_path is not null and media_type = 'image'));

create index if not exists statuses_music_track_idx on public.statuses(music_track_id)
  where music_track_id is not null;

-- Page stories may be text-only, photo-background text stories or media stories.
alter table public.frnxup_page_stories
  alter column media_path drop not null,
  alter column media_type drop not null,
  add column if not exists visibility text not null default 'public',
  add column if not exists background_color text,
  add column if not exists background_photo boolean not null default false,
  add column if not exists music_track_id uuid;

alter table public.frnxup_page_stories drop constraint if exists frnxup_page_stories_caption_check;
alter table public.frnxup_page_stories
  add constraint frnxup_page_stories_caption_check check (char_length(caption) <= 700);

alter table public.frnxup_page_stories drop constraint if exists frnxup_page_stories_visibility_check;
alter table public.frnxup_page_stories
  add constraint frnxup_page_stories_visibility_check check (visibility in ('public','friends','private'));

alter table public.frnxup_page_stories drop constraint if exists frnxup_page_stories_media_pair_check;
alter table public.frnxup_page_stories
  add constraint frnxup_page_stories_media_pair_check check (
    (media_path is null and media_type is null) or
    (media_path is not null and media_type in ('image','video'))
  );

alter table public.frnxup_page_stories drop constraint if exists frnxup_page_stories_background_photo_check;
alter table public.frnxup_page_stories
  add constraint frnxup_page_stories_background_photo_check check (
    not background_photo or (media_path is not null and media_type = 'image')
  );

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.frnxup_page_stories'::regclass
      and conname = 'frnxup_page_stories_music_track_id_fkey'
  ) then
    alter table public.frnxup_page_stories
      add constraint frnxup_page_stories_music_track_id_fkey
      foreign key (music_track_id) references public.music_tracks(id) on delete set null;
  end if;
end $$;

create index if not exists frnxup_page_stories_music_track_idx
  on public.frnxup_page_stories(music_track_id) where music_track_id is not null;

-- Page story visibility: public stories on public Pages, friends-only stories for followers,
-- and private stories for the Page owner only.
drop policy if exists frnxup_page_stories_read on public.frnxup_page_stories;
create policy frnxup_page_stories_read on public.frnxup_page_stories
  for select to anon, authenticated
  using (
    expires_at > now()
    and exists (
      select 1
      from public.frnxup_pages p
      where p.id = page_id
        and p.status = 'active'
        and (
          p.owner_user_id = auth.uid()
          or (
            p.visibility_mode = 'public'
            and (
              visibility = 'public'
              or (
                visibility = 'friends'
                and public.frnxup_is_page_follower(p.id)
              )
            )
          )
        )
    )
  );

-- Keep Page story media private unless the story's audience permits access.
drop policy if exists frnxup_page_extra_media_read on storage.objects;
create policy frnxup_page_extra_media_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'frnxup-media'
    and (
      exists (
        select 1
        from public.frnxup_page_highlights h
        join public.frnxup_pages p on p.id = h.page_id
        where h.media_path = name
          and p.status = 'active'
          and (p.visibility_mode = 'public' or p.owner_user_id = auth.uid())
      )
      or exists (
        select 1
        from public.frnxup_page_stories s
        join public.frnxup_pages p on p.id = s.page_id
        where s.media_path = name
          and s.expires_at > now()
          and p.status = 'active'
          and (
            s.owner_user_id = auth.uid()
            or (
              p.visibility_mode = 'public'
              and (
                s.visibility = 'public'
                or (s.visibility = 'friends' and public.frnxup_is_page_follower(p.id))
              )
            )
          )
      )
    )
  );

commit;
