-- Frnxup Room message loading repair (RPC-backed, membership checked).
-- This avoids client-side SELECT failures caused by inconsistent RLS policy/schema-cache
-- state while preserving the rule that only active Room members can read published posts.

begin;

grant usage on schema public to authenticated;
grant select on public.rooms, public.room_members, public.room_messages to authenticated;

create or replace function public.frnxup_room_messages_list(
  p_room_id uuid,
  p_limit integer default 150,
  p_message_id uuid default null
)
returns table (
  id uuid,
  body text,
  status text,
  created_at timestamptz,
  user_id uuid
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_room_is_active boolean;
  v_can_read boolean;
begin
  if v_user_id is null then
    raise exception 'Sign in to view this Room conversation.' using errcode = '28000';
  end if;

  select (r.status = 'active')
    into v_room_is_active
  from public.rooms r
  where r.id = p_room_id;

  if coalesce(v_room_is_active, false) is not true then
    raise exception 'This Room is unavailable.' using errcode = 'P0002';
  end if;

  select (
    exists (
      select 1
      from public.room_members rm
      where rm.room_id = p_room_id
        and rm.user_id = v_user_id
        and rm.status = 'active'
    )
    or exists (
      select 1
      from public.rooms r
      where r.id = p_room_id and r.created_by = v_user_id
    )
    or exists (
      select 1
      from public.profiles p
      where p.id = v_user_id
        and p.account_status = 'active'
        and p.role in ('admin', 'owner')
    )
  ) into v_can_read;

  if not coalesce(v_can_read, false) then
    raise exception 'Join this Room to view its conversation.' using errcode = '42501';
  end if;

  return query
    select rm.id, rm.body, rm.status, rm.created_at, rm.user_id
    from public.room_messages rm
    where rm.room_id = p_room_id
      and rm.status = 'published'
      and (p_message_id is null or rm.id = p_message_id)
    order by rm.created_at desc
    limit case
      when p_message_id is not null then 1
      else greatest(1, least(coalesce(p_limit, 150), 150))
    end;
end;
$$;

revoke all on function public.frnxup_room_messages_list(uuid, integer, uuid) from public, anon;
grant execute on function public.frnxup_room_messages_list(uuid, integer, uuid) to authenticated;

-- Ask PostgREST to refresh its function catalogue after this migration.
notify pgrst, 'reload schema';

commit;
