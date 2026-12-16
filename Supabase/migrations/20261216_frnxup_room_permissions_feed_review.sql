-- Frnxup Room access, delegated administration, member-first publishing,
-- General Live Feed review, audit history and notifications.
-- Additive migration. Run after the existing 20261210 Room experience migrations.
begin;

-- Use a one-time backfill default for existing rows, then make all new posts pending.
-- The conditional avoids approving newly-created pending posts if this migration is rerun.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='room_messages' and column_name='live_feed_status'
  ) then
    alter table public.room_messages add column live_feed_status text not null default 'approved';
  end if;
end $$;
alter table public.room_messages
  add column if not exists live_feed_reviewed_by uuid references public.profiles(id) on delete set null,
  add column if not exists live_feed_reviewed_at timestamptz,
  add column if not exists live_feed_review_note text;
update public.room_messages set live_feed_status='approved' where live_feed_status is null;
alter table public.room_messages alter column live_feed_status set not null;
alter table public.room_messages alter column live_feed_status set default 'pending';
-- Legacy posts which were awaiting the old Room approval remain unapproved for the General Feed.
update public.room_messages set live_feed_status='pending' where status='pending';

do $$ begin
  alter table public.room_messages add constraint room_messages_live_feed_status_check
    check (live_feed_status in ('pending','approved','rejected'));
exception when duplicate_object then null; end $$;

create index if not exists room_messages_live_feed_idx
  on public.room_messages(room_id, live_feed_status, created_at desc)
  where status='published';

-- Granular permissions belong to an active Room membership and cannot be self-assigned.
create table if not exists public.room_admin_permissions (
  room_id uuid not null,
  user_id uuid not null,
  permission text not null check (permission in (
    'approve_members','review_live_feed_posts','manage_members','invite_members',
    'manage_events','manage_photos','edit_room_info'
  )),
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key(room_id,user_id,permission),
  foreign key(room_id,user_id) references public.room_members(room_id,user_id) on delete cascade
);
create index if not exists room_admin_permissions_user_idx on public.room_admin_permissions(user_id,room_id);
alter table public.room_admin_permissions enable row level security;

-- Preserve access for moderators who were already appointed before granular roles existed.
insert into public.room_admin_permissions(room_id,user_id,permission)
select rm.room_id,rm.user_id,p.permission
from public.room_members rm
cross join (values
  ('approve_members'),('review_live_feed_posts'),('manage_members'),
  ('invite_members'),('manage_events'),('manage_photos')
) as p(permission)
where rm.status='active' and rm.role='moderator'
on conflict(room_id,user_id,permission) do nothing;

create or replace function public.frnxup_room_can_manage(p_room_id uuid,p_permission text)
returns boolean
language sql stable security definer set search_path=public
as $$
  select auth.uid() is not null and (
    public.is_admin()
    or exists(select 1 from public.rooms r where r.id=p_room_id and r.created_by=auth.uid())
    or exists(
      select 1 from public.room_admin_permissions rap
      join public.room_members rm on rm.room_id=rap.room_id and rm.user_id=rap.user_id
      where rap.room_id=p_room_id and rap.user_id=auth.uid()
        and rap.permission=p_permission and rm.status='active'
    )
  );
$$;

-- Keep legacy checks compatible, but no longer treat every moderator as an all-powerful admin.
create or replace function public.is_room_moderator(p_room uuid)
returns boolean language sql stable security definer set search_path=public
as $$
  select auth.uid() is not null and (
    public.is_admin()
    or exists(select 1 from public.rooms r where r.id=p_room and r.created_by=auth.uid())
    or exists(select 1 from public.room_admin_permissions rap
      join public.room_members rm on rm.room_id=rap.room_id and rm.user_id=rap.user_id
      where rap.room_id=p_room and rap.user_id=auth.uid() and rm.status='active'
        and rap.permission='manage_members')
  );
$$;

create or replace function public.frnxup_room_my_permissions(p_room_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public
as $$
declare v_owner boolean; v_status text; v_role text; v_permissions jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  select (r.created_by=auth.uid()) into v_owner
    from public.rooms r where r.id=p_room_id;
  if not found then raise exception 'Room unavailable.'; end if;
  select rm.status,rm.role into v_status,v_role from public.room_members rm
    where rm.room_id=p_room_id and rm.user_id=auth.uid();
  select coalesce(jsonb_agg(rap.permission order by rap.permission),'[]'::jsonb)
    into v_permissions from public.room_admin_permissions rap
    join public.room_members rm on rm.room_id=rap.room_id and rm.user_id=rap.user_id
    where rap.room_id=p_room_id and rap.user_id=auth.uid() and rm.status='active';
  return jsonb_build_object('is_owner',coalesce(v_owner,false),'membership_status',v_status,
    'role',v_role,'permissions',v_permissions);
end;
$$;

create or replace function public.frnxup_room_admins_list(p_room_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public
as $$
declare v_result jsonb;
begin
  if auth.uid() is null or not exists(select 1 from public.rooms where id=p_room_id and (created_by=auth.uid() or public.is_admin())) then
    raise exception 'Only the Room owner can manage Room administrators.';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'user_id',rm.user_id,'username',p.username,'display_name',p.display_name,
    'avatar_path',p.avatar_path,'permissions',coalesce((select jsonb_agg(rap.permission order by rap.permission)
      from public.room_admin_permissions rap where rap.room_id=rm.room_id and rap.user_id=rm.user_id),'[]'::jsonb)
  ) order by p.username),'[]'::jsonb)
  into v_result
  from public.room_members rm join public.profiles p on p.id=rm.user_id
  where rm.room_id=p_room_id and rm.status='active' and rm.role<>'owner'
    and exists(select 1 from public.room_admin_permissions rap where rap.room_id=rm.room_id and rap.user_id=rm.user_id);
  return v_result;
