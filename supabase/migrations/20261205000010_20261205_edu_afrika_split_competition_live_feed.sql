-- EDU-AFRIKA split-paper student competition + Frnxup Live Feed result sharing.
-- Apply after the EDU-AFRIKA challenge arena, scheduled-friend-invites,
-- question-pipeline and 20261205 rewards/session migrations.

begin;

-- Challenge Arena accepts either the student's EDU password (backward compatible)
-- or the short-lived secure session token already issued by the student workspace.
create or replace function public.edu_challenge_assert_access(p_password text)
returns uuid language plpgsql security definer set search_path=public,auth,extensions as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to your Frnxup account to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not public.edu_student_credential_valid(v_user,p_password) then
    raise exception 'Your EDU-AFRIKA session has expired. Return to the student workspace or sign in again.';
  end if;
  return v_user;
end;
$$;
revoke all on function public.edu_challenge_assert_access(text) from public,anon,authenticated;

-- ---------------------------------------------------------------------------
-- 1) Fair split-paper competition. Every NEW challenge question is assigned
--    to exactly one player; legacy challenge snapshots retain side='both'.
-- ---------------------------------------------------------------------------
alter table public.edu_challenges
  add column if not exists extra_question_side text not null default 'creator';

alter table public.edu_challenges
  drop constraint if exists edu_challenges_question_count_check;
alter table public.edu_challenges
  add constraint edu_challenges_question_count_check check (question_count between 2 and 300);

alter table public.edu_challenges
  drop constraint if exists edu_challenges_extra_question_side_check;
alter table public.edu_challenges
  add constraint edu_challenges_extra_question_side_check
  check (extra_question_side in ('creator','opponent'));

alter table public.edu_challenge_questions
  add column if not exists assignment_side text not null default 'both';
alter table public.edu_challenge_questions
  drop constraint if exists edu_challenge_questions_assignment_side_check;
alter table public.edu_challenge_questions
  add constraint edu_challenge_questions_assignment_side_check
  check (assignment_side in ('both','creator','opponent'));

create or replace function public.edu_challenge_assign_split_side()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_extra text;
begin
  -- The challenge row is created before its question snapshots. Odd/even slots
  -- are interleaved so both halves are spread across the randomly selected paper.
  if new.assignment_side='both' then
    select extra_question_side into v_extra
    from public.edu_challenges where id=new.challenge_id;
    if v_extra is null then v_extra:='creator'; end if;
    new.assignment_side:=case
      when mod(new.question_order,2)=1 then v_extra
      when v_extra='creator' then 'opponent'
      else 'creator'
    end;
  end if;
  return new;
end;
$$;
drop trigger if exists edu_challenge_question_split_assignment on public.edu_challenge_questions;
create trigger edu_challenge_question_split_assignment
before insert on public.edu_challenge_questions
for each row execute function public.edu_challenge_assign_split_side();
create index if not exists edu_challenge_questions_player_order_idx
  on public.edu_challenge_questions(challenge_id,assignment_side,question_order);

-- Shuffle MCQ options once when the shared paper is snapshotted, and remap the
-- correct answer key to the new A-D position. Fill-in questions stay unchanged.
create or replace function public.edu_challenge_shuffle_snapshot_options(p_options jsonb,p_correct_answer text)
returns table(options jsonb,correct_answer text)
language plpgsql set search_path=public as $$
declare
  v_options jsonb;
  v_correct_answer text;
begin
  if jsonb_typeof(coalesce(p_options,'null'::jsonb))='array' then
    if jsonb_array_length(p_options)=4 then
      select
        jsonb_agg(
          jsonb_build_object('key',chr(64+ordered.position),'text',coalesce(ordered.item->>'text',''))
          order by ordered.position
        ),
        max(chr(64+ordered.position)) filter (
          where upper(btrim(coalesce(ordered.item->>'key','')))=upper(btrim(coalesce(p_correct_answer,'')))
        )
      into v_options,v_correct_answer
      from (
        select source.item,row_number() over(order by random())::integer as position
        from jsonb_array_elements(p_options) as source(item)
      ) ordered;
      options:=coalesce(v_options,p_options);
      correct_answer:=coalesce(v_correct_answer,p_correct_answer);
    else
      options:=coalesce(p_options,'[]'::jsonb);
      correct_answer:=p_correct_answer;
    end if;
  else
    options:='[]'::jsonb;
    correct_answer:=p_correct_answer;
  end if;
  return next;
