-- Frnxup Room management experience: cover media, rules, events, moderation and activity.
begin;
alter table public.rooms add column if not exists cover_path text;
alter table public.rooms add column if not exists photos_enabled boolean not null default true;
alter table public.rooms add column if not exists events_enabled boolean not null default true;
alter table public.rooms add column if not exists post_approval boolean not null default false;

create table if not exists public.room_settings (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 key text not null check (key in ('rules','welcome_message','guidelines')),
 value text not null default '', updated_by uuid references public.profiles(id) on delete set null,
 updated_at timestamptz not null default now(), unique(room_id,key)
);
create table if not exists public.room_events (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 created_by uuid not null references public.profiles(id) on delete cascade, title text not null check(char_length(title) between 1 and 120),
 starts_at timestamptz not null, location text not null default '', status text not null default 'scheduled' check(status in ('scheduled','cancelled','completed')),
 created_at timestamptz not null default now()
);
create table if not exists public.room_reports (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 reporter_id uuid not null references public.profiles(id) on delete cascade, reason text not null,
 status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')), created_at timestamptz not null default now()
);
create table if not exists public.room_scheduled_posts (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 created_by uuid not null references public.profiles(id) on delete cascade, title text not null default '', body text not null default '',
 scheduled_for timestamptz not null, status text not null default 'scheduled' check(status in ('scheduled','published','cancelled')),
 created_at timestamptz not null default now()
);
create table if not exists public.room_activity_log (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 actor_id uuid references public.profiles(id) on delete set null, action text not null, details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists room_events_room_start_idx on public.room_events(room_id,starts_at);
create index if not exists room_reports_room_status_idx on public.room_reports(room_id,status,created_at desc);
create index if not exists room_scheduled_room_idx on public.room_scheduled_posts(room_id,status,scheduled_for);
create index if not exists room_activity_room_idx on public.room_activity_log(room_id,created_at desc);

create or replace function public.frnxup_room_set_moderator(p_room_id uuid,p_user_id uuid,p_make_moderator boolean default true)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_actor_role text;
begin
 select role into v_actor_role from public.room_members where room_id=p_room_id and user_id=auth.uid() and status='active';
 if not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) and v_actor_role<>'owner' then
   raise exception 'Only the Room owner can manage moderators';
 end if;
 update public.room_members set role=case when p_make_moderator then 'moderator' else 'member' end
 where room_id=p_room_id and user_id=p_user_id and status='active' and role<>'owner';
 return found;
end; $$;

alter table public.room_settings enable row level security;
alter table public.room_events enable row level security;
alter table public.room_reports enable row level security;
alter table public.room_scheduled_posts enable row level security;
alter table public.room_activity_log enable row level security;

drop policy if exists room_settings_read_members on public.room_settings;
create policy room_settings_read_members on public.room_settings for select to authenticated using(public.is_room_member(room_id));
drop policy if exists room_settings_manage_mods on public.room_settings;
create policy room_settings_manage_mods on public.room_settings for all to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id));

drop policy if exists room_events_read_public_or_member on public.room_events;
create policy room_events_read_public_or_member on public.room_events for select to authenticated using(exists(select 1 from public.rooms r where r.id=room_id and r.status='active' and (r.visibility='public' or public.is_room_member(r.id))));
drop policy if exists room_events_manage_mods on public.room_events;
create policy room_events_manage_mods on public.room_events for all to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id));

drop policy if exists room_reports_insert_self on public.room_reports;
create policy room_reports_insert_self on public.room_reports for insert to authenticated with check(reporter_id=auth.uid() and public.is_room_member(room_id));
drop policy if exists room_reports_read_mods on public.room_reports;
create policy room_reports_read_mods on public.room_reports for select to authenticated using(public.is_room_moderator(room_id));
drop policy if exists room_reports_update_mods on public.room_reports;
create policy room_reports_update_mods on public.room_reports for update to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id));

drop policy if exists room_scheduled_read_mods on public.room_scheduled_posts;
create policy room_scheduled_read_mods on public.room_scheduled_posts for select to authenticated using(public.is_room_moderator(room_id));
drop policy if exists room_scheduled_manage_mods on public.room_scheduled_posts;
create policy room_scheduled_manage_mods on public.room_scheduled_posts for all to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id));

drop policy if exists room_activity_read_mods on public.room_activity_log;
create policy room_activity_read_mods on public.room_activity_log for select to authenticated using(public.is_room_moderator(room_id));
drop policy if exists room_activity_insert_member on public.room_activity_log;
create policy room_activity_insert_member on public.room_activity_log for insert to authenticated with check(actor_id=auth.uid() and public.is_room_member(room_id));

grant select,insert,update,delete on public.room_settings,public.room_events,public.room_reports,public.room_scheduled_posts,public.room_activity_log to authenticated;
grant execute on function public.frnxup_room_set_moderator(uuid,uuid,boolean) to authenticated;

-- Optional post approval: pending Room posts stay hidden until a moderator publishes them.
alter table public.room_messages drop constraint if exists room_messages_status_check;
alter table public.room_messages add constraint room_messages_status_check check(status in ('pending','published','hidden','deleted'));
create or replace function public.frnxup_room_apply_post_approval()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if exists(select 1 from public.rooms where id=new.room_id and post_approval=true)
    and not public.is_room_moderator(new.room_id) then
   new.status := 'pending';
 end if;
 return new;
end; $$;
drop trigger if exists frnxup_room_post_approval on public.room_messages;
create trigger frnxup_room_post_approval before insert on public.room_messages
for each row execute function public.frnxup_room_apply_post_approval();
drop policy if exists room_messages_read_pending_mods on public.room_messages;
create policy room_messages_read_pending_mods on public.room_messages for select to authenticated
using(status='pending' and public.is_room_moderator(room_id));
commit;
