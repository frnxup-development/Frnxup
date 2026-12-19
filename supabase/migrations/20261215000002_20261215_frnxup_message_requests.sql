-- Frnxup first-contact message requests.
-- Apply this migration in the Supabase SQL Editor before deploying the UI patch.
-- Pending requests are private, do not appear in the ordinary inbox, and cannot be
-- replied to until the recipient accepts. Acceptance and friendship creation are atomic.

begin;

create table if not exists public.frnxup_message_requests (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid unique references public.conversations(id) on delete set null,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending','accepted','deleted','blocked','spam')),
  first_message text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint frnxup_message_requests_not_self check (sender_id <> receiver_id)
);

drop index if exists public.frnxup_message_requests_pending_pair_idx;
create unique index if not exists frnxup_message_requests_pending_pair_idx
  on public.frnxup_message_requests(least(sender_id, receiver_id), greatest(sender_id, receiver_id))
  where status = 'pending';
create index if not exists frnxup_message_requests_inbox_idx
  on public.frnxup_message_requests(receiver_id, status, created_at desc);
create index if not exists frnxup_message_requests_sender_idx
  on public.frnxup_message_requests(sender_id, created_at desc);

alter table public.frnxup_message_requests add column if not exists first_message text not null default '';
alter table public.frnxup_message_requests enable row level security;
drop policy if exists frnxup_message_requests_read on public.frnxup_message_requests;
create policy frnxup_message_requests_read
  on public.frnxup_message_requests
  for select to authenticated
  using (sender_id = auth.uid() or receiver_id = auth.uid());

revoke all on public.frnxup_message_requests from public, anon, authenticated;
grant select on public.frnxup_message_requests to authenticated;

