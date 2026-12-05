-- EDU-AFRIKA instant friend competition.
-- Apply after the student challenge arena and scheduled friend invitation migrations.
-- The invited friend is reserved as the only eligible opponent. The shared countdown
-- starts immediately when that friend accepts, by invitation action or by AFRK code.

alter table public.edu_challenge_invites
  add column if not exists invite_mode text not null default 'scheduled';

do $$ begin
  alter table public.edu_challenge_invites
    add constraint edu_challenge_invites_mode_check
    check (invite_mode in ('scheduled','instant'));
exception when duplicate_object then null;
end $$;

-- Keep the existing challenge code private in storage (SHA-256 only). This RPC
-- sends the plaintext code once to the selected friend by both notification and DM.
create or replace function public.edu_challenge_send_instant_invite(
  p_password text,
  p_challenge_id uuid,
  p_opponent_id uuid,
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
  v_code text:=upper(regexp_replace(btrim(coalesce(p_challenge_code,'')),'\s','','g'));
  v_hash text;
  v_invite_id uuid;
  v_conversation_id uuid;
  v_sender_name text;
  v_recipient_name text;
  v_recipient_username text;
  v_message text;
  v_now timestamptz:=clock_timestamp();
begin
  if p_opponent_id is null or p_opponent_id=v_user then
    raise exception 'Choose another EDU-AFRIKA student.';
  end if;
  if v_code !~ '^AFRK-[0-9]{4}-[0-9]{4}$' then
    raise exception 'The private challenge code is invalid. Create the challenge again.';
  end if;
  v_hash:=encode(digest(v_code,'sha256'),'hex');

  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||least(v_user::text,p_opponent_id::text),0));
  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||greatest(v_user::text,p_opponent_id::text),0));

  select * into v_c
    from public.edu_challenges
   where id=p_challenge_id and creator_id=v_user
   for update;
  if not found or v_c.status<>'waiting' or v_c.opponent_id is not null or v_c.code_hash<>v_hash then
    raise exception 'This prepared challenge or its code is no longer available. Please create it again.';
  end if;

  if not exists(
    select 1 from public.edu_students s
    join public.profiles p on p.id=s.user_id
    where s.user_id=p_opponent_id and p.account_status='active'
  ) then
    raise exception 'That person is not an active EDU-AFRIKA student.';
  end if;
  if not exists(
    select 1 from public.friendships f
    where (f.user_a=v_user and f.user_b=p_opponent_id)
       or (f.user_a=p_opponent_id and f.user_b=v_user)
  ) then
    raise exception 'Instant competitions can only be sent to an accepted Frnxup friend.';
  end if;
  if exists(
    select 1 from public.user_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_opponent_id)
       or (b.blocker_id=p_opponent_id and b.blocked_id=v_user)
  ) then
    raise exception 'This invitation cannot be sent because one of the accounts has blocked the other.';
  end if;
  if exists(
    select 1 from public.edu_challenges c
    where c.status in ('waiting','active')
      and (c.creator_id=p_opponent_id or c.opponent_id=p_opponent_id)
  ) then
    raise exception 'That student already has an unfinished challenge. Try again after it is completed.';
  end if;

  select coalesce(display_name,username,'EDU-AFRIKA Student'),username
    into v_recipient_name,v_recipient_username
    from public.profiles where id=p_opponent_id;
  select coalesce(display_name,username,'EDU-AFRIKA Student')
    into v_sender_name from public.profiles where id=v_user;

  update public.edu_challenges
     set opponent_id=p_opponent_id,
         expires_at=v_now+interval '24 hours'
   where id=p_challenge_id;

  insert into public.edu_challenge_invites(
    challenge_id,sender_id,recipient_id,status,scheduled_at,invite_mode
  ) values (
    p_challenge_id,v_user,p_opponent_id,'pending',v_now,'instant'
  ) returning id into v_invite_id;

  -- Reuse the latest active private chat when one exists; otherwise create a
  -- validated DM through Frnxup's existing conversation RPC. Respect the global
  -- messaging switch even when a private conversation already exists.
  if not public.site_setting_enabled('messaging_enabled',true) then
    raise exception 'Direct messaging is temporarily disabled. The challenge invitation was not sent.';
  end if;
  select c.id into v_conversation_id
    from public.conversations c
   where c.kind='dm' and c.status='active'
     and exists(select 1 from public.conversation_members m where m.conversation_id=c.id and m.user_id=v_user)
     and exists(select 1 from public.conversation_members m where m.conversation_id=c.id and m.user_id=p_opponent_id)
     and (select count(*) from public.conversation_members m where m.conversation_id=c.id)=2
   order by c.last_message_at desc
   limit 1;
  if v_conversation_id is null then
    v_conversation_id:=public.create_conversation('dm',null,array[p_opponent_id]::uuid[]);
  end if;

  v_message:=
    '⚔️ INSTANT EDU-AFRIKA CHALLENGE'||chr(10)||chr(10)||
    coalesce(v_sender_name,'Your Frnxup friend')||' has challenged you to an instant exam competition.'||chr(10)||
    'Examination: '||v_c.exam_code||chr(10)||
    'Questions: '||v_c.question_count::text||chr(10)||
    'Countdown: '||v_c.duration_minutes::text||' minutes'||chr(10)||chr(10)||
    'YOUR PRIVATE CHALLENGE CODE: '||v_code||chr(10)||chr(10)||
    'Open this invitation directly: /Edu-Afrika/challenges.html?code='||v_code||chr(10)||chr(10)||
    'You can also open Frnxup → EDU-AFRIKA → Challenge Arena and enter this code. The shared exam countdown starts as soon as you accept. This invitation expires in 24 hours.';

  insert into public.messages(conversation_id,sender_id,body)
  values(v_conversation_id,v_user,v_message);

  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
  values(
    p_opponent_id,v_user,'edu_challenge_invite',
    '⚔️ INSTANT EDU-AFRIKA CHALLENGE',
    '@'||coalesce((select username from public.profiles where id=v_user),'student')||
    ' challenged you to '||v_c.exam_code||' ('||v_c.question_count::text||' questions, '||v_c.duration_minutes::text||' minutes). Your private code: '||v_code||
    '. Open this invitation: /Edu-Afrika/challenges.html?code='||v_code||'. You can also enter the code in Challenge Arena. Accept to start immediately. Expires in 24 hours.',
    'edu_challenge_invite',v_invite_id
  );

  return jsonb_build_object(
    'ok',true,'invitation_id',v_invite_id,'challenge_id',p_challenge_id,
    'conversation_id',v_conversation_id,'recipient_username',v_recipient_username,
    'invite_mode','instant','expires_at',v_now+interval '24 hours',
    'message','Instant challenge sent. The selected friend received the AFRK code in an in-app invitation and a Frnxup direct message.'
  );