end;
$$;
revoke all on function public.edu_challenge_shuffle_snapshot_options(jsonb,text) from public,anon,authenticated;

-- New split-paper creator. The existing challenge invitation/scheduling RPCs
-- continue to operate on the returned challenge_id without changes.
create or replace function public.edu_challenge_create_split_paper(
  p_password text,
  p_exam_code text,
  p_subject_codes text[],
  p_question_count integer,
  p_duration_minutes integer,
  p_programme_id uuid default null
)
returns jsonb language plpgsql security definer set search_path=public,auth,extensions as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_exam public.edu_exam_types%rowtype;
  v_programme public.edu_exam_programmes%rowtype;
  v_code text; v_token text; v_hash text; v_id uuid;
  v_available integer; v_inserted integer;
  v_alphabet constant text:='0123456789';
  v_i integer; v_j integer; v_subject text;
  v_min integer; v_max integer;
  v_group jsonb; v_group_subjects text[]; v_seen_group_subjects text[]:='{}';
  v_group_min integer; v_group_max integer; v_group_count integer;
  v_total_min integer; v_total_max integer; v_extra_question_side text;
begin
  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||v_user::text,0));
  if exists(select 1 from public.edu_challenges
    where status in ('waiting','active') and (creator_id=v_user or opponent_id=v_user)) then
    raise exception 'Finish or cancel your current challenge before creating another one.';
  end if;

  select * into v_exam from public.edu_exam_types
  where code=upper(p_exam_code) and is_active;
  if not found then raise exception 'This examination is not currently active.'; end if;
  if p_subject_codes is null or cardinality(p_subject_codes)<1 or cardinality(p_subject_codes)>12 then
    raise exception 'Choose between 1 and 12 subjects.';
  end if;
  if cardinality(p_subject_codes)<>(select count(distinct code) from unnest(p_subject_codes) as selected(code)) then
    raise exception 'A subject was selected more than once.';
  end if;
  if p_question_count is null or p_question_count<2 or p_question_count>300 then
    raise exception 'Choose between 2 and 300 total questions for the split-paper competition.';
  end if;
  if p_duration_minutes is null or p_duration_minutes not in (15,30,45,60,90,120) then
    raise exception 'Choose a valid countdown duration.';
  end if;
  if exists(select 1 from unnest(p_subject_codes) x
    where not exists(select 1 from public.edu_subjects s where s.code=x and s.is_active)) then
    raise exception 'One or more selected subjects are unavailable.';
  end if;

  if (coalesce(v_exam.requires_course_selection,false)
      or exists(select 1 from public.edu_exam_programmes where exam_code=v_exam.code and is_active and is_verified))
     and p_programme_id is null then
    raise exception 'Choose an approved course or subject combination for this examination.';
  end if;
  if p_programme_id is not null then
    select * into v_programme from public.edu_exam_programmes
    where id=p_programme_id and exam_code=v_exam.code and is_active and is_verified;
    if not found then raise exception 'This course or subject combination is not currently approved.'; end if;
    if not (v_programme.required_subject_codes <@ p_subject_codes)
       or not (p_subject_codes <@ v_programme.allowed_subject_codes) then
      raise exception 'Your selected subjects do not match the approved course combination.';
    end if;
    v_min:=coalesce(nullif(v_programme.selection_rules->>'total_min','')::integer,v_programme.min_subject_count);
    v_max:=coalesce(nullif(v_programme.selection_rules->>'total_max','')::integer,v_programme.max_subject_count);
    if cardinality(p_subject_codes)<v_min or cardinality(p_subject_codes)>v_max then
      raise exception 'Select between % and % subjects for this course combination.',v_min,v_max;
    end if;
    if jsonb_typeof(v_programme.selection_rules->'groups')='array' then
      for v_group in select value from jsonb_array_elements(v_programme.selection_rules->'groups') loop
        v_group_subjects:=array(select jsonb_array_elements_text(coalesce(v_group->'subject_codes','[]'::jsonb)));
        v_group_min:=greatest(0,coalesce(nullif(v_group->>'min_select','')::integer,0));
        v_group_max:=greatest(v_group_min,coalesce(nullif(v_group->>'max_select','')::integer,cardinality(v_group_subjects)));
        if v_group_subjects && v_seen_group_subjects then
          raise exception 'This examination combination has overlapping subject groups. Ask an administrator to correct it.';
        end if;
        if not (v_group_subjects <@ v_programme.allowed_subject_codes) then
          raise exception 'This examination combination contains a subject group outside its allowed subjects. Ask an administrator to correct it.';
        end if;
        select count(*) into v_group_count from unnest(p_subject_codes) as selected(code)
        where selected.code=any(v_group_subjects);
        if v_group_count<v_group_min or v_group_count>v_group_max then
          raise exception 'For %, select between % and % subjects. You currently selected %.',
            coalesce(v_group->>'label','this subject group'),v_group_min,v_group_max,v_group_count;
        end if;
        if cardinality(v_group_subjects)<>(select count(distinct code) from unnest(v_group_subjects) as grp(code)) then
          raise exception 'A subject appears more than once inside a subject group. Ask an administrator to correct the combination.';
        end if;
        v_seen_group_subjects:=v_seen_group_subjects||v_group_subjects;
      end loop;
      if cardinality(v_seen_group_subjects)>0 and cardinality(v_seen_group_subjects)<>cardinality(v_programme.allowed_subject_codes) then
        raise exception 'Every allowed subject must belong to exactly one configured subject group. Ask an administrator to correct the combination.';
      end if;
    end if;
  end if;

  foreach v_subject in array p_subject_codes loop
    if not exists(select 1 from public.edu_questions q
      where q.is_active and q.review_status='published'
        and v_exam.code=any(q.exam_codes) and q.subject_code=v_subject
        and public.edu_question_student_eligible(q.id)
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0
          or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))) then
      raise exception 'No approved published questions are available for subject % in this examination yet.',v_subject;
    end if;
  end loop;

  select count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text)) into v_available
  from public.edu_questions q
  where q.is_active and q.review_status='published'
    and v_exam.code=any(q.exam_codes) and q.subject_code=any(p_subject_codes)
    and public.edu_question_student_eligible(q.id)
    and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0
      or (p_programme_id is not null and p_programme_id=any(q.programme_ids)));
  if v_available<p_question_count then
    raise exception 'Only % eligible published questions are available. Choose a smaller competition paper or add more approved questions.',v_available;
  end if;

  for v_i in 1..5 loop
    v_token:='';
    for v_j in 1..8 loop
      v_token:=v_token||substr(v_alphabet,1+(get_byte(gen_random_bytes(1),0)%length(v_alphabet)),1);
    end loop;
    v_code:='AFRK-'||substr(v_token,1,4)||'-'||substr(v_token,5,4);
    v_hash:=encode(digest(v_code,'sha256'),'hex');
    exit when not exists(select 1 from public.edu_challenges where code_hash=v_hash);
    v_code:=null;
  end loop;
  if v_code is null then raise exception 'Could not generate a unique challenge code. Please try again.'; end if;

  v_extra_question_side:=case when random()<0.5 then 'creator' else 'opponent' end;
  insert into public.edu_challenges(
    code_hash,creator_id,exam_code,programme_id,subject_codes,question_count,duration_minutes,extra_question_side
  ) values (
    v_hash,v_user,v_exam.code,p_programme_id,p_subject_codes,p_question_count,p_duration_minutes,
    v_extra_question_side
  ) returning id into v_id;

  with unique_questions as (
    select distinct on (coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text)) q.*
    from public.edu_questions q
    where q.is_active and q.review_status='published'
      and v_exam.code=any(q.exam_codes) and q.subject_code=any(p_subject_codes)
      and public.edu_question_student_eligible(q.id)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0
        or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
    order by coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text),random()
  ), ranked as (
    select u.*,row_number() over(partition by u.subject_code order by random()) subject_rank
    from unique_questions u
  ), picked as (
    select * from ranked order by subject_rank,random() limit p_question_count
  )
  insert into public.edu_challenge_questions(
    challenge_id,source_question_id,question_order,question_text,subject_code,question_type,
    options,correct_answer,accepted_answers,explanation,marks
  )
  select v_id,p.id,row_number() over(order by random()),p.question_text,p.subject_code,p.question_type,
    shuffled.options,shuffled.correct_answer,p.accepted_answers,p.explanation,p.marks
  from picked p
  cross join lateral public.edu_challenge_shuffle_snapshot_options(p.options,p.correct_answer) shuffled;
  get diagnostics v_inserted=row_count;
  if v_inserted<>p_question_count then
    raise exception 'The published question bank changed while this competition was being prepared. Please try again.';
  end if;

  return jsonb_build_object(
    'ok',true,'challenge_id',v_id,'challenge_code',v_code,'exam_code',v_exam.code,
    'exam_name',v_exam.name,'question_count',p_question_count,
    'creator_question_count',case when v_extra_question_side='creator' then ceil(p_question_count/2.0)::integer else floor(p_question_count/2.0)::integer end,
    'opponent_question_count',case when v_extra_question_side='opponent' then ceil(p_question_count/2.0)::integer else floor(p_question_count/2.0)::integer end,
    'duration_minutes',p_duration_minutes,'expires_in_hours',48,
    'message','Split-paper competition created. The question set will be divided between both students when the opponent joins.'
  );
