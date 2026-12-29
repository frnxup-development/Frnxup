-- Per-member message hiding for the one-to-one and group chat action sheet.
-- Unlike Delete for everyone, this only hides the selected message for the current member.
create table if not exists public.message_hidden_for (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  hidden_at timestamptz not null default now(),
  primary key (message_id, user_id)
);

create index if not exists message_hidden_for_user_hidden_at_idx
  on public.message_hidden_for (user_id, hidden_at desc);

alter table public.message_hidden_for enable row level security;

drop policy if exists message_hidden_for_select_own on public.message_hidden_for;
create policy message_hidden_for_select_own
  on public.message_hidden_for for select to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1 from public.messages m
      where m.id = message_id
        and public.is_conversation_member(m.conversation_id)
    )
  );

drop policy if exists message_hidden_for_insert_own on public.message_hidden_for;
create policy message_hidden_for_insert_own
  on public.message_hidden_for for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.messages m
      where m.id = message_id
        and public.is_conversation_member(m.conversation_id)
    )
  );

drop policy if exists message_hidden_for_delete_own on public.message_hidden_for;
create policy message_hidden_for_delete_own
  on public.message_hidden_for for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, delete on public.message_hidden_for to authenticated;
