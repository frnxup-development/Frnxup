-- Per-member conversation archive support for Frnxup private messages.
-- Archiving hides a conversation only for the current member; it does not delete messages
-- or remove the other participant from the conversation.

alter table public.conversation_members
  add column if not exists archived_at timestamptz;

create index if not exists conversation_members_user_archive_idx
  on public.conversation_members(user_id, archived_at, conversation_id);

-- A member may change only their own archive timestamp through the client.
-- Membership identity, role, and join date remain controlled by Frnxup workflows.
create or replace function public.guard_conversation_member_archive_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.conversation_id is distinct from old.conversation_id
     or new.user_id is distinct from old.user_id
     or new.role is distinct from old.role
     or new.joined_at is distinct from old.joined_at then
    raise exception 'Conversation membership details are managed by Frnxup';
  end if;
  return new;
end;
$$;

drop trigger if exists conversation_members_archive_guard on public.conversation_members;
create trigger conversation_members_archive_guard
before update on public.conversation_members
for each row execute function public.guard_conversation_member_archive_update();

drop policy if exists conversation_members_archive_update_own on public.conversation_members;
create policy conversation_members_archive_update_own
  on public.conversation_members
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.user_is_active(auth.uid()));

grant update (archived_at) on public.conversation_members to authenticated;
