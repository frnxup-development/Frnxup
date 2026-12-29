-- Frnxup message smart links and secure @mentions.
-- Link preview metadata is fetched client-side from public metadata providers and
-- cached locally; only mention IDs and the sender's preview preference are stored.

begin;

alter table public.messages
  add column if not exists mentioned_user_ids uuid[] not null default '{}'::uuid[],
  add column if not exists link_previews_disabled boolean not null default false;

create index if not exists messages_mentioned_user_ids_gin_idx
  on public.messages using gin (mentioned_user_ids)
  where cardinality(mentioned_user_ids) > 0;

create or replace function public.frnxup_notify_message_mentions()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_mentioned_user_id uuid;
  v_excerpt text;
begin
  if coalesce(cardinality(new.mentioned_user_ids), 0) = 0 then
    return new;
  end if;

  -- Pending message requests are intentionally excluded until the recipient accepts.
  if exists (
    select 1
    from public.frnxup_message_requests r
    where r.conversation_id = new.conversation_id
      and r.status = 'pending'
  ) then
    return new;
  end if;

  v_excerpt := left(coalesce(nullif(btrim(new.body), ''), 'Shared media'), 140);

  for v_mentioned_user_id in
    select distinct mention.user_id
    from unnest(coalesce(new.mentioned_user_ids, '{}'::uuid[])) as mention(user_id)
    where mention.user_id is not null
      and mention.user_id <> new.sender_id
  loop
    -- Never create mention alerts for people outside this conversation, inactive
    -- accounts, or users who have blocked (or are blocked by) the sender.
    if exists (
      select 1
      from public.conversation_members cm
      join public.profiles p on p.id = cm.user_id
      where cm.conversation_id = new.conversation_id
        and cm.user_id = v_mentioned_user_id
        and p.account_status = 'active'
    ) and not exists (
      select 1
      from public.user_blocks b
      where (b.blocker_id = new.sender_id and b.blocked_id = v_mentioned_user_id)
         or (b.blocker_id = v_mentioned_user_id and b.blocked_id = new.sender_id)
    ) then
      insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
      values (
        v_mentioned_user_id,
        new.sender_id,
        'message_mention',
        'You were mentioned in a message',
        v_excerpt,
        'conversation',
        new.conversation_id
      );
    end if;
  end loop;

  return new;
end;
$$;

revoke all on function public.frnxup_notify_message_mentions() from public, anon, authenticated;
drop trigger if exists frnxup_message_mentions_notify on public.messages;
create trigger frnxup_message_mentions_notify
  after insert on public.messages
  for each row execute function public.frnxup_notify_message_mentions();

commit;