end;
$$;
revoke all on function public.edu_challenge_create_split_paper(text,text,text[],integer,integer,uuid) from public,anon;
grant execute on function public.edu_challenge_create_split_paper(text,text,text[],integer,integer,uuid) to authenticated;

-- Only score each player's assigned half; compare percentage accuracy, not raw
-- marks, so an odd-sized paper or unequal marks does not advantage either side.
create or replace function public.edu_challenge_calculate_score(p_challenge_id uuid,p_student_id uuid)
returns table(score numeric,correct_count integer)
language sql stable security definer set search_path=public,auth as $$
  select
    coalesce(round(100.0*sum(case when
      (q.question_type='mcq' and upper(btrim(coalesce(a.answer_text,'')))=upper(btrim(q.correct_answer)))
      or (q.question_type='fill_gap' and (
        lower(regexp_replace(btrim(coalesce(a.answer_text,'')),'\s+',' ','g'))=lower(regexp_replace(btrim(q.correct_answer),'\s+',' ','g'))
        or exists(select 1 from unnest(q.accepted_answers) accepted where
          lower(regexp_replace(btrim(accepted),'\s+',' ','g'))=lower(regexp_replace(btrim(coalesce(a.answer_text,'')),'\s+',' ','g')))
      )) then q.marks else 0 end)/nullif(sum(q.marks),0),2),0)::numeric,
    count(*) filter(where
      (q.question_type='mcq' and upper(btrim(coalesce(a.answer_text,'')))=upper(btrim(q.correct_answer)))
      or (q.question_type='fill_gap' and (
        lower(regexp_replace(btrim(coalesce(a.answer_text,'')),'\s+',' ','g'))=lower(regexp_replace(btrim(q.correct_answer),'\s+',' ','g'))
        or exists(select 1 from unnest(q.accepted_answers) accepted where
          lower(regexp_replace(btrim(accepted),'\s+',' ','g'))=lower(regexp_replace(btrim(coalesce(a.answer_text,'')),'\s+',' ','g')))
      )))::integer
  from public.edu_challenge_questions q
  join public.edu_challenges c on c.id=q.challenge_id
  left join public.edu_challenge_answers a on a.challenge_question_id=q.id and a.student_id=p_student_id
  where q.challenge_id=p_challenge_id and (
    q.assignment_side='both'
    or (q.assignment_side='creator' and c.creator_id=p_student_id)
    or (q.assignment_side='opponent' and c.opponent_id=p_student_id)
  );