end;
$$;

-- All joins are requests, including public Rooms. Approval is always explicit.
create or replace function public.join_room(p_room_id uuid)
returns text language plpgsql security definer set search_path=public
as $$
declare v_room public.rooms; v_state text; v_owner uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to join a Room.'; end if;
  if not public.user_is_active(auth.uid()) then raise exception 'An active Frnxup account is required.'; end if;
  if not public.site_setting_enabled('rooms_enabled',true) then raise exception 'Rooms are temporarily disabled.'; end if;
  select * into v_room from public.rooms where id=p_room_id and status='active' for update;
  if not found or v_room.is_paused then raise exception 'This Room is unavailable for new membership requests.'; end if;
  if v_room.created_by=auth.uid() then return 'active'; end if;
  select status into v_state from public.room_members where room_id=p_room_id and user_id=auth.uid();
  if v_state='banned' then raise exception 'You are not allowed to join this Room.'; end if;
  if v_state='active' then return 'active'; end if;
  if v_state='pending' then return 'pending'; end if;
  delete from public.room_admin_permissions where room_id=p_room_id and user_id=auth.uid();
  insert into public.room_members(room_id,user_id,role,status)
    values(p_room_id,auth.uid(),'member','pending')
    on conflict(room_id,user_id) do update set role='member',status='pending',joined_at=now();
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'membership_requested',jsonb_build_object('user_id',auth.uid()));
  with recipients as (
    select v_room.created_by as user_id
    union
    select rap.user_id from public.room_admin_permissions rap
      join public.room_members rm on rm.room_id=rap.room_id and rm.user_id=rap.user_id and rm.status='active'
      where rap.room_id=p_room_id and rap.permission='approve_members'
  )
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
  select distinct r.user_id,auth.uid(),'room_membership_request','New Room membership request',
    'Someone requested to join '||v_room.name||'.','room',p_room_id
  from recipients r where r.user_id is not null and r.user_id<>auth.uid();
  return 'pending';
end;
$$;

create or replace function public.frnxup_room_leave(p_room_id uuid)
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_owner uuid; v_name text;
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  select created_by,name into v_owner,v_name from public.rooms where id=p_room_id;
  if not found then raise exception 'Room unavailable.'; end if;
  if v_owner=auth.uid() or exists(select 1 from public.room_members where room_id=p_room_id and user_id=auth.uid() and role='owner') then
    raise exception 'The Room owner cannot leave. Transfer ownership or delete the Room instead.';
  end if;
  delete from public.room_members where room_id=p_room_id and user_id=auth.uid() and status='active';
  if not found then raise exception 'You are not an active member of this Room.'; end if;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'member_left',jsonb_build_object('user_id',auth.uid()));
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(v_owner,auth.uid(),'room_member_left','A member left your Room','A member has left '||v_name||'.','room',p_room_id);
  return true;
end;
$$;

create or replace function public.frnxup_room_review_join_request(p_room_id uuid,p_user_id uuid,p_action text)
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_name text; v_status text;
begin
  if auth.uid() is null or not public.frnxup_room_can_manage(p_room_id,'approve_members') then
    raise exception 'You do not have permission to review membership requests.';
  end if;
  if p_action is null or p_action not in ('approve','decline') then raise exception 'Invalid membership decision.'; end if;
  select name into v_name from public.rooms where id=p_room_id;
  select status into v_status from public.room_members where room_id=p_room_id and user_id=p_user_id for update;
  if v_status is distinct from 'pending' then raise exception 'This membership request is no longer pending.'; end if;
  if p_action='approve' then
    update public.room_members set status='active',role='member',joined_at=now()
      where room_id=p_room_id and user_id=p_user_id;
  else
    delete from public.room_admin_permissions where room_id=p_room_id and user_id=p_user_id;
    update public.room_members set status='removed',role='member'
      where room_id=p_room_id and user_id=p_user_id;
  end if;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'membership_'||p_action,jsonb_build_object('user_id',p_user_id));
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(p_user_id,auth.uid(),'room_membership_'||p_action,
      case when p_action='approve' then 'Room membership approved' else 'Room membership declined' end,
      case when p_action='approve' then 'Your request to join '||v_name||' was approved.' else 'Your request to join '||v_name||' was declined.' end,
      'room',p_room_id);
  return true;
end;
$$;

create or replace function public.frnxup_room_set_admin_permissions(p_room_id uuid,p_user_id uuid,p_permissions text[])
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_allowed text[]:=array['approve_members','review_live_feed_posts','manage_members','invite_members','manage_events','manage_photos','edit_room_info'];
  v_clean text[];
