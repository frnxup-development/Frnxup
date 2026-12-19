-- FRNXUP: country preferences for national celebration targeting.
-- Existing members choose their own country in Edit Profile; new signups
-- provide ISO-3166 alpha-2 country metadata during account creation.
-- No existing account is assigned a country automatically.

create or replace function public.frnxup_bootstrap_member_preferences()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_country_code text;
  v_country_name text;
begin
  select
    upper(nullif(trim(u.raw_user_meta_data->>'country_code'), '')),
    nullif(trim(u.raw_user_meta_data->>'country_name'), '')
  into v_country_code, v_country_name
  from auth.users u
  where u.id = new.id;

  if v_country_code !~ '^[A-Z]{2}$' then
    v_country_code := null;
  end if;

  insert into public.profile_details(profile_id)
  values (new.id)
  on conflict (profile_id) do nothing;

  insert into public.frnxup_user_preferences(user_id, country_code)
  values (new.id, v_country_code)
  on conflict (user_id) do nothing;

  insert into public.frnxup_private_birthday(user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  -- Keep the human-readable country private in the location record as well.
  if v_country_name is not null and v_country_code is not null then
    insert into public.profile_locations as existing_location(profile_id, country, location_visibility, updated_at)
    values (new.id, v_country_name, 'private', now())
    on conflict (profile_id) do update
      set country = coalesce(existing_location.country, excluded.country),
          updated_at = now();
  end if;

  return new;
end;
$$;

-- Ensure the existing profile trigger continues to call the enhanced function.
drop trigger if exists frnxup_bootstrap_member_preferences on public.profiles;
create trigger frnxup_bootstrap_member_preferences
after insert on public.profiles
for each row execute function public.frnxup_bootstrap_member_preferences();