$$;
revoke all on function public.edu_challenge_calculate_score(uuid,uuid) from public,anon,authenticated;

-- Current challenge payload returns only the caller's own question half and answers.
create or replace function public.edu_challenge_current(p_password text)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype; v_id uuid;
  v_questions jsonb:='[]'::jsonb;
  v_opponent_name text; v_my_score numeric:=0; v_opponent_score numeric:=0;
  v_my_question_count integer:=0; v_reward jsonb; v_rating jsonb; v_my_submitted boolean:=false;
begin
  update public.edu_challenges set status='expired',completed_at=now()
    where status='waiting' and expires_at<=now() and creator_id=v_user;
  for v_id in select id from public.edu_challenges
    where status='active' and ends_at<=now() and (creator_id=v_user or opponent_id=v_user) loop
    perform public.edu_challenge_finalize(v_id,'time_up');
  end loop;
  select * into v_c from public.edu_challenges
    where creator_id=v_user or opponent_id=v_user order by created_at desc limit 1;
  if not found then return jsonb_build_object('active',false,'server_now',clock_timestamp()); end if;

  if v_c.opponent_id is not null then
    select coalesce(display_name,username,'EDU-AFRIKA Student') into v_opponent_name
    from public.profiles where id=case when v_user=v_c.creator_id then v_c.opponent_id else v_c.creator_id end;
  end if;
  v_my_submitted:=case when v_user=v_c.creator_id then v_c.creator_submitted_at is not null else v_c.opponent_submitted_at is not null end;
  select count(*)::integer into v_my_question_count from public.edu_challenge_questions q
  where q.challenge_id=v_c.id and (q.assignment_side='both'
    or (q.assignment_side='creator' and v_c.creator_id=v_user)
    or (q.assignment_side='opponent' and v_c.opponent_id=v_user));

  if v_c.status='active' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',x.id,'order',x.player_order,'question',x.question_text,'subject_code',x.subject_code,
      'question_type',x.question_type,'options',x.options,'marks',x.marks,'answer',coalesce(x.answer_text,''))
      order by x.question_order),'[]'::jsonb)
    into v_questions
    from (
      select q.*,a.answer_text,row_number() over(order by q.question_order) player_order
      from public.edu_challenge_questions q
      left join public.edu_challenge_answers a on a.challenge_question_id=q.id and a.student_id=v_user
      where q.challenge_id=v_c.id and (q.assignment_side='both'
        or (q.assignment_side='creator' and v_c.creator_id=v_user)
        or (q.assignment_side='opponent' and v_c.opponent_id=v_user))
    ) x;
    select score into v_my_score from public.edu_challenge_calculate_score(v_c.id,v_user);
  elsif v_c.status in ('completed','forfeited') then
    select score into v_my_score from public.edu_challenge_calculate_score(v_c.id,v_user);
    select score into v_opponent_score from public.edu_challenge_calculate_score(
      v_c.id,case when v_user=v_c.creator_id then v_c.opponent_id else v_c.creator_id end
    );
  end if;

  select jsonb_build_object('xp_delta',xp_delta,'rating_delta',rating_delta,'correct_count',correct_count,'badge_codes',badge_codes)
    into v_reward from public.edu_challenge_rewards where challenge_id=v_c.id and student_id=v_user;
  select jsonb_build_object('rating',rating,'total_xp',total_xp,'wins',wins,'losses',losses,'draws',draws,
    'win_streak',win_streak,'best_win_streak',best_win_streak)
    into v_rating from public.edu_challenge_ratings where user_id=v_user;

  return jsonb_build_object('active',true,'server_now',clock_timestamp(),'challenge',jsonb_build_object(
    'id',v_c.id,'exam_code',v_c.exam_code,'programme_id',v_c.programme_id,'subject_codes',v_c.subject_codes,
    'question_count',v_c.question_count,'my_question_count',v_my_question_count,
    'duration_minutes',v_c.duration_minutes,'status',v_c.status,'result_kind',v_c.result_kind,
    'creator_id',v_c.creator_id,'opponent_id',v_c.opponent_id,'is_creator',v_user=v_c.creator_id,
    'opponent_name',coalesce(v_opponent_name,'Waiting for opponent'),'created_at',v_c.created_at,
    'expires_at',v_c.expires_at,'started_at',v_c.started_at,'ends_at',v_c.ends_at,
    'is_me_submitted',v_my_submitted,'creator_submitted',v_c.creator_submitted_at is not null,
    'opponent_submitted',v_c.opponent_submitted_at is not null,'my_score',v_my_score,
    'opponent_score',case when v_c.status in ('completed','forfeited') then v_opponent_score else null end,
    'winner_id',v_c.winner_id,'loser_id',v_c.loser_id,'forfeit_by',v_c.forfeit_by,
    'i_won',v_c.winner_id=v_user,'is_draw',v_c.result_kind='draw',
    'questions',v_questions,'reward',v_reward,'rating',v_rating
  ));
