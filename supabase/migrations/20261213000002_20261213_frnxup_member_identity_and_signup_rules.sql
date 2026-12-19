-- FRNXUP member identity, signup rules, public identity privacy, linked emails and username cooldown.
-- Apply after the existing Frnxup profile, country-preference and birthday migrations.

create extension if not exists pgcrypto;

-- Platform-controlled member/signup rules (values are JSON scalars in site_settings).
insert into public.site_settings(key,value) values
 ('member_minimum_age','10'::jsonb),
 ('member_max_linked_emails','10'::jsonb),
 ('member_username_cooldown_days','30'::jsonb),
 ('member_require_phone_on_signup','false'::jsonb),
 ('member_require_state_lga','true'::jsonb),
 ('member_allow_other_name','true'::jsonb),
 ('member_allow_public_name','true'::jsonb),
 ('member_allow_public_first_name','true'::jsonb),
 ('member_allow_public_surname','true'::jsonb),
 ('member_allow_public_email','true'::jsonb),
 ('member_birthday_announcements_enabled','true'::jsonb),
 ('member_country_events_enabled','true'::jsonb)
on conflict(key) do nothing;

create table if not exists public.frnxup_member_identity (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  first_name text not null default '' check (char_length(first_name) between 1 and 80),
  surname text not null default '' check (char_length(surname) between 1 and 80),
  other_name text not null default '' check (char_length(other_name) <= 80),
  contact_phone text,
  first_name_visibility text not null default 'private' check (first_name_visibility in ('private','public')),
  surname_visibility text not null default 'private' check (surname_visibility in ('private','public')),
  email_visibility text not null default 'private' check (email_visibility in ('private','public')),
  phone_verified boolean not null default false,
  updated_at timestamptz not null default now(),
  check (contact_phone is null or contact_phone ~ '^\+[1-9][0-9]{7,14}$')
);

create or replace function public.frnxup_enforce_other_name_setting()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.site_setting_enabled('member_allow_other_name',true) then new.other_name:=''; end if;
  return new;
end $$;
drop trigger if exists frnxup_enforce_other_name_setting on public.frnxup_member_identity;
create trigger frnxup_enforce_other_name_setting before insert or update of other_name on public.frnxup_member_identity
for each row execute function public.frnxup_enforce_other_name_setting();

create or replace function public.frnxup_reset_phone_verification_on_contact_change()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op='UPDATE' and new.contact_phone is distinct from old.contact_phone then new.phone_verified:=false; end if;
  return new;
end $$;
drop trigger if exists frnxup_reset_phone_verification_on_contact_change on public.frnxup_member_identity;
create trigger frnxup_reset_phone_verification_on_contact_change before update of contact_phone on public.frnxup_member_identity
for each row execute function public.frnxup_reset_phone_verification_on_contact_change();

alter table public.profile_locations add column if not exists local_government_area text;
alter table public.profile_locations alter column location_visibility set default 'private';

create table if not exists public.frnxup_member_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  email text not null,
  is_primary boolean not null default false,
  is_verified boolean not null default false,
  is_security_email boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (email = lower(trim(email))),
  check (email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),
  unique (user_id, email),
  unique (email)
);
create unique index if not exists frnxup_member_email_one_primary
  on public.frnxup_member_emails(user_id) where is_primary;
create unique index if not exists frnxup_member_email_one_security
  on public.frnxup_member_emails(user_id) where is_security_email and is_verified;
create index if not exists frnxup_member_emails_user_idx on public.frnxup_member_emails(user_id, created_at);

