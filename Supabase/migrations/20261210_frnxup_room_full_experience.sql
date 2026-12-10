-- Frnxup Room full experience: management, features, poll support and secure actions.
-- Additive and data preserving. Run once in Supabase SQL Editor.
begin;

-- Room-level settings added without replacing existing Room rows.
alter table public.rooms
  add column if not exists cover_path text,
  add column if not exists photos_enabled boolean not null default true,
  add column if not exists events_enabled boolean not null default true,
  add column if not exists polls_enabled boolean not null default true,
  add column if not exists invites_enabled boolean not null default true,
  add column if not exists post_approval boolean not null default false,
  add column if not exists is_paused boolean not null default false,
  add column if not exists pause_reason text;

create table if not exists public.room_settings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  key text not null check (key in ('rules','welcome_message','guidelines')),
  value text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique(room_id,key)
);

create table if not exists public.room_events (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null check(char_length(title) between 1 and 120),
  starts_at timestamptz not null,
  location text not null default '',
  status text not null default 'scheduled' check(status in ('scheduled','cancelled','completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.room_reports (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);
alter table public.room_reports
  add column if not exists target_message_id uuid references public.room_messages(id) on delete set null,
  add column if not exists report_type text not null default 'room',
  add column if not exists details text not null default '';

create table if not exists public.room_scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null default '',
  body text not null default '',
  scheduled_for timestamptz not null,
  status text not null default 'scheduled' check(status in ('scheduled','published','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.room_activity_log (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.room_moderation_alerts (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  report_id uuid references public.room_reports(id) on delete cascade,
  alert_type text not null default 'content_report',
  message text not null default '',
  status text not null default 'open' check(status in ('open','reviewed','dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.room_member_preferences (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  notifications_enabled boolean not null default true,
  muted boolean not null default false,
  digest_frequency text not null default 'daily' check(digest_frequency in ('off','daily','weekly')),
  updated_at timestamptz not null default now(),
  primary key(room_id,user_id)
);

-- Structured Room polls are separate from ordinary posts but linked to a Room message.
create table if not exists public.room_polls (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  message_id uuid not null unique references public.room_messages(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  question text not null check(char_length(question) between 1 and 240),
  closes_at timestamptz,
  status text not null default 'open' check(status in ('open','closed')),
  created_at timestamptz not null default now()
);
create table if not exists public.room_poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.room_polls(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  option_text text not null check(char_length(option_text) between 1 and 100),
  sort_order smallint not null default 1,
  created_at timestamptz not null default now(),
  unique(poll_id,sort_order)
);
create table if not exists public.room_poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.room_polls(id) on delete cascade,
  option_id uuid not null references public.room_poll_options(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(poll_id,user_id)
);

-- Scheduled items can be routed into the moderator approval queue when approval is enabled.
alter table public.room_scheduled_posts drop constraint if exists room_scheduled_posts_status_check;
alter table public.room_scheduled_posts add constraint room_scheduled_posts_status_check
  check(status in ('scheduled','pending','published','cancelled'));

create index if not exists room_events_room_start_idx on public.room_events(room_id,starts_at);
create index if not exists room_reports_room_status_idx on public.room_reports(room_id,status,created_at desc);
create index if not exists room_scheduled_room_idx on public.room_scheduled_posts(room_id,status,scheduled_for);
create index if not exists room_activity_room_idx on public.room_activity_log(room_id,created_at desc);
create index if not exists room_alerts_room_status_idx on public.room_moderation_alerts(room_id,status,created_at desc);
create index if not exists room_polls_room_idx on public.room_polls(room_id,created_at desc);
create index if not exists room_poll_options_poll_idx on public.room_poll_options(poll_id,sort_order);
create index if not exists room_poll_votes_poll_idx on public.room_poll_votes(poll_id,option_id);

alter table public.room_messages add column if not exists is_announcement boolean not null default false;

-- Pending status is used only when a Room has explicitly enabled post approval.
alter table public.room_messages drop constraint if exists room_messages_status_check;
alter table public.room_messages add constraint room_messages_status_check
  check(status in ('pending','published','hidden','deleted'));

-- Helpers below are SECURITY DEFINER so the browser never needs elevated credentials.
-- Keep the existing invitation RPC contract while enforcing the Room's invite switch.
create or replace function public.invite_room_member(p_room_id uuid,p_user_id uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  if not public.site_setting_enabled('rooms_enabled',true) then
    raise exception 'Rooms are temporarily disabled.';
  end if;
  if not (public.is_room_moderator(p_room_id) or public.is_admin()) then
    raise exception 'Only Room moderators can invite members.';
  end if;
  if not exists(select 1 from public.rooms where id=p_room_id and status='active' and invites_enabled=true and not is_paused) then
    raise exception 'Invitations are unavailable for this Room.';
  end if;
  if p_user_id=auth.uid() then raise exception 'You are already a Room moderator.'; end if;
  if not exists(select 1 from public.profiles where id=p_user_id and account_status='active') then
    raise exception 'Member is unavailable.';
  end if;
  if exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and status='banned') then
    raise exception 'This member is banned from the Room.';
  end if;
  insert into public.room_members(room_id,user_id,role,status) values(p_room_id,p_user_id,'member','active')
  on conflict(room_id,user_id) do update set status='active' where public.room_members.role='member';
end; $$;

create or replace function public.frnxup_room_set_moderator(p_room_id uuid,p_user_id uuid,p_make_moderator boolean default true)
returns boolean language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  if not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) and not public.is_admin() then
    raise exception 'Only the Room owner can change moderator roles.';
  end if;
  if not exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and status='active') then
    raise exception 'The selected person must be an active Room member.';
  end if;
  update public.room_members set role=case when p_make_moderator then 'moderator' else 'member' end
   where room_id=p_room_id and user_id=p_user_id and role<>'owner';
  return found;
end; $$;

create or replace function public.frnxup_room_update_settings(p_room_id uuid,p_settings jsonb)
returns void language plpgsql security definer set search_path=public as $$
declare v_visibility text;
begin
  if auth.uid() is null or not (public.is_room_moderator(p_room_id) or public.is_admin()) then
    raise exception 'Only Room owners and moderators can update Room settings.';
  end if;
  if p_settings ? 'visibility' then
    v_visibility := p_settings->>'visibility';
    if v_visibility not in ('public','private') then raise exception 'Invalid Room visibility.'; end if;
  end if;
  update public.rooms set
    name=case when p_settings ? 'name' then coalesce(nullif(btrim(p_settings->>'name'),''),name) else name end,
    description=case when p_settings ? 'description' then coalesce(p_settings->>'description','') else description end,
    category=case when p_settings ? 'category' then coalesce(nullif(btrim(p_settings->>'category'),''),'General') else category end,
    visibility=case when p_settings ? 'visibility' then v_visibility else visibility end,
    photos_enabled=case when p_settings ? 'photos_enabled' then (p_settings->>'photos_enabled')::boolean else photos_enabled end,
    events_enabled=case when p_settings ? 'events_enabled' then (p_settings->>'events_enabled')::boolean else events_enabled end,
    polls_enabled=case when p_settings ? 'polls_enabled' then (p_settings->>'polls_enabled')::boolean else polls_enabled end,
    invites_enabled=case when p_settings ? 'invites_enabled' then (p_settings->>'invites_enabled')::boolean else invites_enabled end,
    post_approval=case when p_settings ? 'post_approval' then (p_settings->>'post_approval')::boolean else post_approval end
  where id=p_room_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
  values(p_room_id,auth.uid(),'room_settings_updated',p_settings);
end; $$;

create or replace function public.frnxup_room_set_paused(p_room_id uuid,p_paused boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  if not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) and not public.is_admin() then
    raise exception 'Only the Room owner can pause or resume the Room.';
  end if;
  update public.rooms set is_paused=p_paused,pause_reason=case when p_paused then 'Paused by Room owner' else null end where id=p_room_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
  values(p_room_id,auth.uid(),case when p_paused then 'room_paused' else 'room_resumed' end,'{}'::jsonb);
end; $$;

create or replace function public.frnxup_room_review_post(p_room_id uuid,p_message_id uuid,p_action text)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_status text;
begin
  if auth.uid() is null or not (public.is_room_moderator(p_room_id) or public.is_admin()) then
    raise exception 'Only Room moderators can review posts.';
  end if;
  if p_action not in ('approve','reject') then raise exception 'Invalid review action.'; end if;
  select status into v_status from public.room_messages where id=p_message_id and room_id=p_room_id for update;
  if not found or v_status not in ('pending','published') then raise exception 'Post is no longer available for review.'; end if;
  update public.room_messages set status=case when p_action='approve' then 'published' else 'hidden' end where id=p_message_id and room_id=p_room_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
  values(p_room_id,auth.uid(),case when p_action='approve' then 'post_approved' else 'post_rejected' end,jsonb_build_object('message_id',p_message_id));
  return true;
end; $$;

create or replace function public.frnxup_room_vote_poll(p_poll_id uuid,p_option_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_room uuid; v_status text; v_closes timestamptz;
begin
  if auth.uid() is null then raise exception 'Sign in to vote.'; end if;
  select room_id,status,closes_at into v_room,v_status,v_closes from public.room_polls where id=p_poll_id;
  if not found or not public.is_room_member(v_room) then raise exception 'Poll unavailable to this Room member.'; end if;
  if v_status<>'open' or (v_closes is not null and v_closes<=now()) then raise exception 'This poll is closed.'; end if;
  if not exists(select 1 from public.room_poll_options where id=p_option_id and poll_id=p_poll_id and room_id=v_room) then raise exception 'Invalid poll option.'; end if;
  insert into public.room_poll_votes(poll_id,option_id,room_id,user_id) values(p_poll_id,p_option_id,v_room,auth.uid())
  on conflict(poll_id,user_id) do update set option_id=excluded.option_id,created_at=now();
  return true;
end; $$;

-- Apply approval rules and paused state consistently to posts submitted from any client.
create or replace function public.frnxup_room_apply_post_controls()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_paused boolean; v_approval boolean; v_author_manager boolean;
begin
  select is_paused,post_approval into v_paused,v_approval from public.rooms where id=new.room_id;
  if coalesce(v_paused,false) then raise exception 'This Room is paused. New posts are disabled.'; end if;
  select exists(select 1 from public.room_members where room_id=new.room_id and user_id=new.user_id and status='active' and role in ('owner','moderator')) into v_author_manager;
  if coalesce(v_approval,false) and not coalesce(v_author_manager,false) then new.status:='pending'; end if;
  return new;
end; $$;
drop trigger if exists frnxup_room_post_approval on public.room_messages;
drop trigger if exists frnxup_room_post_controls on public.room_messages;
create trigger frnxup_room_post_controls before insert on public.room_messages
for each row execute function public.frnxup_room_apply_post_controls();

-- Prevent new members from joining a paused Room, including via invitation RPCs.
create or replace function public.frnxup_room_block_join_when_paused()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status in ('active','pending') and exists(select 1 from public.rooms where id=new.room_id and is_paused=true)
     and not exists(select 1 from public.room_members where room_id=new.room_id and user_id=new.user_id and status='active') then
    raise exception 'This Room is paused and is not accepting new members.';
  end if;
  return new;
end; $$;
drop trigger if exists frnxup_room_pause_join_guard on public.room_members;
create trigger frnxup_room_pause_join_guard before insert or update of status on public.room_members
for each row execute function public.frnxup_room_block_join_when_paused();

-- Reports automatically create an item in the moderation alert inbox.
create or replace function public.frnxup_room_report_alert()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.room_moderation_alerts(room_id,report_id,alert_type,message)
  values(new.room_id,new.id,case when new.target_message_id is null then 'room_report' else 'post_report' end,
         case when new.target_message_id is null then 'A Room has been reported.' else 'A Room post has been reported.' end);
  return new;
end; $$;
drop trigger if exists frnxup_room_report_alert_trigger on public.room_reports;
create trigger frnxup_room_report_alert_trigger after insert on public.room_reports
for each row execute function public.frnxup_room_report_alert();

-- Scheduled post publishing. A cron job can call this function every minute.
create or replace function public.frnxup_publish_due_room_posts()
returns integer language plpgsql security definer set search_path=public as $$
declare rec record; v_count integer:=0; v_message_id uuid; v_message_status text;
begin
  for rec in select s.* from public.room_scheduled_posts s join public.rooms r on r.id=s.room_id
    where s.status='scheduled' and s.scheduled_for<=now() and r.status='active' and not r.is_paused
    order by s.scheduled_for for update of s skip locked
  loop
    insert into public.room_messages(room_id,user_id,body,status)
    values(rec.room_id,rec.created_by,coalesce(nullif(rec.body,''),nullif(rec.title,''),'Scheduled Room post'),'published')
    returning id,status into v_message_id,v_message_status;
    update public.room_scheduled_posts set status=case when v_message_status='pending' then 'pending' else 'published' end where id=rec.id;
    insert into public.room_activity_log(room_id,actor_id,action,details)
    values(rec.room_id,rec.created_by,'scheduled_post_published',jsonb_build_object('scheduled_post_id',rec.id));
    v_count:=v_count+1;
  end loop;
  return v_count;
end; $$;

-- RLS for all Room experience tables. Existing Room membership helpers are reused.
alter table public.room_settings enable row level security;
alter table public.room_events enable row level security;
alter table public.room_reports enable row level security;
alter table public.room_scheduled_posts enable row level security;
alter table public.room_activity_log enable row level security;
alter table public.room_moderation_alerts enable row level security;
alter table public.room_member_preferences enable row level security;
alter table public.room_polls enable row level security;
alter table public.room_poll_options enable row level security;
alter table public.room_poll_votes enable row level security;

drop policy if exists room_settings_read_members on public.room_settings;
create policy room_settings_read_members on public.room_settings for select to authenticated using(public.is_room_member(room_id) or public.is_room_moderator(room_id));
drop policy if exists room_settings_manage_mods on public.room_settings;
create policy room_settings_manage_mods on public.room_settings for all to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id));

drop policy if exists room_events_read_public_or_member on public.room_events;
create policy room_events_read_public_or_member on public.room_events for select to authenticated using(exists(select 1 from public.rooms r where r.id=room_id and r.status='active' and (r.visibility='public' or public.is_room_member(r.id))));
drop policy if exists room_events_manage_mods on public.room_events;
create policy room_events_manage_mods on public.room_events for all to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id) and exists(select 1 from public.rooms r where r.id=room_id and r.events_enabled=true and r.is_paused=false));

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

drop policy if exists room_alerts_read_mods on public.room_moderation_alerts;
create policy room_alerts_read_mods on public.room_moderation_alerts for select to authenticated using(public.is_room_moderator(room_id));
drop policy if exists room_alerts_update_mods on public.room_moderation_alerts;
create policy room_alerts_update_mods on public.room_moderation_alerts for update to authenticated using(public.is_room_moderator(room_id)) with check(public.is_room_moderator(room_id));

drop policy if exists room_member_preferences_own on public.room_member_preferences;
create policy room_member_preferences_own on public.room_member_preferences for all to authenticated
using(user_id=auth.uid() and public.is_room_member(room_id)) with check(user_id=auth.uid() and public.is_room_member(room_id));

drop policy if exists room_polls_read_members on public.room_polls;
create policy room_polls_read_members on public.room_polls for select to authenticated using(public.is_room_member(room_id));
drop policy if exists room_polls_insert_members on public.room_polls;
create policy room_polls_insert_members on public.room_polls for insert to authenticated with check(created_by=auth.uid() and public.is_room_member(room_id) and exists(select 1 from public.rooms where id=room_id and polls_enabled=true and is_paused=false));
drop policy if exists room_poll_options_read_members on public.room_poll_options;
create policy room_poll_options_read_members on public.room_poll_options for select to authenticated using(public.is_room_member(room_id));
drop policy if exists room_poll_options_insert_creator on public.room_poll_options;
create policy room_poll_options_insert_creator on public.room_poll_options for insert to authenticated with check(
  public.is_room_member(room_poll_options.room_id) and exists(
    select 1 from public.room_polls p
    where p.id=room_poll_options.poll_id and p.created_by=auth.uid() and p.room_id=room_poll_options.room_id
  )
);
drop policy if exists room_poll_votes_read_members on public.room_poll_votes;
create policy room_poll_votes_read_members on public.room_poll_votes for select to authenticated using(public.is_room_member(room_id));

drop policy if exists room_messages_read_pending_mods on public.room_messages;
create policy room_messages_read_pending_mods on public.room_messages for select to authenticated using(status='pending' and public.is_room_moderator(room_id));
-- Replace the existing insert policy so a paused Room cannot accept a browser-side post.
drop policy if exists room_messages_insert on public.room_messages;
create policy room_messages_insert on public.room_messages for insert to authenticated with check(
  user_id=auth.uid() and char_length(body) between 1 and 3000 and public.user_is_active(auth.uid())
  and public.is_room_member(room_id) and public.site_setting_enabled('rooms_enabled',true)
  and exists(select 1 from public.rooms where id=room_id and status='active' and not is_paused)
);

-- Preserve pending posts and their media for authors and moderators while keeping them
-- invisible to other members until approval. This lets authors attach uploads before review.
drop policy if exists room_messages_read_pending_author on public.room_messages;
create policy room_messages_read_pending_author on public.room_messages for select to authenticated
using(status='pending' and user_id=auth.uid() and public.is_room_member(room_id));

drop policy if exists room_message_media_read on public.room_message_media;
create policy room_message_media_read on public.room_message_media for select to authenticated
using(exists(
  select 1 from public.room_messages rm where rm.id=room_message_id and
  ((rm.status='published' and public.is_room_member(rm.room_id)) or
   (rm.status='pending' and (rm.user_id=auth.uid() or public.is_room_moderator(rm.room_id))))
));
drop policy if exists room_message_media_insert on public.room_message_media;
create policy room_message_media_insert on public.room_message_media for insert to authenticated
with check(exists(
  select 1 from public.room_messages rm where rm.id=room_message_id and rm.user_id=auth.uid()
    and rm.status in ('published','pending') and public.is_room_member(rm.room_id)
    and exists(select 1 from public.rooms r where r.id=rm.room_id and r.photos_enabled=true and not r.is_paused)
    and public.user_is_active(auth.uid()) and public.site_setting_enabled('rooms_enabled',true)
    and public.site_setting_enabled('uploads_enabled',true)
));
drop policy if exists frnxup_room_message_media_storage_read on storage.objects;
create policy frnxup_room_message_media_storage_read on storage.objects for select to authenticated
using(bucket_id='frnxup-media' and exists(
  select 1 from public.room_message_media rmm join public.room_messages rm on rm.id=rmm.room_message_id
  where rmm.media_path=storage.objects.name and
    ((rm.status='published' and public.is_room_member(rm.room_id)) or
     (rm.status='pending' and (rm.user_id=auth.uid() or public.is_room_moderator(rm.room_id))))
));

-- Grants are still protected by RLS.
grant select,insert,update,delete on public.room_settings,public.room_events,public.room_reports,public.room_scheduled_posts,public.room_activity_log,public.room_moderation_alerts,public.room_member_preferences,public.room_polls,public.room_poll_options to authenticated;
grant select on public.room_poll_votes to authenticated;
grant execute on function public.frnxup_room_set_moderator(uuid,uuid,boolean) to authenticated;
grant execute on function public.frnxup_room_update_settings(uuid,jsonb) to authenticated;
grant execute on function public.frnxup_room_set_paused(uuid,boolean) to authenticated;
grant execute on function public.frnxup_room_review_post(uuid,uuid,text) to authenticated;
grant execute on function public.frnxup_room_vote_poll(uuid,uuid) to authenticated;
grant execute on function public.frnxup_publish_due_room_posts() to service_role;

revoke all on function public.frnxup_room_set_moderator(uuid,uuid,boolean) from public,anon;
revoke all on function public.frnxup_room_update_settings(uuid,jsonb) from public,anon;
revoke all on function public.frnxup_room_set_paused(uuid,boolean) from public,anon;
revoke all on function public.frnxup_room_review_post(uuid,uuid,text) from public,anon;
revoke all on function public.frnxup_room_vote_poll(uuid,uuid) from public,anon;
revoke all on function public.frnxup_publish_due_room_posts() from public,anon,authenticated;

-- Cover images use the existing frnxup-media bucket and an uploader-owned path.
drop policy if exists frnxup_room_cover_upload_own on storage.objects;
create policy frnxup_room_cover_upload_own on storage.objects for insert to authenticated
with check(bucket_id='frnxup-media' and split_part(name,'/',1)=auth.uid()::text and public.site_setting_enabled('uploads_enabled',true));
drop policy if exists frnxup_room_cover_read on storage.objects;
create policy frnxup_room_cover_read on storage.objects for select to authenticated
using(bucket_id='frnxup-media' and exists(select 1 from public.rooms r where r.cover_path=storage.objects.name and (r.visibility='public' or public.is_room_member(r.id) or public.is_room_moderator(r.id))));

-- Install pg_cron scheduling only when the extension is available. Otherwise invoke the
-- granted publisher function from a Supabase scheduled Edge Function.
do $$
begin
  if exists(select 1 from pg_extension where extname='pg_cron') then
    begin
      perform cron.unschedule('frnxup-room-scheduled-posts');
    exception when others then null;
    end;
    begin
      perform cron.schedule('frnxup-room-scheduled-posts','* * * * *','select public.frnxup_publish_due_room_posts();');
    exception when others then null;
    end;
  end if;
end $$;

commit;
