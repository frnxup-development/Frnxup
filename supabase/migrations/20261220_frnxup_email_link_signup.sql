-- Frnxup temporary email-link signup mode.
-- Run after the 20261213 secure signup and static location catalogue migrations.
-- The OTP Edge Functions and OTP pepper remain available for a later reactivation.

create or replace function public.frnxup_require_verified_email_and_terms()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_challenge_id uuid;
  v_challenge public.frnxup_secure_signup_challenges%rowtype;
  v_terms_version text;
  v_terms_required boolean;
  v_terms_checksum text;
  v_country text;
  v_state_code text;
  v_lga_code text;
  v_town_code text;
  v_found boolean;
  v_registration_enabled boolean;
  v_maintenance_mode boolean;
begin
  if coalesce(new.raw_app_meta_data->>'provider', 'email') in ('email', '') then
    if new.email_confirmed_at is not null then
      raise exception 'Email confirmation must be enabled in Supabase before Frnxup registration can continue.';
    end if;
    if m->>'frnxup_signup_flow' is distinct from 'member_signup_v2'
       or m->>'frnxup_email_verification_method' is distinct from 'supabase_email_link' then
      raise exception 'Please create your account through the Frnxup email-link registration page.';
    end if;
    begin
      v_challenge_id := (m->>'registration_challenge_id')::uuid;
    exception when others then
      raise exception 'Your registration request is missing. Start registration again.';
    end;

    select * into v_challenge
    from public.frnxup_secure_signup_challenges
    where id = v_challenge_id
      and lower(email) = lower(coalesce(new.email, ''))
      and username = m->>'username'
      and email_code_hash = 'supabase-email-link-v1'
      and verified_at is null
      and consumed_at is null
      and expires_at > now()
    for update;
    if not found then
      raise exception 'Your registration request has expired or was already used. Start again.';
    end if;

    -- Metadata is client-supplied, so compare every identity/location field with the
    -- server-created challenge before permitting the Auth user row to be inserted.
    if m->>'username' is distinct from v_challenge.username
       or m->>'first_name' is distinct from v_challenge.registration_data->>'first_name'
       or m->>'surname' is distinct from v_challenge.registration_data->>'surname'
       or coalesce(m->>'other_name', '') is distinct from coalesce(v_challenge.registration_data->>'other_name', '')
       or m->>'birth_date' is distinct from v_challenge.registration_data->>'birth_date'
       or m->>'country_code' is distinct from v_challenge.registration_data->>'country_code'
       or m->>'country_name' is distinct from v_challenge.registration_data->>'country_name'
       or m->>'state' is distinct from v_challenge.registration_data->>'state'
       or m->>'local_government_area' is distinct from v_challenge.registration_data->>'local_government_area'
       or m->>'town' is distinct from v_challenge.registration_data->>'town'
       or coalesce(m->>'street', '') is distinct from coalesce(v_challenge.registration_data->>'street', '')
       or coalesce(m->>'address_formatted', '') is distinct from coalesce(v_challenge.registration_data->>'address_formatted', '')
       or m->>'location_provider' is distinct from v_challenge.registration_data->>'location_provider'
       or m->>'location_place_id' is distinct from v_challenge.registration_data->>'location_place_id'
       or m->>'state_code' is distinct from v_challenge.registration_data->>'state_code'
       or m->>'local_government_code' is distinct from v_challenge.registration_data->>'local_government_code'
       or m->>'town_code' is distinct from v_challenge.registration_data->>'town_code'
       or coalesce(m->>'contact_phone', '') is distinct from coalesce(v_challenge.registration_data->>'contact_phone', '')
       or coalesce((m->>'terms_accepted')::boolean, false) is distinct from true
       or m->>'terms_version' is distinct from v_challenge.registration_data->>'terms_version'
       or m->>'terms_checksum' is distinct from v_challenge.registration_data->>'terms_checksum' then
      raise exception 'Your registration details changed after validation. Start registration again.';
    end if;

    select coalesce((value #>> '{}')::boolean, true) into v_registration_enabled
    from public.site_settings where key = 'registration_enabled';
    select coalesce((value #>> '{}')::boolean, false) into v_maintenance_mode
    from public.site_settings where key = 'maintenance_mode';
    if coalesce(v_registration_enabled, true) = false or coalesce(v_maintenance_mode, false) = true then
      raise exception 'New Frnxup registrations are temporarily unavailable.';
    end if;

    select coalesce(value #>> '{}', '2026-12-13-v1') into v_terms_version
    from public.site_settings where key = 'member_terms_current_version';
    select coalesce((value #>> '{}')::boolean, true) into v_terms_required
    from public.site_settings where key = 'member_terms_required';
    if coalesce((m->>'terms_accepted')::boolean, false) = false then
      raise exception 'You must accept the Frnxup Terms and Conditions before creating an account.';
    end if;
    if v_terms_required and coalesce(m->>'terms_version', '') <> coalesce(v_terms_version, '2026-12-13-v1') then
      raise exception 'The Frnxup Terms and Conditions have been updated. Review and accept the current version.';
    end if;
    select coalesce(value #>> '{}', '') into v_terms_checksum
    from public.site_settings where key = 'member_terms_checksum';
    if coalesce(m->>'terms_checksum', '') <> coalesce(v_challenge.registration_data->>'terms_checksum', '')
       or (v_terms_checksum <> '' and coalesce(m->>'terms_checksum', '') <> v_terms_checksum) then
      raise exception 'The legal document version could not be confirmed. Reload signup and accept the current Terms.';
    end if;

    v_country := upper(coalesce(m->>'country_code', ''));
    v_state_code := coalesce(m->>'state_code', '');
    v_lga_code := coalesce(m->>'local_government_code', '');
    v_town_code := coalesce(m->>'town_code', '');
    if v_country !~ '^[A-Z]{2}$' or coalesce(m->>'country_name', '') = '' then
      raise exception 'Choose a valid country.';
    end if;
    if coalesce(m->>'location_provider', '') <> 'frnxup-static-v1'
       or coalesce(m->>'location_verified', 'false') <> 'true'
       or coalesce(m->>'location_place_id', '') = '' then
      raise exception 'Choose your location from Frnxup built-in dropdowns.';
    end if;
    if v_state_code = '' or v_lga_code = '' or v_town_code = '' then
      raise exception 'Choose your state/region, district and town/city.';
    end if;

    select exists(
      select 1 from public.frnxup_location_catalog
      where country_code = v_country and level = 'country' and parent_code = 'WORLD' and item_code = v_country
    ) into v_found;
    if not v_found then raise exception 'The selected country is not in Frnxup location catalogue.'; end if;
    if v_state_code <> 'OTHER' then
      select exists(select 1 from public.frnxup_location_catalog where country_code=v_country and level='state' and parent_code=v_country and item_code=v_state_code) into v_found;
      if not v_found then raise exception 'The selected state/region is not in the Frnxup location catalogue.'; end if;
    end if;
    if v_lga_code <> 'OTHER' then
      select exists(select 1 from public.frnxup_location_catalog where country_code=v_country and level='district' and parent_code=v_state_code and item_code=v_lga_code) into v_found;
      if not v_found then raise exception 'The selected district is not in the Frnxup location catalogue.'; end if;
    end if;
    if v_town_code <> 'OTHER' then
      select exists(select 1 from public.frnxup_location_catalog where country_code=v_country and level='city' and parent_code in (v_state_code, v_country) and item_code=v_town_code) into v_found;
      if not v_found then raise exception 'The selected town/city is not in the Frnxup location catalogue.'; end if;
    end if;
    if coalesce(trim(m->>'state'), '') = '' or coalesce(trim(m->>'local_government_area'), '') = '' or coalesce(trim(m->>'town'), '') = '' then
      raise exception 'State/region, district/local government and town/city are required.';
    end if;
    if coalesce(trim(m->>'first_name'), '') = '' or coalesce(trim(m->>'surname'), '') = '' then
      raise exception 'First name and surname are required.';
    end if;
    if coalesce(trim(m->>'birth_date'), '') = '' then raise exception 'Date of birth is required.'; end if;

    -- Consume the pending request in the same transaction as auth.users insertion.
    update public.frnxup_secure_signup_challenges
    set consumed_at = now()
    where id = v_challenge.id and consumed_at is null;
    if not found then raise exception 'Your registration request was already used. Start again.'; end if;

    -- The server, not the browser, supplies the legal acceptance timestamp.
    new.raw_user_meta_data := m || jsonb_build_object(
      'terms_accepted_at', v_challenge.created_at,
      'frnxup_email_verification_method', 'supabase_email_link'
    );
  end if;
  return new;
end;
$$;
revoke all on function public.frnxup_require_verified_email_and_terms() from public, anon, authenticated;
drop trigger if exists a_frnxup_require_verified_email_and_terms on auth.users;
create trigger a_frnxup_require_verified_email_and_terms
before insert on auth.users
for each row execute function public.frnxup_require_verified_email_and_terms();

-- Auth creates an unconfirmed user row before the link is clicked. Keep the associated
-- default-public profile hidden until confirmation succeeds. The z-prefix orders this
-- AFTER the existing on_auth_user_created_frnxup profile-creation trigger.
create or replace function public.frnxup_hold_unconfirmed_email_link_profile()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if new.email is not null
     and new.email_confirmed_at is null
     and new.raw_user_meta_data->>'frnxup_email_verification_method' = 'supabase_email_link'
     and new.raw_user_meta_data->>'frnxup_signup_flow' = 'member_signup_v2' then
    update public.profiles
    set profile_visibility = 'private'
    where id = new.id;
  end if;
  return new;
end;
$$;
revoke all on function public.frnxup_hold_unconfirmed_email_link_profile() from public, anon, authenticated;
drop trigger if exists z_frnxup_hold_unconfirmed_email_link_profile on auth.users;
create trigger z_frnxup_hold_unconfirmed_email_link_profile
after insert on auth.users
for each row execute function public.frnxup_hold_unconfirmed_email_link_profile();

-- Record when Supabase confirms the email link. This never grants access by itself;
-- Supabase Auth controls login eligibility using auth.users.email_confirmed_at.
create or replace function public.frnxup_mark_email_link_signup_verified()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare v_challenge_id uuid;
begin
  if new.email_confirmed_at is not null
     and (old.email_confirmed_at is null or old.email is distinct from new.email) then
    begin v_challenge_id := (new.raw_user_meta_data->>'registration_challenge_id')::uuid;
    exception when others then v_challenge_id := null; end;
    if v_challenge_id is not null then
      update public.frnxup_secure_signup_challenges
      set verified_at = coalesce(verified_at, new.email_confirmed_at)
      where id = v_challenge_id
        and lower(email) = lower(coalesce(new.email, ''))
        and consumed_at is not null
        and email_code_hash = 'supabase-email-link-v1';
      if found then
        -- The member could not sign in before this point, so restoring the site's
        -- normal new-profile default is safe; do not overwrite a non-private setting.
        update public.profiles
        set profile_visibility = 'public'
        where id = new.id and profile_visibility = 'private';
      end if;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.frnxup_mark_email_link_signup_verified() from public, anon, authenticated;
drop trigger if exists frnxup_mark_email_link_signup_verified on auth.users;
create trigger frnxup_mark_email_link_signup_verified
after update of email_confirmed_at on auth.users
for each row execute function public.frnxup_mark_email_link_signup_verified();

-- New-member onboarding is audited as email-link signup, not OTP signup.
create or replace function public.frnxup_initialize_new_member_onboarding()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare m jsonb; v_user auth.users%rowtype; v_terms text; v_accepted timestamptz; v_checksum text; v_country text; v_photo boolean; v_welcome boolean;
begin
  select * into v_user from auth.users where id=new.id;
  m:=coalesce(v_user.raw_user_meta_data,'{}'::jsonb);
  if coalesce(m->>'frnxup_signup_flow','')<>'member_signup_v2' then return new; end if;
  v_terms:=coalesce(m->>'terms_version','2026-12-13-v1');
  begin v_accepted:=nullif(m->>'terms_accepted_at','')::timestamptz; exception when others then v_accepted:=now(); end;
  v_checksum:=coalesce(m->>'terms_checksum','');
  v_country:=upper(coalesce(m->>'country_code',''));
  insert into public.frnxup_terms_acceptances(user_id,terms_version,accepted_at,terms_checksum,country_code,signup_method)
  values(new.id,v_terms,coalesce(v_accepted,now()),v_checksum,v_country,'email_link')
  on conflict(user_id,terms_version) do nothing;
  select coalesce((value #>> '{}')::boolean,true) into v_photo from public.site_settings where key='member_profile_photo_onboarding_enabled';
  select coalesce((value #>> '{}')::boolean,true) into v_welcome from public.site_settings where key='member_welcome_enabled';
  insert into public.frnxup_member_onboarding(user_id,profile_photo_skipped,welcome_seen,completed_at,updated_at)
  values(new.id,not coalesce(v_photo,true),not coalesce(v_welcome,true),case when not coalesce(v_photo,true) and not coalesce(v_welcome,true) then now() else null end,now())
  on conflict(user_id) do nothing;
  return new;
end $$;
revoke all on function public.frnxup_initialize_new_member_onboarding() from public,anon,authenticated;
drop trigger if exists zz_frnxup_initialize_new_member_onboarding on public.profiles;
create trigger zz_frnxup_initialize_new_member_onboarding
after insert on public.profiles
for each row execute function public.frnxup_initialize_new_member_onboarding();

comment on table public.frnxup_secure_signup_challenges is
  'Private short-lived Frnxup signup requests. Email-link challenges use the supabase-email-link-v1 marker; legacy OTP columns remain for future OTP reactivation. Passwords are never stored.';
