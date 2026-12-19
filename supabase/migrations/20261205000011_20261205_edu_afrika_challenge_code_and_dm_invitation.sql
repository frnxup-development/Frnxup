-- EDU-AFRIKA Challenge Arena: preserve generated join codes for scheduled invites,
-- let the invited friend redeem the code, and deliver a designed image by DM.
-- Run after the Student Challenge Arena + scheduled invitation migrations and
-- after the split-paper competition migration (20261205_edu_afrika_split_competition_live_feed.sql).

begin;

-- Reuse a private Frnxup DM with the selected friend instead of creating a new
-- empty conversation for every quiz challenge.
create or replace function public.frnxup_get_or_create_dm(p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path=public,auth
as $$
declare
  v_me uuid:=auth.uid();
  v_conversation_id uuid;
begin
  if v_me is null then raise exception 'Sign in to Frnxup before sending a challenge invitation.'; end if;
  if p_user_id is null or p_user_id=v_me then raise exception 'Choose another student for this direct message.'; end if;
  if not public.user_is_active(v_me) then raise exception 'Your Frnxup account is not active.'; end if;
  if not public.site_setting_enabled('messaging_enabled',true) then raise exception 'Frnxup messaging is temporarily disabled.'; end if;
  if not exists(select 1 from public.profiles where id=p_user_id and account_status='active') then
    raise exception 'The invited student is no longer an active Frnxup member.';
  end if;
  if not public.are_friends(v_me,p_user_id) then raise exception 'You must be accepted Frnxup friends to send this private challenge invitation.'; end if;
  if exists(select 1 from public.user_blocks b where
    (b.blocker_id=v_me and b.blocked_id=p_user_id) or (b.blocker_id=p_user_id and b.blocked_id=v_me)) then
    raise exception 'This direct message cannot be sent because one account has blocked the other.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('FRNXUP-DM:'||least(v_me::text,p_user_id::text)||':'||greatest(v_me::text,p_user_id::text),0));

  select c.id into v_conversation_id
  from public.conversations c
  where c.kind='dm' and c.status='active'
    and exists(select 1 from public.conversation_members cm where cm.conversation_id=c.id and cm.user_id=v_me)
    and exists(select 1 from public.conversation_members cm where cm.conversation_id=c.id and cm.user_id=p_user_id)
    and (select count(*) from public.conversation_members cm where cm.conversation_id=c.id)=2
  order by c.last_message_at desc,c.created_at desc
  limit 1;

  if v_conversation_id is not null then return v_conversation_id; end if;

  insert into public.conversations(kind,title,created_by)
    values('dm',null,v_me) returning id into v_conversation_id;
  insert into public.conversation_members(conversation_id,user_id,role)
    values(v_conversation_id,v_me,'admin'),(v_conversation_id,p_user_id,'member');
  return v_conversation_id;
end;
$$;
revoke all on function public.frnxup_get_or_create_dm(uuid) from public,anon;
grant execute on function public.frnxup_get_or_create_dm(uuid) to authenticated;

-- Replace the old four-argument invite sender. The old version overwrote the
-- code hash with a random value, which made the code returned by challenge
-- creation impossible for the invited student to redeem.
drop function if exists public.edu_challenge_send_invite(text,uuid,uuid,timestamptz);

create or replace function public.edu_challenge_send_invite(
  p_password text,
  p_challenge_id uuid,
  p_opponent_id uuid,
  p_scheduled_at timestamptz,
  p_challenge_code text
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
  v_invite_id uuid;
  v_opponent_username text;
  v_sender_username text;
  v_code text:=upper(regexp_replace(btrim(coalesce(p_challenge_code,'')),'\s','','g'));
begin
  if p_opponent_id is null or p_opponent_id=v_user then raise exception 'Choose another EDU-AFRIKA student.'; end if;
  if p_scheduled_at is null or p_scheduled_at<clock_timestamp()+interval '15 minutes'
    or p_scheduled_at>clock_timestamp()+interval '30 days' then
    raise exception 'Choose a challenge time at least 15 minutes from now and within the next 30 days.';
  end if;
  if v_code !~ '^AFRK-[0-9]{4}-[0-9]{4}$' then raise exception 'The generated challenge code is not valid.'; end if;

  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||least(v_user::text,p_opponent_id::text),0));
  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||greatest(v_user::text,p_opponent_id::text),0));
  select * into v_c from public.edu_challenges where id=p_challenge_id and creator_id=v_user for update;
  if not found or v_c.status<>'waiting' or v_c.opponent_id is not null then
    raise exception 'This prepared challenge is no longer available. Please create it again.';
  end if;
  if v_c.code_hash<>encode(digest(v_code,'sha256'),'hex') then
    raise exception 'The challenge code does not match this prepared quiz. Please create the invitation again.';
  end if;
  if not exists(select 1 from public.edu_students s join public.profiles p on p.id=s.user_id
    where s.user_id=p_opponent_id and p.account_status='active') then
    raise exception 'That person is not an active EDU-AFRIKA student.';
  end if;
  if not exists(select 1 from public.friendships f where
    (f.user_a=v_user and f.user_b=p_opponent_id) or (f.user_a=p_opponent_id and f.user_b=v_user)) then
    raise exception 'You can schedule quiz challenges only with an accepted Frnxup friend. Connect as friends first.';
  end if;
  if exists(select 1 from public.user_blocks b where
    (b.blocker_id=v_user and b.blocked_id=p_opponent_id) or (b.blocker_id=p_opponent_id and b.blocked_id=v_user)) then
    raise exception 'This invitation cannot be sent because one of the accounts has blocked the other.';
  end if;
  if exists(select 1 from public.edu_challenges c where c.status in ('waiting','active')
    and (c.creator_id=p_opponent_id or c.opponent_id=p_opponent_id)) then
    raise exception 'That student already has an unfinished challenge. Try again after it is completed.';
  end if;

  select username into v_opponent_username from public.profiles where id=p_opponent_id;
  select username into v_sender_username from public.profiles where id=v_user;

  -- Match the invitation expiry used by the invitation-status RPC: two hours
  -- after the scheduled start. Keep the original one-way code hash intact.
  update public.edu_challenges
    set opponent_id=p_opponent_id,expires_at=p_scheduled_at+interval '2 hours'
    where id=p_challenge_id returning * into v_c;

  insert into public.edu_challenge_invites(challenge_id,sender_id,recipient_id,scheduled_at)
    values(p_challenge_id,v_user,p_opponent_id,p_scheduled_at) returning id into v_invite_id;

  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
  values(
    p_opponent_id,v_user,'edu_challenge_invite',
    'A STUDENT FROM EDU-AFRIKA INVITES YOU ON QUIZ CHALLENGE',
    '@'||coalesce(v_sender_username,'A student')||' invited you to a timed EDU-AFRIKA quiz challenge. '
      ||'Challenge code: '||v_code||'. Scheduled time: '||p_scheduled_at::text
      ||'. Enter this code in Challenge Arena to confirm your place. The code expires: '||v_c.expires_at::text,
    'edu_challenge_invite',v_invite_id
  );

  return jsonb_build_object(
    'ok',true,'invitation_id',v_invite_id,'challenge_id',p_challenge_id,
    'recipient_username',v_opponent_username,'sender_username',v_sender_username,
    'challenge_code',v_code,'scheduled_at',p_scheduled_at,'expires_at',v_c.expires_at,
    'message','Your challenge invitation and join code have been sent.'
  );