end;
$$;
revoke all on function public.edu_challenge_current(text) from public,anon;
grant execute on function public.edu_challenge_current(text) to authenticated;

-- A player cannot answer a question assigned to the other participant.
create or replace function public.edu_challenge_save_answer(
  p_password text,p_challenge_id uuid,p_question_id uuid,p_answer text
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype; v_side text;
begin
  select * into v_c from public.edu_challenges where id=p_challenge_id for update;
  if not found or v_c.status<>'active' then raise exception 'This challenge is no longer active.'; end if;
  if v_user<>v_c.creator_id and (v_c.opponent_id is null or v_user<>v_c.opponent_id) then
    raise exception 'You are not a participant in this challenge.';
  end if;
  if v_c.ends_at<=now() then raise exception 'The challenge countdown has ended. Refresh the result to see the final score.'; end if;
  if (v_user=v_c.creator_id and v_c.creator_submitted_at is not null)
     or (v_user=v_c.opponent_id and v_c.opponent_submitted_at is not null) then
    raise exception 'You have already submitted your challenge answers.';
  end if;
  select assignment_side into v_side from public.edu_challenge_questions
  where id=p_question_id and challenge_id=v_c.id;
  if not found then raise exception 'This question does not belong to your challenge.'; end if;
  if v_side<>'both' and not ((v_side='creator' and v_user=v_c.creator_id) or (v_side='opponent' and v_user=v_c.opponent_id)) then
    raise exception 'This question is assigned to the other student. You can answer only your own half.';
  end if;
  insert into public.edu_challenge_answers(challenge_id,challenge_question_id,student_id,answer_text,answered_at)
    values(v_c.id,p_question_id,v_user,left(coalesce(p_answer,''),1000),now())
    on conflict(challenge_question_id,student_id) do update set answer_text=excluded.answer_text,answered_at=now();
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.edu_challenge_save_answer(text,uuid,uuid,text) from public,anon;
grant execute on function public.edu_challenge_save_answer(text,uuid,uuid,text) to authenticated;

-- ---------------------------------------------------------------------------
-- 2) Student-owned Frnxup Live Feed result posts. Score/award values are taken
--    from server records, never from browser-submitted score text.
-- ---------------------------------------------------------------------------
create table if not exists public.edu_feed_publications (
  source_kind text not null check (source_kind in ('exam_attempt','challenge')),
  source_id uuid not null,
  student_id uuid not null references public.edu_students(user_id) on delete cascade,
  post_id uuid not null unique references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(source_kind,source_id,student_id)
);
alter table public.edu_feed_publications enable row level security;
revoke all on public.edu_feed_publications from public,anon,authenticated;
grant all on public.edu_feed_publications to service_role;