begin
  if auth.uid() is null or not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) then
    raise exception 'Only the Room owner can appoint administrators and grant permissions.';
  end if;
  if p_user_id=auth.uid() then raise exception 'The Room owner does not need an administrator grant.'; end if;
  if not exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and status='active' and role<>'owner') then
    raise exception 'Select an active Room member.';
  end if;
  select coalesce(array_agg(distinct x),'{}'::text[]) into v_clean
    from unnest(coalesce(p_permissions,'{}'::text[])) x where x=any(v_allowed);
  if cardinality(coalesce(p_permissions,'{}'::text[]))<>cardinality(v_clean) then
    raise exception 'One or more selected Room permissions are invalid.';
  end if;
  delete from public.room_admin_permissions where room_id=p_room_id and user_id=p_user_id;
  insert into public.room_admin_permissions(room_id,user_id,permission,granted_by)
    select p_room_id,p_user_id,x,auth.uid() from unnest(v_clean) x;
  update public.room_members set role=case when cardinality(v_clean)>0 then 'moderator' else 'member' end
    where room_id=p_room_id and user_id=p_user_id and role<>'owner';
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'admin_permissions_updated',jsonb_build_object('user_id',p_user_id,'permissions',to_jsonb(v_clean)));
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(p_user_id,auth.uid(),'room_admin_permissions_updated','Your Room responsibilities were updated',
      'The Room owner updated your administrative permissions.','room',p_room_id);
  return true;
end;
$$;

create or replace function public.frnxup_room_member_action(p_room_id uuid,p_user_id uuid,p_action text)
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_name text;
begin
  if auth.uid() is null or not public.frnxup_room_can_manage(p_room_id,'manage_members') then
    raise exception 'You do not have permission to manage Room members.';
  end if;
  if p_action is null or p_action not in ('remove','ban') then raise exception 'Invalid member action.'; end if;
  if p_user_id=auth.uid() or exists(select 1 from public.rooms where id=p_room_id and created_by=p_user_id)
     or exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and role='owner') then
    raise exception 'The Room owner and your own account cannot be removed here.';
  end if;
  if exists(select 1 from public.room_admin_permissions where room_id=p_room_id and user_id=p_user_id)
     and not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) then
    raise exception 'Only the Room owner can remove or ban an appointed Room administrator.';
  end if;
  select name into v_name from public.rooms where id=p_room_id;
  update public.room_members set status=case when p_action='ban' then 'banned' else 'removed' end
    where room_id=p_room_id and user_id=p_user_id and status='active';
  if not found then raise exception 'The selected user is not an active Room member.'; end if;
  delete from public.room_admin_permissions where room_id=p_room_id and user_id=p_user_id;
  update public.room_members set role='member' where room_id=p_room_id and user_id=p_user_id and role<>'owner';
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'member_'||p_action,jsonb_build_object('user_id',p_user_id));
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(p_user_id,auth.uid(),'room_member_'||p_action,
      case when p_action='ban' then 'Room access blocked' else 'Removed from Room' end,
      case when p_action='ban' then 'You are no longer allowed to access '||v_name||'.' else 'You have been removed from '||v_name||'.' end,
      'room',p_room_id);
  return true;
end;
$$;

create or replace function public.frnxup_room_review_live_feed_post(p_room_id uuid,p_message_id uuid,p_action text,p_note text default '')
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_author uuid; v_state text;
begin
  if auth.uid() is null or not public.frnxup_room_can_manage(p_room_id,'review_live_feed_posts') then
    raise exception 'You do not have permission to review Room posts for the General Live Feed.';
  end if;
  if p_action is null or p_action not in ('approve','reject') then raise exception 'Invalid post review decision.'; end if;
  select user_id,live_feed_status into v_author,v_state from public.room_messages
    where id=p_message_id and room_id=p_room_id and status='published' for update;
  if not found then raise exception 'Room post unavailable.'; end if;
  if v_state<>'pending' then raise exception 'This post has already been reviewed.'; end if;
  if v_author=auth.uid() then raise exception 'A reviewer cannot approve their own Room post for the General Live Feed.'; end if;
  update public.room_messages set live_feed_status=case when p_action='approve' then 'approved' else 'rejected' end,
    live_feed_reviewed_by=auth.uid(),live_feed_reviewed_at=now(),live_feed_review_note=nullif(btrim(coalesce(p_note,'')),'')
    where id=p_message_id;
  return true;
end;
$$;

-- Every Room post is visible in the Room immediately. Only its separate live_feed_status
-- controls distribution to General Live Feed.
drop trigger if exists frnxup_room_post_approval on public.room_messages;
-- Remove the legacy trigger that changed Room visibility to pending; Room visibility
-- is member-first now, and only the separate General Feed review state is pending.
drop trigger if exists frnxup_room_post_controls on public.room_messages;
drop policy if exists room_messages_read_pending_mods on public.room_messages;
drop policy if exists room_messages_read_pending_author on public.room_messages;
update public.room_messages set status='published' where status='pending';

create or replace function public.frnxup_room_guard_live_feed_review_fields()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  if tg_op='INSERT' then
    new.live_feed_status:='pending';
    new.live_feed_reviewed_by:=null;
    new.live_feed_reviewed_at:=null;
    new.live_feed_review_note:=null;
  elsif new.body is distinct from old.body then
    -- Any content edit invalidates prior General Feed approval and returns the post to review.
    new.live_feed_status:='pending';
    new.live_feed_reviewed_by:=null;
    new.live_feed_reviewed_at:=null;
    new.live_feed_review_note:=null;
    if auth.uid() is distinct from new.user_id
       and not public.frnxup_room_can_manage(old.room_id,'review_live_feed_posts') then
      raise exception 'Only the post author or an authorized Room reviewer can edit this Room post.';
    end if;
  elsif new.live_feed_status is distinct from old.live_feed_status
     or new.live_feed_reviewed_by is distinct from old.live_feed_reviewed_by
     or new.live_feed_reviewed_at is distinct from old.live_feed_reviewed_at
     or new.live_feed_review_note is distinct from old.live_feed_review_note then
    if new.user_id=auth.uid() then
      if new.live_feed_status='pending' and new.live_feed_reviewed_by is null
         and new.live_feed_reviewed_at is null and new.live_feed_review_note is null then
        return new; -- Authors may ask for another review, but cannot approve/reject their own post.
      end if;
      raise exception 'You cannot approve or reject your own Room post for General Live Feed.';
    end if;
    if not public.frnxup_room_can_manage(old.room_id,'review_live_feed_posts') then
      raise exception 'Only an authorized Room reviewer can change General Live Feed review status.';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists frnxup_room_guard_live_feed_review_fields on public.room_messages;