-- The request list RPC returns only the current member's requests and a limited,
-- safe sender profile preview. It never exposes private identity or email fields.
create or replace function public.frnxup_list_message_requests(p_box text default 'inbox')
returns table (
  request_id uuid,
  conversation_id uuid,
  sender_id uuid,
  receiver_id uuid,
  status text,
  body text,
  created_at timestamptz,
  display_name text,
  username text,
  avatar_path text,
  bio text,
  is_verified boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_user uuid := auth.uid();
  v_box text := coalesce(p_box, 'inbox');
begin
  if v_user is null then
    raise exception 'Please sign in to view message requests';
  end if;
  if v_box not in ('inbox','spam') then
    raise exception 'Unknown message request folder';
  end if;

  return query
  select
    r.id,
    r.conversation_id,
    r.sender_id,
    r.receiver_id,
    r.status,
    coalesce(nullif(r.first_message, ''), m.body, ''),
    r.created_at,
    p.display_name,
    p.username,
    p.avatar_path,
    p.bio,
    p.is_verified
  from public.frnxup_message_requests r
  join public.profiles p on p.id = r.sender_id
  left join lateral (
    select msg.body
    from public.messages msg
    where msg.conversation_id = r.conversation_id
      and msg.sender_id = r.sender_id
    order by msg.created_at asc
    limit 1
  ) m on true
  where r.receiver_id = v_user
    and ((v_box = 'inbox' and r.status = 'pending')
      or (v_box = 'spam' and r.status = 'spam'))
  order by r.created_at desc;
end;
$$;
revoke all on function public.frnxup_list_message_requests(text) from public, anon;
grant execute on function public.frnxup_list_message_requests(text) to authenticated;

-- A detail RPC is the only way to load the first message and profile preview while
-- the conversation is pending. The returned profile data is intentionally limited.
drop function if exists public.frnxup_get_message_request(uuid);
create function public.frnxup_get_message_request(p_request_id uuid)
returns table (
  request_id uuid,
  conversation_id uuid,
  sender_id uuid,
  body text,
  created_at timestamptz,
  display_name text,
  username text,
  avatar_path text,
  cover_path text,
  bio text,
  is_verified boolean,
  profile_visibility text,
  member_since timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if auth.uid() is null then
    raise exception 'Please sign in to view this message request';
  end if;

  update public.notifications
  set read_at = coalesce(read_at, now())
  where user_id = auth.uid() and target_type = 'message_request' and target_id = p_request_id;

  return query
  select
    r.id,
    r.conversation_id,
    r.sender_id,
    coalesce(nullif(r.first_message, ''), m.body, ''),
    r.created_at,
    p.display_name,
    p.username,
    p.avatar_path,
    p.cover_path,
    p.bio,
    p.is_verified,
    p.profile_visibility,
    p.created_at
  from public.frnxup_message_requests r
  join public.profiles p on p.id = r.sender_id
  left join lateral (
    select msg.body
    from public.messages msg
    where msg.conversation_id = r.conversation_id
      and msg.sender_id = r.sender_id
    order by msg.created_at asc
    limit 1
  ) m on true
  where r.id = p_request_id
    and r.receiver_id = auth.uid()
    and r.status = 'pending';
end;
$$;
revoke all on function public.frnxup_get_message_request(uuid) from public, anon;
grant execute on function public.frnxup_get_message_request(uuid) to authenticated;

-- Allows the sender to see whether their last first-contact request is still pending.
create or replace function public.frnxup_message_request_status(p_peer_id uuid)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select r.status
  from public.frnxup_message_requests r
  where r.sender_id = auth.uid()
    and r.receiver_id = p_peer_id
  order by r.created_at desc
  limit 1
$$;
revoke all on function public.frnxup_message_request_status(uuid) from public, anon;
grant execute on function public.frnxup_message_request_status(uuid) to authenticated;

-- Send one short first-contact message. A pending request is created with its
-- conversation and first message in the same transaction, avoiding orphan chats.
create or replace function public.frnxup_send_message_request(
  p_receiver_id uuid,
  p_body text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_sender_id uuid := auth.uid();
  v_target public.profiles%rowtype;
  v_request_id uuid;
  v_conversation_id uuid;
  v_last_status text;
  v_last_created timestamptz;
  v_recent_count integer;
  v_body text := btrim(coalesce(p_body, ''));
begin
  if v_sender_id is null then
    raise exception 'Please sign in before sending a message request';
  end if;
  if p_receiver_id is null or p_receiver_id = v_sender_id then
    raise exception 'Choose another Frnxup member';
  end if;
  if char_length(v_body) < 1 or char_length(v_body) > 1000 then
    raise exception 'Your first message must contain between 1 and 1,000 characters';
  end if;
  if not public.user_is_active(v_sender_id) then
    raise exception 'An active Frnxup account is required to send messages';
  end if;
  if not public.site_setting_enabled('messaging_enabled', true) then
    raise exception 'Messaging is temporarily disabled';
  end if;

  -- Serialize per-sender rate checks so parallel requests cannot exceed the daily cap.
  perform pg_advisory_xact_lock(hashtext(v_sender_id::text), 15122027);
  perform pg_advisory_xact_lock(
    hashtext(least(v_sender_id::text, p_receiver_id::text) || ':' || greatest(v_sender_id::text, p_receiver_id::text)),
    15122026
  );

  select * into v_target
  from public.profiles p
  where p.id = p_receiver_id
    and p.account_status = 'active';
  if not found then
    raise exception 'This Frnxup member is unavailable';
  end if;
  if coalesce(v_target.profile_visibility, 'private') <> 'public' then
    raise exception 'This member profile is not visible to non-friends';
  end if;
  if coalesce(v_target.message_policy, 'friends') <> 'everyone' then
    raise exception 'This member only accepts messages from Frnxup friends';
  end if;
  if public.are_friends(v_sender_id, p_receiver_id) then
    raise exception 'You are already Frnxup Circle friends. Start a normal conversation instead';
  end if;
  if exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = v_sender_id and b.blocked_id = p_receiver_id)
       or (b.blocker_id = p_receiver_id and b.blocked_id = v_sender_id)
  ) then
    raise exception 'This member cannot receive a message from your account';
  end if;
  if exists (
    select 1 from public.frnxup_message_requests r
    where r.status = 'pending'
      and ((r.sender_id = v_sender_id and r.receiver_id = p_receiver_id)
        or (r.sender_id = p_receiver_id and r.receiver_id = v_sender_id))
  ) then
    raise exception 'A message request is already waiting for a response between these members';
  end if;

  select r.status, r.created_at
    into v_last_status, v_last_created
  from public.frnxup_message_requests r
  where r.sender_id = v_sender_id and r.receiver_id = p_receiver_id
  order by r.created_at desc
  limit 1;
  if v_last_status in ('deleted','spam') and v_last_created > now() - interval '30 days' then
    raise exception 'Please wait 30 days before sending another request to this member';
  end if;

  select count(*) into v_recent_count
  from public.frnxup_message_requests r
  where r.sender_id = v_sender_id
    and r.created_at > now() - interval '24 hours';
  if v_recent_count >= 10 then
    raise exception 'You have reached the daily message-request limit. Try again tomorrow';
  end if;

  insert into public.conversations(kind, title, created_by)
  values ('dm', null, v_sender_id)
  returning id into v_conversation_id;

  insert into public.conversation_members(conversation_id, user_id, role)
  values
    (v_conversation_id, v_sender_id, 'admin'),
    (v_conversation_id, p_receiver_id, 'member');

  insert into public.frnxup_message_requests(conversation_id, sender_id, receiver_id, status, first_message)
  values (v_conversation_id, v_sender_id, p_receiver_id, 'pending', v_body)
  returning id into v_request_id;

  insert into public.messages(conversation_id, sender_id, body)
  values (v_conversation_id, v_sender_id, v_body);

  return v_request_id;
end;
$$;
revoke all on function public.frnxup_send_message_request(uuid, text) from public, anon;
grant execute on function public.frnxup_send_message_request(uuid, text) to authenticated;

-- Accept, delete, spam, and block are recipient-only server actions. Accept creates
-- the friendship atomically; delete/spam remove the pending chat; block also blocks
-- the sender platform-wide and therefore prevents another request.
create or replace function public.frnxup_respond_message_request(
  p_request_id uuid,
  p_action text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_request public.frnxup_message_requests%rowtype;
  v_conversation_id uuid;
  v_sender_name text;
begin
  if not public.user_is_active(auth.uid()) then
    raise exception 'An active Frnxup account is required';
  end if;
  if p_action is null or p_action not in ('accept','delete','block','spam') then
    raise exception 'Unknown message request action';
  end if;

  select * into v_request
  from public.frnxup_message_requests r
  where r.id = p_request_id
    and r.receiver_id = auth.uid()
    and r.status = 'pending'
  for update;
  if not found then
    raise exception 'This message request is no longer available';
  end if;
  v_conversation_id := v_request.conversation_id;

  update public.notifications
  set read_at = coalesce(read_at, now())
  where user_id = auth.uid()
    and target_type = 'message_request'
    and target_id = p_request_id;

  if p_action = 'accept' then
    if exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = v_request.sender_id)
         or (b.blocker_id = v_request.sender_id and b.blocked_id = auth.uid())
    ) then
      raise exception 'This member cannot be accepted because one of the accounts has blocked the other';
    end if;

    update public.frnxup_message_requests
    set status = 'accepted', updated_at = now()
    where id = p_request_id;

    update public.frnxup_message_requests
    set status = 'deleted', updated_at = now()
    where status = 'pending'
      and sender_id = v_request.receiver_id
      and receiver_id = v_request.sender_id;

    insert into public.friendships(user_a, user_b)
    values (least(v_request.sender_id, v_request.receiver_id), greatest(v_request.sender_id, v_request.receiver_id))
    on conflict do nothing;

    update public.friend_requests
    set status = 'accepted', updated_at = now()
    where status = 'pending'
      and ((sender_id = v_request.sender_id and receiver_id = v_request.receiver_id)
        or (sender_id = v_request.receiver_id and receiver_id = v_request.sender_id));

    select coalesce(p.display_name, p.username, 'A Frnxup member')
      into v_sender_name
    from public.profiles p where p.id = auth.uid();

    insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
    values (v_request.sender_id, auth.uid(), 'message_request_accepted', 'Message request accepted',
            coalesce(v_sender_name, 'Your new Frnxup friend') || ' accepted your message request. You are now Frnxup Circle friends.',
            'conversation', v_conversation_id);

    return v_conversation_id;
  end if;

  update public.frnxup_message_requests
  set status = case when p_action = 'delete' then 'deleted'
                    when p_action = 'block' then 'blocked'
                    else 'spam' end,
      updated_at = now()
  where id = p_request_id;

  if p_action = 'block' then
    insert into public.user_blocks(blocker_id, blocked_id)
    values (auth.uid(), v_request.sender_id)
    on conflict do nothing;
  end if;

  if v_conversation_id is not null then
    delete from public.conversations where id = v_conversation_id;
  end if;
  return null;