drop function if exists public.edu_publish_exam_result_to_feed(text,uuid);
create or replace function public.edu_publish_exam_result_to_feed(p_session_token text,p_attempt_id uuid,p_consent boolean)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=auth.uid(); v_attempt public.edu_exam_attempts%rowtype;
  v_reward public.edu_student_rewards%rowtype; v_exam_name text; v_subjects text;
  v_post_id uuid; v_existing uuid; v_body text;
begin
  if p_consent is distinct from true then raise exception 'Explicit consent is required before publishing your result.'; end if;
  if v_user is null or not public.edu_is_active_frnxup_member() or not public.user_is_active(v_user)
     or not public.edu_student_credential_valid(v_user,p_session_token) then
    raise exception 'Your EDU-AFRIKA session is invalid or expired. Sign in again before sharing.';
  end if;
  if not public.site_setting_enabled('posting_enabled',true) then
    raise exception 'Frnxup posting is temporarily disabled. Your score remains saved in EDU-AFRIKA.';
  end if;
  select * into v_attempt from public.edu_exam_attempts
  where id=p_attempt_id and student_id=v_user and status in ('submitted','time_up') for update;
  if not found then raise exception 'Only your own completed examination result can be shared.'; end if;
  select * into v_reward from public.edu_student_rewards where attempt_id=p_attempt_id and student_id=v_user;
  if not found then raise exception 'Your EDU-AFRIKA reward is not ready yet. Refresh the result and try again.'; end if;
  select name into v_exam_name from public.edu_exam_types where code=v_attempt.exam_code;
  select string_agg(name,', ' order by name) into v_subjects
  from public.edu_subjects where code=any(v_attempt.subject_codes);
  select post_id into v_existing from public.edu_feed_publications
    where source_kind='exam_attempt' and source_id=p_attempt_id and student_id=v_user;
  if v_existing is not null and exists(select 1 from public.posts where id=v_existing and status='published') then
    return jsonb_build_object('ok',true,'post_id',v_existing,'already_shared',true,
      'message','Your score and reward are already on your Frnxup Live Feed.');
  end if;
  v_body:='🎓 EDU-AFRIKA PRACTICE RESULT'||E'\n'
    ||'I completed a '||coalesce(v_exam_name,v_attempt.exam_code)||' practice examination'
    ||case when coalesce(v_subjects,'')<>'' then ' ('||v_subjects||')' else '' end||'.'||E'\n'
    ||'Score: '||to_char(v_reward.percentage,'FM990D0')||'%'||E'\n'
    ||'Achievement: '||coalesce(v_reward.reward_emoji,'🌹')||' '||coalesce(v_reward.reward_label,'Participation Flower')||E'\n'
    ||'Reward points: '||coalesce(v_reward.points_earned,0)::text||E'\n'
    ||'Keep learning and improving with EDU-AFRIKA on Frnxup. #EDUAFRIKA #Learning';
  insert into public.posts(user_id,body,visibility,status)
  values(v_user,left(v_body,5000),'public','published') returning id into v_post_id;
  insert into public.edu_feed_publications(source_kind,source_id,student_id,post_id)
  values('exam_attempt',p_attempt_id,v_user,v_post_id)
  on conflict(source_kind,source_id,student_id) do update set post_id=excluded.post_id,created_at=now();
  return jsonb_build_object('ok',true,'post_id',v_post_id,'already_shared',false,
    'message','Your score and reward were published to Frnxup Live Feed as your own public post.');