end;
$$;
revoke all on function public.edu_challenge_send_instant_invite(text,uuid,uuid,text) from public,anon;
grant execute on function public.edu_challenge_send_instant_invite(text,uuid,uuid,text) to authenticated;

-- Protect an instant invitation from being claimed by anyone except its recipient,
-- including clients that attempt to call the older generic join RPC directly.
create or replace function public.edu_challenge_guard_instant_invite_recipient()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
declare v_recipient uuid;
begin
  if old.status='waiting' and new.status='active' then
    select recipient_id into v_recipient
      from public.edu_challenge_invites
     where challenge_id=old.id and invite_mode='instant' and status='pending'
     for update;
    if found and new.opponent_id is distinct from v_recipient then
      raise exception 'This instant challenge was sent to another student. Only the invited friend can accept it.';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.edu_challenge_guard_instant_invite_recipient() from public,anon,authenticated;
drop trigger if exists guard_edu_challenge_instant_invite_recipient on public.edu_challenges;
create trigger guard_edu_challenge_instant_invite_recipient
before update of status,opponent_id on public.edu_challenges
for each row execute function public.edu_challenge_guard_instant_invite_recipient();

-- When an instant challenge becomes active, mark the invitation started and notify
-- both participants. This also keeps the invitation state correct if the invited
-- student accepts using the older direct code-entry route.
create or replace function public.edu_challenge_mark_instant_invite_started()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
declare v_i public.edu_challenge_invites%rowtype;
begin
  if old.status='waiting' and new.status='active' then
    update public.edu_challenge_invites
       set status='started',responded_at=coalesce(responded_at,clock_timestamp()),updated_at=clock_timestamp()
     where challenge_id=new.id and invite_mode='instant' and status='pending'
     returning * into v_i;
    if found then
      insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
      values
        (v_i.sender_id,v_i.recipient_id,'edu_challenge_started','Your instant EDU-AFRIKA challenge has started',
          'Your friend accepted. The shared exam countdown is now running. Open Challenge Arena to answer.','edu_challenge_invite',v_i.id),
        (v_i.recipient_id,v_i.sender_id,'edu_challenge_started','Your instant EDU-AFRIKA challenge has started',
          'You accepted the challenge. The shared exam countdown is now running. Open Challenge Arena to answer.','edu_challenge_invite',v_i.id);
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.edu_challenge_mark_instant_invite_started() from public,anon,authenticated;
drop trigger if exists on_edu_challenge_instant_invite_started on public.edu_challenges;
create trigger on_edu_challenge_instant_invite_started
after update of status on public.edu_challenges
for each row execute function public.edu_challenge_mark_instant_invite_started();

