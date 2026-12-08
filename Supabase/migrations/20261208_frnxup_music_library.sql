-- FRNXUP MUSIC LIBRARY
-- Licensed catalogue only. Tracks are not visible to members until an administrator
-- confirms the necessary rights and activates the track.

create table if not exists public.music_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 100,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.music_categories(id) on delete set null,
  title text not null,
  artist text not null,
  cover_path text,
  audio_path text not null,
  duration_seconds integer not null check (duration_seconds between 1 and 90),
  license_status text not null default 'pending' check (license_status in ('pending','approved','rejected','revoked')),
  licensee text,
  license_reference text,
  license_proof_path text,
  license_scope text[] not null default array['live_feed','rooms','pages']::text[],
  content_scope text[] not null default array['text','photo','video']::text[],
  license_start_at timestamptz,
  license_expires_at timestamptz,
  is_featured boolean not null default false,
  is_active boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint music_track_active_license_check check (
    not is_active or (
      license_status = 'approved'
      and nullif(trim(coalesce(license_reference,'')), '') is not null
      and license_scope @> array['live_feed','rooms','pages']::text[]
      and content_scope @> array['text','photo','video']::text[]
      and nullif(trim(coalesce(license_proof_path,'')), '') is not null
    )
  )
);

-- Reassert the licence-evidence activation check on reruns/upgrades.
alter table public.music_tracks drop constraint if exists music_track_active_license_check;
alter table public.music_tracks add constraint music_track_active_license_check check (
  not is_active or (
    license_status='approved'
    and nullif(trim(coalesce(license_reference,'')), '') is not null
    and license_scope @> array['live_feed','rooms','pages']::text[]
    and content_scope @> array['text','photo','video']::text[]
    and nullif(trim(coalesce(license_proof_path,'')), '') is not null
  )
);

create index if not exists music_tracks_active_category_idx
  on public.music_tracks(is_active, category_id, is_featured desc, created_at desc);

create or replace function public.frnxup_enforce_music_track_license_dates()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.is_active then
    if new.license_start_at is not null and new.license_start_at > now() then
      raise exception 'This music licence is not active yet.';
    end if;
    if new.license_expires_at is not null and new.license_expires_at <= now() then
      raise exception 'This music licence has expired.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists trg_frnxup_music_track_license_dates on public.music_tracks;
create trigger trg_frnxup_music_track_license_dates before insert or update on public.music_tracks
for each row execute function public.frnxup_enforce_music_track_license_dates();

