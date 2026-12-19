-- Frnxup Facebook Friend Discovery
-- Stores only keyed hashes of Facebook app-scoped IDs, never raw IDs or access tokens.

create table if not exists public.frnxup_facebook_connections (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  facebook_user_hash text not null unique check (facebook_user_hash ~ '^[a-f0-9]{64}$'),
  connected_at timestamptz not null default now(),
  last_synced_at timestamptz not null default now(),
  imported_friend_count integer not null default 0 check (imported_friend_count >= 0),
  matched_friend_count integer not null default 0 check (matched_friend_count >= 0)
);

create table if not exists public.frnxup_facebook_friend_imports (
  user_id uuid not null references public.profiles(id) on delete cascade,
  facebook_friend_hash text not null check (facebook_friend_hash ~ '^[a-f0-9]{64}$'),
  matched_user_id uuid references public.profiles(id) on delete set null,
  imported_at timestamptz not null default now(),
  constraint frnxup_facebook_friend_imports_pkey primary key (user_id, facebook_friend_hash),
  constraint frnxup_facebook_friend_imports_not_self check (matched_user_id is null or matched_user_id <> user_id)
);

create index if not exists frnxup_facebook_friend_imports_owner_idx
  on public.frnxup_facebook_friend_imports(user_id, imported_at desc);
create index if not exists frnxup_facebook_friend_imports_hash_idx
  on public.frnxup_facebook_friend_imports(facebook_friend_hash);
create index if not exists frnxup_facebook_friend_imports_match_idx
  on public.frnxup_facebook_friend_imports(matched_user_id) where matched_user_id is not null;

alter table public.frnxup_facebook_connections enable row level security;
alter table public.frnxup_facebook_friend_imports enable row level security;

drop policy if exists frnxup_facebook_connections_read_own on public.frnxup_facebook_connections;
create policy frnxup_facebook_connections_read_own
  on public.frnxup_facebook_connections for select to authenticated
  using (user_id = auth.uid());

drop policy if exists frnxup_facebook_friend_imports_read_own on public.frnxup_facebook_friend_imports;
create policy frnxup_facebook_friend_imports_read_own
  on public.frnxup_facebook_friend_imports for select to authenticated
  using (user_id = auth.uid());

revoke all on public.frnxup_facebook_connections from public, anon, authenticated;
revoke all on public.frnxup_facebook_friend_imports from public, anon, authenticated;
grant select on public.frnxup_facebook_connections to authenticated;
grant select on public.frnxup_facebook_friend_imports to authenticated;
grant all on public.frnxup_facebook_connections to service_role;
grant all on public.frnxup_facebook_friend_imports to service_role;

create or replace function public.frnxup_clear_facebook_match_on_disconnect()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if tg_op = 'DELETE' then
    update public.frnxup_facebook_friend_imports
       set matched_user_id = null
     where facebook_friend_hash = old.facebook_user_hash
       and matched_user_id = old.user_id;
    return old;
  elsif old.facebook_user_hash is distinct from new.facebook_user_hash then
    update public.frnxup_facebook_friend_imports
       set matched_user_id = null
     where facebook_friend_hash = old.facebook_user_hash
       and matched_user_id = old.user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists frnxup_facebook_disconnect_clear_matches on public.frnxup_facebook_connections;
drop trigger if exists frnxup_facebook_update_clear_matches on public.frnxup_facebook_connections;
create trigger frnxup_facebook_disconnect_clear_matches
after delete on public.frnxup_facebook_connections
for each row execute function public.frnxup_clear_facebook_match_on_disconnect();
create trigger frnxup_facebook_update_clear_matches
after update of facebook_user_hash on public.frnxup_facebook_connections
for each row when (old.facebook_user_hash is distinct from new.facebook_user_hash)
execute function public.frnxup_clear_facebook_match_on_disconnect();

