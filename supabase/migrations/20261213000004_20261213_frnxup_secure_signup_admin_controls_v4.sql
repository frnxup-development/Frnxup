-- Ensure the secure signup Edge Functions can check Auth identities without exposing auth.users.
create or replace function public.frnxup_signup_identity_exists(p_email text, p_phone text)
returns boolean
language sql
security definer
set search_path = auth, pg_temp
as $$
  select exists (
    select 1
    from auth.users u
    where (p_email is not null and lower(coalesce(u.email,'')) = lower(trim(p_email)))
       or (p_phone is not null and trim(p_phone) <> '' and coalesce(u.phone,'') = trim(p_phone))
  );
$$;
revoke all on function public.frnxup_signup_identity_exists(text,text) from public, anon, authenticated;
grant execute on function public.frnxup_signup_identity_exists(text,text) to service_role;

-- Frnxup secure signup v4: defaults for the registration/admin and first-login controls.
-- Apply after 20261213_frnxup_member_identity_and_signup_rules.sql and 20261213_frnxup_secure_signup_onboarding_v3.sql.
insert into public.site_settings(key,value) values
 ('member_minimum_age','10'::jsonb),
 ('member_max_linked_emails','10'::jsonb),
 ('member_username_cooldown_days','30'::jsonb),
 ('member_password_min_length','12'::jsonb),
 ('member_require_phone_on_signup','false'::jsonb),
 ('member_require_state_lga','true'::jsonb),
 ('member_require_town_street','true'::jsonb),
 ('member_require_verified_address','true'::jsonb),
 ('member_allow_other_name','true'::jsonb),
 ('member_allow_public_name','true'::jsonb),
 ('member_allow_public_first_name','true'::jsonb),
 ('member_allow_public_surname','true'::jsonb),
 ('member_allow_public_email','true'::jsonb),
 ('member_birthday_announcements_enabled','true'::jsonb),
 ('member_country_events_enabled','true'::jsonb),
 ('member_profile_photo_onboarding_enabled','true'::jsonb),
 ('member_welcome_enabled','true'::jsonb),
 ('member_terms_current_version','"2026-12-13-v1"'::jsonb),
 ('member_terms_checksum','"a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66"'::jsonb),
 ('member_geocoding_public_key','""'::jsonb),
 ('member_welcome_message','"Welcome to Frnxup! Your world. Your friends. Your stories. Connect, express, discover communities and rise together."'::jsonb)
on conflict(key) do update set value=excluded.value,updated_at=now() where excluded.key in ('member_require_state_lga','member_require_town_street','member_require_verified_address');

-- Keep the minimum age rule non-bypassable: administrators may set 10 or higher, never below 10.
create or replace function public.frnxup_minimum_member_signup_age()
returns integer language sql stable security definer set search_path=public as $$
  select greatest(10,least(99,coalesce((select (value #>> '{}')::integer from public.site_settings where key='member_minimum_age'),10)))
$$;
revoke all on function public.frnxup_minimum_member_signup_age() from public,anon,authenticated;

comment on table public.frnxup_member_onboarding is 'Tracks first-login optional profile-photo upload/skip and welcome greeting completion.';
comment on table public.frnxup_terms_acceptances is 'Versioned audit record of accepted Frnxup legal documents.';