create trigger frnxup_room_guard_live_feed_review_fields before insert or update on public.room_messages
for each row execute function public.frnxup_room_guard_live_feed_review_fields();

-- Membership is private to the member and active Room members. Changes happen only via RPCs.
drop policy if exists room_members_update on public.room_members;
drop policy if exists room_members_leave on public.room_members;
drop policy if exists room_members_join on public.room_members;
drop policy if exists room_members_read on public.room_members;
create policy room_members_read on public.room_members for select to authenticated
using(user_id=auth.uid()
  or (status='active' and public.is_room_member(room_id))
  or public.frnxup_room_can_manage(room_id,'approve_members')
  or public.frnxup_room_can_manage(room_id,'manage_members'));

-- Room posts: active Room members see all published Room posts regardless of General Feed status.
drop policy if exists room_messages_read on public.room_messages;
create policy room_messages_read on public.room_messages for select to authenticated
using(status='published' and public.is_room_member(room_id));
drop policy if exists room_messages_insert on public.room_messages;
create policy room_messages_insert on public.room_messages for insert to authenticated
with check(user_id=auth.uid() and status='published' and char_length(body) between 1 and 3000
  and public.user_is_active(auth.uid()) and public.is_room_member(room_id)
  and public.site_setting_enabled('rooms_enabled',true)
  and exists(select 1 from public.rooms r where r.id=room_id and r.status='active' and not r.is_paused));
drop policy if exists room_messages_update on public.room_messages;
create policy room_messages_update on public.room_messages for update to authenticated
using(user_id=auth.uid() and status='published' and public.is_room_member(room_id))
with check(user_id=auth.uid() and status='published' and public.is_room_member(room_id));
drop policy if exists room_messages_delete on public.room_messages;
create policy room_messages_delete on public.room_messages for delete to authenticated
using(user_id=auth.uid() and public.is_room_member(room_id));

-- Granular Room policies replace broad moderator checks.
drop policy if exists room_admin_permissions_read on public.room_admin_permissions;
create policy room_admin_permissions_read on public.room_admin_permissions for select to authenticated
using(user_id=auth.uid() or exists(select 1 from public.rooms r where r.id=room_id and r.created_by=auth.uid()) or public.is_admin());
revoke all on public.room_admin_permissions from anon,authenticated;
revoke insert,update,delete on public.room_admin_permissions from authenticated;
grant select on public.room_admin_permissions to authenticated;

-- Room activity is append-only through audited SECURITY DEFINER workflows.
drop policy if exists room_activity_insert_member on public.room_activity_log;
drop policy if exists room_activity_read_mods on public.room_activity_log;
drop policy if exists room_activity_read_admins on public.room_activity_log;
create policy room_activity_read_admins on public.room_activity_log for select to authenticated
using(public.frnxup_room_can_manage(room_id,'manage_members')
  or public.frnxup_room_can_manage(room_id,'approve_members')
  or public.frnxup_room_can_manage(room_id,'review_live_feed_posts')
  or public.frnxup_room_can_manage(room_id,'edit_room_info')
  or public.frnxup_room_can_manage(room_id,'invite_members')
  or public.frnxup_room_can_manage(room_id,'manage_events')
  or public.frnxup_room_can_manage(room_id,'manage_photos'));
revoke insert,update,delete on public.room_activity_log from authenticated;
grant select on public.room_activity_log to authenticated;

-- Alert visibility and acknowledgement are limited to Room member managers.
drop policy if exists room_alerts_read_mods on public.room_moderation_alerts;
create policy room_alerts_read_mods on public.room_moderation_alerts for select to authenticated
using(public.frnxup_room_can_manage(room_id,'manage_members'));
drop policy if exists room_alerts_update_mods on public.room_moderation_alerts;
revoke update on public.room_moderation_alerts from authenticated;

-- Room feature-specific access follows the granted permissions.
drop policy if exists room_settings_manage_mods on public.room_settings;
create policy room_settings_manage_mods on public.room_settings for all to authenticated
using(public.frnxup_room_can_manage(room_id,'edit_room_info'))
with check(public.frnxup_room_can_manage(room_id,'edit_room_info'));
drop policy if exists room_events_manage_mods on public.room_events;
create policy room_events_manage_mods on public.room_events for all to authenticated
using(public.frnxup_room_can_manage(room_id,'manage_events'))
with check(public.frnxup_room_can_manage(room_id,'manage_events'));
drop policy if exists room_reports_read_mods on public.room_reports;
create policy room_reports_read_mods on public.room_reports for select to authenticated
using(public.frnxup_room_can_manage(room_id,'manage_members') or public.frnxup_room_can_manage(room_id,'review_live_feed_posts'));
drop policy if exists room_reports_update_mods on public.room_reports;
create policy room_reports_update_mods on public.room_reports for update to authenticated
using(public.frnxup_room_can_manage(room_id,'manage_members')) with check(public.frnxup_room_can_manage(room_id,'manage_members'));
drop policy if exists room_scheduled_read_mods on public.room_scheduled_posts;
create policy room_scheduled_read_mods on public.room_scheduled_posts for select to authenticated
using(public.frnxup_room_can_manage(room_id,'edit_room_info'));
drop policy if exists room_scheduled_manage_mods on public.room_scheduled_posts;
create policy room_scheduled_manage_mods on public.room_scheduled_posts for all to authenticated
using(public.frnxup_room_can_manage(room_id,'edit_room_info')) with check(public.frnxup_room_can_manage(room_id,'edit_room_info'));