end;
$$;
revoke all on function public.frnxup_respond_message_request(uuid, text) from public, anon;
grant execute on function public.frnxup_respond_message_request(uuid, text) to authenticated;

-- Pending conversations are inaccessible to ordinary inbox/chat queries. The request
-- RPCs above are the intentionally narrow path for reviewing them.
drop policy if exists conversations_read on public.conversations;
create policy conversations_read on public.conversations
  for select to authenticated
  using (
    public.is_conversation_member(id)
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = conversations.id and r.status = 'pending'
    )
  );

drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages
  for select to authenticated
  using (
    public.is_conversation_member(conversation_id)
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = messages.conversation_id and r.status = 'pending'
    )
    and not exists (
      select 1 from public.conversation_members cm
      join public.user_blocks b
        on ((b.blocker_id = auth.uid() and b.blocked_id = cm.user_id)
          or (b.blocker_id = cm.user_id and b.blocked_id = auth.uid()))
      where cm.conversation_id = messages.conversation_id and cm.user_id <> auth.uid()
    )
  );

drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and c.status = 'active'
        and (c.kind = 'dm' or public.site_setting_enabled('groups_enabled', true))
    )
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = messages.conversation_id and r.status = 'pending'
    )
    and public.user_is_active(auth.uid())
    and public.site_setting_enabled('messaging_enabled', true)
    and not exists (
      select 1 from public.conversation_members cm
      join public.user_blocks b
        on ((b.blocker_id = auth.uid() and b.blocked_id = cm.user_id)
          or (b.blocker_id = cm.user_id and b.blocked_id = auth.uid()))
      where cm.conversation_id = messages.conversation_id and cm.user_id <> auth.uid()
    )
  );

