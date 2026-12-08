-- FRNXUP MUSIC PROVIDER HUB + UNLIMITED BANKS + 60-SECOND TRACK RULE
-- Adds provider discovery and bulk import without scraping sites or publishing unreviewed tracks.

alter table public.music_tracks
  add column if not exists license_territories text[] not null default array['UNVERIFIED']::text[],
  add column if not exists monetization_allowed boolean not null default false,
  add column if not exists music_source_id uuid,
  add column if not exists source_external_id text,
  add column if not exists source_url text,
  add column if not exists source_license_code text,
  add column if not exists source_license_url text,
  add column if not exists source_attribution text,
  add column if not exists source_terms_url text,
  add column if not exists source_metadata jsonb not null default '{}'::jsonb,
  add column if not exists source_license_reviewed_at timestamptz,
  add column if not exists source_license_reviewed_by uuid references auth.users(id) on delete set null,
  add column if not exists provider_import_batch_id uuid;

-- Preserve previously approved active tracks under their existing worldwide publishing approval.
update public.music_tracks set license_territories=array['GLOBAL']::text[]
where is_active=true and (license_territories is null or license_territories @> array['UNVERIFIED']::text[]);

-- Earlier library versions allowed up to 90 seconds. New or changed tracks are now limited to 60.
-- Existing tracks longer than 60 seconds are deactivated without deleting their records.
update public.music_tracks set is_active=false where duration_seconds > 60 and is_active=true;
alter table public.music_tracks drop constraint if exists music_tracks_duration_seconds_check;
alter table public.music_tracks drop constraint if exists music_tracks_duration_max_60_check;
alter table public.music_tracks add constraint music_tracks_duration_max_60_check
  check (duration_seconds between 1 and 60) not valid;

-- A source URL and a recorded administrator review may satisfy the evidence requirement for
-- API-imported works. Manually uploaded tracks can continue to use a private proof document.
alter table public.music_tracks drop constraint if exists music_track_active_license_check;
alter table public.music_tracks add constraint music_track_active_license_check check (
  not is_active or (
    license_status='approved'
    and nullif(trim(coalesce(license_reference,'')), '') is not null
    and license_scope @> array['live_feed','rooms','pages']::text[]
    and content_scope @> array['text','photo','video']::text[]
    and cardinality(license_territories) > 0
    and not (license_territories @> array['UNVERIFIED']::text[])
    and (
      nullif(trim(coalesce(license_proof_path,'')), '') is not null
      or (
        nullif(trim(coalesce(source_license_url,'')), '') is not null
        and source_license_reviewed_at is not null
        and source_license_reviewed_by is not null
      )
    )
  )
);