-- No blanket moderator update/delete access to Room metadata. Use the owner or scoped RPCs.
drop policy if exists rooms_update on public.rooms;
create policy rooms_update on public.rooms for update to authenticated
using(created_by=auth.uid() or public.is_admin())
with check(created_by=auth.uid() or public.is_admin());

-- Update RPCs to require the specific permission; the Room approval toggle is intentionally ignored.
create or replace function public.frnxup_room_update_settings(p_room_id uuid,p_settings jsonb)
returns void language plpgsql security definer set search_path=public
as $$
declare v_visibility text;
begin
  if auth.uid() is null or not public.frnxup_room_can_manage(p_room_id,'edit_room_info') then
    raise exception 'You do not have permission to edit this Room information.';
  end if;
  if p_settings ? 'visibility' then
    v_visibility:=p_settings->>'visibility';
    if v_visibility not in ('public','private') then raise exception 'Invalid Room visibility.'; end if;
  end if;
  update public.rooms set
    name=case when p_settings ? 'name' then coalesce(nullif(btrim(p_settings->>'name'),''),name) else name end,
    description=case when p_settings ? 'description' then coalesce(p_settings->>'description','') else description end,
    category=case when p_settings ? 'category' then coalesce(nullif(btrim(p_settings->>'category'),''),'General') else category end,
    visibility=case when p_settings ? 'visibility' then v_visibility else visibility end,
    photos_enabled=case when p_settings ? 'photos_enabled' then (p_settings->>'photos_enabled')::boolean else photos_enabled end,
    events_enabled=case when p_settings ? 'events_enabled' then (p_settings->>'events_enabled')::boolean else events_enabled end,
    cover_path=case when p_settings ? 'cover_path' then p_settings->>'cover_path' else cover_path end,
    polls_enabled=case when p_settings ? 'polls_enabled' then (p_settings->>'polls_enabled')::boolean else polls_enabled end,
    invites_enabled=case when p_settings ? 'invites_enabled' then (p_settings->>'invites_enabled')::boolean else invites_enabled end,
    post_approval=false
  where id=p_room_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'room_settings_updated',p_settings-'post_approval');
end;
$$;

create or replace function public.invite_room_member(p_room_id uuid,p_user_id uuid)
returns void language plpgsql security definer set search_path=public
as $$
declare v_name text;
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then raise exception 'An active Frnxup account is required.'; end if;
  if not public.site_setting_enabled('rooms_enabled',true) then raise exception 'Rooms are temporarily disabled.'; end if;
  if not public.frnxup_room_can_manage(p_room_id,'invite_members') then raise exception 'You do not have permission to invite members.'; end if;
  select name into v_name from public.rooms where id=p_room_id and status='active' and invites_enabled=true and not is_paused;
  if not found then raise exception 'Invitations are unavailable for this Room.'; end if;
  if p_user_id=auth.uid() then raise exception 'You are already in this Room.'; end if;
  if not exists(select 1 from public.profiles where id=p_user_id and account_status='active') then raise exception 'Member is unavailable.'; end if;
  if exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and status='banned') then raise exception 'This member is banned from the Room.'; end if;
  if exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and status='active') then raise exception 'This person is already a Room member.'; end if;
  if exists(select 1 from public.room_members where room_id=p_room_id and user_id=p_user_id and status='pending') then raise exception 'This person already has a pending membership request.'; end if;
  insert into public.room_members(room_id,user_id,role,status) values(p_room_id,p_user_id,'member',
      case when public.frnxup_room_can_manage(p_room_id,'approve_members') then 'active' else 'pending' end)
    on conflict(room_id,user_id) do update set role='member',
      status=case when public.frnxup_room_can_manage(p_room_id,'approve_members') then 'active' else 'pending' end,
      joined_at=now();
  delete from public.room_admin_permissions where room_id=p_room_id and user_id=p_user_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'member_invited',jsonb_build_object('user_id',p_user_id,'approval_required',not public.frnxup_room_can_manage(p_room_id,'approve_members')));
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(p_user_id,auth.uid(),'room_invitation','You were invited to a Room',
      case when public.frnxup_room_can_manage(p_room_id,'approve_members') then 'You were added to '||v_name||' by an authorized Room approver.' else 'You have been invited to '||v_name||'. Your membership will be active after approval.' end,
      'room',p_room_id);
  if not public.frnxup_room_can_manage(p_room_id,'approve_members') then
    insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    select distinct recipients.user_id,auth.uid(),'room_membership_request','Invitation awaiting Room approval',
      'An invited member is waiting for approval to join '||v_name||'.','room',p_room_id
    from (
      select created_by as user_id from public.rooms where id=p_room_id
      union
      select rap.user_id from public.room_admin_permissions rap
        join public.room_members rm on rm.room_id=rap.room_id and rm.user_id=rap.user_id and rm.status='active'
        where rap.room_id=p_room_id and rap.permission='approve_members'
    ) recipients where recipients.user_id<>auth.uid();
  end if;