end;
$$;
revoke all on function public.edu_publish_exam_result_to_feed(text,uuid,boolean) from public,anon;
grant execute on function public.edu_publish_exam_result_to_feed(text,uuid,boolean) to authenticated;

drop function if exists public.edu_publish_challenge_result_to_feed(text,uuid);
create or replace function public.edu_publish_challenge_result_to_feed(p_password text,p_challenge_id uuid,p_consent boolean)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype; v_reward public.edu_challenge_rewards%rowtype;
  v_my_score numeric:=0; v_my_count integer:=0; v_post_id uuid; v_existing uuid; v_body text;
begin
  if p_consent is distinct from true then raise exception 'Explicit consent is required before publishing your result.'; end if;
  if not public.user_is_active(v_user) then raise exception 'Your Frnxup account cannot publish while it is inactive or the site is in maintenance mode.'; end if;
  if not public.site_setting_enabled('posting_enabled',true) then
    raise exception 'Frnxup posting is temporarily disabled. Your competition reward remains saved.';
  end if;
  select * into v_c from public.edu_challenges
  where id=p_challenge_id and (creator_id=v_user or opponent_id=v_user) for update;
  if not found or v_c.status not in ('completed','forfeited') then
    raise exception 'Only a completed competition result can be shared.';
  end if;
  select * into v_reward from public.edu_challenge_rewards
  where challenge_id=p_challenge_id and student_id=v_user;
  if not found then raise exception 'Your competition reward is not ready yet. Refresh the result and try again.'; end if;
  select score into v_my_score from public.edu_challenge_calculate_score(v_c.id,v_user);
  select count(*)::integer into v_my_count from public.edu_challenge_questions q
  where q.challenge_id=v_c.id and (q.assignment_side='both'
    or (q.assignment_side='creator' and v_c.creator_id=v_user)
    or (q.assignment_side='opponent' and v_c.opponent_id=v_user));
  select post_id into v_existing from public.edu_feed_publications
  where source_kind='challenge' and source_id=p_challenge_id and student_id=v_user;
  if v_existing is not null and exists(select 1 from public.posts where id=v_existing and status='published') then
    return jsonb_build_object('ok',true,'post_id',v_existing,'already_shared',true,
      'message','Your competition result and reward are already on your Frnxup Live Feed.');
  end if;
  v_body:='⚔️ EDU-AFRIKA SPLIT-PAPER COMPETITION'||E'\n'
    ||'I completed a two-student examination competition on Frnxup.'||E'\n'
    ||'Questions assigned to me: '||v_my_count::text||' of '||v_c.question_count::text||' total.'||E'\n'
    ||'My accuracy: '||to_char(v_my_score,'FM990D0')||'%'||E'\n'
    ||'Competition reward: +'||v_reward.xp_delta::text||' XP, '
    ||case when v_reward.rating_delta>=0 then '+' else '' end||v_reward.rating_delta::text||' rating.'
    ||case when cardinality(coalesce(v_reward.badge_codes,'{}'::text[]))>0 then E'\n'||'Achievement badges: '||array_to_string(v_reward.badge_codes,', ') else '' end||E'\n'
    ||'I am learning, practising and rising with EDU-AFRIKA. #EDUAFRIKA #Frnxup';
  insert into public.posts(user_id,body,visibility,status)
  values(v_user,left(v_body,5000),'public','published') returning id into v_post_id;
  insert into public.edu_feed_publications(source_kind,source_id,student_id,post_id)
  values('challenge',p_challenge_id,v_user,v_post_id)
  on conflict(source_kind,source_id,student_id) do update set post_id=excluded.post_id,created_at=now();
  return jsonb_build_object('ok',true,'post_id',v_post_id,'already_shared',false,
    'message','Your competition result and reward were published to Frnxup Live Feed as your own public post.');