end;
$$;
revoke all on function public.edu_challenge_send_invite(text,uuid,uuid,timestamptz,text) from public,anon;
grant execute on function public.edu_challenge_send_invite(text,uuid,uuid,timestamptz,text) to authenticated;

-- Let the selected invitee redeem the code. For scheduled invitations this is
-- equivalent to pressing Accept: their place is confirmed, but the shared timer
-- still starts only at the agreed server time. Legacy code-only challenges
-- continue to start immediately when joined.
create or replace function public.edu_challenge_join(p_password text,p_challenge_code text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_code text:=upper(regexp_replace(btrim(coalesce(p_challenge_code,'')),'\s','','g'));
  v_hash text;
  v_c public.edu_challenges%rowtype;
  v_attempt public.edu_challenge_code_attempts%rowtype;
  v_i public.edu_challenge_invites%rowtype;
  v_has_invite boolean:=false;
begin
  if v_code !~ '^AFRK-[0-9]{4}-[0-9]{4}$' then
    return jsonb_build_object('ok',false,'message','Enter the 8 digits in the format AFRK-XXXX-XXXX.');
  end if;

  insert into public.edu_challenge_code_attempts(user_id) values(v_user) on conflict(user_id) do nothing;
  select * into v_attempt from public.edu_challenge_code_attempts where user_id=v_user for update;
  if v_attempt.blocked_until is not null and v_attempt.blocked_until>clock_timestamp() then
    return jsonb_build_object('ok',false,'message','Too many code attempts. Try again after '||to_char(v_attempt.blocked_until,'HH24:MI')||' server time.');
  end if;
  if v_attempt.window_started_at<clock_timestamp()-interval '10 minutes' then
    update public.edu_challenge_code_attempts set window_started_at=clock_timestamp(),attempt_count=1,blocked_until=null
      where user_id=v_user returning * into v_attempt;
  else
    update public.edu_challenge_code_attempts set attempt_count=attempt_count+1 where user_id=v_user returning * into v_attempt;
  end if;
  if v_attempt.attempt_count>12 then
    update public.edu_challenge_code_attempts set blocked_until=clock_timestamp()+interval '15 minutes'
      where user_id=v_user returning * into v_attempt;
    return jsonb_build_object('ok',false,'message','Too many challenge code attempts. Try again in 15 minutes.');
  end if;

  v_hash:=encode(digest(v_code,'sha256'),'hex');
  select * into v_c from public.edu_challenges where code_hash=v_hash for update;
  if not found then return jsonb_build_object('ok',false,'message','This challenge code is invalid, expired, or has already been used.'); end if;
  if v_c.creator_id=v_user then raise exception 'You cannot accept your own challenge. Share the code with the invited student.'; end if;
  if v_c.status<>'waiting' then raise exception 'This challenge is no longer accepting an opponent.'; end if;
  if v_c.expires_at<=clock_timestamp() then
    update public.edu_challenges set status='expired',completed_at=clock_timestamp() where id=v_c.id;
    return jsonb_build_object('ok',false,'message','This challenge code has expired. Ask the creator to make a new challenge.');
  end if;
  if not exists(select 1 from public.friendships f where
    (f.user_a=v_user and f.user_b=v_c.creator_id) or (f.user_a=v_c.creator_id and f.user_b=v_user)) then
    raise exception 'Only an accepted Frnxup friend can accept this private challenge. Add each other as friends first.';
  end if;
  if exists(select 1 from public.user_blocks b where
    (b.blocker_id=v_user and b.blocked_id=v_c.creator_id) or (b.blocker_id=v_c.creator_id and b.blocked_id=v_user)) then
    raise exception 'This challenge cannot be accepted because one of the accounts has blocked the other.';
  end if;
  if not exists(select 1 from public.profiles p where p.id=v_c.creator_id and p.account_status='active') then
    raise exception 'The challenge creator is no longer an active Frnxup member.';
  end if;

  select * into v_i from public.edu_challenge_invites where challenge_id=v_c.id for update;
  v_has_invite:=found;

  if v_c.opponent_id is not null then
    if v_c.opponent_id<>v_user then
      raise exception 'This challenge code was issued to a different invited student.';
    end if;
    if not v_has_invite or v_i.recipient_id<>v_user then
      raise exception 'This scheduled challenge invitation could not be verified.';
    end if;
    if v_i.status='pending' then
      if v_i.scheduled_at<=clock_timestamp() then
        raise exception 'The scheduled start time has passed. Ask the challenger to send a new invitation.';
      end if;
      update public.edu_challenge_invites
        set status='accepted',responded_at=clock_timestamp(),updated_at=clock_timestamp()
        where id=v_i.id;
      insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
        values(v_i.sender_id,v_user,'edu_challenge_accepted','EDU-AFRIKA challenge code accepted',
          'Your invited friend @'||coalesce((select username from public.profiles where id=v_user),'student')
          ||' entered the challenge code and confirmed the scheduled quiz for '||v_i.scheduled_at::text||'.',
          'edu_challenge_invite',v_i.id);
    elsif v_i.status<>'accepted' then
      raise exception 'This challenge invitation is no longer available for code entry.';
    end if;

    -- Codes are single-use. Keep only a fresh random digest after redemption.
    update public.edu_challenges
      set code_hash=encode(digest(gen_random_bytes(32),'sha256'),'hex'),
          accepted_at=coalesce(accepted_at,clock_timestamp())
      where id=v_c.id;

    return jsonb_build_object(
      'ok',true,'challenge_id',v_c.id,'waiting_for_start',true,
      'scheduled_at',v_i.scheduled_at,'expires_at',v_c.expires_at,
      'message','Challenge code confirmed. Your place is reserved until the scheduled start time.'
    );
  end if;

  if v_has_invite then raise exception 'This challenge invitation is already linked to a named student.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||v_user::text,0));
  if exists(select 1 from public.edu_challenges where status in ('waiting','active')
    and (creator_id=v_user or opponent_id=v_user) and id<>v_c.id) then
    raise exception 'Finish your current challenge before accepting another one.';
  end if;
  if not exists(select 1 from public.edu_students where user_id=v_c.creator_id) then
    raise exception 'The challenge creator is no longer an active EDU-AFRIKA student.';
  end if;

  update public.edu_challenges
    set opponent_id=v_user,status='active',accepted_at=clock_timestamp(),started_at=clock_timestamp(),
        ends_at=clock_timestamp()+make_interval(mins=>v_c.duration_minutes),
        code_hash=encode(digest(gen_random_bytes(32),'sha256'),'hex')
    where id=v_c.id;

  return jsonb_build_object('ok',true,'challenge_id',v_c.id,'waiting_for_start',false,
    'message','Challenge accepted. The shared countdown has started.');
end;
$$;
revoke all on function public.edu_challenge_join(text,text) from public,anon;
grant execute on function public.edu_challenge_join(text,text) to authenticated;

commit;