end;
$$;

create or replace function public.frnxup_room_set_moderator(p_room_id uuid,p_user_id uuid,p_make_moderator boolean default true)
returns boolean language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null or not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) then
    raise exception 'Only the Room owner can change administrator assignments.';
  end if;
  if p_make_moderator then
    return public.frnxup_room_set_admin_permissions(p_room_id,p_user_id,
      array['approve_members','review_live_feed_posts','manage_members','invite_members','manage_events','manage_photos']::text[]);
  end if;
  return public.frnxup_room_set_admin_permissions(p_room_id,p_user_id,'{}'::text[]);
end;
$$;


create or replace function public.frnxup_room_review_post(p_room_id uuid,p_message_id uuid,p_action text)
returns boolean language plpgsql security definer set search_path=public
as $$ begin
  return public.frnxup_room_review_live_feed_post(p_room_id,p_message_id,p_action,'');
end; $$;

create or replace function public.frnxup_room_log_activity(p_room_id uuid,p_action text,p_details jsonb default '{}'::jsonb)
returns boolean language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  if p_action in ('post_created','poll_created','report_post') then
    if not public.is_room_member(p_room_id) then raise exception 'Active Room membership is required.'; end if;
  elsif p_action in ('report_resolved','report_dismissed') then
    if not public.frnxup_room_can_manage(p_room_id,'manage_members') then raise exception 'You cannot manage Room reports.'; end if;
  elsif p_action in ('event_created') then
    if not public.frnxup_room_can_manage(p_room_id,'manage_events') then raise exception 'You cannot manage Room events.'; end if;
  elsif p_action in ('cover_updated','description_updated','rules_updated','settings_updated','features_updated') then
    if not public.frnxup_room_can_manage(p_room_id,'edit_room_info') then raise exception 'You cannot edit Room information.'; end if;
  elsif p_action in ('post_scheduled','spam_post_hidden') then
    if not public.frnxup_room_can_manage(p_room_id,'review_live_feed_posts') then raise exception 'You cannot manage Room review tools.'; end if;
  else
    raise exception 'This Room activity type cannot be submitted directly.';
  end if;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),p_action,coalesce(p_details,'{}'::jsonb));
  return true;
end;
$$;

-- Review-state changes are always audited and authors are notified, even when a
-- permitted reviewer uses an authorized SQL update rather than the browser RPC.
create or replace function public.frnxup_room_audit_live_feed_review()
returns trigger language plpgsql security definer set search_path=public
as $$
declare v_actor uuid; v_name text; v_action text;
begin
  if new.live_feed_status is distinct from old.live_feed_status then
    v_actor:=coalesce(auth.uid(),new.live_feed_reviewed_by);
    v_action:=case new.live_feed_status when 'approved' then 'live_feed_post_approved' when 'rejected' then 'live_feed_post_rejected' else 'live_feed_post_resubmitted' end;
    select name into v_name from public.rooms where id=new.room_id;
    insert into public.room_activity_log(room_id,actor_id,action,details)
      values(new.room_id,v_actor,v_action,jsonb_build_object('message_id',new.id,'author_id',new.user_id,'note',coalesce(new.live_feed_review_note,'')));
    if new.user_id is not null and new.user_id is distinct from v_actor then
      insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
      values(new.user_id,v_actor,case new.live_feed_status when 'approved' then 'room_post_live_feed_approve' when 'rejected' then 'room_post_live_feed_reject' else 'room_post_live_feed_resubmitted' end,
        case new.live_feed_status when 'approved' then 'Room post approved for General Live Feed' when 'rejected' then 'Room post not approved for General Live Feed' else 'Your Room post was returned for review' end,
        case new.live_feed_status when 'approved' then 'Your post in '||coalesce(v_name,'your Room')||' was approved for eligible Room members’ General Live Feed.' when 'rejected' then 'Your post in '||coalesce(v_name,'your Room')||' will remain in the Room but will not appear on General Live Feed.' else 'Your post in '||coalesce(v_name,'your Room')||' was edited and must be reviewed again before it can appear on General Live Feed.' end,
        'room_message',new.id);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists frnxup_room_audit_live_feed_review on public.room_messages;
create trigger frnxup_room_audit_live_feed_review after update on public.room_messages
for each row execute function public.frnxup_room_audit_live_feed_review();

create or replace function public.frnxup_room_notify_live_feed_review()
returns trigger language plpgsql security definer set search_path=public
as $$
declare v_name text;
begin
  if new.status='published' and new.live_feed_status='pending' then
    if tg_op='UPDATE' and old.live_feed_status is not distinct from new.live_feed_status then
      return new;
    end if;
    select name into v_name from public.rooms where id=new.room_id;
    insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    select distinct recipients.user_id,new.user_id,'room_post_live_feed_review','Room post awaiting Live Feed review',
      'A post in '||coalesce(v_name,'a Room')||' is waiting for approval for the eligible members’ General Live Feed.','room_message',new.id
    from (
      select created_by as user_id from public.rooms where id=new.room_id
      union
      select rap.user_id from public.room_admin_permissions rap
        join public.room_members rm on rm.room_id=rap.room_id and rm.user_id=rap.user_id and rm.status='active'
        where rap.room_id=new.room_id and rap.permission='review_live_feed_posts'
    ) recipients where recipients.user_id is not null and recipients.user_id<>new.user_id;
  end if;
  return new;