create table if not exists public.music_sources (
  id uuid primary key default gen_random_uuid(),
  source_key text not null unique,
  source_name text not null,
  website_url text not null,
  terms_url text,
  documentation_url text,
  adapter_key text not null default 'manual_import',
  integration_mode text not null default 'manual' check (integration_mode in ('api','partner_api','manual')),
  search_supported boolean not null default false,
  bulk_import_supported boolean not null default true,
  requires_api_secret boolean not null default false,
  api_secret_name text,
  requires_partner_agreement boolean not null default false,
  partner_agreement_reference text,
  search_enabled boolean not null default false,
  import_enabled boolean not null default false,
  terms_reviewed_at timestamptz,
  terms_reviewed_by uuid references auth.users(id) on delete set null,
  source_notes text,
  last_search_at timestamptz,
  last_import_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.music_sources add column if not exists partner_agreement_reference text;

alter table public.music_tracks drop constraint if exists music_tracks_music_source_id_fkey;
alter table public.music_tracks add constraint music_tracks_music_source_id_fkey
  foreign key (music_source_id) references public.music_sources(id) on delete set null;


create index if not exists music_sources_search_idx
  on public.music_sources(search_enabled, integration_mode, source_name);

create table if not exists public.music_import_batches (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.music_sources(id) on delete set null,
  source_key text not null,
  created_by uuid references auth.users(id) on delete set null,
  search_query text,
  requested_count integer not null default 0,
  imported_count integer not null default 0,
  skipped_count integer not null default 0,
  status text not null default 'complete' check (status in ('running','complete','partial','failed')),
  report jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.music_tracks
  drop constraint if exists music_tracks_provider_import_batch_fk;
alter table public.music_tracks
  add constraint music_tracks_provider_import_batch_fk
  foreign key (provider_import_batch_id) references public.music_import_batches(id) on delete set null;

-- Unlimited, named catalogue banks (collections) are independent of categories.
create table if not exists public.music_banks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  bank_type text not null default 'curated' check (bank_type in ('curated','provider','genre','mood','seasonal','regional','sound_effects')),
  cover_path text,
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.music_bank_tracks (
  bank_id uuid not null references public.music_banks(id) on delete cascade,
  track_id uuid not null references public.music_tracks(id) on delete cascade,
  sort_order integer not null default 100,
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (bank_id, track_id)
);
create index if not exists music_bank_tracks_track_idx on public.music_bank_tracks(track_id);

create table if not exists public.music_source_audit (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.music_sources(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.music_sources enable row level security;
alter table public.music_import_batches enable row level security;
alter table public.music_banks enable row level security;
alter table public.music_bank_tracks enable row level security;
alter table public.music_source_audit enable row level security;

-- Territory-aware playback: global licences are available everywhere; country-specific licences
-- are visible only where the signed-in user's saved country preference is included.
create or replace function public.frnxup_music_territory_allowed(territories text[])
returns boolean language sql stable security definer set search_path=public as $$
  select coalesce(territories @> array['GLOBAL']::text[], false)
    or exists (
      select 1 from public.frnxup_user_preferences pref
      where pref.user_id=auth.uid() and nullif(trim(coalesce(pref.country_code,'')), '') is not null
        and upper(pref.country_code)=any(coalesce(territories, array[]::text[]))
    );
$$;
revoke all on function public.frnxup_music_territory_allowed(text[]) from public;
grant execute on function public.frnxup_music_territory_allowed(text[]) to anon, authenticated;


-- Providers are visible to authenticated admins only; users see active banks but not provider credentials/configuration.
drop policy if exists music_sources_admin_all on public.music_sources;
create policy music_sources_admin_all on public.music_sources for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists music_import_batches_admin_all on public.music_import_batches;
create policy music_import_batches_admin_all on public.music_import_batches for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists music_banks_public_read on public.music_banks;
create policy music_banks_public_read on public.music_banks for select to anon, authenticated
  using (is_active or public.is_admin());
drop policy if exists music_banks_admin_manage on public.music_banks;
create policy music_banks_admin_manage on public.music_banks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists music_bank_tracks_public_read on public.music_bank_tracks;
create policy music_bank_tracks_public_read on public.music_bank_tracks for select to anon, authenticated
  using (exists(select 1 from public.music_banks b where b.id=bank_id and b.is_active)
    and exists(select 1 from public.music_tracks t where t.id=track_id and t.is_active and t.license_status='approved' and t.duration_seconds between 1 and 60
      and public.frnxup_music_territory_allowed(t.license_territories)
      and (t.license_start_at is null or t.license_start_at <= now())
      and (t.license_expires_at is null or t.license_expires_at > now())));
drop policy if exists music_bank_tracks_admin_manage on public.music_bank_tracks;
create policy music_bank_tracks_admin_manage on public.music_bank_tracks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists music_source_audit_admin_read on public.music_source_audit;
create policy music_source_audit_admin_read on public.music_source_audit for select to authenticated using (public.is_admin());
drop policy if exists music_source_audit_admin_insert on public.music_source_audit;
create policy music_source_audit_admin_insert on public.music_source_audit for insert to authenticated with check (public.is_admin());

grant select on public.music_banks, public.music_bank_tracks to anon, authenticated;
grant select, insert, update, delete on public.music_sources, public.music_import_batches, public.music_banks, public.music_bank_tracks, public.music_source_audit to authenticated;
grant select, insert, update, delete on public.music_tracks to authenticated;

-- Exactly 20 configured providers. Only official/partner APIs are marked searchable.
-- Manual/partner providers remain available for file + CSV/manifest import and direct licence management.
insert into public.music_sources
(source_key,source_name,website_url,terms_url,documentation_url,adapter_key,integration_mode,search_supported,bulk_import_supported,requires_api_secret,api_secret_name,requires_partner_agreement,search_enabled,import_enabled,source_notes)
values
('rights_foundry','The Rights Foundry','https://therightsfoundry.com/','https://docs.therightsfoundry.com/','https://docs.therightsfoundry.com/','rights_foundry','partner_api',true,true,true,'RIGHTS_FOUNDRY_API_TOKEN',true,false,false,'Paid/licensed catalog API. Signed MP3 previews; sync/export sync can incur credits. Admin must confirm the account licence covers Frnxup publishing and any monetization.'),
('free_to_use','Free To Use','https://freetouse.com/','https://freetouse.com/license','https://freetouse.com/api','free_to_use','api',true,true,false,null,true,false,false,'Official public API. API terms distinguish free and paid commercial use; verify Frnxup commercial/UGC rights before approval.'),
('freesound','Freesound','https://freesound.org/','https://freesound.org/help/terms/','https://freesound.org/docs/api/','freesound','api',true,true,true,'FREESOUND_TOKEN',false,false,false,'Official API. Check every item licence and attribution; NonCommercial/NoDerivatives/unknown items must not be auto-imported.'),
('jamendo','Jamendo','https://www.jamendo.com/','https://developer.jamendo.com/v3.0/terms','https://developer.jamendo.com/v3.0','jamendo','api',true,true,true,'JAMENDO_CLIENT_ID',true,false,false,'Official catalogue API. API access is not itself a universal social-platform synchronization licence; per-track licensing must be reviewed.'),
('openverse','Openverse','https://openverse.org/','https://api.openverse.org/v1/','https://api.openverse.org/v1/','openverse','api',true,true,false,null,false,false,false,'Openly licensed media search API. Apply per-item licence and attribution filters; API search is not a substitute for rights verification.'),
('internet_archive','Internet Archive','https://archive.org/','https://archive.org/about/terms.php','https://archive.org/developers/','internet_archive','api',true,true,false,null,false,false,false,'Metadata search API. Item rights and audio length vary; each asset requires rights and duration verification.'),
('wikimedia_commons','Wikimedia Commons','https://commons.wikimedia.org/','https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia','https://www.mediawiki.org/wiki/API:Main_page','wikimedia_commons','api',true,true,false,null,false,false,false,'MediaWiki API search. Per-file licensing, attribution and actual audio duration must be checked.'),
('ccmixter','ccMixter','https://ccmixter.org/','https://ccmixter.org/','https://ccmixter.org/','manual_import','manual',false,true,false,null,false,false,false,'Manual or authorised partner catalogue import only; preserve track-level Creative Commons licence and attribution.'),
('musopen','Musopen','https://musopen.org/','https://musopen.org/terms/','https://musopen.org/','manual_import','manual',false,true,false,null,true,false,false,'Manual or authorised partner import; recording and composition rights may differ.'),
('free_music_archive','Free Music Archive','https://freemusicarchive.org/','https://freemusicarchive.org/terms','https://freemusicarchive.org/app-developers','manual_import','manual',false,true,false,null,true,false,false,'FMA states its API is shut down and disallows forwarded user searches/HTML scraping without approval. Use permitted bulk files/manifest or approved partnership only.'),
('freepd','FreePD','https://freepd.com/','https://freepd.com/','https://freepd.com/','manual_import','manual',false,true,false,null,false,false,false,'Manual import only; preserve source and public-domain declaration for each asset.'),
('incompetech','Incompetech','https://incompetech.com/music/','https://incompetech.com/music/royalty-free/','https://incompetech.com/music/royalty-free/','manual_import','manual',false,true,false,null,false,false,false,'Manual import; follow the specific attribution or commercial licence selected for each work.'),
('audionautix','Audionautix','https://audionautix.com/','https://audionautix.com/','https://audionautix.com/','manual_import','manual',false,true,false,null,false,false,false,'Manual import; retain required attribution and confirm commercial use for the exact track.'),
('scott_buckley','Scott Buckley','https://www.scottbuckley.com.au/','https://www.scottbuckley.com.au/library/','https://www.scottbuckley.com.au/','manual_import','manual',false,true,false,null,false,false,false,'Manual import; check track licence and attribution requirements.'),
('mixkit','Mixkit','https://mixkit.co/free-stock-music/','https://mixkit.co/license/','https://mixkit.co/','manual_import','manual',false,true,false,null,false,false,false,'Manual import under the applicable Mixkit licence; do not scrape catalogue pages or bypass site download conditions.'),
('pixabay','Pixabay','https://pixabay.com/music/','https://pixabay.com/service/terms/','https://pixabay.com/service/terms/','manual_import','manual',false,true,false,null,true,false,false,'Manual import only unless a separate approved API/partner right is arranged. Check the prohibition on standalone redistribution and the permitted combined creative use.'),
('bensound','Bensound','https://www.bensound.com/','https://www.bensound.com/licensing','https://www.bensound.com/licensing','partner_import','partner_api',false,true,false,null,true,false,false,'Partner or purchased licence import; confirm the licence covers user-generated posts, hosting and Frnxup monetization.'),
('uppbeat','Uppbeat','https://uppbeat.io/','https://uppbeat.io/license','https://uppbeat.io/','partner_import','partner_api',false,true,false,null,true,false,false,'Partner/subscription import; confirm multi-user social-platform rights and attribution.'),
('purple_planet','Purple Planet Music','https://www.purple-planet.com/','https://www.purple-planet.com/','https://www.purple-planet.com/','manual_import','manual',false,true,false,null,false,false,false,'Manual import; licence conditions and attribution vary by use.'),
('opengameart','OpenGameArt','https://opengameart.org/','https://opengameart.org/content/faq','https://opengameart.org/','manual_import','manual',false,true,false,null,false,false,false,'Manual import; verify each asset licence, source attribution and any share-alike obligations.')
on conflict (source_key) do update set
 source_name=excluded.source_name, website_url=excluded.website_url,
 terms_url=excluded.terms_url, documentation_url=excluded.documentation_url,
 adapter_key=excluded.adapter_key, integration_mode=excluded.integration_mode,
 search_supported=excluded.search_supported, bulk_import_supported=excluded.bulk_import_supported,
 requires_api_secret=excluded.requires_api_secret, api_secret_name=excluded.api_secret_name,
 requires_partner_agreement=excluded.requires_partner_agreement, source_notes=excluded.source_notes,
 updated_at=now();


-- Allow signed playback for either uploaded proof documents OR a provider source licence
-- explicitly reviewed by an administrator. The bucket remains private.
drop policy if exists frnxup_music_catalogue_asset_read on storage.objects;
create policy frnxup_music_catalogue_asset_read on storage.objects for select to anon, authenticated
  using (
    bucket_id='frnxup-music' and (
      public.is_admin() or exists (
        select 1 from public.music_tracks t
        where (t.audio_path=storage.objects.name or t.cover_path=storage.objects.name)
          and t.is_active and t.license_status='approved'
          and nullif(trim(coalesce(t.license_reference,'')), '') is not null
          and t.license_scope @> array['live_feed','rooms','pages']::text[]
          and t.content_scope @> array['text','photo','video']::text[]
          and public.frnxup_music_territory_allowed(t.license_territories)
          and (
            nullif(trim(coalesce(t.license_proof_path,'')), '') is not null
            or (nullif(trim(coalesce(t.source_license_url,'')), '') is not null
              and t.source_license_reviewed_at is not null and t.source_license_reviewed_by is not null)
          )
          and (t.license_start_at is null or t.license_start_at <= now())
          and (t.license_expires_at is null or t.license_expires_at > now())
      )
    )
  );




drop policy if exists music_tracks_catalogue_read on public.music_tracks;
create policy music_tracks_catalogue_read on public.music_tracks for select to anon, authenticated
  using (public.is_admin() or (is_active and license_status='approved'
    and (license_start_at is null or license_start_at <= now())
    and (license_expires_at is null or license_expires_at > now())
    and duration_seconds between 1 and 60
    and public.frnxup_music_territory_allowed(license_territories)));

-- A few useful banks. Admins can create as many more banks and add any number of tracks.
insert into public.music_banks(name,slug,description,bank_type,sort_order,is_active)
values
 ('Frnxup Essentials','frnxup-essentials','A curated collection of short background tracks.','curated',10,true),
 ('African Sounds','african-sounds','African-inspired music and soundtracks.','regional',20,true),
 ('Sound Effects','sound-effects','Short non-musical sound effects.','sound_effects',30,true),
 ('Seasonal & Celebrations','seasonal-celebrations','Music for holidays, birthdays and celebrations.','seasonal',40,true)
on conflict (slug) do nothing;

create or replace function public.frnxup_deactivate_expired_music_tracks()
returns integer language plpgsql security definer set search_path=public as $$
declare changed integer;
begin
  update public.music_tracks set is_active=false
  where is_active=true and license_expires_at is not null and license_expires_at <= now();
  get diagnostics changed = row_count;
  return changed;
end;
$$;
revoke all on function public.frnxup_deactivate_expired_music_tracks() from public, anon;
grant execute on function public.frnxup_deactivate_expired_music_tracks() to authenticated;

-- Admin-only aggregate analytics for the most played catalogue tracks.
create or replace function public.frnxup_music_top_tracks(p_since timestamptz default now() - interval '7 days', p_limit integer default 10)
returns table(track_id uuid, title text, artist text, play_count bigint)
language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required.'; end if;
  return query
    select t.id, t.title, t.artist, count(e.id)::bigint
    from public.music_play_events e
    join public.music_tracks t on t.id=e.track_id
    where e.played_at >= coalesce(p_since, now() - interval '7 days')
    group by t.id, t.title, t.artist
    order by count(e.id) desc, t.title asc
    limit greatest(1, least(coalesce(p_limit,10),50));
end;
$$;
revoke all on function public.frnxup_music_top_tracks(timestamptz, integer) from public, anon;
grant execute on function public.frnxup_music_top_tracks(timestamptz, integer) to authenticated;

-- Automatically deactivate expired catalogue licences when pg_cron is available.
do $$
begin
  if exists (select 1 from pg_extension where extname='pg_cron') then
    begin
      perform cron.unschedule('frnxup-music-expiry');
    exception when others then null;
    end;
    perform cron.schedule('frnxup-music-expiry', '17 * * * *',
      'select public.frnxup_deactivate_expired_music_tracks();');
  end if;
exception when others then
  -- The expiry check is also enforced by the user-facing catalogue query if pg_cron is unavailable.
  null;
end;
$$;
