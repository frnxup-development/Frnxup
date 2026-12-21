-- Frnxup: allow authorized Room managers to restore the default Room avatar or cover.
-- This only clears a media path; it does not delete the Room, its owner, or any members/content.
begin;

alter table public.rooms add column if not exists avatar_path text;

create or replace function public.frnxup_room_set_dashboard_media(
  p_room_id uuid,
  p_media_kind text,
  p_media_path text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  if p_media_kind is null or p_media_kind not in ('avatar','cover') then
    raise exception 'Invalid Room picture type.';
  end if;
  if nullif(trim(coalesce(p_media_path,'')),'') is null
     or split_part(p_media_path,'/',1)<>auth.uid()::text then
    raise exception 'The uploaded Room image path is invalid.';
  end if;
  if not public.frnxup_room_can_manage(p_room_id,'edit_room_info') then
    raise exception 'You do not have permission to update this Room picture.';
  end if;
  if p_media_kind='avatar' then
    update public.rooms set avatar_path=p_media_path where id=p_room_id;
  else
    update public.rooms set cover_path=p_media_path where id=p_room_id;
  end if;
  if not found then raise exception 'The Room could not be found.'; end if;
end;
$$;

revoke all on function public.frnxup_room_set_dashboard_media(uuid,text,text) from public,anon;
grant execute on function public.frnxup_room_set_dashboard_media(uuid,text,text) to authenticated;

create or replace function public.frnxup_room_remove_dashboard_media(
  p_room_id uuid,
  p_media_kind text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required.';
  end if;
  if p_media_kind is null or p_media_kind not in ('avatar','cover') then
    raise exception 'Invalid Room picture type.';
  end if;
  if not public.frnxup_room_can_manage(p_room_id,'edit_room_info') then
    raise exception 'You do not have permission to remove this Room picture.';
  end if;

  if p_media_kind='avatar' then
    update public.rooms set avatar_path=null where id=p_room_id;
  else
    update public.rooms set cover_path=null where id=p_room_id;
  end if;
  if not found then raise exception 'The Room could not be found.'; end if;
end;
$$;

revoke all on function public.frnxup_room_remove_dashboard_media(uuid,text) from public,anon;
grant execute on function public.frnxup_room_remove_dashboard_media(uuid,text) to authenticated;

commit;