end;
$$;
drop trigger if exists frnxup_room_notify_live_feed_review on public.room_messages;
create trigger frnxup_room_notify_live_feed_review after insert or update on public.room_messages
for each row execute function public.frnxup_room_notify_live_feed_review();

-- Spam hiding is separate from General Live Feed review: it hides a post inside
-- the Room and therefore also removes it from feed distribution.
create or replace function public.frnxup_room_hide_post(p_room_id uuid,p_message_id uuid,p_note text default '')
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_author uuid;
begin
  if auth.uid() is null or not (
    public.frnxup_room_can_manage(p_room_id,'review_live_feed_posts')
    or public.frnxup_room_can_manage(p_room_id,'manage_members')
  ) then raise exception 'You do not have permission to hide Room posts.'; end if;
  select user_id into v_author from public.room_messages
    where id=p_message_id and room_id=p_room_id and status='published' for update;
  if not found then raise exception 'Room post unavailable.'; end if;
  if v_author=auth.uid() then raise exception 'You cannot moderate your own Room post.'; end if;
  update public.room_messages set status='hidden' where id=p_message_id and room_id=p_room_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'post_hidden',jsonb_build_object('message_id',p_message_id,'author_id',v_author,'note',coalesce(p_note,'')));
  if v_author is not null then
    insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
      values(v_author,auth.uid(),'room_post_hidden','A Room post was hidden','A post you shared in a Room was hidden by its moderators.','room_message',p_message_id);
  end if;
  return true;
end;
$$;

-- Alert review is a server-side action so it cannot bypass the append-only activity history.
create or replace function public.frnxup_room_review_alert(p_room_id uuid,p_alert_id uuid)
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_status text;
begin
  if auth.uid() is null or not public.frnxup_room_can_manage(p_room_id,'manage_members') then
    raise exception 'You do not have permission to review Room alerts.';
  end if;
  select status into v_status from public.room_moderation_alerts
    where id=p_alert_id and room_id=p_room_id for update;
  if not found then raise exception 'Room alert unavailable.'; end if;
  if v_status='open' then
    update public.room_moderation_alerts set status='reviewed',reviewed_by=auth.uid(),reviewed_at=now()
      where id=p_alert_id and room_id=p_room_id;
    insert into public.room_activity_log(room_id,actor_id,action,details)
      values(p_room_id,auth.uid(),'moderation_alert_reviewed',jsonb_build_object('alert_id',p_alert_id));
  end if;
  return true;
end;
$$;

-- A photo/video can be removed by its author or by a member with manage_photos.
-- The client first removes the Storage object under the matching RLS rule, then calls this RPC.
create or replace function public.frnxup_room_remove_media(p_room_id uuid,p_media_id uuid)
returns text language plpgsql security definer set search_path=public
as $$
declare v_path text; v_author uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required.'; end if;
  select rmm.media_path,rm.user_id into v_path,v_author
    from public.room_message_media rmm join public.room_messages rm on rm.id=rmm.room_message_id
    where rmm.id=p_media_id and rm.room_id=p_room_id and rm.status='published' for update of rmm;
  if not found then raise exception 'Room media is no longer available.'; end if;
  if not ((v_author=auth.uid() and public.is_room_member(p_room_id))
    or public.frnxup_room_can_manage(p_room_id,'manage_photos')) then
    raise exception 'You do not have permission to remove this Room media.';
  end if;
  delete from public.room_message_media where id=p_media_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),'room_media_removed',jsonb_build_object('media_id',p_media_id,'author_id',v_author,'media_type','attachment'));
  if v_author is not null and v_author<>auth.uid() then
    insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
      values(v_author,auth.uid(),'room_media_removed','Room media removed','A photo or video in your Room post was removed by an authorized Room administrator.','room',p_room_id);
  end if;
  return v_path;
end;
$$;

-- Room report status changes also receive a server-side audit entry.
create or replace function public.frnxup_room_audit_report_status()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.room_activity_log(room_id,actor_id,action,details)
      values(new.room_id,coalesce(auth.uid(),new.reporter_id),'report_'||new.status,jsonb_build_object('report_id',new.id,'reporter_id',new.reporter_id));
  end if;
  return new;
end;
$$;
drop trigger if exists frnxup_room_audit_report_status on public.room_reports;
create trigger frnxup_room_audit_report_status after update of status on public.room_reports
for each row execute function public.frnxup_room_audit_report_status();

-- Private Room media and cover objects are accessible only to currently active members.
drop policy if exists room_message_media_read on public.room_message_media;
create policy room_message_media_read on public.room_message_media for select to authenticated
using(exists(select 1 from public.room_messages rm where rm.id=room_message_id
  and rm.status='published' and public.is_room_member(rm.room_id)));
drop policy if exists room_message_media_insert on public.room_message_media;
create policy room_message_media_insert on public.room_message_media for insert to authenticated
with check(exists(select 1 from public.room_messages rm where rm.id=room_message_id
  and rm.user_id=auth.uid() and rm.status='published' and rm.live_feed_status='pending'
  and public.is_room_member(rm.room_id) and public.user_is_active(auth.uid())
  and public.site_setting_enabled('rooms_enabled',true) and public.site_setting_enabled('uploads_enabled',true)));
