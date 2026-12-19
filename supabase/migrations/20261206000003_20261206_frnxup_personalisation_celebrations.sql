-- FRNXUP: account-wide typography preferences, global celebrations, birthday privacy,
-- Close Friends, event memories, admin event management and scheduled message delivery.
-- Apply after the base Frnxup schema. Safe to re-run.

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Profile birthday preferences. The supplied profile form already reads/writes
-- birthday_visibility, activity_notifications_enabled and close_circle_enabled.
-- These columns were missing from the supplied base schema.
-- -----------------------------------------------------------------------------
alter table public.profile_details
  add column if not exists birthday_visibility text not null default 'private',
  add column if not exists activity_notifications_enabled boolean not null default true,
  add column if not exists close_circle_enabled boolean not null default true,
  add column if not exists birthday_dm_enabled boolean not null default true,
  add column if not exists birthday_friend_notifications_enabled boolean not null default true,
  add column if not exists birthday_timezone text not null default 'Africa/Lagos';

-- Ensure every existing profile has its companion details row before the
-- migration moves birthday data. This also keeps the profile editor's updates
-- reliable for accounts created before profile_details was populated.
insert into public.profile_details(profile_id)
select p.id from public.profiles p
on conflict(profile_id) do nothing;
update public.profile_details set birthday_visibility='private' where birthday_visibility is null;

-- Full birth dates are moved to an owner-only table. This is stronger than a
-- UI-only privacy setting because PostgreSQL RLS prevents friends from reading
-- the underlying date/year. Public profile pages no longer select birth_date.
create table if not exists public.frnxup_private_birthday (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  birth_date date,
  visibility text not null default 'private' check (visibility in ('private','close_friends','friends')),
  dm_enabled boolean not null default true,
  friend_notifications_enabled boolean not null default true,
  timezone text not null default 'Africa/Lagos',
  updated_at timestamptz not null default now(),
  check (char_length(timezone) between 1 and 80)
);
-- This block is deliberately conditional: on a second deployment the source
-- DOB column has already been dropped. Existing private rows are never reset.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='profile_details' and column_name='birth_date'
  ) then
    execute $copy$
      insert into public.frnxup_private_birthday(user_id,birth_date,visibility,dm_enabled,friend_notifications_enabled,timezone)
      select profile_id,birth_date,coalesce(birthday_visibility,'private'),coalesce(birthday_dm_enabled,true),
             coalesce(birthday_friend_notifications_enabled,true),coalesce(birthday_timezone,'Africa/Lagos')
      from public.profile_details
      on conflict(user_id) do update set
        birth_date=coalesce(excluded.birth_date,public.frnxup_private_birthday.birth_date),
        visibility=excluded.visibility,dm_enabled=excluded.dm_enabled,
        friend_notifications_enabled=excluded.friend_notifications_enabled,timezone=excluded.timezone,updated_at=now()
    $copy$;
  else
    insert into public.frnxup_private_birthday(user_id)
    select profile_id from public.profile_details on conflict(user_id) do nothing;
  end if;
end $$;
alter table public.profile_details drop column if exists birth_date;
alter table public.profile_details drop column if exists birthday_visibility;
alter table public.profile_details drop column if exists birthday_dm_enabled;
alter table public.profile_details drop column if exists birthday_friend_notifications_enabled;
alter table public.profile_details drop column if exists birthday_timezone;

-- -----------------------------------------------------------------------------
-- Preferences. font_size is one of the six supported choices; font_family is
-- one of the six named families displayed on the Page Settings screen.
-- -----------------------------------------------------------------------------
create table if not exists public.frnxup_user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  font_size smallint not null default 16 check (font_size in (15,16,17,18,20,22)),
  font_family text not null default 'Manrope' check (font_family in ('System Default','Inter','Manrope','Poppins','Nunito Sans','Open Sans')),
  country_code text,
  timezone text not null default 'Africa/Lagos',
  celebrations_enabled boolean not null default true,
  event_dashboard_enabled boolean not null default true,
  event_notifications_enabled boolean not null default true,
  event_dms_enabled boolean not null default true,
  awareness_dms_enabled boolean not null default false,
  religious_events_enabled boolean not null default true,
  event_reminders_enabled boolean not null default true,
  event_animations_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  check (country_code is null or country_code='GLOBAL' or country_code ~ '^[A-Z]{2}$'),
  check (char_length(timezone) between 1 and 80)
);

insert into public.frnxup_user_preferences(user_id, country_code)
select p.id,
  case lower(trim(coalesce(l.country,'')))
    when 'afghanistan' then 'AF'
    when 'albania' then 'AL'
    when 'algeria' then 'DZ'
    when 'american samoa' then 'AS'
    when 'andorra' then 'AD'
    when 'angola' then 'AO'
    when 'anguilla' then 'AI'
    when 'antarctica' then 'AQ'
    when 'antigua and barbuda' then 'AG'
    when 'argentina' then 'AR'
    when 'armenia' then 'AM'
    when 'aruba' then 'AW'
    when 'australia' then 'AU'
    when 'austria' then 'AT'
    when 'azerbaijan' then 'AZ'
    when 'bahamas' then 'BS'
    when 'bahrain' then 'BH'
    when 'bangladesh' then 'BD'
    when 'barbados' then 'BB'
    when 'belarus' then 'BY'
    when 'belgium' then 'BE'
    when 'belize' then 'BZ'
    when 'benin' then 'BJ'
    when 'bermuda' then 'BM'
    when 'bhutan' then 'BT'
    when 'bolivia, plurinational state of' then 'BO'
    when 'bonaire, sint eustatius and saba' then 'BQ'
    when 'bosnia and herzegovina' then 'BA'
    when 'botswana' then 'BW'
    when 'bouvet island' then 'BV'
    when 'brazil' then 'BR'
    when 'british indian ocean territory' then 'IO'
    when 'brunei darussalam' then 'BN'
    when 'bulgaria' then 'BG'
    when 'burkina faso' then 'BF'
    when 'burundi' then 'BI'
    when 'cabo verde' then 'CV'
    when 'cambodia' then 'KH'
    when 'cameroon' then 'CM'
    when 'canada' then 'CA'
    when 'cayman islands' then 'KY'
    when 'central african republic' then 'CF'
    when 'chad' then 'TD'
    when 'chile' then 'CL'
    when 'china' then 'CN'
    when 'christmas island' then 'CX'
    when 'cocos (keeling) islands' then 'CC'
    when 'colombia' then 'CO'
    when 'comoros' then 'KM'
    when 'congo' then 'CG'
    when 'congo, the democratic republic of the' then 'CD'
    when 'cook islands' then 'CK'
    when 'costa rica' then 'CR'
    when 'croatia' then 'HR'
    when 'cuba' then 'CU'
    when 'curaçao' then 'CW'
    when 'cyprus' then 'CY'
    when 'czechia' then 'CZ'
    when 'côte d''ivoire' then 'CI'
    when 'denmark' then 'DK'
    when 'djibouti' then 'DJ'
    when 'dominica' then 'DM'
    when 'dominican republic' then 'DO'
    when 'ecuador' then 'EC'
    when 'egypt' then 'EG'
    when 'el salvador' then 'SV'
    when 'equatorial guinea' then 'GQ'
    when 'eritrea' then 'ER'
    when 'estonia' then 'EE'
    when 'eswatini' then 'SZ'
    when 'ethiopia' then 'ET'
    when 'falkland islands (malvinas)' then 'FK'
    when 'faroe islands' then 'FO'
    when 'fiji' then 'FJ'
    when 'finland' then 'FI'
    when 'france' then 'FR'
    when 'french guiana' then 'GF'
    when 'french polynesia' then 'PF'
    when 'french southern territories' then 'TF'
    when 'gabon' then 'GA'
    when 'gambia' then 'GM'
    when 'georgia' then 'GE'
    when 'germany' then 'DE'
    when 'ghana' then 'GH'
    when 'gibraltar' then 'GI'
    when 'greece' then 'GR'
    when 'greenland' then 'GL'
    when 'grenada' then 'GD'
    when 'guadeloupe' then 'GP'
    when 'guam' then 'GU'
    when 'guatemala' then 'GT'
    when 'guernsey' then 'GG'
    when 'guinea' then 'GN'
    when 'guinea-bissau' then 'GW'
    when 'guyana' then 'GY'
    when 'haiti' then 'HT'
    when 'heard island and mcdonald islands' then 'HM'
    when 'holy see (vatican city state)' then 'VA'
    when 'honduras' then 'HN'
    when 'hong kong' then 'HK'
    when 'hungary' then 'HU'
    when 'iceland' then 'IS'
    when 'india' then 'IN'
    when 'indonesia' then 'ID'
    when 'iran, islamic republic of' then 'IR'
    when 'iraq' then 'IQ'
    when 'ireland' then 'IE'
    when 'isle of man' then 'IM'
    when 'israel' then 'IL'
    when 'italy' then 'IT'
    when 'jamaica' then 'JM'
    when 'japan' then 'JP'
    when 'jersey' then 'JE'
    when 'jordan' then 'JO'
    when 'kazakhstan' then 'KZ'
    when 'kenya' then 'KE'
    when 'kiribati' then 'KI'
    when 'korea, democratic people''s republic of' then 'KP'
    when 'korea, republic of' then 'KR'
    when 'kuwait' then 'KW'
    when 'kyrgyzstan' then 'KG'
    when 'lao people''s democratic republic' then 'LA'
    when 'latvia' then 'LV'
    when 'lebanon' then 'LB'
    when 'lesotho' then 'LS'
    when 'liberia' then 'LR'
    when 'libya' then 'LY'
    when 'liechtenstein' then 'LI'
    when 'lithuania' then 'LT'
    when 'luxembourg' then 'LU'
    when 'macao' then 'MO'
    when 'madagascar' then 'MG'
    when 'malawi' then 'MW'
    when 'malaysia' then 'MY'
    when 'maldives' then 'MV'
    when 'mali' then 'ML'
    when 'malta' then 'MT'
    when 'marshall islands' then 'MH'
    when 'martinique' then 'MQ'
    when 'mauritania' then 'MR'
    when 'mauritius' then 'MU'
    when 'mayotte' then 'YT'
    when 'mexico' then 'MX'
    when 'micronesia, federated states of' then 'FM'
    when 'moldova, republic of' then 'MD'
    when 'monaco' then 'MC'
    when 'mongolia' then 'MN'
    when 'montenegro' then 'ME'
    when 'montserrat' then 'MS'
    when 'morocco' then 'MA'
    when 'mozambique' then 'MZ'
    when 'myanmar' then 'MM'
    when 'namibia' then 'NA'
    when 'nauru' then 'NR'
    when 'nepal' then 'NP'
    when 'netherlands' then 'NL'
    when 'new caledonia' then 'NC'
    when 'new zealand' then 'NZ'
    when 'nicaragua' then 'NI'
    when 'niger' then 'NE'
    when 'nigeria' then 'NG'
    when 'niue' then 'NU'
    when 'norfolk island' then 'NF'
    when 'north macedonia' then 'MK'
    when 'northern mariana islands' then 'MP'
    when 'norway' then 'NO'
    when 'oman' then 'OM'
    when 'pakistan' then 'PK'
    when 'palau' then 'PW'
    when 'palestine, state of' then 'PS'
    when 'panama' then 'PA'
    when 'papua new guinea' then 'PG'
    when 'paraguay' then 'PY'
    when 'peru' then 'PE'
    when 'philippines' then 'PH'
    when 'pitcairn' then 'PN'
    when 'poland' then 'PL'
    when 'portugal' then 'PT'
    when 'puerto rico' then 'PR'
    when 'qatar' then 'QA'
    when 'romania' then 'RO'
    when 'russian federation' then 'RU'
    when 'rwanda' then 'RW'
    when 'réunion' then 'RE'
    when 'saint barthélemy' then 'BL'
    when 'saint helena, ascension and tristan da cunha' then 'SH'
    when 'saint kitts and nevis' then 'KN'
    when 'saint lucia' then 'LC'
    when 'saint martin (french part)' then 'MF'
    when 'saint pierre and miquelon' then 'PM'
    when 'saint vincent and the grenadines' then 'VC'
    when 'samoa' then 'WS'
    when 'san marino' then 'SM'
    when 'sao tome and principe' then 'ST'
    when 'saudi arabia' then 'SA'
    when 'senegal' then 'SN'
    when 'serbia' then 'RS'
    when 'seychelles' then 'SC'
    when 'sierra leone' then 'SL'
    when 'singapore' then 'SG'
    when 'sint maarten (dutch part)' then 'SX'
    when 'slovakia' then 'SK'
    when 'slovenia' then 'SI'
    when 'solomon islands' then 'SB'
    when 'somalia' then 'SO'
    when 'south africa' then 'ZA'
    when 'south georgia and the south sandwich islands' then 'GS'
    when 'south sudan' then 'SS'
    when 'spain' then 'ES'
    when 'sri lanka' then 'LK'
    when 'sudan' then 'SD'
    when 'suriname' then 'SR'
    when 'svalbard and jan mayen' then 'SJ'
    when 'sweden' then 'SE'
    when 'switzerland' then 'CH'
    when 'syrian arab republic' then 'SY'
    when 'taiwan, province of china' then 'TW'
    when 'tajikistan' then 'TJ'
    when 'tanzania, united republic of' then 'TZ'
    when 'thailand' then 'TH'
    when 'timor-leste' then 'TL'
    when 'togo' then 'TG'
    when 'tokelau' then 'TK'
    when 'tonga' then 'TO'
    when 'trinidad and tobago' then 'TT'
    when 'tunisia' then 'TN'
    when 'turkmenistan' then 'TM'
    when 'turks and caicos islands' then 'TC'
    when 'tuvalu' then 'TV'
    when 'türkiye' then 'TR'
    when 'uganda' then 'UG'
    when 'ukraine' then 'UA'
    when 'united arab emirates' then 'AE'
    when 'united kingdom' then 'GB'
    when 'united states' then 'US'
    when 'united states minor outlying islands' then 'UM'
    when 'uruguay' then 'UY'
    when 'uzbekistan' then 'UZ'
    when 'vanuatu' then 'VU'
    when 'venezuela, bolivarian republic of' then 'VE'
    when 'viet nam' then 'VN'
    when 'virgin islands, british' then 'VG'
    when 'virgin islands, u.s.' then 'VI'
    when 'wallis and futuna' then 'WF'
    when 'western sahara' then 'EH'
    when 'yemen' then 'YE'
    when 'zambia' then 'ZM'
    when 'zimbabwe' then 'ZW'
    when 'åland islands' then 'AX'
    when 'usa' then 'US'
    when 'united states of america' then 'US'
    when 'uk' then 'GB'
    when 'great britain' then 'GB'
    when 'south korea' then 'KR'
    when 'north korea' then 'KP'
    when 'russia' then 'RU'
    when 'iran' then 'IR'
    when 'syria' then 'SY'
    when 'bolivia' then 'BO'
    when 'venezuela' then 'VE'
    when 'taiwan' then 'TW'
    when 'kosovo' then 'XK'
    when 'ivory coast' then 'CI'
    when 'czech republic' then 'CZ'
    when 'vietnam' then 'VN'
    when 'brunei' then 'BN'
    when 'laos' then 'LA'
    when 'moldova' then 'MD'
    when 'tanzania' then 'TZ'
    when 'sao tome and principe' then 'ST'
    when 'cape verde' then 'CV'
    when 'swaziland' then 'SZ'
    when 'macedonia' then 'MK'
    when 'turkey' then 'TR'
    when 'uae' then 'AE'
    when 'united arab emirates' then 'AE'
    else null end