-- Accept from the incoming invitation panel without requiring the student to copy
-- the code. The code is still delivered in the invitation and private DM.
create or replace function public.edu_challenge_accept_instant_invitation(
  p_password text,p_invitation_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth
as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_i public.edu_challenge_invites%rowtype;
  v_c public.edu_challenges%rowtype;
begin
  select * into v_i from public.edu_challenge_invites
   where id=p_invitation_id and invite_mode='instant'
   for update;
  if not found then raise exception 'This instant challenge invitation could not be found.'; end if;
  if v_i.recipient_id<>v_user then raise exception 'Only the invited student can accept this instant challenge.'; end if;

  select * into v_c from public.edu_challenges where id=v_i.challenge_id for update;
  if not found then raise exception 'The challenge paper is no longer available.'; end if;
  if v_i.status='started' and v_c.status='active' and v_c.opponent_id=v_user then
    return jsonb_build_object('ok',true,'challenge_id',v_c.id,'message','You have already accepted. The shared exam countdown is running.');
  end if;
  if v_i.status<>'pending' or v_c.status<>'waiting' or v_c.opponent_id is distinct from v_user then
    raise exception 'This instant challenge is no longer waiting for your acceptance.';
  end if;
  if v_c.expires_at<=clock_timestamp() then
    raise exception 'This instant challenge has expired. Ask your friend to send another invitation.';
  end if;
  if not exists(select 1 from public.profiles p where p.id=v_i.sender_id and p.account_status='active')
     or not exists(select 1 from public.profiles p where p.id=v_i.recipient_id and p.account_status='active') then
    raise exception 'One of the Frnxup accounts is no longer active.';
  end if;
  if not exists(select 1 from public.friendships f where
    (f.user_a=v_i.sender_id and f.user_b=v_i.recipient_id)
    or (f.user_a=v_i.recipient_id and f.user_b=v_i.sender_id)) then
    raise exception 'You must still be Frnxup friends to accept this challenge.';
  end if;
  if exists(select 1 from public.user_blocks b where
    (b.blocker_id=v_i.sender_id and b.blocked_id=v_i.recipient_id)
    or (b.blocker_id=v_i.recipient_id and b.blocked_id=v_i.sender_id)) then
    raise exception 'This challenge can no longer be accepted because one account has blocked the other.';
  end if;
  if exists(select 1 from public.edu_challenges c where c.id<>v_c.id and c.status in ('waiting','active')
    and (c.creator_id=v_user or c.opponent_id=v_user)) then
    raise exception 'Finish your current challenge before accepting another one.';
  end if;

  update public.edu_challenges
     set status='active',accepted_at=clock_timestamp(),started_at=clock_timestamp(),
         ends_at=clock_timestamp()+make_interval(mins=>v_c.duration_minutes),
         code_hash=encode(digest(gen_random_bytes(32),'sha256'),'hex')
   where id=v_c.id and status='waiting';

  return jsonb_build_object('ok',true,'challenge_id',v_c.id,
    'message','Challenge accepted. Your shared exam countdown has started.');
end;
$$;
revoke all on function public.edu_challenge_accept_instant_invitation(text,uuid) from public,anon;
grant execute on function public.edu_challenge_accept_instant_invitation(text,uuid) to authenticated;

-- Code entry recognises a directed instant invitation, restricts it to the chosen
-- recipient, and otherwise preserves the existing one-use challenge-code flow.
create or replace function public.edu_challenge_accept_code(p_password text,p_challenge_code text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_code text:=upper(regexp_replace(btrim(coalesce(p_challenge_code,'')),'\s','','g'));
  v_hash text;
  v_i public.edu_challenge_invites%rowtype;
  v_c public.edu_challenges%rowtype;
  v_attempt public.edu_challenge_code_attempts%rowtype;
begin
  if v_code !~ '^AFRK-[0-9]{4}-[0-9]{4}$' then
    return public.edu_challenge_join(p_password,p_challenge_code);
  end if;
  v_hash:=encode(digest(v_code,'sha256'),'hex');
  select i.* into v_i
    from public.edu_challenge_invites i
    join public.edu_challenges c on c.id=i.challenge_id
   where c.code_hash=v_hash and i.invite_mode='instant'
   limit 1;
  if not found then
    return public.edu_challenge_join(p_password,v_code);
  end if;

  insert into public.edu_challenge_code_attempts(user_id) values(v_user) on conflict(user_id) do nothing;
  select * into v_attempt from public.edu_challenge_code_attempts where user_id=v_user for update;
  if v_attempt.blocked_until is not null and v_attempt.blocked_until>clock_timestamp() then
    return jsonb_build_object('ok',false,'message','Too many challenge code attempts. Try again after '||to_char(v_attempt.blocked_until,'HH24:MI')||' server time.');
  end if;
  if v_attempt.window_started_at<clock_timestamp()-interval '10 minutes' then
    update public.edu_challenge_code_attempts
       set window_started_at=clock_timestamp(),attempt_count=1,blocked_until=null
     where user_id=v_user returning * into v_attempt;
  else
    update public.edu_challenge_code_attempts set attempt_count=attempt_count+1
     where user_id=v_user returning * into v_attempt;
  end if;
  if v_attempt.attempt_count>12 then
    update public.edu_challenge_code_attempts set blocked_until=clock_timestamp()+interval '15 minutes'
     where user_id=v_user returning * into v_attempt;
    return jsonb_build_object('ok',false,'message','Too many challenge code attempts. Try again in 15 minutes.');
  end if;
  if v_i.recipient_id<>v_user then
    return jsonb_build_object('ok',false,'message','This challenge code was sent to another student. Only the invited friend can accept it.');
  end if;
  return public.edu_challenge_accept_instant_invitation(p_password,v_i.id);
end;
$$;
revoke all on function public.edu_challenge_accept_code(text,text) from public,anon;
grant execute on function public.edu_challenge_accept_code(text,text) to authenticated;

-- Extend the existing invitation list with an explicit mode and give instant
-- invitations a full 24-hour acceptance window (scheduled invites retain 2 hours).
create or replace function public.edu_challenge_my_invitations(p_password text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth
as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_items jsonb;
begin
  update public.edu_challenge_invites i
     set status='completed',updated_at=clock_timestamp()
    from public.edu_challenges c
   where c.id=i.challenge_id and i.status='started'
     and c.status in ('completed','forfeited')
     and (i.sender_id=v_user or i.recipient_id=v_user);

  update public.edu_challenge_invites
     set status='expired',updated_at=clock_timestamp()
   where (sender_id=v_user or recipient_id=v_user)
     and status in ('pending','reschedule_requested')
     and coalesce(proposed_at,scheduled_at)+
       case when invite_mode='instant' then interval '24 hours' else interval '2 hours' end
       <=clock_timestamp();

  update public.edu_challenges c
     set status='expired',completed_at=clock_timestamp()
   where c.status='waiting'
     and exists(select 1 from public.edu_challenge_invites i
       where i.challenge_id=c.id and i.status='expired'
         and (i.sender_id=v_user or i.recipient_id=v_user));

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',i.id,'challenge_id',i.challenge_id,'sender_id',i.sender_id,'recipient_id',i.recipient_id,
    'status',i.status,'invite_mode',i.invite_mode,'scheduled_at',i.scheduled_at,'proposed_at',i.proposed_at,
    'created_at',i.created_at,
    'direction',case when i.sender_id=v_user then 'outgoing' else 'incoming' end,
    'other_user_id',other_p.id,'other_username',other_p.username,'other_display_name',other_p.display_name,
    'exam_code',c.exam_code,'question_count',c.question_count,'duration_minutes',c.duration_minutes
  ) order by i.created_at desc),'[]'::jsonb)
    into v_items
    from public.edu_challenge_invites i
    join public.edu_challenges c on c.id=i.challenge_id
    join public.profiles other_p on other_p.id=case when i.sender_id=v_user then i.recipient_id else i.sender_id end
   where (i.sender_id=v_user or i.recipient_id=v_user)
     and i.status in ('pending','reschedule_requested','accepted','started','completed')
     and i.created_at>clock_timestamp()-interval '45 days';

  return jsonb_build_object('server_now',clock_timestamp(),'items',v_items);