create or replace function public.frnxup_sync_facebook_friend_hashes(
  p_user_id uuid,
  p_facebook_user_hash text,
  p_friend_hashes text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_imported integer := 0;
  v_matched integer := 0;
  v_conflict uuid;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'This operation is available only through the secure Frnxup service';
  end if;
  if p_user_id is null or p_facebook_user_hash is null or p_facebook_user_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'The Facebook connection could not be verified';
  end if;
  if coalesce(array_length(p_friend_hashes, 1), 0) > 5000 then
    raise exception 'Too many Facebook friends were returned. Please sync again';
  end if;
  if not exists (
    select 1 from public.profiles p where p.id = p_user_id and p.account_status = 'active'
  ) then
    raise exception 'An active Frnxup account is required';
  end if;

  select c.user_id into v_conflict
    from public.frnxup_facebook_connections c
   where c.facebook_user_hash = p_facebook_user_hash
     and c.user_id <> p_user_id
   limit 1;
  if v_conflict is not null then
    raise exception 'This Facebook account is already connected to another Frnxup account. Disconnect it there before connecting it here';
  end if;

  insert into public.frnxup_facebook_connections(user_id, facebook_user_hash, connected_at, last_synced_at)
  values (p_user_id, p_facebook_user_hash, now(), now())
  on conflict (user_id) do update
    set facebook_user_hash = excluded.facebook_user_hash,
        last_synced_at = now();

  delete from public.frnxup_facebook_friend_imports where user_id = p_user_id;

  insert into public.frnxup_facebook_friend_imports(user_id, facebook_friend_hash)
  select p_user_id, h
    from (
      select distinct lower(x) as h
        from unnest(coalesce(p_friend_hashes, '{}'::text[])) as x
       where x ~ '^[a-f0-9]{64}$'
         and lower(x) <> p_facebook_user_hash
    ) clean;

  update public.frnxup_facebook_friend_imports i
     set matched_user_id = c.user_id
    from public.frnxup_facebook_connections c
   where i.user_id = p_user_id
     and c.facebook_user_hash = i.facebook_friend_hash
     and c.user_id <> p_user_id;

  select count(*)::integer into v_imported
    from public.frnxup_facebook_friend_imports i where i.user_id = p_user_id;
  select count(*)::integer into v_matched
    from public.frnxup_facebook_friend_imports i where i.user_id = p_user_id and i.matched_user_id is not null;

  update public.frnxup_facebook_connections
     set imported_friend_count = v_imported,
         matched_friend_count = v_matched,
         last_synced_at = now()
   where user_id = p_user_id;

  -- When a second member connects Facebook later, surface that match for members
  -- who had already synced their eligible friend list.
  update public.frnxup_facebook_friend_imports i
     set matched_user_id = p_user_id
   where i.facebook_friend_hash = p_facebook_user_hash
     and i.user_id <> p_user_id
     and i.matched_user_id is distinct from p_user_id;

  return jsonb_build_object('imported_count', v_imported, 'matched_count', v_matched);
end;
$$;

revoke all on function public.frnxup_sync_facebook_friend_hashes(uuid, text, text[]) from public, anon, authenticated;
grant execute on function public.frnxup_sync_facebook_friend_hashes(uuid, text, text[]) to service_role;


create or replace function public.frnxup_disconnect_facebook_friend_import(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'This operation is available only through the secure Frnxup service';
  end if;
  if p_user_id is null then
    raise exception 'A Frnxup account is required';
  end if;
  delete from public.frnxup_facebook_friend_imports where user_id = p_user_id;
  delete from public.frnxup_facebook_connections where user_id = p_user_id;
end;
$$;

revoke all on function public.frnxup_disconnect_facebook_friend_import(uuid) from public, anon, authenticated;
grant execute on function public.frnxup_disconnect_facebook_friend_import(uuid) to service_role;


-- Contact discovery is opt-in. No address-book details are stored by this feature.
create table if not exists public.frnxup_contact_discovery_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  hour_window_started_at timestamptz not null default now(),
  lookups_this_hour integer not null default 0 check (lookups_this_hour >= 0),
  last_lookup_at timestamptz
);

alter table public.frnxup_contact_discovery_preferences enable row level security;
drop policy if exists frnxup_contact_discovery_preferences_read_own on public.frnxup_contact_discovery_preferences;
create policy frnxup_contact_discovery_preferences_read_own
  on public.frnxup_contact_discovery_preferences for select to authenticated
  using (user_id = auth.uid());
revoke all on public.frnxup_contact_discovery_preferences from public, anon, authenticated;
grant select on public.frnxup_contact_discovery_preferences to authenticated;
grant all on public.frnxup_contact_discovery_preferences to service_role;

create or replace function public.frnxup_set_contact_discovery_enabled(p_enabled boolean)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare v_user_id uuid := auth.uid();
begin
  if v_user_id is null or not public.user_is_active(v_user_id) then
    raise exception 'Sign in with an active Frnxup account to change contact discovery';
  end if;
  insert into public.frnxup_contact_discovery_preferences(user_id, enabled, updated_at)
  values (v_user_id, coalesce(p_enabled, false), now())
  on conflict (user_id) do update
    set enabled = excluded.enabled, updated_at = now();
  return coalesce(p_enabled, false);
end;
$$;
revoke all on function public.frnxup_set_contact_discovery_enabled(boolean) from public, anon, authenticated;
grant execute on function public.frnxup_set_contact_discovery_enabled(boolean) to authenticated;

create or replace function public.frnxup_find_contact_matches(
  p_user_id uuid,
  p_emails text[],
  p_phones text[]
)
returns table(
  member_id uuid,
  username text,
  display_name text,
  avatar_path text,
  friend_request_policy text
)
language plpgsql
security definer
set search_path = public, auth, pg_temp
set row_security = off
as $$
declare
  v_lookup_count integer;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'This operation is available only through the secure Frnxup service';
  end if;
  if p_user_id is null or not exists (
    select 1 from public.profiles me where me.id = p_user_id and me.account_status = 'active'
  ) then
    raise exception 'An active Frnxup account is required';
  end if;
  if coalesce(array_length(p_emails, 1), 0) + coalesce(array_length(p_phones, 1), 0) > 200 then
    raise exception 'Choose fewer contacts and try again';
  end if;
  insert into public.frnxup_contact_discovery_preferences(user_id, enabled)
  values (p_user_id, false) on conflict (user_id) do nothing;
  update public.frnxup_contact_discovery_preferences
     set hour_window_started_at = case when hour_window_started_at < now() - interval '1 hour' then now() else hour_window_started_at end,
         lookups_this_hour = case when hour_window_started_at < now() - interval '1 hour' then 1 else lookups_this_hour + 1 end,
         last_lookup_at = now()
   where user_id = p_user_id
   returning lookups_this_hour into v_lookup_count;
  if v_lookup_count > 20 then
    raise exception 'Contact discovery is limited to 20 lookups per hour. Please try again later';
  end if;

  return query
  select p.id, p.username, p.display_name, p.avatar_path, p.friend_request_policy
    from auth.users u
    join public.profiles p on p.id = u.id
    join public.frnxup_contact_discovery_preferences pref on pref.user_id = p.id and pref.enabled = true
   where p.id <> p_user_id
     and p.account_status = 'active'
     and (
       (u.email_confirmed_at is not null and lower(coalesce(u.email, '')) = any(coalesce(p_emails, '{}'::text[])))
       or
       (u.phone_confirmed_at is not null and regexp_replace(coalesce(u.phone, ''), '[^0-9]', '', 'g') = any(coalesce(p_phones, '{}'::text[])))
     )
     and (
       p.profile_visibility = 'public'
       or exists (
         select 1 from public.friendships f
          where (f.user_a = p_user_id and f.user_b = p.id)
             or (f.user_b = p_user_id and f.user_a = p.id)
       )
     )
     and not exists (
       select 1 from public.user_blocks b
        where (b.blocker_id = p_user_id and b.blocked_id = p.id)
           or (b.blocker_id = p.id and b.blocked_id = p_user_id)
     )
   order by p.display_name
   limit 100;
end;
$$;

revoke all on function public.frnxup_find_contact_matches(uuid, text[], text[]) from public, anon, authenticated;
grant execute on function public.frnxup_find_contact_matches(uuid, text[], text[]) to service_role;

comment on table public.frnxup_facebook_connections is
  'Frnxup Facebook connection metadata. Stores a keyed hash only; Facebook access tokens and raw provider IDs are never persisted.';
comment on table public.frnxup_facebook_friend_imports is
  'Hashed eligible Facebook friend IDs and optional matched Frnxup profile references. Disconnect removes the importing member''s rows.';