drop policy if exists messages_update on public.messages;
create policy messages_update on public.messages
  for update to authenticated
  using (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = messages.conversation_id and r.status = 'pending'
    )
  )
  with check (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = messages.conversation_id and r.status = 'pending'
    )
  );

drop policy if exists messages_delete on public.messages;
create policy messages_delete on public.messages
  for delete to authenticated
  using (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = messages.conversation_id and r.status = 'pending'
    )
  );

drop policy if exists conversation_members_delete on public.conversation_members;
create policy conversation_members_delete on public.conversation_members
  for delete to authenticated
  using (
    not exists (
      select 1 from public.frnxup_message_requests r
      where r.conversation_id = conversation_members.conversation_id and r.status = 'pending'
    )
    and (
      (user_id = auth.uid() and not exists (
        select 1 from public.conversations c where c.id = conversation_id and c.created_by = auth.uid()
      ))
      or exists (
        select 1 from public.conversations c where c.id = conversation_id and c.created_by = auth.uid() and user_id <> c.created_by
      )
    )
  );

-- Regular DMs now require an existing friendship. Non-friends must use the first-contact
-- request RPC, even when the recipient's privacy setting allows message requests.
create or replace function public.create_conversation(
  p_kind text,
  p_title text,
  p_member_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  new_id uuid;
  unique_ids uuid[];
  cnt integer;
begin
  if not public.user_is_active(auth.uid()) then raise exception 'Active account required'; end if;
  if not public.site_setting_enabled('messaging_enabled', true) then raise exception 'Messaging is temporarily disabled'; end if;
  if p_kind = 'group' and not public.site_setting_enabled('groups_enabled', true) then raise exception 'Group chats are temporarily disabled'; end if;
  if p_kind not in ('dm','group') then raise exception 'Invalid conversation type'; end if;

  select array_agg(distinct x) into unique_ids
  from unnest(coalesce(p_member_ids, '{}'::uuid[]) || auth.uid()) x;
  cnt := coalesce(array_length(unique_ids, 1), 0);

  if p_kind = 'dm' and cnt <> 2 then raise exception 'A private chat must have exactly two members'; end if;
  if p_kind = 'group' and (cnt < 2 or cnt > 50) then raise exception 'A group must have between 2 and 50 members'; end if;
  if exists (
    select 1 from unnest(unique_ids) x
    left join public.profiles p on p.id = x
    where p.id is null or p.account_status <> 'active'
  ) then raise exception 'One or more members are unavailable'; end if;
  if exists (
    select 1 from unnest(unique_ids) x
    where x <> auth.uid() and exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = x)
         or (b.blocker_id = x and b.blocked_id = auth.uid())
    )
  ) then raise exception 'This conversation cannot be started'; end if;
  if exists (
    select 1 from unnest(unique_ids) x
    where x <> auth.uid() and not public.are_friends(auth.uid(), x)
  ) then
    raise exception 'You can start a normal conversation with Frnxup Circle friends only. Send a message request to a new member first';
  end if;

  insert into public.conversations(kind, title, created_by)
  values (p_kind, case when p_kind = 'group' then coalesce(nullif(p_title, ''), 'New group') else null end, auth.uid())
  returning id into new_id;

  insert into public.conversation_members(conversation_id, user_id, role)
  select new_id, x, case when x = auth.uid() then 'admin' else 'member' end
  from unnest(unique_ids) x;

  return new_id;