end;
$$;
revoke all on function public.edu_publish_challenge_result_to_feed(text,uuid,boolean) from public,anon;
grant execute on function public.edu_publish_challenge_result_to_feed(text,uuid,boolean) to authenticated;

-- Leaderboard includes profile photos only when the profile is public, the
-- viewer is an accepted friend, or the row belongs to the viewer.
create or replace function public.edu_challenge_leaderboard(p_password text)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=public.edu_challenge_assert_access(p_password); v_rows jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
    'is_me',r.user_id=v_user,
    'name',case
      when r.user_id=v_user or p.profile_visibility='public' then coalesce(p.display_name,p.username,'EDU-AFRIKA Student')
      when p.profile_visibility='friends' and exists(select 1 from public.friendships f where
        (f.user_a=v_user and f.user_b=r.user_id) or (f.user_a=r.user_id and f.user_b=v_user))
        then coalesce(p.display_name,p.username,'EDU-AFRIKA Student')
      else 'Private student' end,
    'avatar_path',case
      when r.user_id=v_user or p.profile_visibility='public' or
        (p.profile_visibility='friends' and exists(select 1 from public.friendships f where
          (f.user_a=v_user and f.user_b=r.user_id) or (f.user_a=r.user_id and f.user_b=v_user)))
        then p.avatar_path else null end,
    'rating',r.rating,'total_xp',r.total_xp,'wins',r.wins,'losses',r.losses,'draws',r.draws)
    order by r.total_xp desc,r.rating desc,r.wins desc),'[]'::jsonb)
  into v_rows
  from (select * from public.edu_challenge_ratings order by total_xp desc,rating desc,wins desc limit 10) r
  left join public.profiles p on p.id=r.user_id;
  return v_rows;
end;
$$;
revoke all on function public.edu_challenge_leaderboard(text) from public,anon;
grant execute on function public.edu_challenge_leaderboard(text) to authenticated;

-- Return profile photos only when public or visible to an accepted friend.
drop function if exists public.edu_challenge_student_directory(text,text,integer,integer);
create function public.edu_challenge_student_directory(
  p_password text,p_search text default null,p_limit integer default 100,p_offset integer default 0
)
returns table(user_id uuid,username text,display_name text,is_friend boolean,avatar_path text)
language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=public.edu_challenge_assert_access(p_password); v_search text:=nullif(btrim(coalesce(p_search,'')),'');
begin
  return query
  select p.id,p.username,p.display_name,
    exists(select 1 from public.friendships f where
      (f.user_a=v_user and f.user_b=p.id) or (f.user_a=p.id and f.user_b=v_user)) as is_friend,
    case when p.profile_visibility='public' or
      (p.profile_visibility='friends' and exists(select 1 from public.friendships f where
        (f.user_a=v_user and f.user_b=p.id) or (f.user_a=p.id and f.user_b=v_user)))
      then p.avatar_path else null end as avatar_path
  from public.edu_students s join public.profiles p on p.id=s.user_id
  where p.id<>v_user and p.account_status='active'
    and (v_search is null or p.username ilike '%'||v_search||'%' or p.display_name ilike '%'||v_search||'%')
    and not exists(select 1 from public.user_blocks b where
      (b.blocker_id=v_user and b.blocked_id=p.id) or (b.blocker_id=p.id and b.blocked_id=v_user))
  order by p.username
  limit least(greatest(coalesce(p_limit,100),1),100)
  offset greatest(coalesce(p_offset,0),0);
end;
$$;
revoke all on function public.edu_challenge_student_directory(text,text,integer,integer) from public,anon;
grant execute on function public.edu_challenge_student_directory(text,text,integer,integer) to authenticated;

comment on column public.edu_challenge_questions.assignment_side is 'Player assignment for split-paper competition. Legacy rows remain both; new papers alternate between creator and opponent.';
comment on table public.edu_feed_publications is 'Idempotency map for student-consented EDU-AFRIKA result posts authored by the student on Frnxup Live Feed.';

commit;
