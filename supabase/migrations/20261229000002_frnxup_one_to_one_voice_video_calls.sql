-- Secure signaling records for private one-to-one Frnxup voice and video calls.
-- Media itself travels peer-to-peer through WebRTC; this schema only exchanges
-- SDP/ICE setup messages and tracks invitation/answer/end state.

create table if not exists public.frnxup_calls (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  caller_id uuid not null references public.profiles(id) on delete cascade,
  callee_id uuid not null references public.profiles(id) on delete cascade,
  call_type text not null check (call_type in ('voice','video')),
  status text not null default 'ringing' check (status in ('ringing','accepted','rejected','cancelled','ended','no_answer')),
  created_at timestamptz not null default now(),
  caller_heartbeat_at timestamptz not null default now(),
  callee_heartbeat_at timestamptz,
  answered_at timestamptz,
  ended_at timestamptz,
  constraint frnxup_calls_distinct_members check (caller_id <> callee_id)
);

create index if not exists frnxup_calls_callee_recent_idx
  on public.frnxup_calls(callee_id, created_at desc)
  where status = 'ringing';
create index if not exists frnxup_calls_caller_recent_idx
  on public.frnxup_calls(caller_id, created_at desc);

create table if not exists public.frnxup_call_signals (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null references public.frnxup_calls(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  signal_type text not null check (signal_type in ('offer','answer','ice_candidate')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  constraint frnxup_call_signal_payload_object check (
    jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 160000
  )
);

create index if not exists frnxup_call_signals_call_created_idx
  on public.frnxup_call_signals(call_id, created_at);

alter table public.frnxup_calls enable row level security;
alter table public.frnxup_call_signals enable row level security;

revoke all on public.frnxup_calls from anon, authenticated;
revoke all on public.frnxup_call_signals from anon, authenticated;
grant select on public.frnxup_calls to authenticated;
grant select, insert on public.frnxup_call_signals to authenticated;

drop policy if exists frnxup_calls_read_participants on public.frnxup_calls;
create policy frnxup_calls_read_participants
  on public.frnxup_calls for select to authenticated
  using (
    (caller_id = auth.uid() or callee_id = auth.uid())
    and public.is_conversation_member(conversation_id)
  );

drop policy if exists frnxup_call_signals_read_participants on public.frnxup_call_signals;
create policy frnxup_call_signals_read_participants
  on public.frnxup_call_signals for select to authenticated
  using (
    exists (
      select 1 from public.frnxup_calls c
      where c.id = call_id
        and (c.caller_id = auth.uid() or c.callee_id = auth.uid())
        and public.is_conversation_member(c.conversation_id)
    )
  );

drop policy if exists frnxup_call_signals_insert_sender on public.frnxup_call_signals;
create policy frnxup_call_signals_insert_sender
  on public.frnxup_call_signals for insert to authenticated
  with check (
    sender_id = auth.uid()
    and (
      (signal_type = 'offer' and exists (
        select 1 from public.frnxup_calls c
        where c.id = call_id and c.caller_id = auth.uid() and c.status in ('ringing','accepted')
      ))
      or (signal_type = 'answer' and exists (
        select 1 from public.frnxup_calls c
        where c.id = call_id and c.callee_id = auth.uid() and c.status = 'accepted'
      ))
      or (signal_type = 'ice_candidate' and exists (
        select 1 from public.frnxup_calls c
        where c.id = call_id
          and (c.caller_id = auth.uid() or c.callee_id = auth.uid())
          and c.status in ('ringing','accepted')
      ))
    )
  );

-- The SECURITY DEFINER entry point validates both members, block state,
-- account state and one-active-call-per-member before creating an invitation.
-- Direct INSERT is not granted to browser clients.
create or replace function public.frnxup_start_call(
  p_conversation_id uuid,
  p_callee_id uuid,
  p_call_type text
)
returns public.frnxup_calls
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_conversation public.conversations;
  v_call public.frnxup_calls;
begin
  if v_actor is null then
    raise exception 'Sign in to start a call.';
  end if;
  if p_callee_id is null or p_callee_id = v_actor then
    raise exception 'Choose another member to call.';
  end if;
  if p_call_type is null or p_call_type not in ('voice','video') then
    raise exception 'Choose a valid call type.';
  end if;
  if not public.user_is_active(v_actor) or not public.user_is_active(p_callee_id) then
    raise exception 'Both members must have active Frnxup accounts.';
  end if;

  -- Lock both profile rows in a stable order so simultaneous call attempts
  -- cannot put either participant into two calls at once.
  perform 1 from public.profiles p
  where p.id in (v_actor, p_callee_id)
  order by p.id
  for update;

  select * into v_conversation
  from public.conversations c
  where c.id = p_conversation_id;
  if not found or v_conversation.kind <> 'dm' or v_conversation.status <> 'active'
     or not exists (
       select 1 from public.conversation_members cm
       where cm.conversation_id = p_conversation_id and cm.user_id = v_actor
     )
     or not exists (
       select 1 from public.conversation_members cm
       where cm.conversation_id = p_conversation_id and cm.user_id = p_callee_id
     )
     or (select count(*) from public.conversation_members cm where cm.conversation_id = p_conversation_id) <> 2 then
    raise exception 'Calls are available only between members of an active one-to-one conversation.';
  end if;

  if exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = v_actor and b.blocked_id = p_callee_id)
       or (b.blocker_id = p_callee_id and b.blocked_id = v_actor)
  ) then
    raise exception 'Calls are unavailable between these members.';
  end if;

  -- Recover ringing/accepted calls left behind when a browser closes or loses
  -- its connection without sending a final status update.
  update public.frnxup_calls c
  set status = case when c.status = 'ringing' then 'no_answer' else 'ended' end,
      ended_at = now()
  where (c.caller_id in (v_actor,p_callee_id) or c.callee_id in (v_actor,p_callee_id))
    and (
      (c.status = 'ringing' and c.created_at < now() - interval '45 seconds')
      or (c.status = 'accepted' and (
        c.caller_heartbeat_at < now() - interval '3 minutes'
        or c.callee_heartbeat_at is null
        or c.callee_heartbeat_at < now() - interval '3 minutes'
      ))
    );

  if exists (
    select 1 from public.frnxup_calls c
    where c.status in ('ringing','accepted')
      and (c.caller_id in (v_actor,p_callee_id) or c.callee_id in (v_actor,p_callee_id))
  ) then
    raise exception 'One of these members is already in a call.';
  end if;

  insert into public.frnxup_calls(conversation_id,caller_id,callee_id,call_type,status)
  values (p_conversation_id,v_actor,p_callee_id,p_call_type,'ringing')
  returning * into v_call;
  return v_call;