end;
$$;
revoke all on function public.create_conversation(text, text, uuid[]) from public, anon;
grant execute on function public.create_conversation(text, text, uuid[]) to authenticated;

-- Use a distinct notification for a pending request and suppress read receipts until
-- it is accepted. Normal messages retain their existing notification/receipt behavior.
create or replace function public.on_frnxup_message()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_request public.frnxup_message_requests%rowtype;
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;

  select * into v_request
  from public.frnxup_message_requests r
  where r.conversation_id = new.conversation_id and r.status = 'pending'
  limit 1;

  if found then
    insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
    values (v_request.receiver_id, new.sender_id, 'message_request', 'New message request',
            'Someone wants to message you. Open Message requests to review their profile and message.',
            'message_request', v_request.id);
  else
    insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
    select cm.user_id, new.sender_id, 'new_message', 'New message',
           left(coalesce(new.body, 'Shared media'), 90), 'conversation', new.conversation_id
    from public.conversation_members cm
    where cm.conversation_id = new.conversation_id and cm.user_id <> new.sender_id;

    insert into public.message_receipts(message_id, user_id)
    select new.id, cm.user_id
    from public.conversation_members cm
    where cm.conversation_id = new.conversation_id and cm.user_id <> new.sender_id
    on conflict(message_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

-- If a member blocks someone from any other part of Frnxup, any pending request
-- between those accounts is also closed and its temporary conversation removed.
create or replace function public.on_user_blocked()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_pending_conversations uuid[];
begin
  delete from public.friendships
  where user_a = least(new.blocker_id, new.blocked_id)
    and user_b = greatest(new.blocker_id, new.blocked_id);

  update public.friend_requests
  set status = 'cancelled', updated_at = now()
  where status = 'pending'
    and ((sender_id = new.blocker_id and receiver_id = new.blocked_id)
      or (sender_id = new.blocked_id and receiver_id = new.blocker_id));

  with closed as (
    update public.frnxup_message_requests
    set status = 'blocked', updated_at = now()
    where status = 'pending'
      and ((sender_id = new.blocker_id and receiver_id = new.blocked_id)
        or (sender_id = new.blocked_id and receiver_id = new.blocker_id))
    returning conversation_id
  )
  select array_agg(conversation_id) into v_pending_conversations
  from closed where conversation_id is not null;

  update public.notifications n
  set read_at = coalesce(n.read_at, now())
  where n.user_id in (new.blocker_id, new.blocked_id)
    and n.target_type = 'message_request'
    and n.target_id in (
      select r.id from public.frnxup_message_requests r
      where r.status = 'blocked'
        and ((r.sender_id = new.blocker_id and r.receiver_id = new.blocked_id)
          or (r.sender_id = new.blocked_id and r.receiver_id = new.blocker_id))
    );

  if coalesce(array_length(v_pending_conversations, 1), 0) > 0 then
    delete from public.conversations where id = any(v_pending_conversations);
  end if;
  return new;
end;
$$;

commit;
