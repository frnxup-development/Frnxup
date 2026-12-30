-- Frnxup friend capacity limit: maximum 10,000 accepted friends per account.
-- Pending, declined and cancelled friend requests do not count as friends.
-- The friendship trigger is the final concurrency-safe guard for every code path.

create index if not exists friendships_user_b_idx
  on public.friendships (user_b);

create or replace function public.frnxup_enforce_friend_capacity_on_friendship()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_user_a_count bigint;
  v_user_b_count bigint;
begin
  -- friendships.user_a < friendships.user_b is enforced by the table constraint.
  -- Lock both members in the same deterministic order so concurrent accepts
  -- cannot push either account beyond the limit.
  perform pg_advisory_xact_lock(hashtext(new.user_a::text), 10000);
  perform pg_advisory_xact_lock(hashtext(new.user_b::text), 10000);

  -- Permit idempotent inserts that will be ignored by ON CONFLICT DO NOTHING.
  if exists (
    select 1 from public.friendships f
    where f.user_a = new.user_a and f.user_b = new.user_b
  ) then
    return new;
  end if;

  select count(*) into v_user_a_count
  from public.friendships f
  where f.user_a = new.user_a or f.user_b = new.user_a;

  if v_user_a_count >= 10000 then
    raise exception 'You have reached Frnxup''s maximum of 10,000 friends. Remove a friend before adding another.'
      using errcode = 'P0001';
  end if;

  select count(*) into v_user_b_count
  from public.friendships f
  where f.user_a = new.user_b or f.user_b = new.user_b;

  if v_user_b_count >= 10000 then
    raise exception 'This member has reached Frnxup''s maximum of 10,000 friends and cannot accept another connection right now.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.frnxup_enforce_friend_capacity_on_friendship() from public, anon, authenticated;
drop trigger if exists frnxup_friend_capacity_before_insert on public.friendships;
create trigger frnxup_friend_capacity_before_insert
before insert on public.friendships
for each row execute function public.frnxup_enforce_friend_capacity_on_friendship();

create or replace function public.frnxup_enforce_friend_capacity_on_request()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  v_sender_count bigint;
  v_receiver_count bigint;
begin
  if new.status is distinct from 'pending' then
    return new;
  end if;

  -- Keep request creation consistent with friendship acceptance. Requests do
  -- not consume friend slots; this only avoids sending requests that cannot
  -- currently be accepted due to either member already being at the cap.
  if new.sender_id < new.receiver_id then
    perform pg_advisory_xact_lock(hashtext(new.sender_id::text), 10000);
    perform pg_advisory_xact_lock(hashtext(new.receiver_id::text), 10000);
  else
    perform pg_advisory_xact_lock(hashtext(new.receiver_id::text), 10000);
    perform pg_advisory_xact_lock(hashtext(new.sender_id::text), 10000);
  end if;

  select count(*) into v_sender_count
  from public.friendships f
  where f.user_a = new.sender_id or f.user_b = new.sender_id;

  if v_sender_count >= 10000 then
    raise exception 'You have reached Frnxup''s maximum of 10,000 friends. Remove a friend before sending another request.'
      using errcode = 'P0001';
  end if;

  select count(*) into v_receiver_count
  from public.friendships f
  where f.user_a = new.receiver_id or f.user_b = new.receiver_id;

  if v_receiver_count >= 10000 then
    raise exception 'This member has reached the maximum of 10,000 friends and cannot accept another request right now.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.frnxup_enforce_friend_capacity_on_request() from public, anon, authenticated;
drop trigger if exists frnxup_friend_capacity_request_before_insert on public.friend_requests;
create trigger frnxup_friend_capacity_request_before_insert
before insert on public.friend_requests
for each row execute function public.frnxup_enforce_friend_capacity_on_request();

comment on function public.frnxup_enforce_friend_capacity_on_friendship() is
  'Enforces a maximum of 10,000 accepted Frnxup friends per member, including concurrent acceptance paths.';
comment on function public.frnxup_enforce_friend_capacity_on_request() is
  'Prevents new pending requests when either member is already at the 10,000-friend limit. Pending requests do not count toward the limit.';
