-- EDU-AFRIKA: repair instant challenge acceptance and turn its direct message
-- invitation into a structured, image-style card rendered by Frnxup chat.
-- Apply after the instant-friend-challenge migration and the challenge/music/avatar patch.

begin;

-- The previous accept RPC attempted to rotate the one-use code hash with an
-- unqualified random-bytes function. This replacement invalidates the used
-- code with a fresh 64-character hash built from PostgreSQL's core UUID support,
-- so acceptance no longer depends on a pgcrypto function name/search_path.
create or replace function public.edu_challenge_accept_instant_invitation(
  p_password text,
  p_invitation_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions,pg_catalog
as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_i public.edu_challenge_invites%rowtype;
  v_c public.edu_challenges%rowtype;
  v_rotated_hash text;
begin
  select * into v_i
    from public.edu_challenge_invites
   where id=p_invitation_id and invite_mode='instant'
   for update;
  if not found then
    raise exception 'This instant challenge invitation could not be found.';
  end if;
  if v_i.recipient_id<>v_user then
    raise exception 'Only the invited student can accept this instant challenge.';
  end if;

  select * into v_c
    from public.edu_challenges
   where id=v_i.challenge_id
   for update;
  if not found then
    raise exception 'The challenge paper is no longer available.';
  end if;

  if v_i.status='started' and v_c.status='active' and v_c.opponent_id=v_user then
    return jsonb_build_object(
      'ok',true,
      'challenge_id',v_c.id,
      'message','You have already accepted. The shared exam countdown is running.'
    );
  end if;

  if v_i.status<>'pending' or v_c.status<>'waiting' or v_c.opponent_id is distinct from v_user then
    raise exception 'This instant challenge is no longer waiting for your acceptance.';
  end if;
  if v_c.expires_at is not null and v_c.expires_at<=clock_timestamp() then
    raise exception 'This instant challenge has expired. Ask your friend to send another invitation.';
  end if;
  if not exists(select 1 from public.profiles p where p.id=v_i.sender_id and p.account_status='active')
     or not exists(select 1 from public.profiles p where p.id=v_i.recipient_id and p.account_status='active') then
    raise exception 'One of the Frnxup accounts is no longer active.';
  end if;
  if not exists(
    select 1 from public.friendships f
     where (f.user_a=v_i.sender_id and f.user_b=v_i.recipient_id)
        or (f.user_a=v_i.recipient_id and f.user_b=v_i.sender_id)
  ) then
    raise exception 'You must still be Frnxup friends to accept this challenge.';
  end if;
  if exists(
    select 1 from public.user_blocks b
     where (b.blocker_id=v_i.sender_id and b.blocked_id=v_i.recipient_id)
        or (b.blocker_id=v_i.recipient_id and b.blocked_id=v_i.sender_id)
  ) then
    raise exception 'This challenge can no longer be accepted because one account has blocked the other.';
  end if;
  if exists(
    select 1 from public.edu_challenges c
     where c.id<>v_c.id
       and c.status in ('waiting','active')
       and (c.creator_id=v_user or c.opponent_id=v_user)
  ) then
    raise exception 'Finish your current challenge before accepting another one.';
  end if;

  -- This value is only a replacement for the already-redeemed code hash.
  -- The original AFRK code is never returned or accepted again after this update.
  v_rotated_hash :=
    md5(pg_catalog.gen_random_uuid()::text || clock_timestamp()::text || txid_current()::text) ||
    md5(clock_timestamp()::text || pg_catalog.gen_random_uuid()::text || txid_current()::text);

  update public.edu_challenges
     set status='active',
         accepted_at=clock_timestamp(),
         started_at=clock_timestamp(),
         ends_at=clock_timestamp()+make_interval(mins=>v_c.duration_minutes),
         code_hash=v_rotated_hash
   where id=v_c.id and status='waiting';

  return jsonb_build_object(
    'ok',true,
    'challenge_id',v_c.id,
    'message','Challenge accepted. Your shared exam countdown has started.'
  );
end;
$$;

revoke all on function public.edu_challenge_accept_instant_invitation(text,uuid) from public,anon;
grant execute on function public.edu_challenge_accept_instant_invitation(text,uuid) to authenticated;

-- The existing invitation sender inserts a plain-text message containing an
-- AFRK code. Convert only that verified system-generated message into a small
-- JSON marker. Frnxup chat renders the marker as a rich card with the real
-- challenger/invitee avatars and an Open Challenge Arena button.
create or replace function public.edu_challenge_format_instant_dm_card()
returns trigger
language plpgsql
security definer
set search_path=public,auth,extensions,pg_catalog
as $$
declare
  v_code text;
  v_c public.edu_challenges%rowtype;
  v_i public.edu_challenge_invites%rowtype;
  v_card jsonb;
begin
  if new.body is null or position('INSTANT EDU-AFRIKA CHALLENGE' in new.body)=0 then
    return new;
  end if;

  v_code := substring(new.body from '(AFRK-[0-9]{4}-[0-9]{4})');
  if v_code is null then
    return new;
  end if;

  select c.* into v_c
    from public.edu_challenges c
   where c.creator_id=new.sender_id
     and c.status='waiting'
     and c.code_hash=encode(digest(v_code,'sha256'),'hex')
   order by c.created_at desc
   limit 1;
  if not found then
    return new;
  end if;

  select i.* into v_i
    from public.edu_challenge_invites i
   where i.challenge_id=v_c.id
     and i.sender_id=new.sender_id
     and i.invite_mode='instant'
     and i.status='pending'
   order by i.created_at desc
   limit 1;
  if not found then
    return new;
  end if;

  v_card := jsonb_build_object(
    'version',1,
    'challengeId',v_c.id,
    'recipientId',v_i.recipient_id,
    'challengeCode',v_code,
    'examCode',v_c.exam_code,
    'questionCount',v_c.question_count,
    'durationMinutes',v_c.duration_minutes,
    'expiresAt',v_c.expires_at
  );
  new.body := '[[EDU_AFRIKA_CHALLENGE_CARD_V1]]' || E'\n' || v_card::text;
  return new;
end;
$$;

revoke all on function public.edu_challenge_format_instant_dm_card() from public,anon,authenticated;
drop trigger if exists edu_challenge_format_instant_dm_card on public.messages;
create trigger edu_challenge_format_instant_dm_card
before insert on public.messages
for each row execute function public.edu_challenge_format_instant_dm_card();

comment on function public.edu_challenge_accept_instant_invitation(text,uuid) is
  'Accepts a directed instant EDU-AFRIKA invitation and invalidates the redeemed code without an unqualified random-bytes function.';
comment on function public.edu_challenge_format_instant_dm_card() is
  'Converts the system-generated instant EDU-AFRIKA direct-message invitation into structured metadata for the rich Frnxup chat card.';

notify pgrst, 'reload schema';
commit;