from public.profiles p left join public.profile_locations l on l.profile_id=p.id
on conflict(user_id) do nothing;

-- A private list. A friend cannot see whether they have been added to another
-- member's Close Friends list; only the owner can read their rows.
create table if not exists public.frnxup_close_friends (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(owner_id,friend_id),
  check(owner_id<>friend_id)
);

-- New users created after this migration also receive default font, events and
-- private birthday preference rows. The trigger is separate from the original
-- auth.users bootstrap so it works for any trusted profile creation path.
create or replace function public.frnxup_bootstrap_member_preferences()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profile_details(profile_id) values(new.id) on conflict(profile_id) do nothing;
  insert into public.frnxup_user_preferences(user_id) values(new.id) on conflict(user_id) do nothing;
  insert into public.frnxup_private_birthday(user_id) values(new.id) on conflict(user_id) do nothing;
  return new;
end $$;
drop trigger if exists frnxup_bootstrap_member_preferences on public.profiles;
create trigger frnxup_bootstrap_member_preferences after insert on public.profiles
for each row execute function public.frnxup_bootstrap_member_preferences();

-- -----------------------------------------------------------------------------
-- Event calendar and yearly date overrides.
-- date_rule types: fixed, easter_offset, nth_weekday, last_weekday, manual.
-- Manual and estimated lunar dates are stored as annual occurrences and can be
-- corrected by the Admin Event Manager after local authority confirmation.
-- -----------------------------------------------------------------------------
create table if not exists public.frnxup_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,90}$'),
  title text not null check (char_length(title) between 2 and 120),
  category text not null default 'awareness' check (category in ('celebration','religious','cultural','national','awareness','seasonal')),
  region_code text not null default 'GLOBAL',
  date_rule jsonb not null default '{}'::jsonb check (jsonb_typeof(date_rule)='object'),
  greeting_title text not null default '',
  greeting_body text not null default '',
  emoji text not null default '🎉',
  accent text not null default '#76519B',
  image_url text,
  animation_url text,
  send_dm boolean not null default false,
  show_dashboard boolean not null default true,
  send_notification boolean not null default true,
  is_active boolean not null default true,
  priority integer not null default 100,
  source_note text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  check (region_code='GLOBAL' or region_code ~ '^[A-Z]{2}$'),
  check (accent ~ '^#[0-9A-Fa-f]{6}$')
);
create index if not exists frnxup_events_active_region_idx on public.frnxup_events(is_active,region_code,priority);

create table if not exists public.frnxup_event_occurrences (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.frnxup_events(id) on delete cascade,
  event_year integer not null check(event_year between 2020 and 2200),
  event_date date not null,
  is_provisional boolean not null default false,
  notes text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique(event_id,event_year)
);

create table if not exists public.frnxup_event_settings (
  singleton boolean primary key default true check(singleton),
  system_sender_id uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into public.frnxup_event_settings(singleton) values(true) on conflict(singleton) do nothing;

create table if not exists public.frnxup_celebration_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid references public.frnxup_events(id) on delete set null,
  occasion_key text not null,
  card_title text not null,
  card_body text not null default '',
  emoji text not null default '🎉',
  accent text not null default '#76519B',
  image_url text,
  animation_url text,
  celebration_date date not null,
  received_at timestamptz not null default now(),
  unique(user_id,occasion_key,celebration_date)
);
create index if not exists frnxup_celebration_memories_user_idx on public.frnxup_celebration_memories(user_id,received_at desc);

create table if not exists public.frnxup_celebration_deliveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid references public.frnxup_events(id) on delete set null,
  occasion_key text not null,
  celebration_date date not null,
  dm_message_id uuid references public.messages(id) on delete set null,
  notification_id uuid references public.notifications(id) on delete set null,
  dm_sent_at timestamptz,
  notification_sent_at timestamptz,
  processed_at timestamptz not null default now(),
  unique(user_id,occasion_key,celebration_date)
);
alter table public.frnxup_celebration_deliveries add column if not exists dm_attempts integer not null default 0;
alter table public.frnxup_celebration_deliveries add column if not exists last_error text;

