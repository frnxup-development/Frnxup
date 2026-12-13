-- Frnxup: separate photo and welcome onboarding completion tracking.
-- Additive and safe to run after the member signup/onboarding migrations.

alter table public.frnxup_member_onboarding
  add column if not exists profile_photo_completed boolean not null default false;

-- Existing users who skipped the photo step or already have an avatar are treated as complete.
update public.frnxup_member_onboarding o
set profile_photo_completed = true,
    updated_at = now()
where not o.profile_photo_completed
  and (
    o.profile_photo_skipped = true
    or exists (
      select 1 from public.profiles p
      where p.id = o.user_id and nullif(trim(coalesce(p.avatar_path,'')), '') is not null
    )
  );

-- Replace the old two-argument routine with an explicit three-step-aware routine.
drop function if exists public.frnxup_complete_member_onboarding(boolean, boolean);

create or replace function public.frnxup_complete_member_onboarding(
  p_profile_photo_skipped boolean,
  p_welcome_seen boolean,
  p_profile_photo_completed boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_photo_enabled boolean := true;
  v_welcome_enabled boolean := true;
  v_photo_done boolean := false;
  v_photo_skipped boolean := false;
  v_welcome_done boolean := false;
begin
  if v_user is null then raise exception 'Authentication required.'; end if;

  select coalesce((value #>> '{}')::boolean, true)
    into v_photo_enabled
  from public.site_settings where key = 'member_profile_photo_onboarding_enabled';
  select coalesce((value #>> '{}')::boolean, true)
    into v_welcome_enabled
  from public.site_settings where key = 'member_welcome_enabled';

  select coalesce(profile_photo_completed, false),
         coalesce(profile_photo_skipped, false),
         coalesce(welcome_seen, false)
    into v_photo_done, v_photo_skipped, v_welcome_done
  from public.frnxup_member_onboarding
  where user_id = v_user
  for update;

  v_photo_enabled := coalesce(v_photo_enabled, true);
  v_welcome_enabled := coalesce(v_welcome_enabled, true);
  v_photo_done := coalesce(v_photo_done, false)
    or coalesce(p_profile_photo_completed, false)
    or coalesce(p_profile_photo_skipped, false)
    or not v_photo_enabled;
  v_photo_skipped := coalesce(v_photo_skipped, false) or coalesce(p_profile_photo_skipped, false);
  v_welcome_done := coalesce(v_welcome_done, false) or coalesce(p_welcome_seen, false) or not v_welcome_enabled;

  insert into public.frnxup_member_onboarding as existing_onboarding
    (user_id, profile_photo_skipped, profile_photo_completed, welcome_seen, completed_at, updated_at)
  values
    (v_user, v_photo_skipped, v_photo_done, v_welcome_done,
     case when v_photo_done and v_welcome_done then now() else null end,
     now())
  on conflict (user_id) do update set
    profile_photo_skipped = v_photo_skipped,
    profile_photo_completed = v_photo_done,
    welcome_seen = v_welcome_done,
    completed_at = case when v_photo_done and v_welcome_done then now() else null end,
    updated_at = now();

  return exists (
    select 1 from public.frnxup_member_onboarding
    where user_id = v_user and completed_at is not null
  );
end;
$$;

-- Backwards-compatible wrapper for older pages that call the two-argument RPC.
create or replace function public.frnxup_complete_member_onboarding(
  p_profile_photo_skipped boolean default false,
  p_welcome_seen boolean default true
)
returns boolean
language sql
security definer
set search_path = public
as $$
  select public.frnxup_complete_member_onboarding(
    coalesce(p_profile_photo_skipped, false),
    coalesce(p_welcome_seen, false),
    true
  );
$$;

revoke all on function public.frnxup_complete_member_onboarding(boolean, boolean, boolean) from public, anon;
revoke all on function public.frnxup_complete_member_onboarding(boolean, boolean) from public, anon;
grant execute on function public.frnxup_complete_member_onboarding(boolean, boolean, boolean) to authenticated;
grant execute on function public.frnxup_complete_member_onboarding(boolean, boolean) to authenticated;
