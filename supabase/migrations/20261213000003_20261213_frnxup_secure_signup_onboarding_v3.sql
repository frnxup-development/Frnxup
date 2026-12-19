-- Frnxup secure registration v3, verified-email-first account creation and onboarding.
-- Apply after 20261213_frnxup_member_identity_and_signup_rules.sql and the existing profile/birthday migrations.

create extension if not exists pgcrypto;

insert into public.site_settings(key,value) values
 ('member_terms_current_version','"2026-12-13-v1"'::jsonb),
 ('member_terms_required','true'::jsonb),
 ('member_password_min_length','12'::jsonb),
 ('member_require_town_street','true'::jsonb),
 ('member_require_verified_address','true'::jsonb),
 ('member_geocoding_public_key','""'::jsonb),
 ('member_profile_photo_onboarding_enabled','true'::jsonb),
 ('member_welcome_enabled','true'::jsonb),
 ('member_welcome_message','"Welcome to Frnxup! Your world. Your friends. Your stories. Connect, express, discover communities and rise together."'::jsonb)
on conflict(key) do nothing;

-- Private structured address components. They remain private unless a member changes location visibility.
alter table public.profile_locations add column if not exists local_government_area text;
alter table public.profile_locations add column if not exists street text;
alter table public.profile_locations add column if not exists address_formatted text;
alter table public.profile_locations add column if not exists location_provider text;
alter table public.profile_locations add column if not exists location_place_id text;
alter table public.profile_locations alter column location_visibility set default 'private';

-- Pending registrations are service-role-only. No password is ever stored in this table.
create table if not exists public.frnxup_secure_signup_challenges (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  username text not null,
  registration_data jsonb not null check(jsonb_typeof(registration_data)='object'),
  email_code_hash text not null,
  ip_hash text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check(attempts between 0 and 5),
  verified_at timestamptz,
  ticket_hash text,
  ticket_expires_at timestamptz,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.frnxup_secure_signup_challenges enable row level security;
revoke all on public.frnxup_secure_signup_challenges from public,anon,authenticated;
grant all on public.frnxup_secure_signup_challenges to service_role;
create index if not exists frnxup_secure_signup_email_time_idx on public.frnxup_secure_signup_challenges(email,created_at desc);
create index if not exists frnxup_secure_signup_ip_time_idx on public.frnxup_secure_signup_challenges(ip_hash,created_at desc);
create unique index if not exists frnxup_secure_signup_ticket_uidx on public.frnxup_secure_signup_challenges(ticket_hash) where ticket_hash is not null;

-- Terms acceptance evidence. Only the member may read their own record; inserts are trigger-only.
create table if not exists public.frnxup_terms_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  terms_version text not null,
  accepted_at timestamptz not null,
  recorded_at timestamptz not null default now(),
  terms_checksum text not null default '',
  country_code text,
  signup_method text not null default 'email_otp',
  unique(user_id,terms_version)
);
alter table public.frnxup_terms_acceptances enable row level security;
drop policy if exists frnxup_terms_acceptances_read_own on public.frnxup_terms_acceptances;
create policy frnxup_terms_acceptances_read_own on public.frnxup_terms_acceptances for select to authenticated using(user_id=auth.uid());
revoke all on public.frnxup_terms_acceptances from public,anon,authenticated;
grant select on public.frnxup_terms_acceptances to authenticated;
grant all on public.frnxup_terms_acceptances to service_role;

