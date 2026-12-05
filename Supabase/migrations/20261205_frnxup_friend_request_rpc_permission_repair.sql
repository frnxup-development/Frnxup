-- Frnxup friend-request permission repair — 5 December 2026
-- All client entry points call this RPC instead of inserting directly into friend_requests.
-- The function performs the complete eligibility check while running with its owner's
-- privileges; client roles receive no direct INSERT permission on the request table.

create or replace function public.frnxup_send_friend_request(p_receiver_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_sender_id uuid := auth.uid();
  v_target_status text;
  v_request_policy text;
  v_request_id uuid;
begin
  if v_sender_id is null then
    raise exception 'Please sign in before sending a friend request';
  end if;
  if p_receiver_id is null then
    raise exception 'Select a Frnxup member first';
  end if;
  if p_receiver_id = v_sender_id then
    raise exception 'You cannot send a friend request to yourself';
  end if;

  -- Serialize requests for the same pair to prevent opposite-direction duplicates.
  perform pg_advisory_xact_lock(
    hashtext(least(v_sender_id::text, p_receiver_id::text) || ':' || greatest(v_sender_id::text, p_receiver_id::text)),
    12052026
  );

  if not public.user_is_active(v_sender_id) then
    raise exception 'An active Frnxup account is required to send friend requests';
  end if;
  if not public.site_setting_enabled('friend_requests_enabled', true) then
    raise exception 'Friend requests are temporarily disabled';
  end if;

  select p.account_status, p.friend_request_policy
    into v_target_status, v_request_policy
  from public.profiles p
  where p.id = p_receiver_id;

  if not found or v_target_status <> 'active' then
    raise exception 'This Frnxup member is unavailable';
  end if;
  if v_request_policy = 'none' then
    raise exception 'This member is not accepting friend requests';
  end if;
  if v_request_policy = 'friends_of_friends'
     and not public.has_mutual_friend(v_sender_id, p_receiver_id) then
    raise exception 'This member only accepts requests from people with mutual friends';
  end if;
  if public.are_friends(v_sender_id, p_receiver_id) then
    raise exception 'You are already friends with this member';
  end if;
  if exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = v_sender_id and b.blocked_id = p_receiver_id)
       or (b.blocker_id = p_receiver_id and b.blocked_id = v_sender_id)
  ) then
    raise exception 'A friend request cannot be sent because one of these accounts has blocked the other';
  end if;

  if exists (
    select 1 from public.friend_requests r
    where r.status = 'pending'
      and r.sender_id = p_receiver_id
      and r.receiver_id = v_sender_id
  ) then
    raise exception 'This member has already sent you a friend request. Accept it from your Friend Requests page';
  end if;
  if exists (
    select 1 from public.friend_requests r
    where r.status = 'pending'
      and r.sender_id = v_sender_id
      and r.receiver_id = p_receiver_id
  ) then
    raise exception 'A friend request is already pending';
  end if;

  insert into public.friend_requests(sender_id, receiver_id, status)
  values (v_sender_id, p_receiver_id, 'pending')
  returning id into v_request_id;

  return v_request_id;
end;
$$;

revoke all on function public.frnxup_send_friend_request(uuid) from public, anon, authenticated;
grant execute on function public.frnxup_send_friend_request(uuid) to authenticated;

-- The UI reads requests and can delete only the sender's pending request under RLS.
-- New requests must be created only through the validated SECURITY DEFINER RPC above.
grant select, delete on table public.friend_requests to authenticated;
revoke insert on table public.friend_requests from public, anon, authenticated;
grant all on table public.friend_requests to service_role;

-- These existing screens also read and remove only the caller's own friendships.
grant select, delete on table public.friendships to authenticated;