end;
$$;
revoke all on function public.frnxup_start_call(uuid, uuid, text) from public, anon;
grant execute on function public.frnxup_start_call(uuid, uuid, text) to authenticated;

-- State changes go through this function so members cannot rewrite caller,
-- callee, conversation, or other immutable call fields through direct UPDATE.
create or replace function public.frnxup_set_call_status(p_call_id uuid, p_status text)
returns public.frnxup_calls
language plpgsql
security definer
set search_path = public
as $$
declare
  v_call public.frnxup_calls;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'Sign in to manage this call.';
  end if;

  if p_status is null or p_status not in ('accepted','rejected','cancelled','ended','no_answer') then
    raise exception 'Unsupported call status.';
  end if;

  select * into v_call
  from public.frnxup_calls
  where id = p_call_id
  for update;

  if not found or (v_actor <> v_call.caller_id and v_actor <> v_call.callee_id) then
    raise exception 'Call not found or access denied.';
  end if;
  if not public.is_conversation_member(v_call.conversation_id) or not public.user_is_active(v_actor) then
    raise exception 'An active conversation member is required to manage this call.';
  end if;

  if p_status = 'accepted' then
    if v_actor <> v_call.callee_id or v_call.status <> 'ringing' or v_call.created_at < now() - interval '2 minutes' then
      raise exception 'This call can no longer be accepted.';
    end if;
    update public.frnxup_calls set status = 'accepted', answered_at = now(), caller_heartbeat_at = now(), callee_heartbeat_at = now()
    where id = p_call_id returning * into v_call;
  elsif p_status = 'rejected' then
    if v_actor <> v_call.callee_id or v_call.status <> 'ringing' then
      raise exception 'This call can no longer be declined.';
    end if;
    update public.frnxup_calls set status = 'rejected', ended_at = now()
    where id = p_call_id returning * into v_call;
  elsif p_status = 'cancelled' then
    if v_actor <> v_call.caller_id or v_call.status <> 'ringing' then
      raise exception 'Only the caller can cancel a ringing call.';
    end if;
    update public.frnxup_calls set status = 'cancelled', ended_at = now()
    where id = p_call_id returning * into v_call;
  elsif p_status = 'no_answer' then
    if v_actor <> v_call.caller_id or v_call.status <> 'ringing' or v_call.created_at > now() - interval '35 seconds' then
      raise exception 'The call has not rung long enough to mark as unanswered.';
    end if;
    update public.frnxup_calls set status = 'no_answer', ended_at = now()
    where id = p_call_id returning * into v_call;
  else
    if v_call.status not in ('ringing','accepted') then
      return v_call;
    end if;
    update public.frnxup_calls set status = 'ended', ended_at = now()
    where id = p_call_id returning * into v_call;
  end if;

  return v_call;