-- New-member onboarding state. This row is created only for the new verified-email signup flow.
create table if not exists public.frnxup_member_onboarding (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  profile_photo_skipped boolean not null default false,
  welcome_seen boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.frnxup_member_onboarding enable row level security;
drop policy if exists frnxup_member_onboarding_read_own on public.frnxup_member_onboarding;
create policy frnxup_member_onboarding_read_own on public.frnxup_member_onboarding for select to authenticated using(user_id=auth.uid());
revoke all on public.frnxup_member_onboarding from public,anon,authenticated;
grant select on public.frnxup_member_onboarding to authenticated;
grant all on public.frnxup_member_onboarding to service_role;

-- Verify an email OTP atomically and issue a one-time registration ticket.
create or replace function public.frnxup_verify_secure_signup_code(
  p_challenge_id uuid,
  p_email_code_hash text,
  p_ticket_hash text,
  p_now timestamptz,
  p_ticket_expires_at timestamptz
) returns text
language plpgsql security definer set search_path=public,pg_temp as $$
declare c public.frnxup_secure_signup_challenges%rowtype;
begin
  select * into c from public.frnxup_secure_signup_challenges where id=p_challenge_id for update;
  if not found or c.consumed_at is not null then return 'invalid'; end if;
  if c.verified_at is not null then return 'already_verified'; end if;
  if c.expires_at<=p_now then return 'expired'; end if;
  if c.attempts>=5 then return 'too_many'; end if;
  if c.email_code_hash is distinct from p_email_code_hash then
    update public.frnxup_secure_signup_challenges set attempts=least(attempts+1,5) where id=p_challenge_id;
    return 'incorrect';
  end if;
  update public.frnxup_secure_signup_challenges
    set verified_at=p_now,ticket_hash=p_ticket_hash,ticket_expires_at=p_ticket_expires_at,email_code_hash=''
    where id=p_challenge_id;
  return 'verified';
end $$;
revoke all on function public.frnxup_verify_secure_signup_code(uuid,text,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.frnxup_verify_secure_signup_code(uuid,text,text,timestamptz,timestamptz) to service_role;

-- A direct public Auth signUp cannot bypass the email OTP challenge and terms acceptance.
-- The challenge row is the server-side proof; user metadata alone is not trusted.
create or replace function public.frnxup_require_verified_email_and_terms()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare
  m jsonb:=coalesce(new.raw_user_meta_data,'{}'::jsonb);
  v_challenge_id uuid;
  v_challenge public.frnxup_secure_signup_challenges%rowtype;
  v_terms_version text;
  v_terms_required boolean;
  v_password_min integer;
  v_terms_checksum text;
begin
  -- Social providers are not currently offered by the registration page. Any email/password member
  -- must use the Frnxup server-mediated email verification flow.
  if coalesce(new.raw_app_meta_data->>'provider','email') in ('email','') then
    if m->>'frnxup_signup_flow' is distinct from 'member_signup_v2' then
      raise exception 'Please create your account through the Frnxup secure registration page.';
    end if;
    if coalesce(m->>'frnxup_email_otp_verified','false')<>'true' then
      raise exception 'Verify your email address before Frnxup creates your account.';
    end if;
    begin v_challenge_id:=(m->>'registration_challenge_id')::uuid;
    exception when others then raise exception 'Your verified registration session is missing. Start again.'; end;
    select * into v_challenge from public.frnxup_secure_signup_challenges
      where id=v_challenge_id and lower(email)=lower(coalesce(new.email,''))
        and verified_at is not null and consumed_at is null
        and ticket_expires_at>now();
    if not found then raise exception 'Your email verification has expired or was already used. Start registration again.'; end if;
    select coalesce(value #>> '{}','2026-12-13-v1') into v_terms_version from public.site_settings where key='member_terms_current_version';
    select coalesce((value #>> '{}')::boolean,true) into v_terms_required from public.site_settings where key='member_terms_required';
    if coalesce((m->>'terms_accepted')::boolean,false)=false then raise exception 'You must accept the Frnxup Terms and Conditions before creating an account.'; end if;
    if v_terms_required and coalesce(m->>'terms_version','')<>coalesce(v_terms_version,'2026-12-13-v1') then
      raise exception 'The Frnxup Terms and Conditions have been updated. Review and accept the current version.';
    end if;
    if coalesce(m->>'terms_version','')<>coalesce(v_challenge.registration_data->>'terms_version','') then
      raise exception 'Your terms acceptance does not match the verified registration. Start again.';
    end if;
    select coalesce(value #>> '{}','a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66') into v_terms_checksum from public.site_settings where key='member_terms_checksum';
    if coalesce(m->>'terms_checksum','')<>coalesce(v_challenge.registration_data->>'terms_checksum','')
       or coalesce(m->>'terms_checksum','')<>coalesce(v_terms_checksum,'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66') then
      raise exception 'The legal document version could not be confirmed. Reload signup and accept the current Terms.';
    end if;
    if coalesce(m->>'country_code','') !~ '^[A-Z]{2}$' or coalesce(m->>'country_name','')='' then raise exception 'A valid country is required.'; end if;
    if coalesce(m->>'location_provider','')<>'geoapify' or coalesce(m->>'location_verified','false')<>'true' or coalesce(m->>'location_place_id','')='' then
      raise exception 'Select a verified worldwide location suggestion before creating your account.';
    end if;
    if coalesce(trim(m->>'state'),'')='' or coalesce(trim(m->>'local_government_area'),'')='' then raise exception 'State and local government/district are required.'; end if;
    if coalesce(trim(m->>'town'),'')='' or coalesce(trim(m->>'street'),'')='' then raise exception 'Town and street are required.'; end if;
    if coalesce(trim(m->>'first_name'),'')='' or coalesce(trim(m->>'surname'),'')='' then raise exception 'First name and surname are required.'; end if;
    if coalesce(trim(m->>'birth_date'),'')='' then raise exception 'Date of birth is required.'; end if;
    if not exists(select 1 from auth.users u where u.id=new.id) then null; end if;
  end if;
  return new;
end $$;
revoke all on function public.frnxup_require_verified_email_and_terms() from public,anon,authenticated;
drop trigger if exists a_frnxup_require_verified_email_and_terms on auth.users;
create trigger a_frnxup_require_verified_email_and_terms before insert on auth.users
for each row execute function public.frnxup_require_verified_email_and_terms();

-- Keep complete address components in the private location row for new member registrations.
create or replace function public.frnxup_seed_member_identity()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare m jsonb; v_country text; v_country_code text; v_dob date; v_phone text;
begin
  select coalesce(raw_user_meta_data,'{}'::jsonb) into m from auth.users where id=new.id;
  if coalesce(m->>'frnxup_signup_flow','') <> 'member_signup_v2' then return new; end if;
  v_country:=nullif(trim(m->>'country_name'),'');
  v_country_code:=upper(nullif(trim(m->>'country_code'),''));
  v_dob:=nullif(m->>'birth_date','')::date;
  v_phone:=nullif(trim(m->>'contact_phone'),'');
  insert into public.frnxup_member_identity(profile_id,first_name,surname,other_name,contact_phone,first_name_visibility,surname_visibility,email_visibility)
  values(new.id,trim(m->>'first_name'),trim(m->>'surname'),case when public.site_setting_enabled('member_allow_other_name',true) then coalesce(trim(m->>'other_name'),'') else '' end,v_phone,'private','private','private')
  on conflict(profile_id) do update set first_name=excluded.first_name,surname=excluded.surname,other_name=excluded.other_name,contact_phone=excluded.contact_phone,updated_at=now();
  insert into public.profile_locations(profile_id,country,state,local_government_area,city,street,address_formatted,location_provider,location_place_id,location_visibility,updated_at)
  values(new.id,v_country,nullif(trim(m->>'state'),''),nullif(trim(m->>'local_government_area'),''),nullif(trim(m->>'town'),''),nullif(trim(m->>'street'),''),nullif(trim(m->>'address_formatted'),''),nullif(trim(m->>'location_provider'),''),nullif(trim(m->>'location_place_id'),''),'private',now())
  on conflict(profile_id) do update set country=excluded.country,state=excluded.state,local_government_area=excluded.local_government_area,city=excluded.city,street=excluded.street,address_formatted=excluded.address_formatted,location_provider=excluded.location_provider,location_place_id=excluded.location_place_id,location_visibility='private',updated_at=now();
  insert into public.frnxup_user_preferences(user_id,country_code,updated_at)
  values(new.id,v_country_code,now()) on conflict(user_id) do update set country_code=excluded.country_code,updated_at=now();
  insert into public.frnxup_private_birthday(user_id,birth_date,visibility,dm_enabled,friend_notifications_enabled,timezone,updated_at)
  values(new.id,v_dob,'private',true,true,'Africa/Lagos',now())
  on conflict(user_id) do update set birth_date=excluded.birth_date,visibility='private',dm_enabled=true,friend_notifications_enabled=true,updated_at=now();
  return new;
end $$;

-- Log the accepted legal version and queue the optional first-login profile photo/welcome journey.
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
  values(new.id,v_terms,coalesce(v_accepted,now()),v_checksum,v_country,'email_otp')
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
create trigger zz_frnxup_initialize_new_member_onboarding after insert on public.profiles
for each row execute function public.frnxup_initialize_new_member_onboarding();

-- Member can mark the picture step complete (including an explicit skip) and the welcome greeting seen.
create or replace function public.frnxup_complete_member_onboarding(p_profile_photo_skipped boolean default false,p_welcome_seen boolean default true)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_photo_enabled boolean; v_welcome_enabled boolean;
begin
  if v_user is null then raise exception 'Authentication required.'; end if;
  select coalesce((value #>> '{}')::boolean,true) into v_photo_enabled from public.site_settings where key='member_profile_photo_onboarding_enabled';
  select coalesce((value #>> '{}')::boolean,true) into v_welcome_enabled from public.site_settings where key='member_welcome_enabled';
  insert into public.frnxup_member_onboarding as existing_onboarding(user_id,profile_photo_skipped,welcome_seen,completed_at,updated_at)
  values(v_user,case when v_photo_enabled then coalesce(p_profile_photo_skipped,false) else true end,
    case when v_welcome_enabled then coalesce(p_welcome_seen,false) else true end,
    case when (not v_photo_enabled or p_profile_photo_skipped is not null) and (not v_welcome_enabled or p_welcome_seen) then now() else null end,now())
  on conflict(user_id) do update set
    profile_photo_skipped=case when v_photo_enabled then coalesce(p_profile_photo_skipped,existing_onboarding.profile_photo_skipped) else true end,
    welcome_seen=case when v_welcome_enabled then coalesce(p_welcome_seen,existing_onboarding.welcome_seen) else true end,
    completed_at=case when (not v_photo_enabled or coalesce(p_profile_photo_skipped,existing_onboarding.profile_photo_skipped)) and (not v_welcome_enabled or coalesce(p_welcome_seen,existing_onboarding.welcome_seen)) then now() else null end,
    updated_at=now();
  return exists(select 1 from public.frnxup_member_onboarding where user_id=v_user and completed_at is not null);
end $$;
revoke all on function public.frnxup_complete_member_onboarding(boolean,boolean) from public,anon;
grant execute on function public.frnxup_complete_member_onboarding(boolean,boolean) to authenticated;

comment on table public.frnxup_secure_signup_challenges is 'Service-role-only pending signup payloads, email OTP hashes and one-time registration tickets. Passwords are never stored.';
comment on table public.frnxup_terms_acceptances is 'Audit record of the Frnxup legal terms version accepted by each newly registered member.';
comment on table public.frnxup_member_onboarding is 'First-login optional profile picture and welcome-greeting onboarding progress.';