create table if not exists public.frnxup_birthday_friend_notices (
  birthday_user_id uuid not null references public.profiles(id) on delete cascade,
  recipient_user_id uuid not null references public.profiles(id) on delete cascade,
  birthday_date date not null,
  notification_id uuid references public.notifications(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key(birthday_user_id,recipient_user_id,birthday_date),
  check(birthday_user_id<>recipient_user_id)
);

-- The card is stored as structured data on the existing DM message, so it uses
-- Frnxup's current conversation and receipt/notification system.
alter table public.messages add column if not exists system_label text;
alter table public.messages add column if not exists system_card jsonb;

-- -----------------------------------------------------------------------------
-- Date helpers.
-- -----------------------------------------------------------------------------
create or replace function public.frnxup_gregorian_easter(p_year integer)
returns date language plpgsql immutable as $$
declare a integer; b integer; c integer; d integer; e integer; f integer; g integer; h integer; i integer; k integer; l integer; m integer; mm integer; dd integer;
begin
  a:=p_year%19; b:=p_year/100; c:=p_year%100; d:=b/4; e:=b%4; f:=(b+8)/25; g:=(b-f+1)/3;
  h:=(19*a+b-d-g+15)%30; i:=c/4; k:=c%4; l:=(32+2*e+2*i-h-k)%7; m:=(a+11*h+22*l)/451;
  mm:=(h+l-7*m+114)/31; dd:=((h+l-7*m+114)%31)+1;
  return make_date(p_year,mm,dd);
end $$;

create or replace function public.frnxup_event_date(p_event_id uuid,p_year integer)
returns date language plpgsql stable security definer set search_path=public as $$
declare r jsonb; v_month integer; v_day integer; v_weekday integer; v_occurrence integer; v_first date; v_last date; v_base date; v_date date;
begin
  select event_date into v_date from public.frnxup_event_occurrences where event_id=p_event_id and event_year=p_year;
  if v_date is not null then return v_date; end if;
  select date_rule into r from public.frnxup_events where id=p_event_id and is_active=true;
  if r is null then return null; end if;
  case coalesce(r->>'type','')
    when 'fixed' then
      v_month:=nullif(r->>'month','')::integer; v_day:=nullif(r->>'day','')::integer;
      if v_month between 1 and 12 and v_day between 1 and 31 then
        begin return make_date(p_year,v_month,v_day); exception when others then return null; end;
      end if;
      return null;
    when 'easter_offset' then
      return public.frnxup_gregorian_easter(p_year)+coalesce(nullif(r->>'offset_days','')::integer,0);
    when 'nth_weekday' then
      v_month:=nullif(r->>'month','')::integer; v_weekday:=nullif(r->>'weekday','')::integer; v_occurrence:=nullif(r->>'occurrence','')::integer;
      if v_month not between 1 and 12 or v_weekday not between 0 and 6 or v_occurrence not between 1 and 5 then return null; end if;
      v_first:=make_date(p_year,v_month,1);
      v_base:=v_first+((v_weekday-extract(dow from v_first)::integer+7)%7)+7*(v_occurrence-1);
      if extract(month from v_base)::integer<>v_month then return null; end if;
      return v_base;
    when 'last_weekday' then
      v_month:=nullif(r->>'month','')::integer; v_weekday:=nullif(r->>'weekday','')::integer;
      if v_month not between 1 and 12 or v_weekday not between 0 and 6 then return null; end if;
      v_last:=(make_date(p_year,v_month,1)+interval '1 month - 1 day')::date;
      return v_last-((extract(dow from v_last)::integer-v_weekday+7)%7);
    else return null;
  end case;
end $$;

create or replace function public.frnxup_local_date(p_timezone text)
returns date language plpgsql stable as $$
begin
  return (now() at time zone coalesce(nullif(p_timezone,''),'Africa/Lagos'))::date;
exception when invalid_parameter_value then
  return (now() at time zone 'Africa/Lagos')::date;
end $$;

-- The daily process sends cards from a dedicated Frnxup sender profile. The
-- Admin Event Manager lets the owner/admin select that account. If not set,
-- the active platform owner is used as a transitional fallback.
create or replace function public.frnxup_send_celebration_dm(
  p_user_id uuid,p_body text,p_card jsonb
) returns uuid language plpgsql security definer set search_path=public as $$
declare v_sender uuid; v_conversation uuid; v_message uuid;
begin
  select system_sender_id into v_sender from public.frnxup_event_settings where singleton=true;
  if v_sender is null then
    select id into v_sender from public.profiles where role='owner' and account_status='active' order by created_at limit 1;
  end if;
  if v_sender is null then raise warning 'Frnxup system sender profile is not configured; celebration DM skipped.'; return null; end if;
  if p_user_id is null or p_user_id=v_sender or not exists(select 1 from public.profiles where id=p_user_id and account_status='active') then return null; end if;
  if exists(select 1 from public.user_blocks where (blocker_id=v_sender and blocked_id=p_user_id) or (blocker_id=p_user_id and blocked_id=v_sender)) then return null; end if;
  if not public.site_setting_enabled('messaging_enabled',true) then return null; end if;

  select c.id into v_conversation
  from public.conversations c
  where c.kind='dm' and c.status='active'
    and exists(select 1 from public.conversation_members cm where cm.conversation_id=c.id and cm.user_id=v_sender)
    and exists(select 1 from public.conversation_members cm where cm.conversation_id=c.id and cm.user_id=p_user_id)
    and (select count(*) from public.conversation_members cm where cm.conversation_id=c.id)=2
  order by c.last_message_at desc limit 1;
  if v_conversation is null then
    insert into public.conversations(kind,created_by) values('dm',v_sender) returning id into v_conversation;
    insert into public.conversation_members(conversation_id,user_id,role) values
      (v_conversation,v_sender,'admin'),(v_conversation,p_user_id,'member') on conflict do nothing;
  end if;
  insert into public.messages(conversation_id,sender_id,body,system_label,system_card)
  values(v_conversation,v_sender,left(coalesce(p_body,'A special greeting from Frnxup.'),5000),'Frnxup Celebrations',coalesce(p_card,'{}'::jsonb))
  returning id into v_message;
  return v_message;
end $$;
revoke all on function public.frnxup_send_celebration_dm(uuid,text,jsonb) from public,anon,authenticated;

-- A member can fetch public/global and their chosen-country calendar only.
create or replace function public.frnxup_get_celebrations_for_user(p_days integer default 30)
returns table(
  event_id uuid,slug text,title text,category text,region_code text,event_date date,is_provisional boolean,
  greeting_title text,greeting_body text,emoji text,accent text,image_url text,animation_url text,days_until integer,is_today boolean,source_note text
) language plpgsql stable security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_country text; v_tz text; v_today date; e record; v_date date; v_provisional boolean; v_enabled boolean; v_religious boolean;
begin
  if v_uid is null then return; end if;
  select coalesce(pref.country_code,case lower(trim(coalesce(loc.country,'')))
    when 'afghanistan' then 'AF'
    when 'albania' then 'AL'
    when 'algeria' then 'DZ'
    when 'american samoa' then 'AS'
    when 'andorra' then 'AD'
    when 'angola' then 'AO'
    when 'anguilla' then 'AI'
    when 'antarctica' then 'AQ'
    when 'antigua and barbuda' then 'AG'
    when 'argentina' then 'AR'
    when 'armenia' then 'AM'
    when 'aruba' then 'AW'
    when 'australia' then 'AU'
    when 'austria' then 'AT'
    when 'azerbaijan' then 'AZ'
    when 'bahamas' then 'BS'
    when 'bahrain' then 'BH'
    when 'bangladesh' then 'BD'
    when 'barbados' then 'BB'
    when 'belarus' then 'BY'
    when 'belgium' then 'BE'
    when 'belize' then 'BZ'
    when 'benin' then 'BJ'
    when 'bermuda' then 'BM'
    when 'bhutan' then 'BT'
    when 'bolivia, plurinational state of' then 'BO'
    when 'bonaire, sint eustatius and saba' then 'BQ'
    when 'bosnia and herzegovina' then 'BA'
    when 'botswana' then 'BW'
    when 'bouvet island' then 'BV'
    when 'brazil' then 'BR'
    when 'british indian ocean territory' then 'IO'
    when 'brunei darussalam' then 'BN'
    when 'bulgaria' then 'BG'
    when 'burkina faso' then 'BF'
    when 'burundi' then 'BI'
    when 'cabo verde' then 'CV'
    when 'cambodia' then 'KH'
    when 'cameroon' then 'CM'
    when 'canada' then 'CA'
    when 'cayman islands' then 'KY'
    when 'central african republic' then 'CF'
    when 'chad' then 'TD'
    when 'chile' then 'CL'
    when 'china' then 'CN'
    when 'christmas island' then 'CX'
    when 'cocos (keeling) islands' then 'CC'
    when 'colombia' then 'CO'
    when 'comoros' then 'KM'
    when 'congo' then 'CG'
    when 'congo, the democratic republic of the' then 'CD'
    when 'cook islands' then 'CK'
    when 'costa rica' then 'CR'
    when 'croatia' then 'HR'
    when 'cuba' then 'CU'
    when 'curaçao' then 'CW'
    when 'cyprus' then 'CY'
    when 'czechia' then 'CZ'
    when 'côte d''ivoire' then 'CI'
    when 'denmark' then 'DK'
    when 'djibouti' then 'DJ'
    when 'dominica' then 'DM'
    when 'dominican republic' then 'DO'
    when 'ecuador' then 'EC'
    when 'egypt' then 'EG'
    when 'el salvador' then 'SV'
    when 'equatorial guinea' then 'GQ'
    when 'eritrea' then 'ER'
    when 'estonia' then 'EE'
    when 'eswatini' then 'SZ'
    when 'ethiopia' then 'ET'
    when 'falkland islands (malvinas)' then 'FK'
    when 'faroe islands' then 'FO'
    when 'fiji' then 'FJ'
    when 'finland' then 'FI'
    when 'france' then 'FR'
    when 'french guiana' then 'GF'
    when 'french polynesia' then 'PF'
    when 'french southern territories' then 'TF'
    when 'gabon' then 'GA'
    when 'gambia' then 'GM'
    when 'georgia' then 'GE'
    when 'germany' then 'DE'
    when 'ghana' then 'GH'
    when 'gibraltar' then 'GI'
    when 'greece' then 'GR'
    when 'greenland' then 'GL'
    when 'grenada' then 'GD'
    when 'guadeloupe' then 'GP'
    when 'guam' then 'GU'
    when 'guatemala' then 'GT'
    when 'guernsey' then 'GG'
    when 'guinea' then 'GN'
    when 'guinea-bissau' then 'GW'
    when 'guyana' then 'GY'
    when 'haiti' then 'HT'
    when 'heard island and mcdonald islands' then 'HM'
    when 'holy see (vatican city state)' then 'VA'
    when 'honduras' then 'HN'
    when 'hong kong' then 'HK'
    when 'hungary' then 'HU'
    when 'iceland' then 'IS'
    when 'india' then 'IN'
    when 'indonesia' then 'ID'
    when 'iran, islamic republic of' then 'IR'
    when 'iraq' then 'IQ'
    when 'ireland' then 'IE'
    when 'isle of man' then 'IM'
    when 'israel' then 'IL'
    when 'italy' then 'IT'
    when 'jamaica' then 'JM'
    when 'japan' then 'JP'
    when 'jersey' then 'JE'
    when 'jordan' then 'JO'
    when 'kazakhstan' then 'KZ'
    when 'kenya' then 'KE'
    when 'kiribati' then 'KI'
    when 'korea, democratic people''s republic of' then 'KP'
    when 'korea, republic of' then 'KR'
    when 'kuwait' then 'KW'
    when 'kyrgyzstan' then 'KG'
    when 'lao people''s democratic republic' then 'LA'
    when 'latvia' then 'LV'
    when 'lebanon' then 'LB'
    when 'lesotho' then 'LS'
    when 'liberia' then 'LR'
    when 'libya' then 'LY'
    when 'liechtenstein' then 'LI'
    when 'lithuania' then 'LT'
    when 'luxembourg' then 'LU'
    when 'macao' then 'MO'
    when 'madagascar' then 'MG'
    when 'malawi' then 'MW'
    when 'malaysia' then 'MY'
    when 'maldives' then 'MV'
    when 'mali' then 'ML'
    when 'malta' then 'MT'
    when 'marshall islands' then 'MH'
    when 'martinique' then 'MQ'
    when 'mauritania' then 'MR'
    when 'mauritius' then 'MU'
    when 'mayotte' then 'YT'
    when 'mexico' then 'MX'
    when 'micronesia, federated states of' then 'FM'
    when 'moldova, republic of' then 'MD'
    when 'monaco' then 'MC'
    when 'mongolia' then 'MN'
    when 'montenegro' then 'ME'
    when 'montserrat' then 'MS'
    when 'morocco' then 'MA'
    when 'mozambique' then 'MZ'
    when 'myanmar' then 'MM'
    when 'namibia' then 'NA'
    when 'nauru' then 'NR'
    when 'nepal' then 'NP'
    when 'netherlands' then 'NL'
    when 'new caledonia' then 'NC'
    when 'new zealand' then 'NZ'
    when 'nicaragua' then 'NI'
    when 'niger' then 'NE'
    when 'nigeria' then 'NG'
    when 'niue' then 'NU'
    when 'norfolk island' then 'NF'
    when 'north macedonia' then 'MK'
    when 'northern mariana islands' then 'MP'
    when 'norway' then 'NO'
    when 'oman' then 'OM'
    when 'pakistan' then 'PK'
    when 'palau' then 'PW'
    when 'palestine, state of' then 'PS'
    when 'panama' then 'PA'
    when 'papua new guinea' then 'PG'
    when 'paraguay' then 'PY'
    when 'peru' then 'PE'
    when 'philippines' then 'PH'
    when 'pitcairn' then 'PN'
    when 'poland' then 'PL'
    when 'portugal' then 'PT'
    when 'puerto rico' then 'PR'
    when 'qatar' then 'QA'
    when 'romania' then 'RO'
    when 'russian federation' then 'RU'
    when 'rwanda' then 'RW'
    when 'réunion' then 'RE'
    when 'saint barthélemy' then 'BL'
    when 'saint helena, ascension and tristan da cunha' then 'SH'
    when 'saint kitts and nevis' then 'KN'
    when 'saint lucia' then 'LC'
    when 'saint martin (french part)' then 'MF'
    when 'saint pierre and miquelon' then 'PM'
    when 'saint vincent and the grenadines' then 'VC'
    when 'samoa' then 'WS'
    when 'san marino' then 'SM'
    when 'sao tome and principe' then 'ST'
    when 'saudi arabia' then 'SA'
    when 'senegal' then 'SN'
    when 'serbia' then 'RS'
    when 'seychelles' then 'SC'
    when 'sierra leone' then 'SL'
    when 'singapore' then 'SG'
    when 'sint maarten (dutch part)' then 'SX'
    when 'slovakia' then 'SK'
    when 'slovenia' then 'SI'
    when 'solomon islands' then 'SB'
    when 'somalia' then 'SO'
    when 'south africa' then 'ZA'
    when 'south georgia and the south sandwich islands' then 'GS'
    when 'south sudan' then 'SS'
    when 'spain' then 'ES'
    when 'sri lanka' then 'LK'
    when 'sudan' then 'SD'
    when 'suriname' then 'SR'
    when 'svalbard and jan mayen' then 'SJ'
    when 'sweden' then 'SE'
    when 'switzerland' then 'CH'
    when 'syrian arab republic' then 'SY'
    when 'taiwan, province of china' then 'TW'
    when 'tajikistan' then 'TJ'
    when 'tanzania, united republic of' then 'TZ'
    when 'thailand' then 'TH'
    when 'timor-leste' then 'TL'
    when 'togo' then 'TG'
    when 'tokelau' then 'TK'
    when 'tonga' then 'TO'
    when 'trinidad and tobago' then 'TT'
    when 'tunisia' then 'TN'
    when 'turkmenistan' then 'TM'
    when 'turks and caicos islands' then 'TC'
    when 'tuvalu' then 'TV'
    when 'türkiye' then 'TR'
    when 'uganda' then 'UG'
    when 'ukraine' then 'UA'
    when 'united arab emirates' then 'AE'
    when 'united kingdom' then 'GB'
    when 'united states' then 'US'
    when 'united states minor outlying islands' then 'UM'
    when 'uruguay' then 'UY'
    when 'uzbekistan' then 'UZ'
    when 'vanuatu' then 'VU'
    when 'venezuela, bolivarian republic of' then 'VE'
    when 'viet nam' then 'VN'
    when 'virgin islands, british' then 'VG'
    when 'virgin islands, u.s.' then 'VI'
    when 'wallis and futuna' then 'WF'
    when 'western sahara' then 'EH'
    when 'yemen' then 'YE'
    when 'zambia' then 'ZM'
    when 'zimbabwe' then 'ZW'
    when 'åland islands' then 'AX'
    when 'usa' then 'US'
    when 'united states of america' then 'US'
    when 'uk' then 'GB'
    when 'great britain' then 'GB'
    when 'south korea' then 'KR'
    when 'north korea' then 'KP'
    when 'russia' then 'RU'
    when 'iran' then 'IR'
    when 'syria' then 'SY'
    when 'bolivia' then 'BO'
    when 'venezuela' then 'VE'
    when 'taiwan' then 'TW'
    when 'kosovo' then 'XK'
    when 'ivory coast' then 'CI'
    when 'czech republic' then 'CZ'
    when 'vietnam' then 'VN'
    when 'brunei' then 'BN'
    when 'laos' then 'LA'
    when 'moldova' then 'MD'
    when 'tanzania' then 'TZ'
    when 'sao tome and principe' then 'ST'
    when 'cape verde' then 'CV'
    when 'swaziland' then 'SZ'
    when 'macedonia' then 'MK'
    when 'turkey' then 'TR'
    when 'uae' then 'AE'
    when 'united arab emirates' then 'AE'
    else 'GLOBAL' end),
    coalesce(pref.timezone,'Africa/Lagos'),
    coalesce(pref.celebrations_enabled,true),coalesce(pref.religious_events_enabled,true)
  into v_country,v_tz,v_enabled,v_religious
  from public.profiles p left join public.frnxup_user_preferences pref on pref.user_id=p.id
  left join public.profile_locations loc on loc.profile_id=p.id where p.id=v_uid;
  if not coalesce(v_enabled,true) then return; end if;
  v_today:=public.frnxup_local_date(v_tz);
  for e in select ev.* from public.frnxup_events ev
    where ev.is_active and ev.show_dashboard and (ev.region_code='GLOBAL' or ev.region_code=v_country)
      and (ev.category<>'religious' or coalesce(v_religious,true))
    order by ev.priority,ev.title
  loop
    v_date:=public.frnxup_event_date(e.id,extract(year from v_today)::integer);
    if v_date is null or v_date<v_today then v_date:=public.frnxup_event_date(e.id,extract(year from v_today)::integer+1); end if;
    if v_date is null or v_date>v_today+greatest(1,least(coalesce(p_days,30),365)) then continue; end if;
    select coalesce(o.is_provisional,false) into v_provisional from public.frnxup_event_occurrences o where o.event_id=e.id and o.event_year=extract(year from v_date)::integer;
    event_id:=e.id; slug:=e.slug; title:=e.title; category:=e.category; region_code:=e.region_code; event_date:=v_date;
    is_provisional:=coalesce(v_provisional,false); greeting_title:=e.greeting_title; greeting_body:=e.greeting_body; emoji:=e.emoji; accent:=e.accent;
    image_url:=e.image_url; animation_url:=e.animation_url; days_until:=v_date-v_today; is_today:=(v_date=v_today); source_note:=e.source_note;
    return next;
  end loop;
end $$;
revoke all on function public.frnxup_get_celebrations_for_user(integer) from public,anon;
grant execute on function public.frnxup_get_celebrations_for_user(integer) to authenticated;

-- The scheduler calls this every hour. Each member's own timezone is used, so
-- an event/birthday appears on the correct local calendar day. Unique keys make
-- repeat calls safe and prevent duplicate cards, DMs and notices.
create or replace function public.process_frnxup_daily_celebrations()
returns jsonb language plpgsql security definer set search_path=public as $$
declare u record; e record; f record; v_day date; v_date date; v_country text; v_occasion text; v_delivery uuid; v_message uuid; v_notification uuid; v_dm_sent_at timestamptz; v_notification_sent_at timestamptz; v_memory uuid; v_notice_user uuid; v_card jsonb; v_body text; v_count_birthday integer:=0; v_count_events integer:=0; v_count_dms integer:=0; v_count_notices integer:=0; v_days_before integer; v_dm_attempts integer;
begin
  for u in
    select p.id,p.display_name,p.username,p.account_status,bd.birth_date,bd.visibility as birthday_visibility,bd.dm_enabled as birthday_dm_enabled,bd.friend_notifications_enabled as birthday_friend_notifications_enabled,
      coalesce(pref.timezone, bd.timezone, 'Africa/Lagos') as timezone,
      coalesce(pref.country_code,case lower(trim(coalesce(loc.country,'')))
    when 'afghanistan' then 'AF'
    when 'albania' then 'AL'
    when 'algeria' then 'DZ'
    when 'american samoa' then 'AS'
    when 'andorra' then 'AD'
    when 'angola' then 'AO'
    when 'anguilla' then 'AI'
    when 'antarctica' then 'AQ'
    when 'antigua and barbuda' then 'AG'
    when 'argentina' then 'AR'
    when 'armenia' then 'AM'
    when 'aruba' then 'AW'
    when 'australia' then 'AU'
    when 'austria' then 'AT'
    when 'azerbaijan' then 'AZ'
    when 'bahamas' then 'BS'
    when 'bahrain' then 'BH'
    when 'bangladesh' then 'BD'
    when 'barbados' then 'BB'
    when 'belarus' then 'BY'
    when 'belgium' then 'BE'
    when 'belize' then 'BZ'
    when 'benin' then 'BJ'
    when 'bermuda' then 'BM'
    when 'bhutan' then 'BT'
    when 'bolivia, plurinational state of' then 'BO'
    when 'bonaire, sint eustatius and saba' then 'BQ'
    when 'bosnia and herzegovina' then 'BA'
    when 'botswana' then 'BW'
    when 'bouvet island' then 'BV'
    when 'brazil' then 'BR'
    when 'british indian ocean territory' then 'IO'
    when 'brunei darussalam' then 'BN'
    when 'bulgaria' then 'BG'
    when 'burkina faso' then 'BF'
    when 'burundi' then 'BI'
    when 'cabo verde' then 'CV'
    when 'cambodia' then 'KH'
    when 'cameroon' then 'CM'
    when 'canada' then 'CA'
    when 'cayman islands' then 'KY'
    when 'central african republic' then 'CF'
    when 'chad' then 'TD'
    when 'chile' then 'CL'
    when 'china' then 'CN'
    when 'christmas island' then 'CX'
    when 'cocos (keeling) islands' then 'CC'
    when 'colombia' then 'CO'
    when 'comoros' then 'KM'
    when 'congo' then 'CG'
    when 'congo, the democratic republic of the' then 'CD'
    when 'cook islands' then 'CK'
    when 'costa rica' then 'CR'
    when 'croatia' then 'HR'
    when 'cuba' then 'CU'
    when 'curaçao' then 'CW'
    when 'cyprus' then 'CY'
    when 'czechia' then 'CZ'
    when 'côte d''ivoire' then 'CI'
    when 'denmark' then 'DK'
    when 'djibouti' then 'DJ'
    when 'dominica' then 'DM'
    when 'dominican republic' then 'DO'
    when 'ecuador' then 'EC'
    when 'egypt' then 'EG'
    when 'el salvador' then 'SV'
    when 'equatorial guinea' then 'GQ'
    when 'eritrea' then 'ER'
    when 'estonia' then 'EE'
    when 'eswatini' then 'SZ'
    when 'ethiopia' then 'ET'
    when 'falkland islands (malvinas)' then 'FK'
    when 'faroe islands' then 'FO'
    when 'fiji' then 'FJ'
    when 'finland' then 'FI'
    when 'france' then 'FR'
    when 'french guiana' then 'GF'
    when 'french polynesia' then 'PF'
    when 'french southern territories' then 'TF'
    when 'gabon' then 'GA'
    when 'gambia' then 'GM'
    when 'georgia' then 'GE'
    when 'germany' then 'DE'
    when 'ghana' then 'GH'
    when 'gibraltar' then 'GI'
    when 'greece' then 'GR'
    when 'greenland' then 'GL'
    when 'grenada' then 'GD'
    when 'guadeloupe' then 'GP'
    when 'guam' then 'GU'
    when 'guatemala' then 'GT'
    when 'guernsey' then 'GG'
    when 'guinea' then 'GN'
    when 'guinea-bissau' then 'GW'
    when 'guyana' then 'GY'
    when 'haiti' then 'HT'
    when 'heard island and mcdonald islands' then 'HM'
    when 'holy see (vatican city state)' then 'VA'
    when 'honduras' then 'HN'
    when 'hong kong' then 'HK'
    when 'hungary' then 'HU'
    when 'iceland' then 'IS'
    when 'india' then 'IN'
    when 'indonesia' then 'ID'
    when 'iran, islamic republic of' then 'IR'
    when 'iraq' then 'IQ'
    when 'ireland' then 'IE'
    when 'isle of man' then 'IM'
    when 'israel' then 'IL'
    when 'italy' then 'IT'
    when 'jamaica' then 'JM'
    when 'japan' then 'JP'
    when 'jersey' then 'JE'
    when 'jordan' then 'JO'
    when 'kazakhstan' then 'KZ'
    when 'kenya' then 'KE'
    when 'kiribati' then 'KI'
    when 'korea, democratic people''s republic of' then 'KP'
    when 'korea, republic of' then 'KR'
    when 'kuwait' then 'KW'
    when 'kyrgyzstan' then 'KG'
    when 'lao people''s democratic republic' then 'LA'
    when 'latvia' then 'LV'
    when 'lebanon' then 'LB'
    when 'lesotho' then 'LS'
    when 'liberia' then 'LR'
    when 'libya' then 'LY'
    when 'liechtenstein' then 'LI'
    when 'lithuania' then 'LT'
    when 'luxembourg' then 'LU'
    when 'macao' then 'MO'
    when 'madagascar' then 'MG'
    when 'malawi' then 'MW'
    when 'malaysia' then 'MY'
    when 'maldives' then 'MV'
    when 'mali' then 'ML'
    when 'malta' then 'MT'
    when 'marshall islands' then 'MH'
    when 'martinique' then 'MQ'
    when 'mauritania' then 'MR'
    when 'mauritius' then 'MU'
    when 'mayotte' then 'YT'
    when 'mexico' then 'MX'
    when 'micronesia, federated states of' then 'FM'
    when 'moldova, republic of' then 'MD'
    when 'monaco' then 'MC'
    when 'mongolia' then 'MN'
    when 'montenegro' then 'ME'
    when 'montserrat' then 'MS'
    when 'morocco' then 'MA'
    when 'mozambique' then 'MZ'
    when 'myanmar' then 'MM'
    when 'namibia' then 'NA'
    when 'nauru' then 'NR'
    when 'nepal' then 'NP'
    when 'netherlands' then 'NL'
    when 'new caledonia' then 'NC'
    when 'new zealand' then 'NZ'
    when 'nicaragua' then 'NI'
    when 'niger' then 'NE'
    when 'nigeria' then 'NG'
    when 'niue' then 'NU'
    when 'norfolk island' then 'NF'
    when 'north macedonia' then 'MK'
    when 'northern mariana islands' then 'MP'
    when 'norway' then 'NO'
    when 'oman' then 'OM'
    when 'pakistan' then 'PK'
    when 'palau' then 'PW'
    when 'palestine, state of' then 'PS'
    when 'panama' then 'PA'
    when 'papua new guinea' then 'PG'
    when 'paraguay' then 'PY'
    when 'peru' then 'PE'
    when 'philippines' then 'PH'
    when 'pitcairn' then 'PN'
    when 'poland' then 'PL'
    when 'portugal' then 'PT'
    when 'puerto rico' then 'PR'
    when 'qatar' then 'QA'
    when 'romania' then 'RO'
    when 'russian federation' then 'RU'
    when 'rwanda' then 'RW'
    when 'réunion' then 'RE'
    when 'saint barthélemy' then 'BL'
    when 'saint helena, ascension and tristan da cunha' then 'SH'
    when 'saint kitts and nevis' then 'KN'
    when 'saint lucia' then 'LC'
    when 'saint martin (french part)' then 'MF'
    when 'saint pierre and miquelon' then 'PM'
    when 'saint vincent and the grenadines' then 'VC'
    when 'samoa' then 'WS'
    when 'san marino' then 'SM'
    when 'sao tome and principe' then 'ST'
    when 'saudi arabia' then 'SA'
    when 'senegal' then 'SN'
    when 'serbia' then 'RS'
    when 'seychelles' then 'SC'
    when 'sierra leone' then 'SL'
    when 'singapore' then 'SG'
    when 'sint maarten (dutch part)' then 'SX'
    when 'slovakia' then 'SK'
    when 'slovenia' then 'SI'
    when 'solomon islands' then 'SB'
    when 'somalia' then 'SO'
    when 'south africa' then 'ZA'
    when 'south georgia and the south sandwich islands' then 'GS'
    when 'south sudan' then 'SS'
    when 'spain' then 'ES'
    when 'sri lanka' then 'LK'
    when 'sudan' then 'SD'
    when 'suriname' then 'SR'
    when 'svalbard and jan mayen' then 'SJ'
    when 'sweden' then 'SE'
    when 'switzerland' then 'CH'
    when 'syrian arab republic' then 'SY'
    when 'taiwan, province of china' then 'TW'
    when 'tajikistan' then 'TJ'
    when 'tanzania, united republic of' then 'TZ'
    when 'thailand' then 'TH'
    when 'timor-leste' then 'TL'
    when 'togo' then 'TG'
    when 'tokelau' then 'TK'
    when 'tonga' then 'TO'
    when 'trinidad and tobago' then 'TT'
    when 'tunisia' then 'TN'
    when 'turkmenistan' then 'TM'
    when 'turks and caicos islands' then 'TC'
    when 'tuvalu' then 'TV'
    when 'türkiye' then 'TR'
    when 'uganda' then 'UG'
    when 'ukraine' then 'UA'
    when 'united arab emirates' then 'AE'
    when 'united kingdom' then 'GB'
    when 'united states' then 'US'
    when 'united states minor outlying islands' then 'UM'
    when 'uruguay' then 'UY'
    when 'uzbekistan' then 'UZ'
    when 'vanuatu' then 'VU'
    when 'venezuela, bolivarian republic of' then 'VE'
    when 'viet nam' then 'VN'
    when 'virgin islands, british' then 'VG'
    when 'virgin islands, u.s.' then 'VI'
    when 'wallis and futuna' then 'WF'
    when 'western sahara' then 'EH'
    when 'yemen' then 'YE'
    when 'zambia' then 'ZM'
    when 'zimbabwe' then 'ZW'
    when 'åland islands' then 'AX'
    when 'usa' then 'US'
    when 'united states of america' then 'US'
    when 'uk' then 'GB'
    when 'great britain' then 'GB'
    when 'south korea' then 'KR'
    when 'north korea' then 'KP'
    when 'russia' then 'RU'
    when 'iran' then 'IR'
    when 'syria' then 'SY'
    when 'bolivia' then 'BO'
    when 'venezuela' then 'VE'
    when 'taiwan' then 'TW'
    when 'kosovo' then 'XK'
    when 'ivory coast' then 'CI'
    when 'czech republic' then 'CZ'
    when 'vietnam' then 'VN'
    when 'brunei' then 'BN'
    when 'laos' then 'LA'
    when 'moldova' then 'MD'
    when 'tanzania' then 'TZ'
    when 'sao tome and principe' then 'ST'
    when 'cape verde' then 'CV'
    when 'swaziland' then 'SZ'
    when 'macedonia' then 'MK'
    when 'turkey' then 'TR'
    when 'uae' then 'AE'
    when 'united arab emirates' then 'AE'
    else 'GLOBAL' end) as country_code,
      coalesce(pref.celebrations_enabled,true) as celebrations_enabled,
      coalesce(pref.event_dashboard_enabled,true) as event_dashboard_enabled,
      coalesce(pref.event_notifications_enabled,true) as event_notifications_enabled,
      coalesce(pref.event_dms_enabled,true) as event_dms_enabled,
      coalesce(pref.awareness_dms_enabled,false) as awareness_dms_enabled,
      coalesce(pref.religious_events_enabled,true) as religious_events_enabled,
      coalesce(pref.event_reminders_enabled,true) as event_reminders_enabled
    from public.profiles p
    left join public.frnxup_private_birthday bd on bd.user_id=p.id
    left join public.profile_details d on d.profile_id=p.id
    left join public.frnxup_user_preferences pref on pref.user_id=p.id
    left join public.profile_locations loc on loc.profile_id=p.id
    where p.account_status='active'
  loop
    v_day:=public.frnxup_local_date(u.timezone);
    if not u.celebrations_enabled then continue; end if;

    -- Personal birthday: self DM and friend notices are separately consented.
    if u.birth_date is not null and to_char(u.birth_date,'MM-DD')=to_char(v_day,'MM-DD') then
      v_occasion:='birthday';
      insert into public.frnxup_celebration_memories(user_id,occasion_key,card_title,card_body,emoji,accent,image_url,animation_url,celebration_date)
      values(u.id,v_occasion,'Happy Birthday, '||coalesce(u.display_name,u.username,'Friend')||'!','Frnxup celebrates you today. Wishing you happiness, good health and a wonderful year ahead.','🎂','#B86B9B','/Asset/celebrations/birthday-card.svg','/Asset/celebrations/birthday-confetti.gif',v_day)
      on conflict(user_id,occasion_key,celebration_date) do nothing returning id into v_memory;
      insert into public.frnxup_celebration_deliveries(user_id,occasion_key,celebration_date)
      values(u.id,v_occasion,v_day) on conflict(user_id,occasion_key,celebration_date) do nothing;
      select id,dm_message_id,notification_id,dm_sent_at,notification_sent_at,dm_attempts into v_delivery,v_message,v_notification,v_dm_sent_at,v_notification_sent_at,v_dm_attempts from public.frnxup_celebration_deliveries
        where user_id=u.id and occasion_key=v_occasion and celebration_date=v_day for update;
      if coalesce(u.birthday_dm_enabled,true) and v_dm_sent_at is null and coalesce(v_dm_attempts,0)<24 then
        v_card:=jsonb_build_object('kind','birthday','title','Happy Birthday, '||coalesce(u.display_name,u.username,'Friend')||'!','body','Frnxup celebrates you today. Wishing you happiness, good health and a wonderful year ahead.','emoji','🎂','accent','#B86B9B','image_url','/Asset/celebrations/birthday-card.svg','animation_url','/Asset/celebrations/birthday-confetti.gif','occasion_key','birthday');
        update public.frnxup_celebration_deliveries set dm_attempts=dm_attempts+1,last_error=null where id=v_delivery;
        begin
          v_message:=public.frnxup_send_celebration_dm(u.id,'Happy Birthday, '||coalesce(u.display_name,u.username,'Friend')||'! Frnxup wishes you a beautiful day and a wonderful year ahead. 🎂',v_card);
          if v_message is not null then update public.frnxup_celebration_deliveries set dm_message_id=v_message,dm_sent_at=now(),last_error=null where id=v_delivery; v_count_dms:=v_count_dms+1;
          else update public.frnxup_celebration_deliveries set last_error='The Frnxup sender or DM conversation is unavailable.' where id=v_delivery; end if;
        exception when others then update public.frnxup_celebration_deliveries set last_error=left(sqlerrm,500) where id=v_delivery;
        end;
      end if;
      if coalesce(u.birthday_friend_notifications_enabled,true) and coalesce(u.birthday_visibility,'private') in ('friends','close_friends') then
        for f in
          select distinct friend_id from (
            select case when fs.user_a=u.id then fs.user_b else fs.user_a end as friend_id
              from public.friendships fs where fs.user_a=u.id or fs.user_b=u.id
          ) friends
          where (u.birthday_visibility='friends' or exists(select 1 from public.frnxup_close_friends cf where cf.owner_id=u.id and cf.friend_id=friends.friend_id))
        loop
          insert into public.frnxup_birthday_friend_notices(birthday_user_id,recipient_user_id,birthday_date)
          values(u.id,f.friend_id,v_day) on conflict do nothing returning birthday_user_id into v_notice_user;
          if v_notice_user is not null then
            insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
            values(f.friend_id,u.id,'friend_birthday','Birthday today','Your Frnxup friend '||coalesce(u.display_name,u.username,'Friend')||' is celebrating a birthday today. Send them your wishes!','profile',u.id)
            returning id into v_notification;
            update public.frnxup_birthday_friend_notices
              set notification_id=v_notification
              where birthday_user_id=u.id and recipient_user_id=f.friend_id and birthday_date=v_day;
            v_count_notices:=v_count_notices+1; v_notice_user:=null;
          end if;
        end loop;
      end if;
      v_count_birthday:=v_count_birthday+1;
    end if;

    -- Public and country-specific events.
    if not u.event_dashboard_enabled and not u.event_notifications_enabled and not u.event_dms_enabled and not u.event_reminders_enabled then continue; end if;
    for e in select ev.* from public.frnxup_events ev
      where ev.is_active and (ev.region_code='GLOBAL' or ev.region_code=u.country_code)
      loop
        v_date:=public.frnxup_event_date(e.id,extract(year from v_day)::integer);
        if v_date is null or v_date<v_day then v_date:=public.frnxup_event_date(e.id,extract(year from v_day)::integer+1); end if;
        if v_date is null then continue; end if;
        if e.category='religious' and not u.religious_events_enabled then continue; end if;
        v_days_before:=v_date-v_day;
        -- Countdown reminders at seven days and one day before the occasion.
        if u.event_reminders_enabled and u.event_notifications_enabled and e.show_dashboard and e.category<>'awareness' and v_days_before in (7,1) then
          v_occasion:='reminder:'||e.slug||':'||v_days_before::text;
          insert into public.frnxup_celebration_deliveries(user_id,event_id,occasion_key,celebration_date)
          values(u.id,e.id,v_occasion,v_day) on conflict(user_id,occasion_key,celebration_date) do nothing;
          select id,notification_id,notification_sent_at into v_delivery,v_notification,v_notification_sent_at from public.frnxup_celebration_deliveries
            where user_id=u.id and occasion_key=v_occasion and celebration_date=v_day for update;
          if v_notification_sent_at is null then
            insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
            values(u.id,null,'frnxup_event_reminder',coalesce(nullif(e.greeting_title,''),e.title),e.title||' is coming up in '||v_days_before||' day(s). Open Frnxup Celebrations to see the countdown.','celebration',e.id)
            returning id into v_notification;
            update public.frnxup_celebration_deliveries set notification_id=v_notification,notification_sent_at=now() where id=v_delivery;
            v_count_notices:=v_count_notices+1;
          end if;
        end if;
        if v_date is distinct from v_day then continue; end if;
        v_occasion:='event:'||e.slug;
        -- Save a card in Celebration Memories regardless of dashboard display;
        -- dashboard visibility and message delivery are separately controlled.
        insert into public.frnxup_celebration_memories(user_id,event_id,occasion_key,card_title,card_body,emoji,accent,image_url,animation_url,celebration_date)
        values(u.id,e.id,v_occasion,coalesce(nullif(e.greeting_title,''),e.title),coalesce(nullif(e.greeting_body,''),e.title||' from Frnxup!'),e.emoji,e.accent,e.image_url,e.animation_url,v_day)
        on conflict(user_id,occasion_key,celebration_date) do nothing;
        insert into public.frnxup_celebration_deliveries(user_id,event_id,occasion_key,celebration_date)
        values(u.id,e.id,v_occasion,v_day) on conflict(user_id,occasion_key,celebration_date) do nothing;
        select id,dm_message_id,notification_id,dm_sent_at,notification_sent_at,dm_attempts into v_delivery,v_message,v_notification,v_dm_sent_at,v_notification_sent_at,v_dm_attempts from public.frnxup_celebration_deliveries
          where user_id=u.id and occasion_key=v_occasion and celebration_date=v_day for update;
        if u.event_notifications_enabled and e.send_notification and v_notification_sent_at is null then
          insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
          values(u.id,null,'frnxup_celebration',coalesce(nullif(e.greeting_title,''),e.title),coalesce(nullif(e.greeting_body,''),e.title||' is being observed today.'),'celebration',e.id)
          returning id into v_notification;
          update public.frnxup_celebration_deliveries set notification_id=v_notification,notification_sent_at=now() where id=v_delivery;
          v_count_notices:=v_count_notices+1;
        end if;
        if u.event_dms_enabled and (e.send_dm or (e.category='awareness' and u.awareness_dms_enabled)) and v_dm_sent_at is null and coalesce(v_dm_attempts,0)<24 then
          v_body:=coalesce(nullif(e.greeting_title,''),e.title)||' — '||coalesce(nullif(e.greeting_body,''),'Warm wishes from Frnxup!');
          v_card:=jsonb_build_object('kind','event','title',coalesce(nullif(e.greeting_title,''),e.title),'body',coalesce(nullif(e.greeting_body,''),'Warm wishes from Frnxup!'),'emoji',e.emoji,'accent',e.accent,'image_url',e.image_url,'animation_url',e.animation_url,'occasion_key',v_occasion);
          update public.frnxup_celebration_deliveries set dm_attempts=dm_attempts+1,last_error=null where id=v_delivery;
          begin
            v_message:=public.frnxup_send_celebration_dm(u.id,v_body,v_card);
            if v_message is not null then update public.frnxup_celebration_deliveries set dm_message_id=v_message,dm_sent_at=now(),last_error=null where id=v_delivery; v_count_dms:=v_count_dms+1;
            else update public.frnxup_celebration_deliveries set last_error='The Frnxup sender or DM conversation is unavailable.' where id=v_delivery; end if;
          exception when others then update public.frnxup_celebration_deliveries set last_error=left(sqlerrm,500) where id=v_delivery;
          end;
        end if;
        v_count_events:=v_count_events+1;
      end loop;
  end loop;
  return jsonb_build_object('ok',true,'birthday_profiles_checked',v_count_birthday,'event_occurrences_processed',v_count_events,'direct_messages_sent',v_count_dms,'notifications_sent',v_count_notices,'processed_at',now());
end $$;
revoke all on function public.process_frnxup_daily_celebrations() from public,anon,authenticated;
grant execute on function public.process_frnxup_daily_celebrations() to service_role;


create or replace function public.frnxup_admin_celebration_metrics()
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required.'; end if;
  select jsonb_build_object(
    'total_events',(select count(*) from public.frnxup_events),
    'active_events',(select count(*) from public.frnxup_events where is_active),
    'global_events',(select count(*) from public.frnxup_events where region_code='GLOBAL' and is_active),
    'deliveries_30d',(select count(*) from public.frnxup_celebration_deliveries where processed_at>=now()-interval '30 days'),
    'dms_sent_30d',(select count(*) from public.frnxup_celebration_deliveries where dm_sent_at>=now()-interval '30 days'),
    'notifications_sent_30d',(select count(*) from public.frnxup_celebration_deliveries where notification_sent_at>=now()-interval '30 days'),
    'failed_or_pending_dms',(select count(*) from public.frnxup_celebration_deliveries where dm_attempts>0 and dm_sent_at is null),
    'birthday_notices_30d',(select count(*) from public.frnxup_birthday_friend_notices where created_at>=now()-interval '30 days'),
    'memories_saved_30d',(select count(*) from public.frnxup_celebration_memories where received_at>=now()-interval '30 days'),
    'last_delivery_errors',coalesce((select jsonb_agg(jsonb_build_object('username',p.username,'occasion',d.occasion_key,'attempts',d.dm_attempts,'error',d.last_error,'processed_at',d.processed_at) order by d.processed_at desc)
      from (select * from public.frnxup_celebration_deliveries where last_error is not null order by processed_at desc limit 10) d
      join public.profiles p on p.id=d.user_id),'[]'::jsonb)
  ) into v;
  return v;
end $$;
revoke all on function public.frnxup_admin_celebration_metrics() from public,anon;
grant execute on function public.frnxup_admin_celebration_metrics() to authenticated;

-- User-to-friend Celebration Studio cards. The server creates or reuses a DM,
-- enforces friendship/block rules and stores a structured card for the chat UI.
create or replace function public.frnxup_send_celebration_card(
  p_friend_id uuid,p_title text,p_body text,p_emoji text default '🎉',
  p_accent text default '#76519B',p_image_url text default null
) returns uuid language plpgsql security definer set search_path=public as $$
declare v_sender uuid:=auth.uid(); v_conversation uuid; v_message uuid; v_card jsonb;
begin
  if v_sender is null then raise exception 'Sign in to send a celebration card.'; end if;
  if p_friend_id is null or p_friend_id=v_sender or not public.are_friends(v_sender,p_friend_id) then
    raise exception 'Celebration cards can only be sent to an accepted Frnxup friend.';
  end if;
  if exists(select 1 from public.user_blocks b where (b.blocker_id=v_sender and b.blocked_id=p_friend_id) or (b.blocker_id=p_friend_id and b.blocked_id=v_sender)) then
    raise exception 'This conversation is not available.';
  end if;
  if not public.site_setting_enabled('messaging_enabled',true) then raise exception 'Direct messaging is currently unavailable.'; end if;
  if char_length(coalesce(p_title,'')) not between 2 and 100 or char_length(coalesce(p_body,'')) not between 2 and 1200 then
    raise exception 'Add a greeting title and a message of 2–1200 characters.';
  end if;
  if coalesce(p_accent,'') !~ '^#[0-9A-Fa-f]{6}$' then p_accent:='#76519B'; end if;
  if p_image_url is not null and (p_image_url !~ '^https://|^/Asset/celebrations/') then p_image_url:=null; end if;
  select c.id into v_conversation from public.conversations c
  where c.kind='dm' and c.status='active'
    and exists(select 1 from public.conversation_members m where m.conversation_id=c.id and m.user_id=v_sender)
    and exists(select 1 from public.conversation_members m where m.conversation_id=c.id and m.user_id=p_friend_id)
    and (select count(*) from public.conversation_members m where m.conversation_id=c.id)=2
  order by c.last_message_at desc limit 1;
  if v_conversation is null then
    insert into public.conversations(kind,created_by) values('dm',v_sender) returning id into v_conversation;
    insert into public.conversation_members(conversation_id,user_id,role) values
      (v_conversation,v_sender,'admin'),(v_conversation,p_friend_id,'member') on conflict do nothing;
  end if;
  v_card:=jsonb_build_object('kind','custom','title',left(p_title,100),'body',left(p_body,1200),
    'emoji',coalesce(nullif(p_emoji,''),'🎉'),'accent',p_accent,'image_url',p_image_url,'created_by',v_sender);
  insert into public.messages(conversation_id,sender_id,body,system_label,system_card)
  values(v_conversation,v_sender,left(p_title||' — '||p_body,5000),'Frnxup Celebration Card',v_card)
  returning id into v_message;
  return v_message;
end $$;
revoke all on function public.frnxup_send_celebration_card(uuid,text,text,text,text,text) from public,anon;
grant execute on function public.frnxup_send_celebration_card(uuid,text,text,text,text,text) to authenticated;

-- -----------------------------------------------------------------------------
-- RLS.
-- -----------------------------------------------------------------------------
alter table public.frnxup_user_preferences enable row level security;
alter table public.frnxup_private_birthday enable row level security;
alter table public.frnxup_close_friends enable row level security;
alter table public.frnxup_events enable row level security;
alter table public.frnxup_event_occurrences enable row level security;
alter table public.frnxup_event_settings enable row level security;
alter table public.frnxup_celebration_memories enable row level security;
alter table public.frnxup_celebration_deliveries enable row level security;
alter table public.frnxup_birthday_friend_notices enable row level security;

drop policy if exists frnxup_private_birthday_own on public.frnxup_private_birthday;
create policy frnxup_private_birthday_own on public.frnxup_private_birthday for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists frnxup_preferences_own on public.frnxup_user_preferences;
create policy frnxup_preferences_own on public.frnxup_user_preferences for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists frnxup_close_friends_own on public.frnxup_close_friends;
create policy frnxup_close_friends_own on public.frnxup_close_friends for all to authenticated
  using(owner_id=auth.uid()) with check(owner_id=auth.uid() and public.are_friends(owner_id,friend_id));
drop policy if exists frnxup_events_read on public.frnxup_events;
create policy frnxup_events_read on public.frnxup_events for select to authenticated using(is_active=true or public.is_admin());
drop policy if exists frnxup_events_admin on public.frnxup_events;
create policy frnxup_events_admin on public.frnxup_events for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists frnxup_event_occurrences_read on public.frnxup_event_occurrences;
create policy frnxup_event_occurrences_read on public.frnxup_event_occurrences for select to authenticated using(true);
drop policy if exists frnxup_event_occurrences_admin on public.frnxup_event_occurrences;
create policy frnxup_event_occurrences_admin on public.frnxup_event_occurrences for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists frnxup_event_settings_admin on public.frnxup_event_settings;
create policy frnxup_event_settings_admin on public.frnxup_event_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists frnxup_celebration_memories_read on public.frnxup_celebration_memories;
create policy frnxup_celebration_memories_read on public.frnxup_celebration_memories for select to authenticated using(user_id=auth.uid());
drop policy if exists frnxup_deliveries_read on public.frnxup_celebration_deliveries;
create policy frnxup_deliveries_read on public.frnxup_celebration_deliveries for select to authenticated using(user_id=auth.uid());
drop policy if exists frnxup_birthday_notices_own on public.frnxup_birthday_friend_notices;
create policy frnxup_birthday_notices_own on public.frnxup_birthday_friend_notices for select to authenticated using(birthday_user_id=auth.uid() or recipient_user_id=auth.uid());

grant select,insert,update,delete on public.frnxup_user_preferences to authenticated;
grant select,insert,update on public.frnxup_private_birthday to authenticated;
grant select,insert,delete on public.frnxup_close_friends to authenticated;
grant select on public.frnxup_events,public.frnxup_event_occurrences,public.frnxup_celebration_memories,public.frnxup_celebration_deliveries,public.frnxup_birthday_friend_notices to authenticated;
grant insert,update,delete on public.frnxup_events,public.frnxup_event_occurrences to authenticated;
grant select,insert,update on public.frnxup_event_settings to authenticated;
grant select,update on public.messages to authenticated;

-- Seed a broad but curated global calendar, together with country-specific
-- dates. Awareness observances appear on dashboards; direct DMs are limited to
-- major celebrations by default to avoid inbox overload. Admins can enable DMs
-- individually from the Event Manager.
insert into public.frnxup_events(slug,title,category,region_code,date_rule,greeting_title,greeting_body,emoji,accent,send_dm,show_dashboard,send_notification,priority,source_note) values
('new-years-day','New Year''s Day','celebration','GLOBAL','{"type":"fixed","month":1,"day":1}','Happy New Year!','May this year bring you fresh opportunities, good health and joyful moments. With love, Frnxup.','🎆','#7352A0',true,true,true,1,'Annual fixed-date observance'),
('world-braille-day','World Braille Day','awareness','GLOBAL','{"type":"fixed","month":1,"day":4}','','A day to recognise Braille and the importance of accessible information.','⠿','#426B8A',false,true,true,70,'UN observance'),
('international-day-of-education','International Day of Education','awareness','GLOBAL','{"type":"fixed","month":1,"day":24}','','Celebrating education, learning and the opportunities they create.','🎓','#4C6EA9',false,true,true,50,'UN observance'),
('international-day-of-clean-energy','International Day of Clean Energy','awareness','GLOBAL','{"type":"fixed","month":1,"day":26}','','A reminder to support clean, reliable and accessible energy.','⚡','#4F927A',false,true,true,80,'UN observance'),
('holocaust-remembrance-day','International Holocaust Remembrance Day','awareness','GLOBAL','{"type":"fixed","month":1,"day":27}','','A day of remembrance and reflection.','🕯️','#6C6473',false,true,true,90,'UN observance'),
('world-wetlands-day','World Wetlands Day','awareness','GLOBAL','{"type":"fixed","month":2,"day":2}','','Celebrating wetlands and the life they sustain.','🪷','#3B897C',false,true,true,80,'International observance'),
('world-cancer-day','World Cancer Day','awareness','GLOBAL','{"type":"fixed","month":2,"day":4}','','Supporting awareness, prevention and compassionate care.','🎗️','#B65D79',false,true,true,55,'International observance'),
('international-day-of-human-fraternity','International Day of Human Fraternity','awareness','GLOBAL','{"type":"fixed","month":2,"day":4}','','Celebrating respect, compassion and understanding across communities.','🤝','#92734D',false,true,true,78,'UN observance'),
('world-radio-day','World Radio Day','awareness','GLOBAL','{"type":"fixed","month":2,"day":13}','','Celebrating radio and the voices that connect communities.','📻','#5276A4',false,true,true,80,'UNESCO observance'),
('valentines-day','Valentine''s Day','cultural','GLOBAL','{"type":"fixed","month":2,"day":14}','Happy Valentine''s Day!','May your day be filled with kindness, friendship and love.','💝','#C45D8B',true,true,true,15,'Widely observed cultural occasion'),
('world-day-of-social-justice','World Day of Social Justice','awareness','GLOBAL','{"type":"fixed","month":2,"day":20}','','Promoting fairness, dignity and opportunity for everyone.','⚖️','#6A659C',false,true,true,80,'UN observance'),
('international-mother-language-day','International Mother Language Day','awareness','GLOBAL','{"type":"fixed","month":2,"day":21}','','Celebrating languages, culture and the diversity of human expression.','🗣️','#548A9A',false,true,true,65,'UNESCO observance'),
('world-wildlife-day','World Wildlife Day','awareness','GLOBAL','{"type":"fixed","month":3,"day":3}','','Celebrating wildlife and the importance of protecting biodiversity.','🐘','#598B62',false,true,true,70,'UN observance'),
('international-womens-day','International Women''s Day','celebration','GLOBAL','{"type":"fixed","month":3,"day":8}','Happy International Women''s Day!','Celebrating the achievements, strength and contributions of women everywhere.','💜','#8953A5',true,true,true,8,'UN observance'),
('international-day-of-happiness','International Day of Happiness','awareness','GLOBAL','{"type":"fixed","month":3,"day":20}','','Sharing kindness, connection and reasons to smile.','😊','#C58C4F',false,true,true,70,'UN observance'),
('world-poetry-day','World Poetry Day','awareness','GLOBAL','{"type":"fixed","month":3,"day":21}','','Celebrating poetry, imagination and the power of words.','📖','#8A6399',false,true,true,75,'UNESCO observance'),
('international-day-of-forests','International Day of Forests','awareness','GLOBAL','{"type":"fixed","month":3,"day":21}','','Celebrating forests and the communities and wildlife they support.','🌳','#52845D',false,true,true,65,'UN observance'),
('world-water-day','World Water Day','awareness','GLOBAL','{"type":"fixed","month":3,"day":22}','','Every community deserves access to safe water.','💧','#4F84B5',false,true,true,60,'UN observance'),
('world-meteorological-day','World Meteorological Day','awareness','GLOBAL','{"type":"fixed","month":3,"day":23}','','Recognising the science and services that help communities understand weather and climate.','🌦️','#568DA0',false,true,true,85,'WMO observance'),
('world-tuberculosis-day','World Tuberculosis Day','awareness','GLOBAL','{"type":"fixed","month":3,"day":24}','','Supporting awareness, prevention and access to care.','🎗️','#9A6C70',false,true,true,85,'WHO observance'),
('good-friday','Good Friday','religious','GLOBAL','{"type":"easter_offset","offset_days":-2}','Good Friday wishes','Wishing you a peaceful day of reflection and hope.','✝️','#6B568E',true,true,true,10,'Calculated from Gregorian Easter; local church calendars may vary'),
('easter-sunday','Easter Sunday','religious','GLOBAL','{"type":"easter_offset","offset_days":0}','Happy Easter!','May this Easter bring renewal, hope and peace to you and your loved ones.','🌷','#7D65A7',true,true,true,6,'Calculated Gregorian Easter; some Orthodox communities observe a different date'),
('mothers-day-uk-nigeria','Mothering Sunday (UK and Nigeria)','celebration','NG','{"type":"easter_offset","offset_days":-21}','Happy Mothering Sunday!','Celebrating mothers and the love, care and strength they bring to families.','🌸','#B96892',true,true,true,18,'Fourth Sunday of Lent; Nigeria and UK pattern'),
('mothers-day-uk','Mothering Sunday (United Kingdom)','celebration','GB','{"type":"easter_offset","offset_days":-21}','Happy Mothering Sunday!','Celebrating mothers and the love, care and strength they bring to families.','🌸','#B96892',true,true,true,18,'Fourth Sunday of Lent'),
('april-fools-day','April Fools'' Day','cultural','GLOBAL','{"type":"fixed","month":4,"day":1}','A little April fun!','Wishing you a cheerful day filled with laughter and good humour.','😄','#8B75A4',false,true,true,90,'Cultural observance; local traditions vary'),
('world-autism-awareness-day','World Autism Awareness Day','awareness','GLOBAL','{"type":"fixed","month":4,"day":2}','','Promoting understanding, inclusion and respect for autistic people.','♾️','#4D8D9A',false,true,true,60,'UN observance'),
('world-health-day','World Health Day','awareness','GLOBAL','{"type":"fixed","month":4,"day":7}','','Celebrating health, wellbeing and access to quality care.','❤️','#B75D6C',false,true,true,50,'WHO observance'),
('earth-day','Earth Day','awareness','GLOBAL','{"type":"fixed","month":4,"day":22}','','A shared reminder to care for our planet.','🌍','#4D8D68',false,true,true,45,'Worldwide environmental observance'),
('world-book-and-copyright-day','World Book and Copyright Day','awareness','GLOBAL','{"type":"fixed","month":4,"day":23}','','Celebrating reading, writers and the joy of books.','📚','#9B744B',false,true,true,65,'UNESCO observance'),
('international-workers-day','International Workers'' Day','celebration','GLOBAL','{"type":"fixed","month":5,"day":1}','Happy Workers'' Day!','Honouring the dedication and contributions of workers everywhere.','🛠️','#5B7198',true,true,true,12,'International observance'),
('world-press-freedom-day','World Press Freedom Day','awareness','GLOBAL','{"type":"fixed","month":5,"day":3}','','Recognising independent journalism and the importance of access to information.','📰','#527E9A',false,true,true,70,'UNESCO/UN observance'),
('mothers-day-us','Mother''s Day (second Sunday in May)','celebration','US','{"type":"nth_weekday","month":5,"weekday":0,"occurrence":2}','Happy Mother''s Day!','Celebrating mothers and the care they share with their families.','💐','#B96892',true,true,true,18,'Second Sunday in May; used in the United States and several other countries'),
('international-day-of-families','International Day of Families','awareness','GLOBAL','{"type":"fixed","month":5,"day":15}','','Celebrating families and the many ways people care for one another.','🏡','#8E7196',false,true,true,60,'UN observance'),
('world-day-for-cultural-diversity','World Day for Cultural Diversity for Dialogue and Development','awareness','GLOBAL','{"type":"fixed","month":5,"day":21}','','Celebrating cultural diversity, dialogue and mutual understanding.','🌍','#8970A3',false,true,true,65,'UN observance'),
('international-day-for-biological-diversity','International Day for Biological Diversity','awareness','GLOBAL','{"type":"fixed","month":5,"day":22}','','Celebrating the living diversity that sustains our planet.','🦋','#4F8B63',false,true,true,70,'UN observance'),
('africa-day','Africa Day','celebration','GLOBAL','{"type":"fixed","month":5,"day":25}','Happy Africa Day!','Celebrating Africa''s people, cultures, creativity and shared future.','🌍','#9A7B45',true,true,true,9,'African Union and continental observance'),
('nigeria-childrens-day','Children''s Day (Nigeria)','celebration','NG','{"type":"fixed","month":5,"day":27}','Happy Children''s Day!','Celebrating children, their dreams and their right to learn, grow and thrive.','🧒🏽','#6D8FCE',true,true,true,12,'Nigeria national observance'),
('world-environment-day','World Environment Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":5}','','A reminder to protect nature and build a healthier environment.','🌱','#4D9061',false,true,true,40,'UNEP observance'),
('world-oceans-day','World Oceans Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":8}','','Celebrating oceans and the life they support.','🌊','#4A80B7',false,true,true,70,'UN observance'),
('nigeria-democracy-day','Democracy Day (Nigeria)','national','NG','{"type":"fixed","month":6,"day":12}','Happy Democracy Day, Nigeria!','Reflecting on civic participation, freedom and a peaceful future.','🇳🇬','#4F8A62',true,true,true,12,'Nigeria national public holiday'),
('world-refugee-day','World Refugee Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":20}','','Recognising the strength and dignity of people forced to flee.','🕊️','#66839E',false,true,true,60,'UN observance'),
('international-yoga-day','International Day of Yoga','awareness','GLOBAL','{"type":"fixed","month":6,"day":21}','','Celebrating balance, movement and wellbeing.','🧘','#6F9A83',false,true,true,80,'UN observance'),
('fathers-day','Father''s Day (third Sunday in June)','celebration','GLOBAL','{"type":"nth_weekday","month":6,"weekday":0,"occurrence":3}','Happy Father''s Day!','Celebrating fathers, guardians and the people who guide and support us.','💙','#5676A8',true,true,true,18,'Third Sunday in June; date varies by country'),
('international-olympic-day','International Olympic Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":23}','','Celebrating sport, friendship and excellence.','🏅','#637F9C',false,true,true,85,'International Olympic observance'),
('nigeria-independence-day','Nigeria Independence Day','national','NG','{"type":"fixed","month":10,"day":1}','Happy Independence Day, Nigeria!','Celebrating Nigeria''s people, cultures and hopes for the future.','🇳🇬','#4C8D62',true,true,true,7,'Nigeria national public holiday'),
('us-independence-day','Independence Day (United States)','national','US','{"type":"fixed","month":7,"day":4}','Happy Independence Day!','Wishing our US community a safe and meaningful Independence Day.','🇺🇸','#5D75A5',true,true,true,15,'United States national holiday'),
('world-population-day','World Population Day','awareness','GLOBAL','{"type":"fixed","month":7,"day":11}','','Promoting awareness of population issues and human wellbeing.','🌐','#6D8DA0',false,true,true,85,'UN observance'),
('nelson-mandela-day','Nelson Mandela International Day','awareness','GLOBAL','{"type":"fixed","month":7,"day":18}','','A day to honour service, justice and the power of helping others.','🤝','#8A7852',false,true,true,55,'UN observance'),
('international-day-of-friendship','International Day of Friendship','celebration','GLOBAL','{"type":"fixed","month":7,"day":30}','Happy International Friendship Day!','Thank you for being part of a community built on connection and kindness.','🫶','#9B70A8',true,true,true,8,'UN observance'),
('world-breastfeeding-week','World Breastfeeding Week','awareness','GLOBAL','{"type":"fixed","month":8,"day":1}','','Supporting parents, infants and access to trusted health information.','🌼','#B98569',false,true,true,85,'WHO/UNICEF annual observance'),
('international-youth-day','International Youth Day','celebration','GLOBAL','{"type":"fixed","month":8,"day":12}','Happy International Youth Day!','Celebrating young people, their ideas and the future they are shaping.','🌟','#7A66A9',true,true,true,10,'UN observance'),
('world-humanitarian-day','World Humanitarian Day','awareness','GLOBAL','{"type":"fixed","month":8,"day":19}','','Honouring humanitarian workers and people helping communities in need.','🕊️','#698A9D',false,true,true,60,'UN observance'),
('international-literacy-day','International Literacy Day','awareness','GLOBAL','{"type":"fixed","month":9,"day":8}','','Celebrating literacy and access to learning for all.','📚','#5D7FA5',false,true,true,60,'UNESCO observance'),
('international-day-of-democracy','International Day of Democracy','awareness','GLOBAL','{"type":"fixed","month":9,"day":15}','','Recognising participation, accountability and the importance of civic voices.','🗳️','#657AA0',false,true,true,80,'UN observance'),
('world-cleanup-day','World Cleanup Day','awareness','GLOBAL','{"type":"fixed","month":9,"day":20}','','Encouraging communities to care for shared public spaces.','🧹','#5A8D75',false,true,true,85,'International environmental observance'),
('international-day-of-peace','International Day of Peace','celebration','GLOBAL','{"type":"fixed","month":9,"day":21}','Peace Day','May peace, understanding and compassion grow in every community.','🕊️','#6E83B1',true,true,true,5,'UN observance'),
('world-tourism-day','World Tourism Day','awareness','GLOBAL','{"type":"fixed","month":9,"day":27}','','Celebrating travel, cultures and responsible tourism.','✈️','#4F8D9C',false,true,true,80,'UN Tourism observance'),
('international-translation-day','International Translation Day','awareness','GLOBAL','{"type":"fixed","month":9,"day":30}','','Celebrating language professionals and communication across cultures.','🌐','#7B6C9C',false,true,true,85,'UN observance'),
('world-teachers-day','World Teachers'' Day','celebration','GLOBAL','{"type":"fixed","month":10,"day":5}','Happy World Teachers'' Day!','Thank you to teachers and educators who shape minds and open doors.','🍎','#9B774E',true,true,true,8,'UNESCO/UN observance'),
('world-mental-health-day','World Mental Health Day','awareness','GLOBAL','{"type":"fixed","month":10,"day":10}','','Encouraging care, support and open conversations about mental wellbeing.','💚','#5D9A80',false,true,true,55,'WHO observance'),
('international-day-of-the-girl-child','International Day of the Girl Child','awareness','GLOBAL','{"type":"fixed","month":10,"day":11}','','Celebrating girls'' rights, opportunities and potential.','💜','#8B66A4',false,true,true,55,'UN observance'),
('world-food-day','World Food Day','awareness','GLOBAL','{"type":"fixed","month":10,"day":16}','','Promoting food security and a future where everyone can thrive.','🌾','#9A8952',false,true,true,60,'FAO observance'),
('united-nations-day','United Nations Day','awareness','GLOBAL','{"type":"fixed","month":10,"day":24}','','Recognising cooperation and shared efforts across nations.','🌐','#5277A2',false,true,true,70,'UN observance'),
('halloween','Halloween','cultural','GLOBAL','{"type":"fixed","month":10,"day":31}','Happy Halloween!','Wishing you a playful and safe Halloween.','🎃','#A66F3F',true,true,true,22,'Cultural observance; not celebrated everywhere'),
('world-diabetes-day','World Diabetes Day','awareness','GLOBAL','{"type":"fixed","month":11,"day":14}','','Promoting awareness, prevention and support for people living with diabetes.','💙','#5B85B2',false,true,true,60,'WHO/IDF observance'),
('world-childrens-day','World Children''s Day','awareness','GLOBAL','{"type":"fixed","month":11,"day":20}','','Celebrating children''s rights, safety, education and voices.','🧒🏽','#6E8ECC',false,true,true,45,'UN observance; distinct from Nigeria Children''s Day on 27 May'),
('world-toilet-day','World Toilet Day','awareness','GLOBAL','{"type":"fixed","month":11,"day":19}','','Raising awareness of sanitation and access to safe toilets.','💧','#4B8A9E',false,true,true,90,'UN observance'),
('international-day-for-elimination-of-violence-against-women','International Day for the Elimination of Violence against Women','awareness','GLOBAL','{"type":"fixed","month":11,"day":25}','','Promoting safety, dignity and action against gender-based violence.','🧡','#B56F5D',false,true,true,50,'UN observance'),
('world-aids-day','World AIDS Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":1}','','Promoting awareness, prevention, testing and compassion.','❤️','#B75E6E',false,true,true,50,'WHO/UNAIDS observance'),
('international-day-of-persons-with-disabilities','International Day of Persons with Disabilities','awareness','GLOBAL','{"type":"fixed","month":12,"day":3}','','Celebrating inclusion, accessibility and the rights of persons with disabilities.','♿','#577E9A',false,true,true,50,'UN observance'),
('international-volunteer-day','International Volunteer Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":5}','','Thank you to volunteers making a difference in their communities.','🤝','#6E8B75',false,true,true,65,'UN observance'),
('human-rights-day','Human Rights Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":10}','','Recognising dignity, equality and fundamental rights for all.','⚖️','#8971A4',false,true,true,45,'UN observance'),
('international-migrants-day','International Migrants Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":18}','','Recognising the contributions and dignity of migrants everywhere.','🌍','#63869A',false,true,true,75,'UN observance'),
('international-day-of-human-solidarity','International Human Solidarity Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":20}','','Celebrating solidarity and shared responsibility.','🤝','#8A7852',false,true,true,75,'UN observance'),
('christmas-eve','Christmas Eve','seasonal','GLOBAL','{"type":"fixed","month":12,"day":24}','Warm Christmas Eve wishes!','May your evening be filled with warmth, beautiful lights and joyful moments.','🕯️','#34745C',true,true,true,4,'Worldwide seasonal celebration'),
('christmas-day','Christmas Day','celebration','GLOBAL','{"type":"fixed","month":12,"day":25}','Merry Christmas!','May your home be filled with joy, your heart with peace and your days with beautiful memories. With love, Frnxup.','🎄','#2C7552',true,true,true,1,'Worldwide Christian and cultural celebration'),
('boxing-day','Boxing Day','cultural','GLOBAL','{"type":"fixed","month":12,"day":26}','Happy Boxing Day!','Wishing you a relaxing day of gratitude and togetherness.','🎁','#8A6E4C',true,true,true,25,'Observed in a number of countries'),
('new-years-eve','New Year''s Eve','seasonal','GLOBAL','{"type":"fixed","month":12,"day":31}','A beautiful New Year''s Eve!','Thank you for being part of Frnxup. May the year ahead bring new possibilities.','✨','#7D62A6',true,true,true,3,'Annual fixed-date observance'),
('eid-al-fitr','Eid al-Fitr','religious','GLOBAL','{"type":"manual"}','Eid Mubarak!','May this celebration bring peace, gratitude and blessings to you and your loved ones.','🌙','#B08A43',true,true,true,3,'Lunar date; annual date must be confirmed locally'),
('eid-al-adha','Eid al-Adha (El Kabir)','religious','GLOBAL','{"type":"manual"}','Eid al-Adha Mubarak!','Wishing you and your family a peaceful and meaningful celebration.','🐑','#B08A43',true,true,true,3,'Lunar date; annual date must be confirmed locally'),
('ramadan-begins','Beginning of Ramadan','religious','GLOBAL','{"type":"manual"}','Ramadan Mubarak!','May this month bring reflection, generosity and peace.','🌙','#6E5797',true,true,true,4,'Lunar date; start can differ by local moon sighting'),
('islamic-new-year','Islamic New Year','religious','GLOBAL','{"type":"manual"}','Happy Islamic New Year!','Wishing you a peaceful and meaningful new year.','🌙','#927A47',true,true,true,30,'Lunar date; annual date must be confirmed locally'),
('mawlid-an-nabi','Mawlid an-Nabi','religious','GLOBAL','{"type":"manual"}','Warm Mawlid greetings','Wishing peace and goodwill to everyone observing this occasion.','🌙','#927A47',true,true,true,35,'Date and observance vary by community'),
('lunar-new-year','Lunar New Year','cultural','GLOBAL','{"type":"manual"}','Happy Lunar New Year!','Wishing you health, prosperity and joyful new beginnings.','🏮','#B64D4D',true,true,true,5,'Lunar calendar date; annual occurrence is admin-confirmed'),
('diwali','Diwali / Deepavali','religious','GLOBAL','{"type":"manual"}','Happy Diwali!','May the Festival of Lights bring hope, happiness and prosperity.','🪔','#B78332',true,true,true,5,'Hindu lunar calendar date; annual occurrence is admin-confirmed'),
('hanukkah','Hanukkah','religious','GLOBAL','{"type":"manual"}','Happy Hanukkah!','Wishing everyone observing a season of light, hope and peace.','🕎','#4B6EA6',true,true,true,5,'Hebrew calendar date; annual occurrence is admin-confirmed'),
('orthodox-christmas','Orthodox Christmas','religious','GLOBAL','{"type":"fixed","month":1,"day":7}','Merry Orthodox Christmas!','Wishing you and your loved ones peace, joy and hope.','🕯️','#6E5B91',true,true,true,20,'Observed by many Orthodox churches; calendars differ'),
('thanksgiving-us','Thanksgiving (United States)','national','US','{"type":"nth_weekday","month":11,"weekday":4,"occurrence":4}','Happy Thanksgiving!','Wishing you a warm day of gratitude and togetherness.','🦃','#A9784C',true,true,true,14,'Fourth Thursday in November'),
('mothers-day-uk-nigeria-alt','Mothering Sunday (Nigeria and United Kingdom)','celebration','GB','{"type":"easter_offset","offset_days":-21}','Happy Mothering Sunday!','Celebrating mothers and the love, care and strength they bring to families.','🌸','#B96892',true,true,true,19,'Fourth Sunday of Lent; UK calendar'),
('nigeria-childrens-day-extra','Children''s Day (Nigeria)','national','NG','{"type":"fixed","month":5,"day":27}','Happy Children''s Day!','Celebrating every child''s right to safety, learning and opportunity.','🧒🏽','#6D8FCE',true,true,true,11,'Nigeria national observance')
on conflict(slug) do update set title=excluded.title,category=excluded.category,region_code=excluded.region_code,date_rule=excluded.date_rule,greeting_title=excluded.greeting_title,greeting_body=excluded.greeting_body,emoji=excluded.emoji,accent=excluded.accent,send_dm=excluded.send_dm,show_dashboard=excluded.show_dashboard,send_notification=excluded.send_notification,priority=excluded.priority,source_note=excluded.source_note,updated_at=now();

-- Additional worldwide UN/UNESCO/WHO and international observances.
-- These appear in the dashboard/calendar; awareness DMs and notifications are
-- intentionally opt-in to avoid overwhelming member inboxes.
insert into public.frnxup_events(slug,title,category,region_code,date_rule,greeting_title,greeting_body,emoji,accent,send_dm,show_dashboard,send_notification,priority,source_note) values
('international-day-of-peaceful-coexistence','International Day of Peaceful Coexistence','awareness','GLOBAL','{"type":"fixed","month":1,"day":28}','','Promoting respect, understanding and peaceful coexistence across communities.','🕊️','#6A82A5',false,true,false,68,'UN observance'),
('international-day-zero-tolerance-fgm','International Day of Zero Tolerance for Female Genital Mutilation','awareness','GLOBAL','{"type":"fixed","month":2,"day":6}','','Raising awareness and supporting the health, dignity and rights of women and girls.','🟣','#76519B',false,true,false,60,'UN observance'),
('world-pulses-day','World Pulses Day','awareness','GLOBAL','{"type":"fixed","month":2,"day":10}','','Recognising pulses and their contribution to healthy diets and sustainable food systems.','🌱','#56845E',false,true,false,70,'FAO observance'),
('women-girls-science-day','International Day of Women and Girls in Science','awareness','GLOBAL','{"type":"fixed","month":2,"day":11}','','Celebrating women and girls advancing science, discovery and innovation.','🔬','#7165A7',false,true,false,60,'UN observance'),
('global-tourism-resilience-day','Global Tourism Resilience Day','awareness','GLOBAL','{"type":"fixed","month":2,"day":17}','','Recognising resilient, inclusive and sustainable tourism communities.','🧭','#54879A',false,true,false,75,'UN observance'),
('elimination-racial-discrimination-day','International Day for the Elimination of Racial Discrimination','awareness','GLOBAL','{"type":"fixed","month":3,"day":21}','','Promoting equality, dignity and respect for every person.','🤝','#92734D',false,true,false,50,'UN observance'),
('world-down-syndrome-day','World Down Syndrome Day','awareness','GLOBAL','{"type":"fixed","month":3,"day":21}','','Celebrating inclusion, equal rights and the contributions of people with Down syndrome.','🧦','#628DA5',false,true,false,60,'UN observance'),
('international-sport-development-peace-day','International Day of Sport for Development and Peace','awareness','GLOBAL','{"type":"fixed","month":4,"day":6}','','Celebrating the power of sport to build inclusion, health and peace.','⚽','#5283A8',false,true,false,65,'UN observance'),
('world-malaria-day','World Malaria Day','awareness','GLOBAL','{"type":"fixed","month":4,"day":25}','','Supporting malaria prevention, awareness and access to effective care.','🦟','#558B79',false,true,false,55,'WHO observance'),
('world-red-cross-red-crescent-day','World Red Cross and Red Crescent Day','awareness','GLOBAL','{"type":"fixed","month":5,"day":8}','','Recognising humanitarian service and the people who support communities in crisis.','❤️','#B95762',false,true,false,70,'International observance'),
('international-nurses-day','International Nurses Day','celebration','GLOBAL','{"type":"fixed","month":5,"day":12}','Thank you, nurses!','Celebrating the dedication, skill and compassion of nurses everywhere.','🩺','#4E8DA0',true,true,true,18,'International Council of Nurses observance'),
('world-telecommunication-information-society-day','World Telecommunication and Information Society Day','awareness','GLOBAL','{"type":"fixed","month":5,"day":17}','','Recognising how digital connectivity can expand opportunity and access to information.','🌐','#547EA5',false,true,false,65,'ITU observance'),
('world-no-tobacco-day','World No Tobacco Day','awareness','GLOBAL','{"type":"fixed","month":5,"day":31}','','Supporting healthier communities and awareness of the harms of tobacco.','🚭','#60916D',false,true,false,55,'WHO observance'),
('world-day-against-child-labour','World Day Against Child Labour','awareness','GLOBAL','{"type":"fixed","month":6,"day":12}','','Supporting every child’s right to safety, education and a childhood free from exploitation.','📚','#6E7EAD',false,true,false,50,'ILO observance'),
('world-blood-donor-day','World Blood Donor Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":14}','','Recognising voluntary blood donors and the lifesaving gift of blood donation.','🩸','#B75D6D',false,true,false,60,'WHO observance'),
('world-elder-abuse-awareness-day','World Elder Abuse Awareness Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":15}','','Promoting dignity, safety and respect for older people.','🤍','#8B739A',false,true,false,70,'UN observance'),
('un-public-service-day','United Nations Public Service Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":23}','','Recognising public service and the people who help communities thrive.','🏛️','#627CA0',false,true,false,75,'UN observance'),
('international-widows-day','International Widows Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":23}','','Recognising widows and supporting dignity, inclusion and equal opportunity.','💜','#8C6D9C',false,true,false,70,'UN observance'),
('day-of-seafarer','Day of the Seafarer','awareness','GLOBAL','{"type":"fixed","month":6,"day":25}','','Thanking seafarers for the work that connects communities around the world.','⚓','#547FA0',false,true,false,75,'International Maritime Organization observance'),
('international-day-against-drug-abuse','International Day Against Drug Abuse and Illicit Trafficking','awareness','GLOBAL','{"type":"fixed","month":6,"day":26}','','Supporting prevention, recovery and healthier communities.','🌿','#61866E',false,true,false,65,'UN observance'),
('international-day-victims-torture','International Day in Support of Victims of Torture','awareness','GLOBAL','{"type":"fixed","month":6,"day":26}','','Remembering survivors and affirming the dignity and rights of every person.','🕯️','#7C718A',false,true,false,80,'UN observance'),
('micro-small-medium-enterprises-day','Micro-, Small and Medium-sized Enterprises Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":27}','','Celebrating small businesses and the people building local opportunity.','🏪','#6E8D73',false,true,false,70,'UN observance'),
('international-day-of-tropics','International Day of the Tropics','awareness','GLOBAL','{"type":"fixed","month":6,"day":29}','','Celebrating the diversity, resilience and environmental importance of tropical regions.','🌴','#4E886B',false,true,false,80,'UN observance'),
('international-asteroid-day','International Asteroid Day','awareness','GLOBAL','{"type":"fixed","month":6,"day":30}','','Encouraging curiosity about space science and planetary protection.','☄️','#68679C',false,true,false,85,'UN observance'),
('world-youth-skills-day','World Youth Skills Day','awareness','GLOBAL','{"type":"fixed","month":7,"day":15}','','Celebrating young people gaining skills for meaningful work and entrepreneurship.','🧑🏽‍💻','#547A9E',false,true,false,55,'UN observance'),
('international-chess-day','International Chess Day','awareness','GLOBAL','{"type":"fixed","month":7,"day":20}','','Celebrating strategy, learning and the joy of chess.','♟️','#8170A0',false,true,false,85,'FIDE/UN observance'),
('world-drowning-prevention-day','World Drowning Prevention Day','awareness','GLOBAL','{"type":"fixed","month":7,"day":25}','','Promoting water safety and practical ways to prevent drowning.','🌊','#4A8CAF',false,true,false,75,'WHO observance'),
('world-hepatitis-day','World Hepatitis Day','awareness','GLOBAL','{"type":"fixed","month":7,"day":28}','','Supporting hepatitis awareness, prevention, testing and treatment.','🎗️','#A86A79',false,true,false,65,'WHO observance'),
('world-day-against-trafficking-persons','World Day Against Trafficking in Persons','awareness','GLOBAL','{"type":"fixed","month":7,"day":30}','','Promoting awareness, protection and support for people affected by trafficking.','🕊️','#6C789E',false,true,false,65,'UN observance'),
('international-day-worlds-indigenous-peoples','International Day of the World’s Indigenous Peoples','awareness','GLOBAL','{"type":"fixed","month":8,"day":9}','','Recognising Indigenous peoples, cultures, rights and knowledge.','🌿','#688C68',false,true,false,65,'UN observance'),
('international-day-remembrance-slave-trade','International Day for the Remembrance of the Slave Trade and its Abolition','awareness','GLOBAL','{"type":"fixed","month":8,"day":23}','','Remembering the history of enslavement and honouring the struggle for freedom and dignity.','🕯️','#796C84',false,true,false,80,'UNESCO observance'),
('international-day-charity','International Day of Charity','awareness','GLOBAL','{"type":"fixed","month":9,"day":5}','','Celebrating generosity, compassion and practical support for people in need.','💝','#B16D91',false,true,false,75,'UN observance'),
('international-day-clean-air-blue-skies','International Day of Clean Air for Blue Skies','awareness','GLOBAL','{"type":"fixed","month":9,"day":7}','','Promoting clean air and healthier communities.','🌤️','#6095B0',false,true,false,70,'UNEP observance'),
('international-day-preservation-ozone-layer','International Day for the Preservation of the Ozone Layer','awareness','GLOBAL','{"type":"fixed","month":9,"day":16}','','Recognising global cooperation to protect the atmosphere.','🌎','#5A8D77',false,true,false,75,'UN observance'),
('world-patient-safety-day','World Patient Safety Day','awareness','GLOBAL','{"type":"fixed","month":9,"day":17}','','Supporting safe healthcare and the wellbeing of patients everywhere.','🏥','#5887A0',false,true,false,65,'WHO observance'),
('international-day-sign-languages','International Day of Sign Languages','awareness','GLOBAL','{"type":"fixed","month":9,"day":23}','','Celebrating sign languages and equal access to communication.','🤟','#7A69A4',false,true,false,60,'UN observance'),
('international-day-older-persons','International Day of Older Persons','awareness','GLOBAL','{"type":"fixed","month":10,"day":1}','','Celebrating older people and promoting dignity and inclusion at every age.','🤍','#8D7897',false,true,false,65,'UN observance'),
('international-day-non-violence','International Day of Non-Violence','awareness','GLOBAL','{"type":"fixed","month":10,"day":2}','','Promoting peace, compassion and non-violent ways to resolve conflict.','🕊️','#6E85A5',false,true,false,65,'UN observance'),
('world-space-week','World Space Week (opening day)','awareness','GLOBAL','{"type":"fixed","month":10,"day":4}','','Celebrating space science, exploration and the ways it inspire future generations.','🚀','#62639B',false,true,false,80,'UN-recognised annual week, 4–10 October'),
('world-habitat-day','World Habitat Day','awareness','GLOBAL','{"type":"nth_weekday","month":10,"weekday":1,"occurrence":1}','','Encouraging sustainable towns, cities and homes for everyone.','🏙️','#668D78',false,true,false,70,'UN observance; first Monday in October'),
('international-day-disaster-risk-reduction','International Day for Disaster Risk Reduction','awareness','GLOBAL','{"type":"fixed","month":10,"day":13}','','Promoting preparedness, resilience and safer communities.','🛟','#568A9A',false,true,false,70,'UN observance'),
('international-day-rural-women','International Day of Rural Women','awareness','GLOBAL','{"type":"fixed","month":10,"day":15}','','Recognising the work and leadership of women in rural communities.','🌾','#8B8557',false,true,false,65,'UN observance'),
('international-day-eradication-poverty','International Day for the Eradication of Poverty','awareness','GLOBAL','{"type":"fixed","month":10,"day":17}','','Supporting dignity, opportunity and action to end poverty.','🤝','#8C755C',false,true,false,65,'UN observance'),
('world-cities-day','World Cities Day','awareness','GLOBAL','{"type":"fixed","month":10,"day":31}','','Celebrating inclusive, safe and sustainable cities.','🏙️','#66869B',false,true,false,80,'UN observance'),
('world-science-day-peace-development','World Science Day for Peace and Development','awareness','GLOBAL','{"type":"fixed","month":11,"day":10}','','Celebrating science, curiosity and knowledge in service of peace and development.','🧪','#6673A5',false,true,false,65,'UNESCO observance'),
('international-day-tolerance','International Day for Tolerance','awareness','GLOBAL','{"type":"fixed","month":11,"day":16}','','Promoting respect, understanding and appreciation of human diversity.','🌍','#8C719A',false,true,false,65,'UNESCO observance'),
('world-television-day','World Television Day','awareness','GLOBAL','{"type":"fixed","month":11,"day":21}','','Recognising the role of television and media in connecting people.','📺','#647C9B',false,true,false,85,'UN observance'),
('international-anti-corruption-day','International Anti-Corruption Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":9}','','Supporting integrity, accountability and transparent public life.','⚖️','#667B9B',false,true,false,60,'UN observance'),
('international-mountain-day','International Mountain Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":11}','','Celebrating mountain ecosystems and the communities that depend on them.','🏔️','#6F8E75',false,true,false,75,'UN observance'),
('international-day-universal-health-coverage','International Universal Health Coverage Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":12}','','Supporting access to quality, affordable healthcare for everyone.','🏥','#56889B',false,true,false,65,'UN observance'),
('international-migrants-day','International Migrants Day','awareness','GLOBAL','{"type":"fixed","month":12,"day":18}','','Recognising migrants and the contributions they make to communities worldwide.','🌍','#6F7FA0',false,true,false,65,'UN observance')
on conflict(slug) do update set title=excluded.title,category=excluded.category,region_code=excluded.region_code,date_rule=excluded.date_rule,greeting_title=excluded.greeting_title,greeting_body=excluded.greeting_body,emoji=excluded.emoji,accent=excluded.accent,send_dm=excluded.send_dm,show_dashboard=excluded.show_dashboard,send_notification=excluded.send_notification,priority=excluded.priority,source_note=excluded.source_note,updated_at=now();

-- Additional country-specific public and cultural holidays. These are kept
-- distinct from worldwide observances so the selected country calendar controls visibility.
insert into public.frnxup_events(slug,title,category,region_code,date_rule,greeting_title,greeting_body,emoji,accent,send_dm,show_dashboard,send_notification,priority,source_note) values
('ghana-independence-day','Ghana Independence Day','national','GH','{"type":"fixed","month":3,"day":6}','Happy Independence Day, Ghana!','Celebrating Ghana''s history, people, creativity and hopes for the future.','🇬🇭','#B55B42',true,true,true,8,'Ghana national public holiday'),
('south-africa-freedom-day','Freedom Day (South Africa)','national','ZA','{"type":"fixed","month":4,"day":27}','Happy Freedom Day, South Africa!','Recognising freedom, dignity and the shared work of building a fair future.','🇿🇦','#4D8B69',true,true,true,10,'South African public holiday'),
('kenya-madaraka-day','Madaraka Day (Kenya)','national','KE','{"type":"fixed","month":6,"day":1}','Happy Madaraka Day, Kenya!','Celebrating Kenya''s journey, communities and future.','🇰🇪','#4B8A66',true,true,true,10,'Kenyan national day'),
('canada-day','Canada Day','national','CA','{"type":"fixed","month":7,"day":1}','Happy Canada Day!','Warm wishes to our Canadian Frnxup community.','🇨🇦','#B34C55',true,true,true,10,'Canadian federal holiday'),
('bastille-day','Bastille Day (France)','national','FR','{"type":"fixed","month":7,"day":14}','Happy Bastille Day!','Warm wishes to our French Frnxup community.','🇫🇷','#52699D',true,true,true,12,'French national holiday'),
('india-independence-day','Independence Day (India)','national','IN','{"type":"fixed","month":8,"day":15}','Happy Independence Day, India!','Celebrating India''s rich cultures, people and aspirations.','🇮🇳','#D78942',true,true,true,10,'Indian national holiday'),
('australia-national-day','Australia Day','national','AU','{"type":"fixed","month":1,"day":26}','Warm Australia Day wishes','Wishing our Australian community a safe and reflective day.','🇦🇺','#4D72A5',false,true,true,20,'Australian national day; observances and perspectives vary'),
('uae-national-day','UAE National Day','national','AE','{"type":"fixed","month":12,"day":2}','Happy UAE National Day!','Warm wishes to our community in the United Arab Emirates.','🇦🇪','#4D8B68',true,true,true,10,'UAE national day'),
('germany-unity-day','German Unity Day','national','DE','{"type":"fixed","month":10,"day":3}','Happy German Unity Day!','Wishing our German community a meaningful day.','🇩🇪','#8A6C4A',false,true,true,20,'German national holiday'),
('uk-christmas-boxing','Boxing Day (United Kingdom)','national','GB','{"type":"fixed","month":12,"day":26}','Happy Boxing Day!','Warm holiday wishes to our United Kingdom community.','🎁','#8A6E4C',false,true,true,24,'United Kingdom bank holiday')
on conflict(slug) do update set title=excluded.title,category=excluded.category,region_code=excluded.region_code,date_rule=excluded.date_rule,greeting_title=excluded.greeting_title,greeting_body=excluded.greeting_body,emoji=excluded.emoji,accent=excluded.accent,send_dm=excluded.send_dm,show_dashboard=excluded.show_dashboard,send_notification=excluded.send_notification,priority=excluded.priority,source_note=excluded.source_note,updated_at=now();

-- Additional country calendars (ISO country codes); admins can add more countries.
insert into public.frnxup_events(slug,title,category,region_code,date_rule,greeting_title,greeting_body,emoji,accent,send_dm,show_dashboard,send_notification,priority,source_note) values
('japan-national-foundation-day','National Foundation Day (Japan)','national','JP','{"type":"fixed","month":1,"day":11}','Happy National Foundation Day, Japan!','Warm wishes to our Japanese community.','🇯🇵','#B84E52',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('japan-constitution-day','Constitution Memorial Day (Japan)','national','JP','{"type":"fixed","month":5,"day":3}','Constitution Memorial Day','Recognising Japan’s constitutional history and civic life.','🇯🇵','#B84E52',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('japan-childrens-day','Children’s Day (Japan)','national','JP','{"type":"fixed","month":5,"day":5}','Happy Children’s Day, Japan!','Celebrating children, their dreams and their future.','🎏','#5C87A7',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('japan-culture-day','Culture Day (Japan)','national','JP','{"type":"fixed","month":11,"day":3}','Happy Culture Day, Japan!','Celebrating culture, learning and the arts.','🇯🇵','#B84E52',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('brazil-independence-day','Independence Day (Brazil)','national','BR','{"type":"fixed","month":9,"day":7}','Happy Independence Day, Brazil!','Warm wishes to our Brazilian Frnxup community.','🇧🇷','#4B966E',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('mexico-independence-day','Independence Day (Mexico)','national','MX','{"type":"fixed","month":9,"day":16}','Happy Independence Day, Mexico!','Celebrating Mexico’s people, culture and shared future.','🇲🇽','#4A8E68',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('pakistan-independence-day','Independence Day (Pakistan)','national','PK','{"type":"fixed","month":8,"day":14}','Happy Independence Day, Pakistan!','Warm wishes to our Pakistani community.','🇵🇰','#4B8A63',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('bangladesh-independence-day','Independence Day (Bangladesh)','national','BD','{"type":"fixed","month":3,"day":26}','Happy Independence Day, Bangladesh!','Celebrating the people, history and hopes of Bangladesh.','🇧🇩','#438967',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('bangladesh-victory-day','Victory Day (Bangladesh)','national','BD','{"type":"fixed","month":12,"day":16}','Happy Victory Day, Bangladesh!','Remembering the journey and honouring the people of Bangladesh.','🇧🇩','#438967',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('singapore-national-day','National Day (Singapore)','national','SG','{"type":"fixed","month":8,"day":9}','Happy National Day, Singapore!','Warm wishes to our Singaporean community.','🇸🇬','#B64F58',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('malaysia-national-day','National Day (Malaysia)','national','MY','{"type":"fixed","month":8,"day":31}','Happy National Day, Malaysia!','Celebrating Malaysia’s people and cultural diversity.','🇲🇾','#B94D58',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('philippines-independence-day','Independence Day (Philippines)','national','PH','{"type":"fixed","month":6,"day":12}','Happy Independence Day, Philippines!','Warm wishes to our Filipino community.','🇵🇭','#5D78A5',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('saudi-national-day','Saudi National Day','national','SA','{"type":"fixed","month":9,"day":23}','Happy Saudi National Day!','Warm wishes to our Saudi community.','🇸🇦','#4D8C65',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('turkey-republic-day','Republic Day (Türkiye)','national','TR','{"type":"fixed","month":10,"day":29}','Happy Republic Day, Türkiye!','Warm wishes to our Turkish community.','🇹🇷','#B84D56',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('spain-national-day','National Day (Spain)','national','ES','{"type":"fixed","month":10,"day":12}','Happy National Day, Spain!','Warm wishes to our Spanish community.','🇪🇸','#B87C45',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('italy-republic-day','Republic Day (Italy)','national','IT','{"type":"fixed","month":6,"day":2}','Happy Republic Day, Italy!','Warm wishes to our Italian community.','🇮🇹','#4B8B67',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('netherlands-kings-day','King’s Day (Netherlands)','national','NL','{"type":"fixed","month":4,"day":27}','Happy King’s Day!','Warm wishes to our Dutch community.','🇳🇱','#D07B39',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('sweden-national-day','National Day (Sweden)','national','SE','{"type":"fixed","month":6,"day":6}','Happy National Day, Sweden!','Warm wishes to our Swedish community.','🇸🇪','#557EA6',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('norway-constitution-day','Constitution Day (Norway)','national','NO','{"type":"fixed","month":5,"day":17}','Happy Constitution Day, Norway!','Warm wishes to our Norwegian community.','🇳🇴','#557EA6',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('ireland-st-patricks-day','St Patrick’s Day (Ireland)','cultural','IE','{"type":"fixed","month":3,"day":17}','Happy St Patrick’s Day!','Warm wishes to our Irish community.','☘️','#4C8C63',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('new-zealand-waitangi-day','Waitangi Day (New Zealand)','national','NZ','{"type":"fixed","month":2,"day":6}','Waitangi Day greetings','Warm wishes to our New Zealand community.','🇳🇿','#5279A0',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('indonesia-independence-day','Independence Day (Indonesia)','national','ID','{"type":"fixed","month":8,"day":17}','Happy Independence Day, Indonesia!','Celebrating Indonesia’s people and rich cultural heritage.','🇮🇩','#B95658',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('egypt-national-day','Revolution Day (Egypt)','national','EG','{"type":"fixed","month":7,"day":23}','Egypt National Day greetings','Warm wishes to our Egyptian community.','🇪🇬','#4E8A68',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('uganda-independence-day','Independence Day (Uganda)','national','UG','{"type":"fixed","month":10,"day":9}','Happy Independence Day, Uganda!','Warm wishes to our Ugandan community.','🇺🇬','#9A7950',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply'),
('tanzania-union-day','Union Day (Tanzania)','national','TZ','{"type":"fixed","month":4,"day":26}','Happy Union Day, Tanzania!','Celebrating unity and the people of Tanzania.','🇹🇿','#4C8B68',true,true,true,15,'Country-specific national or cultural observance; annual government confirmation may apply')
on conflict(slug) do update set title=excluded.title,category=excluded.category,region_code=excluded.region_code,date_rule=excluded.date_rule,greeting_title=excluded.greeting_title,greeting_body=excluded.greeting_body,emoji=excluded.emoji,accent=excluded.accent,send_dm=excluded.send_dm,show_dashboard=excluded.show_dashboard,send_notification=excluded.send_notification,priority=excluded.priority,source_note=excluded.source_note,updated_at=now();

-- Awareness observances are available on the event calendar and dashboard.
-- They do not send unsolicited DMs or push-notifications by default; a member
-- can explicitly enable awareness-day DMs from Celebrations preferences.
update public.frnxup_events set send_dm=false,send_notification=false,updated_at=now()
where category='awareness';

-- Frnxup-hosted artwork and animated seasonal accents. CSS/GIF fallbacks are
-- bundled with the patch; events remain attractive even when external media is disabled.
update public.frnxup_events set image_url='/Asset/celebrations/christmas-card.svg',animation_url='/Asset/celebrations/christmas-lights.gif' where slug in ('christmas-eve','christmas-day','boxing-day');
update public.frnxup_events set image_url='/Asset/celebrations/new-year-card.svg',animation_url='/Asset/celebrations/new-year-sparkles.gif' where slug in ('new-years-day','new-years-eve');
update public.frnxup_events set image_url='/Asset/celebrations/eid-card.svg',animation_url='/Asset/celebrations/eid-lanterns.gif' where slug in ('eid-al-fitr','eid-al-adha','ramadan-begins','islamic-new-year','mawlid-an-nabi');
update public.frnxup_events set image_url='/Asset/celebrations/easter-card.svg',animation_url='/Asset/celebrations/easter-flowers.gif' where slug in ('good-friday','easter-sunday');
update public.frnxup_events set image_url='/Asset/celebrations/diwali-card.svg',animation_url='/Asset/celebrations/diwali-lights.gif' where slug='diwali';
update public.frnxup_events set image_url='/Asset/celebrations/lantern-card.svg',animation_url='/Asset/celebrations/lunar-lanterns.gif' where slug='lunar-new-year';
-- Personal birthdays use the private birthday worker and its dedicated card template.

-- Correct special regional dates and avoid a duplicate Nigeria Mother's Day seed.
delete from public.frnxup_events where slug in ('mothers-day-uk-nigeria-alt','nigeria-childrens-day-extra');

-- Provisional upcoming lunar and movable cultural dates (2027). Local authorities
-- may announce a date one day earlier/later; Admin Event Manager can overwrite.
insert into public.frnxup_event_occurrences(event_id,event_year,event_date,is_provisional,notes)
select e.id,2027,v.event_date,true,v.notes from (values
 ('eid-al-fitr',date '2027-03-09','Umm al-Qura/calendar estimate; confirm local moon sighting'),
 ('eid-al-adha',date '2027-05-16','Calendar estimate; confirm local moon sighting'),
 ('ramadan-begins',date '2027-02-08','Expected start; confirm local moon sighting'),
 ('islamic-new-year',date '2027-06-06','Calendar estimate; confirm local moon sighting'),
 ('mawlid-an-nabi',date '2027-08-14','Calendar estimate; observance varies'),
 ('lunar-new-year',date '2027-02-06','Lunar calendar occurrence'),
 ('diwali',date '2027-10-29','Hindu calendar date'),
 ('hanukkah',date '2027-12-24','Begins at sundown on 24 December 2027')
) as v(slug,event_date,notes) join public.frnxup_events e on e.slug=v.slug
on conflict(event_id,event_year) do update set event_date=excluded.event_date,is_provisional=excluded.is_provisional,notes=excluded.notes,updated_at=now();

insert into public.frnxup_event_occurrences(event_id,event_year,event_date,is_provisional,notes)
select e.id,2026,v.event_date,true,v.notes from (values
 ('hanukkah',date '2026-12-04','Begins at sundown; ends 12 December 2026'),
 ('diwali',date '2026-11-08','Hindu calendar date')
) as v(slug,event_date,notes) join public.frnxup_events e on e.slug=v.slug
on conflict(event_id,event_year) do update set event_date=excluded.event_date,is_provisional=excluded.is_provisional,notes=excluded.notes,updated_at=now();

-- Event manager also needs a sender profile. The administrator may configure a
-- dedicated Frnxup Celebrations account; otherwise the active owner is used.
update public.frnxup_event_settings s set system_sender_id=(
  select p.id from public.profiles p where p.role='owner' and p.account_status='active' order by p.created_at limit 1
) where s.singleton=true and s.system_sender_id is null;

-- Grant access only to the new explicit functions and tables.
grant execute on function public.frnxup_event_date(uuid,integer) to authenticated;

-- Optional initial preference row for every existing member, including defaults.
insert into public.frnxup_user_preferences(user_id) select id from public.profiles on conflict(user_id) do nothing;

-- If a member opts into birthday visibility, existing friends should receive
-- notices only from the annual scheduler. The scheduler never exposes birth year.

comment on table public.frnxup_events is 'Curated global and country-specific celebration and observance calendar.';
comment on table public.frnxup_event_occurrences is 'Yearly date overrides for lunar, cultural and admin-confirmed observances.';
comment on table public.frnxup_close_friends is 'Private member-managed Close Friends list. Membership is visible only to the list owner.';
comment on function public.process_frnxup_daily_celebrations() is 'Run hourly from a trusted scheduled Edge Function to process local-date birthday and event greetings idempotently.';