drop policy if exists room_message_media_delete on public.room_message_media;
revoke delete on public.room_message_media from authenticated;
drop policy if exists frnxup_room_message_media_storage_read on storage.objects;
create policy frnxup_room_message_media_storage_read on storage.objects for select to authenticated
using(bucket_id='frnxup-media' and exists(
  select 1 from public.room_message_media rmm join public.room_messages rm on rm.id=rmm.room_message_id
  where rmm.media_path=storage.objects.name and rm.status='published' and public.is_room_member(rm.room_id)
));
drop policy if exists frnxup_room_message_media_storage_delete on storage.objects;
create policy frnxup_room_message_media_storage_delete on storage.objects for delete to authenticated
using(bucket_id='frnxup-media' and exists(
  select 1 from public.room_message_media rmm join public.room_messages rm on rm.id=rmm.room_message_id
  where rmm.media_path=storage.objects.name and rm.status='published'
    and ((rm.user_id=auth.uid() and public.is_room_member(rm.room_id))
      or public.frnxup_room_can_manage(rm.room_id,'manage_photos'))
));
drop policy if exists frnxup_room_cover_read on storage.objects;
create policy frnxup_room_cover_read on storage.objects for select to authenticated
using(bucket_id='frnxup-media' and exists(select 1 from public.rooms r where r.cover_path=storage.objects.name
  and (r.visibility='public' or public.is_room_member(r.id))));

-- Only the actual Room owner may pause/resume it. A platform administrator
-- is not presented as the Room owner and cannot transfer ownership via this path.
create or replace function public.frnxup_room_set_paused(p_room_id uuid,p_paused boolean)
returns void language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null or not exists(select 1 from public.rooms where id=p_room_id and created_by=auth.uid()) then
    raise exception 'Only the Room owner can pause or resume the Room.';
  end if;
  update public.rooms set is_paused=p_paused,pause_reason=case when p_paused then 'Paused by Room owner' else null end where id=p_room_id;
  insert into public.room_activity_log(room_id,actor_id,action,details)
    values(p_room_id,auth.uid(),case when p_paused then 'room_paused' else 'room_resumed' end,'{}'::jsonb);
end;
$$;

-- Only the owner can remove an appointed administrator. Admins cannot appoint other admins.

-- Public/anonymous clients must not use Room data RPCs or read member-only Room records.
revoke all on public.room_messages from anon;
revoke all on public.room_members from anon;
revoke all on public.room_message_media from anon;
revoke all on function public.frnxup_room_can_manage(uuid,text) from public,anon;
-- RLS and Storage policies call this permission predicate as the authenticated user.
grant execute on function public.frnxup_room_can_manage(uuid,text) to authenticated;
revoke all on function public.frnxup_room_my_permissions(uuid) from public,anon;
revoke all on function public.frnxup_room_admins_list(uuid) from public,anon;
revoke all on function public.join_room(uuid) from public,anon;
revoke all on function public.frnxup_room_leave(uuid) from public,anon;
revoke all on function public.frnxup_room_review_join_request(uuid,uuid,text) from public,anon;
revoke all on function public.frnxup_room_set_admin_permissions(uuid,uuid,text[]) from public,anon;
revoke all on function public.frnxup_room_member_action(uuid,uuid,text) from public,anon;
revoke all on function public.frnxup_room_review_live_feed_post(uuid,uuid,text,text) from public,anon;
revoke all on function public.frnxup_room_hide_post(uuid,uuid,text) from public,anon;
revoke all on function public.frnxup_room_review_alert(uuid,uuid) from public,anon;
revoke all on function public.frnxup_room_remove_media(uuid,uuid) from public,anon;
revoke all on function public.frnxup_room_review_post(uuid,uuid,text) from public,anon;
revoke all on function public.frnxup_room_log_activity(uuid,text,jsonb) from public,anon;
revoke all on function public.invite_room_member(uuid,uuid) from public,anon;
revoke all on function public.frnxup_room_set_moderator(uuid,uuid,boolean) from public,anon;
revoke all on function public.frnxup_room_update_settings(uuid,jsonb) from public,anon;
revoke all on function public.frnxup_room_set_paused(uuid,boolean) from public,anon;
grant execute on function public.frnxup_room_my_permissions(uuid) to authenticated;
grant execute on function public.frnxup_room_admins_list(uuid) to authenticated;
grant execute on function public.join_room(uuid) to authenticated;
grant execute on function public.frnxup_room_leave(uuid) to authenticated;
grant execute on function public.frnxup_room_review_join_request(uuid,uuid,text) to authenticated;
grant execute on function public.frnxup_room_set_admin_permissions(uuid,uuid,text[]) to authenticated;
grant execute on function public.frnxup_room_member_action(uuid,uuid,text) to authenticated;
grant execute on function public.frnxup_room_review_live_feed_post(uuid,uuid,text,text) to authenticated;
grant execute on function public.frnxup_room_hide_post(uuid,uuid,text) to authenticated;
grant execute on function public.frnxup_room_review_alert(uuid,uuid) to authenticated;
grant execute on function public.frnxup_room_remove_media(uuid,uuid) to authenticated;
grant execute on function public.frnxup_room_review_post(uuid,uuid,text) to authenticated;
grant execute on function public.frnxup_room_log_activity(uuid,text,jsonb) to authenticated;
grant execute on function public.invite_room_member(uuid,uuid) to authenticated;
grant execute on function public.frnxup_room_set_moderator(uuid,uuid,boolean) to authenticated;
grant execute on function public.frnxup_room_update_settings(uuid,jsonb) to authenticated;
grant execute on function public.frnxup_room_set_paused(uuid,boolean) to authenticated;

commit;