end;
$$;

revoke all on function public.frnxup_set_call_status(uuid, text) from public, anon;
grant execute on function public.frnxup_set_call_status(uuid, text) to authenticated;

-- Each participant refreshes their own heartbeat while the call screen is open.
-- A later call attempt can safely reclaim sessions whose browser disappeared.
create or replace function public.frnxup_touch_call(p_call_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_call public.frnxup_calls;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'Sign in to keep this call active.';
  end if;
  select * into v_call from public.frnxup_calls where id = p_call_id for update;
  if not found or (v_actor <> v_call.caller_id and v_actor <> v_call.callee_id) then
    raise exception 'Call not found or access denied.';
  end if;
  if v_call.status not in ('ringing','accepted') then
    return;
  end if;
  if not public.is_conversation_member(v_call.conversation_id) or not public.user_is_active(v_actor) then
    raise exception 'An active conversation member is required to keep this call active.';
  end if;
  if v_actor = v_call.caller_id then
    update public.frnxup_calls set caller_heartbeat_at = now() where id = p_call_id;
  elsif v_call.status = 'accepted' then
    update public.frnxup_calls set callee_heartbeat_at = now() where id = p_call_id;
  end if;
end;
$$;
revoke all on function public.frnxup_touch_call(uuid) from public, anon;
grant execute on function public.frnxup_touch_call(uuid) to authenticated;

-- SDP and ICE records are only needed while a call is being negotiated or active.
-- Purge them as soon as a call reaches a terminal state; keep the small call row
-- for a future call-history feature without retaining network setup details.
create or replace function public.frnxup_purge_call_signals_after_end()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status in ('rejected','cancelled','ended','no_answer')
     and old.status is distinct from new.status then
    delete from public.frnxup_call_signals where call_id = new.id;
  end if;
  return new;
end;
$$;
revoke all on function public.frnxup_purge_call_signals_after_end() from public, anon, authenticated;
drop trigger if exists frnxup_purge_call_signals_after_end on public.frnxup_calls;
create trigger frnxup_purge_call_signals_after_end
  after update of status on public.frnxup_calls
  for each row execute function public.frnxup_purge_call_signals_after_end();

-- Blocking either participant immediately terminates any active call between them.
create or replace function public.frnxup_end_calls_on_block()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.frnxup_calls
  set status = 'ended', ended_at = now()
  where status in ('ringing','accepted')
    and (
      (caller_id = new.blocker_id and callee_id = new.blocked_id)
      or (caller_id = new.blocked_id and callee_id = new.blocker_id)
    );
  return new;
end;
$$;
revoke all on function public.frnxup_end_calls_on_block() from public, anon, authenticated;
drop trigger if exists frnxup_end_calls_on_block on public.user_blocks;
create trigger frnxup_end_calls_on_block
  after insert on public.user_blocks
  for each row execute function public.frnxup_end_calls_on_block();

-- Deliver call invitations, state updates and ICE signaling through Realtime.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'frnxup_calls'
    ) then
      alter publication supabase_realtime add table public.frnxup_calls;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'frnxup_call_signals'
    ) then
      alter publication supabase_realtime add table public.frnxup_call_signals;
    end if;
  end if;
end $$;

comment on table public.frnxup_calls is
  'Private one-to-one Frnxup voice/video call invitations and lifecycle state.';
comment on table public.frnxup_call_signals is
  'Private WebRTC SDP and ICE setup signals; voice/video media is not stored here.';