end;
$$;
revoke all on function public.edu_challenge_my_invitations(text) from public,anon;
grant execute on function public.edu_challenge_my_invitations(text) to authenticated;

comment on column public.edu_challenge_invites.invite_mode is
  'scheduled uses a mutually agreed future time; instant starts immediately when the addressed friend accepts.';

-- Keep cancellation copy accurate for both instant and scheduled invitations.
create or replace function public.edu_challenge_cancel_invitation(p_password text,p_invitation_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=public.edu_challenge_assert_access(p_password); v_i public.edu_challenge_invites%rowtype;
begin
  select * into v_i from public.edu_challenge_invites where id=p_invitation_id for update;
  if not found or v_i.sender_id<>v_user then raise exception 'Only the student who sent this invitation can cancel it.'; end if;
  if v_i.status not in ('pending','reschedule_requested','accepted') then raise exception 'This invitation can no longer be cancelled.'; end if;
  update public.edu_challenge_invites set status='cancelled',updated_at=clock_timestamp() where id=v_i.id;
  update public.edu_challenges set status='cancelled',completed_at=clock_timestamp() where id=v_i.challenge_id and status='waiting';
  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
    values(v_i.recipient_id,v_user,'edu_challenge_cancelled','EDU-AFRIKA challenge invitation cancelled',
      'The student who sent you this invitation cancelled the challenge.','edu_challenge_invite',v_i.id);
  return jsonb_build_object('ok',true,'message','The challenge invitation has been cancelled.');
end;
$$;
revoke all on function public.edu_challenge_cancel_invitation(text,uuid) from public,anon;
grant execute on function public.edu_challenge_cancel_invitation(text,uuid) to authenticated;
