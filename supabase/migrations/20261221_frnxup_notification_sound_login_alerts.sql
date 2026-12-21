-- Frnxup: per-account notification preferences + successful-login alerts.
-- Run this complete file in Supabase SQL Editor before deploying the website patch.

begin;

alter table public.frnxup_user_preferences
  add column if not exists message_sound_enabled boolean not null default true,
  add column if not exists login_alerts_enabled boolean not null default true,
  add column if not exists login_sound_enabled boolean not null default true,
  add column if not exists vibration_enabled boolean not null default true,
  add column if not exists device_notifications_enabled boolean not null default true;

comment on column public.frnxup_user_preferences.message_sound_enabled is
  'Play a short in-app sound when a new direct message arrives.';
comment on column public.frnxup_user_preferences.login_alerts_enabled is
  'Create an in-app security notification after a successful Frnxup sign-in.';
comment on column public.frnxup_user_preferences.login_sound_enabled is
  'Play a distinct tone when a successful Frnxup login alert is received on another active session.';
comment on column public.frnxup_user_preferences.vibration_enabled is
  'Use supported device vibration feedback for new message and login alerts.';
comment on column public.frnxup_user_preferences.device_notifications_enabled is
  'User preference for browser/device notification banners; browser permission is separately required.';

create index if not exists frnxup_security_login_notifications_recent_idx
  on public.notifications(user_id, created_at desc)
  where type = 'security_new_login';

-- A signed-in member can call this only for their own account. SECURITY DEFINER
-- is required because ordinary clients intentionally have no INSERT policy on
-- the notifications table. The fixed empty search_path and auth.uid() ownership
-- check prevent callers from inserting alerts for another member.
create or replace function public.frnxup_create_login_notification()
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_login_alerts_enabled boolean := true;
begin
  if v_user_id is null then
    raise exception 'Authentication is required to record a login alert';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = v_user_id
      and p.account_status = 'active'
  ) then
    raise exception 'Only an active Frnxup account can record a login alert';
  end if;

  select coalesce(p.login_alerts_enabled, true)
    into v_login_alerts_enabled
  from public.frnxup_user_preferences p
  where p.user_id = v_user_id;

  if not coalesce(v_login_alerts_enabled, true) then
    return false;
  end if;

  insert into public.notifications(
    user_id, actor_id, type, title, body, target_type, target_id
  ) values (
    v_user_id,
    null,
    'security_new_login',
    'New login detected',
    'A successful sign-in to your Frnxup account was completed. If this was not you, review your account security.',
    'security',
    null
  );

  return true;
end;
$function$;

revoke all on function public.frnxup_create_login_notification() from public, anon, authenticated;
grant execute on function public.frnxup_create_login_notification() to authenticated;

commit;