-- Hard cap linked email count under a per-member transaction lock to avoid concurrent over-limit inserts.
create or replace function public.frnxup_enforce_member_email_limit()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_limit integer; v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  select greatest(1,least(10,coalesce((value #>> '{}')::integer,10))) into v_limit from public.site_settings where key='member_max_linked_emails';
  v_limit:=coalesce(v_limit,10);
  select count(*) into v_count from public.frnxup_member_emails where user_id=new.user_id;
  if not exists(select 1 from public.frnxup_member_emails where user_id=new.user_id and email=new.email) and v_count>=v_limit then
    raise exception 'You can link up to % email addresses to Frnxup.',v_limit;
  end if;
  return new;
end $$;
drop trigger if exists frnxup_enforce_member_email_limit on public.frnxup_member_emails;
create trigger frnxup_enforce_member_email_limit before insert on public.frnxup_member_emails
for each row execute function public.frnxup_enforce_member_email_limit();


create table if not exists public.frnxup_member_email_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id,email)
);
create table if not exists public.frnxup_member_security_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  purpose text not null check (purpose in ('password','email','phone')),
  security_email text not null,
  target_email text,
  code_hash text not null,
  target_code_hash text,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.frnxup_member_security_challenges drop constraint if exists frnxup_member_security_challenges_purpose_check;
alter table public.frnxup_member_security_challenges add constraint frnxup_member_security_challenges_purpose_check check (purpose in ('password','email','phone'));

create table if not exists public.frnxup_username_change_history (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  previous_username text not null,
  current_username text not null,
  last_changed_at timestamptz not null
);

-- All identity and linked-email data is owner-only. Public display is through a narrow RPC below.
alter table public.frnxup_member_identity enable row level security;
alter table public.frnxup_member_emails enable row level security;
alter table public.frnxup_member_email_challenges enable row level security;
alter table public.frnxup_member_security_challenges enable row level security;
alter table public.frnxup_username_change_history enable row level security;
drop policy if exists frnxup_member_identity_owner on public.frnxup_member_identity;
create policy frnxup_member_identity_owner on public.frnxup_member_identity for all to authenticated using(profile_id=auth.uid()) with check(profile_id=auth.uid());
drop policy if exists frnxup_member_emails_owner on public.frnxup_member_emails;
create policy frnxup_member_emails_owner on public.frnxup_member_emails for select to authenticated using(user_id=auth.uid());
drop policy if exists frnxup_member_email_challenges_owner on public.frnxup_member_email_challenges;
create policy frnxup_member_email_challenges_owner on public.frnxup_member_email_challenges for select to authenticated using(false);
drop policy if exists frnxup_member_security_challenges_owner on public.frnxup_member_security_challenges;
create policy frnxup_member_security_challenges_owner on public.frnxup_member_security_challenges for select to authenticated using(false);
drop policy if exists frnxup_username_change_history_owner on public.frnxup_username_change_history;
create policy frnxup_username_change_history_owner on public.frnxup_username_change_history for select to authenticated using(user_id=auth.uid());
revoke all on public.frnxup_member_email_challenges, public.frnxup_member_security_challenges from anon, authenticated;
grant all on public.frnxup_member_email_challenges, public.frnxup_member_security_challenges to service_role;
revoke insert,update,delete on public.frnxup_member_identity from authenticated;
grant select on public.frnxup_member_identity to authenticated;
grant insert(profile_id,first_name,surname,other_name,contact_phone,first_name_visibility,surname_visibility,email_visibility,updated_at) on public.frnxup_member_identity to authenticated;
grant update(profile_id,first_name,surname,other_name,contact_phone,first_name_visibility,surname_visibility,email_visibility,updated_at) on public.frnxup_member_identity to authenticated;
grant select on public.frnxup_member_emails, public.frnxup_username_change_history to authenticated;
grant all on public.frnxup_member_emails to service_role;
grant all on public.frnxup_username_change_history to service_role;

-- Validate the new signup metadata before an Auth account is committed.
create or replace function public.frnxup_validate_member_signup_metadata()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare m jsonb:=coalesce(new.raw_user_meta_data,'{}'::jsonb); v_dob date; v_age integer; v_min_age integer; v_require_location boolean; v_require_phone boolean;
begin
  -- Enforce the full registration profile for all email/password signups; do not trust a client-only form.
  -- Non-email OAuth providers may complete their profile in Personal Information after first sign-in.
  if coalesce(new.raw_app_meta_data->>'provider','email') not in ('email','') then return new; end if;
  if coalesce(m->>'frnxup_signup_flow','') <> 'member_signup_v2' then raise exception 'Please create your account through the Frnxup registration form.'; end if;
  if coalesce(trim(m->>'first_name'),'')='' or coalesce(trim(m->>'surname'),'')='' then raise exception 'First name and surname are required.'; end if;
  if coalesce(trim(m->>'country_code'),'') !~ '^[A-Z]{2}$' or coalesce(trim(m->>'country_name'),'')='' then raise exception 'A valid country is required.'; end if;
  if coalesce(trim(m->>'birth_date'),'')='' then raise exception 'Date of birth is required.'; end if;
  begin v_dob:=(m->>'birth_date')::date; exception when others then raise exception 'Enter a valid date of birth.'; end;
  select coalesce((value #>> '{}')::integer,10) into v_min_age from public.site_settings where key='member_minimum_age';
  v_min_age:=greatest(10,least(coalesce(v_min_age,10),99));
  if v_dob >= (current_date - make_interval(years=>v_min_age))::date then raise exception 'You must be older than % years to join Frnxup.',v_min_age; end if;
  select coalesce((value #>> '{}')::boolean,true) into v_require_location from public.site_settings where key='member_require_state_lga';
  if coalesce(v_require_location,true) and (coalesce(trim(m->>'state'),'')='' or coalesce(trim(m->>'local_government_area'),'')='') then raise exception 'State and local government area are required.'; end if;
  select coalesce((value #>> '{}')::boolean,false) into v_require_phone from public.site_settings where key='member_require_phone_on_signup';
  if coalesce(v_require_phone,false) and coalesce(trim(m->>'contact_phone'),'')='' then raise exception 'A phone number is required by Frnxup registration settings.'; end if;
  if coalesce(trim(m->>'contact_phone'),'')<>'' and trim(m->>'contact_phone') !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'Enter the phone number in international format, for example +2348012345678.'; end if;
  if coalesce(trim(m->>'username'),'') !~ '^[A-Za-z0-9_]{3,24}$' then raise exception 'Choose a valid Frnxup username.'; end if;
  return new;
end $$;
drop trigger if exists frnxup_validate_member_signup_metadata on auth.users;
create trigger frnxup_validate_member_signup_metadata before insert on auth.users
for each row execute function public.frnxup_validate_member_signup_metadata();

-- Seed private names, birthday, country, state and LGA from trusted signup metadata.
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
  insert into public.profile_locations(profile_id,country,state,local_government_area,location_visibility,updated_at)
  values(new.id,v_country,nullif(trim(m->>'state'),''),nullif(trim(m->>'local_government_area'),''),'private',now())
  on conflict(profile_id) do update set country=excluded.country,state=excluded.state,local_government_area=excluded.local_government_area,location_visibility='private',updated_at=now();
  insert into public.frnxup_user_preferences(user_id,country_code,updated_at)
  values(new.id,v_country_code,now()) on conflict(user_id) do update set country_code=excluded.country_code,updated_at=now();
  insert into public.frnxup_private_birthday(user_id,birth_date,visibility,dm_enabled,friend_notifications_enabled,timezone,updated_at)
  values(new.id,v_dob,'private',true,true,'Africa/Lagos',now())
  on conflict(user_id) do update set birth_date=excluded.birth_date,visibility='private',dm_enabled=true,friend_notifications_enabled=true,updated_at=now();
  return new;
end $$;
drop trigger if exists z_frnxup_seed_member_identity on public.profiles;
create trigger z_frnxup_seed_member_identity after insert on public.profiles
for each row execute function public.frnxup_seed_member_identity();

-- Store the Auth login address as the primary linked address; confirmation updates its verified flag.
create or replace function public.frnxup_seed_primary_member_email()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare v_email text; v_confirmed timestamptz;
begin
  -- The profile row is now present; seed its sign-in address after the Auth profile-creation trigger.
  select email,email_confirmed_at into v_email,v_confirmed from auth.users where id=new.id;
  if v_email is not null then
    insert into public.frnxup_member_emails(user_id,email,is_primary,is_verified,is_security_email,verified_at)
    values(new.id,lower(trim(v_email)),true,v_confirmed is not null,v_confirmed is not null,v_confirmed)
    on conflict(user_id,email) do update set is_primary=true,is_verified=excluded.is_verified,verified_at=coalesce(excluded.verified_at,public.frnxup_member_emails.verified_at),is_security_email=case when excluded.is_verified then true else public.frnxup_member_emails.is_security_email end,updated_at=now();
  end if;
  return new;
end $$;
drop trigger if exists frnxup_seed_primary_member_email on auth.users;
drop trigger if exists a_frnxup_seed_primary_member_email on public.profiles;
create trigger a_frnxup_seed_primary_member_email after insert on public.profiles
for each row execute function public.frnxup_seed_primary_member_email();
create or replace function public.frnxup_sync_primary_member_email_verification()
returns trigger language plpgsql security definer set search_path=public,auth as $$
begin
  if new.email is not null and new.email_confirmed_at is not null and (old.email_confirmed_at is null or old.email is distinct from new.email) then
    update public.frnxup_member_emails set is_verified=true,verified_at=coalesce(verified_at,new.email_confirmed_at),updated_at=now()
    where user_id=new.id and email=lower(trim(new.email));
    if not exists(select 1 from public.frnxup_member_emails where user_id=new.id and is_security_email and is_verified) then
      update public.frnxup_member_emails set is_security_email=true where user_id=new.id and email=lower(trim(new.email)) and is_verified;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists frnxup_sync_primary_member_email_verification on auth.users;
create trigger frnxup_sync_primary_member_email_verification after update of email,email_confirmed_at on auth.users
for each row execute function public.frnxup_sync_primary_member_email_verification();
insert into public.frnxup_member_emails(user_id,email,is_primary,is_verified,is_security_email,verified_at)
select u.id,lower(trim(u.email)),true,(u.email_confirmed_at is not null),(u.email_confirmed_at is not null),u.email_confirmed_at
from auth.users u where u.email is not null
on conflict(user_id,email) do update set is_primary=true,is_verified=excluded.is_verified,verified_at=coalesce(excluded.verified_at,public.frnxup_member_emails.verified_at),updated_at=now();

-- A date can never be changed to an age below the platform threshold.
create or replace function public.frnxup_validate_private_birthday_age()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_min_age integer;
begin
  if new.birth_date is null then return new; end if;
  select coalesce((value #>> '{}')::integer,10) into v_min_age from public.site_settings where key='member_minimum_age';
  v_min_age:=greatest(10,least(coalesce(v_min_age,10),99));
  if new.birth_date >= (current_date - make_interval(years=>v_min_age))::date then
    raise exception 'Frnxup members must be older than % years.',v_min_age;
  end if;
  return new;
end $$;
drop trigger if exists frnxup_validate_private_birthday_age on public.frnxup_private_birthday;
create trigger frnxup_validate_private_birthday_age before insert or update of birth_date on public.frnxup_private_birthday
for each row execute function public.frnxup_validate_private_birthday_age();

-- Enforce username cooldown in the database so it cannot be bypassed from another client.
create or replace function public.frnxup_enforce_username_cooldown()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_last timestamptz; v_days integer;
begin
  if new.username is not distinct from old.username then return new; end if;
  if new.username !~ '^[A-Za-z0-9_]{3,24}$' then raise exception 'Username must contain 3–24 letters, numbers or underscores.'; end if;
  select last_changed_at into v_last from public.frnxup_username_change_history where user_id=old.id;
  select coalesce((value #>> '{}')::integer,30) into v_days from public.site_settings where key='member_username_cooldown_days';
  v_days:=greatest(1,least(coalesce(v_days,30),365));
  if v_last is not null and now() < v_last + make_interval(days=>v_days) then
    raise exception 'Your username can be changed again on %.',to_char((v_last + make_interval(days=>v_days)) at time zone 'UTC','DD Mon YYYY');
  end if;
  insert into public.frnxup_username_change_history(user_id,previous_username,current_username,last_changed_at)
  values(old.id,old.username,new.username,now())
  on conflict(user_id) do update set previous_username=excluded.previous_username,current_username=excluded.current_username,last_changed_at=now();
  return new;
end $$;
drop trigger if exists frnxup_enforce_username_cooldown on public.profiles;
create trigger frnxup_enforce_username_cooldown before update of username on public.profiles
for each row execute function public.frnxup_enforce_username_cooldown();

-- Public-facing identity is intentionally narrow; private identity data is never table-readable by other members.
create or replace function public.frnxup_get_public_member_identity(p_profile_id uuid)
returns table(first_name text,surname text,email text)
language plpgsql stable security definer set search_path=public,auth as $$
declare v_profile public.profiles%rowtype; v_identity public.frnxup_member_identity%rowtype; v_allowed boolean; v_viewer uuid:=auth.uid();
begin
  select * into v_profile from public.profiles where id=p_profile_id and account_status='active';
  if not found then return; end if;
  v_allowed:=v_viewer=p_profile_id or v_profile.profile_visibility='public' or
    (v_profile.profile_visibility='friends' and exists(select 1 from public.friendships f where (f.user_a=p_profile_id and f.user_b=v_viewer) or (f.user_b=p_profile_id and f.user_a=v_viewer)));
  if not v_allowed or (v_viewer is not null and exists(select 1 from public.user_blocks b where (b.blocker_id=v_viewer and b.blocked_id=p_profile_id) or (b.blocker_id=p_profile_id and b.blocked_id=v_viewer))) then return; end if;
  select * into v_identity from public.frnxup_member_identity where profile_id=p_profile_id;
  return query select
    case when v_viewer=p_profile_id or (public.site_setting_enabled('member_allow_public_name',true) and public.site_setting_enabled('member_allow_public_first_name',true) and v_identity.first_name_visibility='public') then nullif(v_identity.first_name,'') else null end,
    case when v_viewer=p_profile_id or (public.site_setting_enabled('member_allow_public_name',true) and public.site_setting_enabled('member_allow_public_surname',true) and v_identity.surname_visibility='public') then nullif(v_identity.surname,'') else null end,
    case when v_viewer=p_profile_id or (public.site_setting_enabled('member_allow_public_email',true) and v_identity.email_visibility='public') then
      (select e.email from public.frnxup_member_emails e where e.user_id=p_profile_id and e.is_verified order by e.is_primary desc,e.created_at asc limit 1)
      else null end;
end $$;
revoke all on function public.frnxup_get_public_member_identity(uuid) from public;
grant execute on function public.frnxup_get_public_member_identity(uuid) to anon,authenticated;

create or replace function public.frnxup_set_security_email(p_email_id uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if not exists(select 1 from public.frnxup_member_emails where id=p_email_id and user_id=auth.uid() and is_verified) then raise exception 'Choose a verified email address.'; end if;
  update public.frnxup_member_emails set is_security_email=false,updated_at=now() where user_id=auth.uid();
  update public.frnxup_member_emails set is_security_email=true,updated_at=now() where id=p_email_id and user_id=auth.uid();
end $$;
revoke all on function public.frnxup_set_security_email(uuid) from public,anon;
grant execute on function public.frnxup_set_security_email(uuid) to authenticated;

-- Propagate verified Supabase phone changes into the private member identity record.
create or replace function public.frnxup_sync_member_phone_verification()
returns trigger language plpgsql security definer set search_path=public,auth as $$
begin
  if new.phone is distinct from old.phone or new.phone_confirmed_at is distinct from old.phone_confirmed_at then
    update public.frnxup_member_identity
      set contact_phone=case when new.phone is not null and trim(new.phone)<>'' then new.phone else contact_phone end,
          updated_at=now()
      where profile_id=new.id;
    if new.phone is not null and new.phone_confirmed_at is not null then
      update public.frnxup_member_identity set phone_verified=true,updated_at=now() where profile_id=new.id and contact_phone=new.phone;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists frnxup_sync_member_phone_verification on auth.users;
create trigger frnxup_sync_member_phone_verification after update of phone,phone_confirmed_at on auth.users
for each row execute function public.frnxup_sync_member_phone_verification();

create or replace function public.frnxup_refresh_member_phone_verification()
returns boolean language plpgsql security definer set search_path=public,auth as $$
declare v_phone text; v_confirmed timestamptz;
begin
  if auth.uid() is null then raise exception 'Authentication required.'; end if;
  select phone,phone_confirmed_at into v_phone,v_confirmed from auth.users where id=auth.uid();
  if v_phone is not null and v_confirmed is not null then
    update public.frnxup_member_identity set contact_phone=v_phone,updated_at=now() where profile_id=auth.uid();
    update public.frnxup_member_identity set phone_verified=true,updated_at=now() where profile_id=auth.uid() and contact_phone=v_phone;
    return true;
  end if;
  update public.frnxup_member_identity set phone_verified=false,updated_at=now() where profile_id=auth.uid();
  return false;
end $$;
revoke all on function public.frnxup_refresh_member_phone_verification() from public,anon;
grant execute on function public.frnxup_refresh_member_phone_verification() to authenticated;

-- Admin-safe settings are enforced again in the RPC, not merely hidden in the UI.
-- The Admin Event Manager may globally disable birthday notices and country-specific events.
-- Preserve the original routine and safely extend only its two gating expressions.
do $$
declare v_def text; v_new text;
begin
  select pg_get_functiondef('public.process_frnxup_daily_celebrations()'::regprocedure) into v_def;
  v_new:=replace(v_def,
    'if u.birth_date is not null and to_char(u.birth_date,''MM-DD'')=to_char(v_day,''MM-DD'') then',
    'if public.site_setting_enabled(''member_birthday_announcements_enabled'',true) and u.birth_date is not null and to_char(u.birth_date,''MM-DD'')=to_char(v_day,''MM-DD'') then');
  v_new:=replace(v_new,
    'where ev.is_active and (ev.region_code=''GLOBAL'' or ev.region_code=u.country_code)',
    'where ev.is_active and (ev.region_code=''GLOBAL'' or (public.site_setting_enabled(''member_country_events_enabled'',true) and ev.region_code=u.country_code))');
  if v_new=v_def then raise exception 'Could not safely locate the birthday/event gates in process_frnxup_daily_celebrations().'; end if;
  execute v_new;
end $$;

comment on table public.frnxup_member_identity is 'Private member identity fields. Public display only through frnxup_get_public_member_identity.';
comment on table public.frnxup_member_emails is 'Owner-only verified linked email addresses, maximum count controlled by member_max_linked_emails.';
comment on table public.frnxup_username_change_history is 'Server-enforced Frnxup username change cooldown ledger.';