create table if not exists public.post_music (
  post_id uuid primary key references public.posts(id) on delete cascade,
  track_id uuid not null references public.music_tracks(id) on delete restrict,
  added_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists post_music_track_idx on public.post_music(track_id);

create table if not exists public.room_message_music (
  room_message_id uuid primary key references public.room_messages(id) on delete cascade,
  track_id uuid not null references public.music_tracks(id) on delete restrict,
  added_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists room_message_music_track_idx on public.room_message_music(track_id);

create table if not exists public.music_play_events (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.music_tracks(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  played_at timestamptz not null default now()
);
create index if not exists music_play_events_track_time_idx on public.music_play_events(track_id,played_at desc);
alter table public.music_play_events enable row level security;
drop policy if exists music_play_events_insert_own on public.music_play_events;
create policy music_play_events_insert_own on public.music_play_events for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.music_tracks t where t.id=track_id and t.is_active and t.license_status='approved' and (t.license_start_at is null or t.license_start_at <= now()) and (t.license_expires_at is null or t.license_expires_at > now())));
drop policy if exists music_play_events_admin_read on public.music_play_events;
create policy music_play_events_admin_read on public.music_play_events for select to authenticated using(public.is_admin());

alter table public.music_categories enable row level security;
alter table public.music_tracks enable row level security;
alter table public.post_music enable row level security;
alter table public.room_message_music enable row level security;

drop policy if exists music_categories_public_read on public.music_categories;
create policy music_categories_public_read on public.music_categories
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists music_categories_admin_manage on public.music_categories;
create policy music_categories_admin_manage on public.music_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists music_tracks_catalogue_read on public.music_tracks;
create policy music_tracks_catalogue_read on public.music_tracks
  for select to anon, authenticated using (
    public.is_admin() or (
      is_active and license_status='approved'
      and (license_start_at is null or license_start_at <= now())
      and (license_expires_at is null or license_expires_at > now())
    )
  );
drop policy if exists music_tracks_admin_manage on public.music_tracks;
create policy music_tracks_admin_manage on public.music_tracks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Post visibility and Room membership are inherited from the parent row's RLS policy.
drop policy if exists post_music_visible_with_post on public.post_music;
create policy post_music_visible_with_post on public.post_music
  for select to anon, authenticated using (exists(select 1 from public.posts p where p.id=post_id));
drop policy if exists post_music_insert_owner on public.post_music;
create policy post_music_insert_owner on public.post_music
  for insert to authenticated with check (
    added_by=auth.uid()
    and exists(select 1 from public.posts p where p.id=post_id and p.user_id=auth.uid())
    and exists(select 1 from public.music_tracks t where t.id=track_id and t.is_active and t.license_status='approved'
      and (t.license_start_at is null or t.license_start_at <= now())
      and (t.license_expires_at is null or t.license_expires_at > now())
      and t.license_scope @> array['live_feed','rooms','pages']::text[]
      and t.content_scope @> array['text','photo','video']::text[])
  );
drop policy if exists post_music_delete_owner on public.post_music;
create policy post_music_delete_owner on public.post_music
  for delete to authenticated using (exists(select 1 from public.posts p where p.id=post_id and p.user_id=auth.uid()) or public.is_admin());

-- A Room soundtrack is readable only to users who can read its parent Room message.
drop policy if exists room_message_music_visible_with_message on public.room_message_music;
create policy room_message_music_visible_with_message on public.room_message_music
  for select to authenticated using (exists(select 1 from public.room_messages rm where rm.id=room_message_id));
drop policy if exists room_message_music_insert_owner on public.room_message_music;
create policy room_message_music_insert_owner on public.room_message_music
  for insert to authenticated with check (
    added_by=auth.uid()
    and exists(select 1 from public.room_messages rm where rm.id=room_message_id and rm.user_id=auth.uid() and public.is_room_member(rm.room_id))
    and exists(select 1 from public.music_tracks t where t.id=track_id and t.is_active and t.license_status='approved'
      and (t.license_start_at is null or t.license_start_at <= now())
      and (t.license_expires_at is null or t.license_expires_at > now())
      and t.license_scope @> array['live_feed','rooms','pages']::text[]
      and t.content_scope @> array['text','photo','video']::text[])
  );
drop policy if exists room_message_music_delete_owner on public.room_message_music;
create policy room_message_music_delete_owner on public.room_message_music
  for delete to authenticated using (exists(select 1 from public.room_messages rm where rm.id=room_message_id and rm.user_id=auth.uid()) or public.is_admin());

grant select on public.music_categories, public.music_tracks, public.post_music to anon, authenticated;
grant select, insert, delete on public.room_message_music to authenticated;
grant insert on public.music_play_events to authenticated;
grant select on public.music_play_events to authenticated;
grant insert, delete on public.post_music to authenticated;
grant insert, update, delete on public.music_categories, public.music_tracks to authenticated;

-- Public catalogue audio/artwork is available only after a track has passed the
-- licensing workflow. The private proof bucket is administrator-only.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('frnxup-music','frnxup-music',false,31457280,array['audio/mpeg','audio/mp3','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm','audio/flac','audio/x-m4a','audio/m4a','image/jpeg','image/png','image/webp'))
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('frnxup-music-licenses','frnxup-music-licenses',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists frnxup_music_admin_upload on storage.objects;
create policy frnxup_music_admin_upload on storage.objects for insert to authenticated
  with check (bucket_id='frnxup-music' and public.is_admin());
drop policy if exists frnxup_music_catalogue_asset_read on storage.objects;
create policy frnxup_music_catalogue_asset_read on storage.objects for select to anon, authenticated
  using (
    bucket_id='frnxup-music' and (
      public.is_admin() or exists (
        select 1 from public.music_tracks t
        where (t.audio_path=storage.objects.name or t.cover_path=storage.objects.name)
          and t.is_active and t.license_status='approved'
          and nullif(trim(coalesce(t.license_reference,'')), '') is not null
          and nullif(trim(coalesce(t.license_proof_path,'')), '') is not null
          and (t.license_start_at is null or t.license_start_at <= now())
          and (t.license_expires_at is null or t.license_expires_at > now())
      )
    )
  );
drop policy if exists frnxup_music_admin_update on storage.objects;
create policy frnxup_music_admin_update on storage.objects for update to authenticated
  using (bucket_id='frnxup-music' and public.is_admin()) with check (bucket_id='frnxup-music' and public.is_admin());
drop policy if exists frnxup_music_admin_delete on storage.objects;
create policy frnxup_music_admin_delete on storage.objects for delete to authenticated
  using (bucket_id='frnxup-music' and public.is_admin());

drop policy if exists frnxup_music_license_admin_select on storage.objects;
create policy frnxup_music_license_admin_select on storage.objects for select to authenticated
  using (bucket_id='frnxup-music-licenses' and public.is_admin());
drop policy if exists frnxup_music_license_admin_insert on storage.objects;
create policy frnxup_music_license_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id='frnxup-music-licenses' and public.is_admin());
drop policy if exists frnxup_music_license_admin_delete on storage.objects;
create policy frnxup_music_license_admin_delete on storage.objects for delete to authenticated
  using (bucket_id='frnxup-music-licenses' and public.is_admin());

insert into public.music_categories(name,slug,sort_order) values
 ('Christmas','christmas',10),('Birthday','birthday',20),('Date night','date-night',30),
 ('Family','family',40),('Worship','worship',50),('Love','love',60),
 ('Celebration','celebration',70),('Gospel','gospel',80),('Afrobeats','afrobeats',90),
 ('Inspiration','inspiration',100),('Trending','trending',110)
on conflict (slug) do nothing;
