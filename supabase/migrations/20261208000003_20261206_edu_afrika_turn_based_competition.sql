-- EDU-AFRIKA turn-based challenge engine.
-- Apply after the existing challenge, split-paper, scheduled-invite, instant-invite,
-- acceptance-repair and pause/resume migrations.
-- New challenges are configured by the creator before an invitation is sent.
-- Existing/active challenges remain in legacy mode and can finish normally.

begin;

-- ---------------------------------------------------------------------------
-- 1. Challenge settings and secure turn state.
-- ---------------------------------------------------------------------------
alter table public.edu_challenges
  add column if not exists competition_format text not null default 'legacy',
  add column if not exists mark_mode text not null default 'bank',
  add column if not exists default_question_marks numeric(6,2),
  add column if not exists turn_timeout_seconds integer not null default 60,
  add column if not exists starting_player_id uuid references public.edu_students(user_id) on delete set null;

alter table public.edu_challenges
  drop constraint if exists edu_challenges_competition_format_check;
alter table public.edu_challenges
  add constraint edu_challenges_competition_format_check
  check (competition_format in ('legacy','same','half'));

alter table public.edu_challenges
  drop constraint if exists edu_challenges_mark_mode_check;
alter table public.edu_challenges
  add constraint edu_challenges_mark_mode_check
  check (mark_mode in ('bank','uniform','custom'));

alter table public.edu_challenges
  drop constraint if exists edu_challenges_turn_timeout_check;
alter table public.edu_challenges
  add constraint edu_challenges_turn_timeout_check
  check (turn_timeout_seconds between 30 and 120);

alter table public.edu_challenge_answers
  add column if not exists timed_out boolean not null default false;

create table if not exists public.edu_challenge_turn_state (
  challenge_id uuid primary key references public.edu_challenges(id) on delete cascade,
  current_question_id uuid references public.edu_challenge_questions(id) on delete set null,
  current_question_order integer,
  current_student_id uuid references public.edu_students(user_id) on delete set null,
  question_first_player_id uuid references public.edu_students(user_id) on delete set null,
  question_started_at timestamptz,
  turn_deadline timestamptz,
  turn_number integer not null default 1,
  last_feedback jsonb,
  updated_at timestamptz not null default now()
);

alter table public.edu_challenge_turn_state enable row level security;
revoke all on public.edu_challenge_turn_state from public,anon,authenticated;

-- The question allocator uses the challenge's format. 'same' keeps every
-- snapshot available to both students; 'half' retains the existing balanced split.
create or replace function public.edu_challenge_assign_split_side()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_extra text; v_format text;
begin
  select competition_format,extra_question_side
    into v_format,v_extra
  from public.edu_challenges where id=new.challenge_id;
  if v_format in ('same','legacy') then
    -- Do not change old browser clients: legacy papers remain visible to both players.
    new.assignment_side:='both';
  elsif v_format='half' and new.assignment_side='both' then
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

-- ---------------------------------------------------------------------------
-- 2. Preview and configure a prepared challenge before it is invited.
-- The preview never returns question text, options or answer keys.
-- ---------------------------------------------------------------------------
create or replace function public.edu_challenge_question_preview(
  p_password text,
  p_challenge_id uuid
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
  v_rows jsonb;
begin
  select * into v_c from public.edu_challenges
  where id=p_challenge_id and creator_id=v_user and status='waiting';
  if not found then raise exception 'This prepared challenge is no longer available.'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'question_order',q.question_order,
    'subject_code',q.subject_code,
    'subject_name',coalesce(s.name,q.subject_code),
    'marks',q.marks
  ) order by q.question_order),'[]'::jsonb)
  into v_rows
  from public.edu_challenge_questions q
  left join public.edu_subjects s on s.code=q.subject_code
  where q.challenge_id=v_c.id;
  return v_rows;
end;
$$;
revoke all on function public.edu_challenge_question_preview(text,uuid) from public,anon;
grant execute on function public.edu_challenge_question_preview(text,uuid) to authenticated;

create or replace function public.edu_challenge_configure(
  p_password text,
  p_challenge_id uuid,
  p_competition_format text,
  p_mark_mode text default 'bank',
  p_default_marks numeric default 1,
  p_question_marks jsonb default '{}'::jsonb,
  p_turn_timeout_seconds integer default 60
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
  v_count integer;
  v_start uuid;
  v_bad integer;
begin
  select * into v_c from public.edu_challenges
  where id=p_challenge_id and creator_id=v_user and status='waiting'
  for update;
  if not found then raise exception 'This challenge can no longer be configured.'; end if;
  if coalesce(p_competition_format,'') not in ('same','half') then raise exception 'Choose Same Question Paper or Half Question Paper.'; end if;
  if coalesce(p_mark_mode,'') not in ('bank','uniform','custom') then raise exception 'Choose a valid question-marking method.'; end if;
  -- Once any invitation exists, the paper and mark allocation are immutable.
  if exists(select 1 from public.edu_challenge_invites i where i.challenge_id=v_c.id) then
    raise exception 'Competition settings are locked because the invitation has already been sent.';
  end if;
  if p_turn_timeout_seconds not between 30 and 120 then raise exception 'The answer-turn timeout must be between 30 and 120 seconds.'; end if;
  if p_mark_mode='uniform' and (p_default_marks is null or p_default_marks not in (1,2,3,4,5)) then
    raise exception 'Choose a mark value from 1 to 5.';
  end if;

  select count(*)::integer into v_count from public.edu_challenge_questions where challenge_id=v_c.id;
  if v_count<>v_c.question_count then raise exception 'The prepared challenge paper is incomplete. Cancel it and prepare another challenge.'; end if;
  if p_competition_format='half' and mod(v_count,2)<>0 then
    raise exception 'Half Question Paper requires an even total number of questions so both students receive exactly half.';
  end if;

  if p_mark_mode='custom' then
    if p_question_marks is null or jsonb_typeof(p_question_marks)<>'object' then
      raise exception 'Set a mark value for every question before sending the invitation.';
    end if;
    if jsonb_object_length(p_question_marks)<>v_count then
      raise exception 'Set a mark value for every question before sending the invitation.';
    end if;
    select count(*) into v_bad
    from public.edu_challenge_questions q
    where q.challenge_id=v_c.id
      and coalesce(p_question_marks->>q.question_order::text,'') !~ '^[1-5]$';
    if v_bad>0 then raise exception 'Every question must be assigned between 1 and 5 marks.'; end if;
    update public.edu_challenge_questions q
      set marks=(p_question_marks->>q.question_order::text)::numeric
    where q.challenge_id=v_c.id;
  elsif p_mark_mode='uniform' then
    update public.edu_challenge_questions
      set marks=p_default_marks
    where challenge_id=v_c.id;
  end if;

  -- Keep the student's chosen subject sequence intact, with each subject in a
  -- single consecutive block. Question snapshots remain randomized within a subject.
  update public.edu_challenge_questions
    set question_order=-question_order
  where challenge_id=v_c.id;
  with ranked as (
    select q.id,
      row_number() over(
        order by array_position(v_c.subject_codes,q.subject_code),abs(q.question_order)
      )::integer as new_order
    from public.edu_challenge_questions q
    where q.challenge_id=v_c.id
  )
  update public.edu_challenge_questions q
    set question_order=ranked.new_order
  from ranked where q.id=ranked.id;

  v_start:=null;
  if p_competition_format='same' then
    update public.edu_challenge_questions set assignment_side='both' where challenge_id=v_c.id;
  else
    -- Split independently inside each subject so neither student is repeatedly
    -- assigned the longer half of the same subject. Alternate which student
    -- receives each subject's odd extra question and randomize the first bias.
    -- The active turn starter is independently randomized after the opponent joins.
    if random()<0.5 then v_start:=v_c.creator_id; end if;
    update public.edu_challenges
      set extra_question_side=case when v_start=v_c.creator_id then 'creator' else 'opponent' end
    where id=v_c.id;
    with subject_counts as (
      select q.subject_code,
        array_position(v_c.subject_codes,q.subject_code)::integer as subject_position,
        count(*)::integer as subject_count
      from public.edu_challenge_questions q
      where q.challenge_id=v_c.id
      group by q.subject_code
    ), subject_positions as (
      select sc.*,
        sum(case when mod(sc.subject_count,2)=1 then 1 else 0 end) over(
          order by sc.subject_position rows between unbounded preceding and current row
        )::integer as odd_subject_number
      from subject_counts sc
    ), question_positions as (
      select q.id,
        row_number() over(partition by q.subject_code order by q.question_order)::integer as subject_question_order,
        sp.subject_count,
        sp.odd_subject_number,
        sp.subject_position
      from public.edu_challenge_questions q
      join subject_positions sp on sp.subject_code=q.subject_code
      where q.challenge_id=v_c.id
    )
    update public.edu_challenge_questions q
      set assignment_side=case
        -- In an odd-sized subject, the player who gets the first question
        -- receives the one-question extra. Alternate that privilege only over
        -- odd-sized subjects (not every subject position), so an even total
        -- paper is split exactly equally even with several consecutive odd groups.
        when mod(question_positions.subject_count,2)=1 then
          case when mod(question_positions.subject_question_order,2)=1 then
            case when mod(question_positions.odd_subject_number,2)=1
              then case when v_start=v_c.creator_id then 'creator' else 'opponent' end
              else case when v_start=v_c.creator_id then 'opponent' else 'creator' end
            end
          else
            case when mod(question_positions.odd_subject_number,2)=1
              then case when v_start=v_c.creator_id then 'opponent' else 'creator' end
              else case when v_start=v_c.creator_id then 'creator' else 'opponent' end
            end
          end
        -- An even-sized subject is always split evenly; alternating the
        -- starting side keeps the allocation visually fair between subjects.
        else
          case when mod(question_positions.subject_question_order,2)=1 then
            case when mod(question_positions.subject_position,2)=1
              then case when v_start=v_c.creator_id then 'creator' else 'opponent' end
              else case when v_start=v_c.creator_id then 'opponent' else 'creator' end
            end
          else
            case when mod(question_positions.subject_position,2)=1
              then case when v_start=v_c.creator_id then 'opponent' else 'creator' end
              else case when v_start=v_c.creator_id then 'creator' else 'opponent' end
            end
          end
      end
    from question_positions where q.id=question_positions.id;
  end if;

  update public.edu_challenges
    set competition_format=p_competition_format,
        mark_mode=p_mark_mode,
        default_question_marks=case when p_mark_mode='uniform' then p_default_marks else null end,
        turn_timeout_seconds=p_turn_timeout_seconds,
        starting_player_id=null
  where id=v_c.id;

  return jsonb_build_object(
    'ok',true,'competition_format',p_competition_format,'mark_mode',p_mark_mode,
    'question_count',v_count,'turn_timeout_seconds',p_turn_timeout_seconds,
    'half_allocation_bias_id',v_start
  );
end;
$$;
revoke all on function public.edu_challenge_configure(text,uuid,text,text,numeric,jsonb,integer) from public,anon;
grant execute on function public.edu_challenge_configure(text,uuid,text,text,numeric,jsonb,integer) to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Turn initialization, answer validation and turn advancement.
-- ---------------------------------------------------------------------------
create or replace function public.edu_challenge_initialize_turn_state(p_challenge_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_c public.edu_challenges%rowtype;
  v_first uuid;
  v_question public.edu_challenge_questions%rowtype;
begin
  select * into v_c from public.edu_challenges where id=p_challenge_id for update;
  if not found or v_c.status<>'active' or v_c.competition_format not in ('same','half') then return; end if;
  if exists(select 1 from public.edu_challenge_turn_state where challenge_id=v_c.id) then return; end if;

  v_first:=coalesce(v_c.starting_player_id,case when random()<0.5 then v_c.creator_id else v_c.opponent_id end);
  update public.edu_challenges set starting_player_id=v_first where id=v_c.id;
  if v_c.competition_format='same' then
    select * into v_question from public.edu_challenge_questions
    where challenge_id=v_c.id order by question_order limit 1;
  else
    select * into v_question from public.edu_challenge_questions
    where challenge_id=v_c.id
      and assignment_side=case when v_first=v_c.creator_id then 'creator' else 'opponent' end
    order by question_order limit 1;
    if not found then
      v_first:=case when v_first=v_c.creator_id then v_c.opponent_id else v_c.creator_id end;
      select * into v_question from public.edu_challenge_questions
      where challenge_id=v_c.id
        and assignment_side=case when v_first=v_c.creator_id then 'creator' else 'opponent' end
      order by question_order limit 1;
    end if;
  end if;
  if not found then raise exception 'No competition questions were assigned. Cancel this challenge and create another one.'; end if;

  insert into public.edu_challenge_turn_state(
    challenge_id,current_question_id,current_question_order,current_student_id,
    question_first_player_id,question_started_at,turn_deadline,turn_number
  ) values(
    v_c.id,v_question.id,v_question.question_order,v_first,v_first,clock_timestamp(),
    least(clock_timestamp()+make_interval(secs=>v_c.turn_timeout_seconds),v_c.ends_at),1
  ) on conflict(challenge_id) do nothing;
end;
$$;
revoke all on function public.edu_challenge_initialize_turn_state(uuid) from public,anon,authenticated;

create or replace function public.edu_challenge_on_status_active()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status='active' and old.status is distinct from new.status
     and new.competition_format in ('same','half') then
    perform public.edu_challenge_initialize_turn_state(new.id);
  end if;
  return new;
end;
$$;
revoke all on function public.edu_challenge_on_status_active() from public,anon,authenticated;
drop trigger if exists edu_challenge_initialize_turn_state on public.edu_challenges;
create trigger edu_challenge_initialize_turn_state
after update of status on public.edu_challenges
for each row execute function public.edu_challenge_on_status_active();

create or replace function public.edu_challenge_answer_is_correct(
  p_question_id uuid,
  p_student_id uuid
)
returns boolean language sql stable security definer set search_path=public as $$
  select coalesce(bool_or(
    not coalesce(a.timed_out,false)
    and nullif(btrim(coalesce(a.answer_text,'')),'') is not null
    and ((q.question_type='mcq' and upper(btrim(coalesce(a.answer_text,'')))=upper(btrim(q.correct_answer)))
      or (q.question_type='fill_gap' and (
        lower(regexp_replace(btrim(coalesce(a.answer_text,'')),'\s+',' ','g'))=lower(regexp_replace(btrim(q.correct_answer),'\s+',' ','g'))
        or exists(select 1 from unnest(q.accepted_answers) accepted where
          lower(regexp_replace(btrim(accepted),'\s+',' ','g'))=lower(regexp_replace(btrim(coalesce(a.answer_text,'')),'\s+',' ','g')))
      )))
  ),false)
  from public.edu_challenge_questions q
  left join public.edu_challenge_answers a
    on a.challenge_question_id=q.id and a.student_id=p_student_id
  where q.id=p_question_id;
$$;
revoke all on function public.edu_challenge_answer_is_correct(uuid,uuid) from public,anon,authenticated;

create or replace function public.edu_challenge_calculate_score(p_challenge_id uuid,p_student_id uuid)
returns table(score numeric,correct_count integer)
language sql stable security definer set search_path=public as $$
  select
    coalesce(round(100.0*sum(case when public.edu_challenge_answer_is_correct(q.id,p_student_id) then q.marks else 0 end)
      /nullif(sum(q.marks),0),2),0)::numeric,
    count(*) filter(where public.edu_challenge_answer_is_correct(q.id,p_student_id))::integer
  from public.edu_challenge_questions q
  join public.edu_challenges c on c.id=q.challenge_id
  where q.challenge_id=p_challenge_id and (
    q.assignment_side='both'
    or (q.assignment_side='creator' and c.creator_id=p_student_id)
    or (q.assignment_side='opponent' and c.opponent_id=p_student_id)
  );
$$;
revoke all on function public.edu_challenge_calculate_score(uuid,uuid) from public,anon,authenticated;

create or replace function public.edu_challenge_advance_turn_internal(
  p_challenge_id uuid,
  p_student_id uuid,
  p_question_id uuid,
  p_answer text,
  p_timed_out boolean default false
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_c public.edu_challenges%rowtype;
  v_turn public.edu_challenge_turn_state%rowtype;
  v_q public.edu_challenge_questions%rowtype;
  v_other uuid;
  v_next_user uuid;
  v_next_q public.edu_challenge_questions%rowtype;
  v_creator_correct boolean;
  v_opponent_correct boolean;
  v_feedback jsonb;
  v_now timestamptz:=clock_timestamp();
begin
  select * into v_c from public.edu_challenges where id=p_challenge_id for update;
  if not found or v_c.status<>'active' then raise exception 'This competition is no longer active.'; end if;
  if v_c.ends_at is null or v_now>=v_c.ends_at then
    perform public.edu_challenge_finalize(v_c.id,'time_up');
    return jsonb_build_object('ok',true,'time_up',true);
  end if;
  if p_student_id<>v_c.creator_id and p_student_id<>v_c.opponent_id then
    raise exception 'You are not a participant in this competition.';
  end if;
  select * into v_turn from public.edu_challenge_turn_state
  where challenge_id=v_c.id for update;
  if not found then
    perform public.edu_challenge_initialize_turn_state(v_c.id);
    select * into v_turn from public.edu_challenge_turn_state where challenge_id=v_c.id for update;
  end if;
  if v_turn.current_student_id is distinct from p_student_id
     or v_turn.current_question_id is distinct from p_question_id then
    raise exception 'It is not your turn for this question. Refresh the competition screen.';
  end if;
  if v_turn.turn_deadline is not null and v_turn.turn_deadline<=v_now and not p_timed_out then
    raise exception 'Your answering turn has expired. The next turn is starting.';
  end if;
  select * into v_q from public.edu_challenge_questions
  where id=p_question_id and challenge_id=v_c.id;
  if not found then raise exception 'This question does not belong to your competition.'; end if;
  if exists(select 1 from public.edu_challenge_answers
    where challenge_question_id=v_q.id and student_id=p_student_id) then
    raise exception 'Your answer to this question has already been submitted and locked.';
  end if;
  if not p_timed_out and v_q.question_type='mcq' and nullif(btrim(coalesce(p_answer,'')),'') is not null
     and not exists(
       select 1
       from jsonb_array_elements(coalesce(v_q.options,'[]'::jsonb)) with ordinality as option_rows(opt,position)
       where upper(coalesce(option_rows.opt->>'key',option_rows.opt->>'id',chr(64+option_rows.position::integer)))=upper(btrim(p_answer))
     ) then
    raise exception 'Choose one of the displayed answer options.';
  end if;

  insert into public.edu_challenge_answers(
    challenge_id,challenge_question_id,student_id,answer_text,answered_at,timed_out
  ) values(
    v_c.id,v_q.id,p_student_id,case when p_timed_out then '' else left(coalesce(p_answer,''),1000) end,v_now,p_timed_out
  );

  v_other:=case when p_student_id=v_c.creator_id then v_c.opponent_id else v_c.creator_id end;

  if v_c.competition_format='same' then
    if not exists(select 1 from public.edu_challenge_answers
      where challenge_question_id=v_q.id and student_id=v_other) then
      update public.edu_challenge_turn_state set
        current_student_id=v_other,
        question_started_at=v_now,
        turn_deadline=least(v_now+make_interval(secs=>v_c.turn_timeout_seconds),v_c.ends_at),
        turn_number=turn_number+1,
        updated_at=v_now
      where challenge_id=v_c.id;
      return jsonb_build_object('ok',true,'answer_submitted',true,'next_student_id',v_other,'question_completed',false,'timed_out',p_timed_out);
    end if;

    v_creator_correct:=public.edu_challenge_answer_is_correct(v_q.id,v_c.creator_id);
    v_opponent_correct:=public.edu_challenge_answer_is_correct(v_q.id,v_c.opponent_id);
    v_feedback:=jsonb_build_object(
      'question_id',v_q.id,'question_order',v_q.question_order,'subject_code',v_q.subject_code,
      'marks',v_q.marks,'correct_answer',v_q.correct_answer,'explanation',v_q.explanation,
      'creator_correct',v_creator_correct,'opponent_correct',v_opponent_correct,
      'completed_at',v_now,'timed_out',p_timed_out
    );
    select * into v_next_q from public.edu_challenge_questions
    where challenge_id=v_c.id and question_order>v_q.question_order
    order by question_order limit 1;
    if found then
      v_next_user:=case when v_turn.question_first_player_id=v_c.creator_id then v_c.opponent_id else v_c.creator_id end;
      update public.edu_challenge_turn_state set
        current_question_id=v_next_q.id,current_question_order=v_next_q.question_order,
        current_student_id=v_next_user,question_first_player_id=v_next_user,
        question_started_at=v_now,
        turn_deadline=least(v_now+make_interval(secs=>v_c.turn_timeout_seconds),v_c.ends_at),
        turn_number=turn_number+1,last_feedback=v_feedback,updated_at=v_now
      where challenge_id=v_c.id;
      return jsonb_build_object('ok',true,'answer_submitted',true,'next_student_id',v_next_user,'question_completed',true,'timed_out',p_timed_out);
    end if;

    update public.edu_challenges set
      creator_submitted_at=coalesce(creator_submitted_at,v_now),
      opponent_submitted_at=coalesce(opponent_submitted_at,v_now)
    where id=v_c.id;
    update public.edu_challenge_turn_state set
      current_question_id=null,current_question_order=null,current_student_id=null,
      turn_deadline=null,last_feedback=v_feedback,updated_at=v_now
    where challenge_id=v_c.id;
    perform public.edu_challenge_finalize(v_c.id,'score');
    return jsonb_build_object('ok',true,'answer_submitted',true,'competition_completed',true,'timed_out',p_timed_out);
  end if;

  -- Half-paper mode: each turn uses the next question belonging to the player
  -- whose turn is next. When one half is exhausted, the other player finishes.
  v_feedback:=jsonb_build_object(
    'question_id',v_q.id,'question_order',v_q.question_order,'subject_code',v_q.subject_code,
    'marks',v_q.marks,'correct_answer',v_q.correct_answer,'explanation',v_q.explanation,
    'student_id',p_student_id,'my_correct',public.edu_challenge_answer_is_correct(v_q.id,p_student_id),
    'completed_at',v_now,'timed_out',p_timed_out
  );
  select * into v_next_q from public.edu_challenge_questions q
  where q.challenge_id=v_c.id
    and q.assignment_side=case when v_other=v_c.creator_id then 'creator' else 'opponent' end
    and not exists(select 1 from public.edu_challenge_answers a where a.challenge_question_id=q.id and a.student_id=v_other)
  order by q.question_order limit 1;
  if found then
    v_next_user:=v_other;
  else
    select * into v_next_q from public.edu_challenge_questions q
    where q.challenge_id=v_c.id
      and q.assignment_side=case when p_student_id=v_c.creator_id then 'creator' else 'opponent' end
      and not exists(select 1 from public.edu_challenge_answers a where a.challenge_question_id=q.id and a.student_id=p_student_id)
    order by q.question_order limit 1;
    if found then v_next_user:=p_student_id; end if;
  end if;

  if v_next_q.id is not null then
    update public.edu_challenge_turn_state set
      current_question_id=v_next_q.id,current_question_order=v_next_q.question_order,
      current_student_id=v_next_user,question_first_player_id=v_next_user,
      question_started_at=v_now,
      turn_deadline=least(v_now+make_interval(secs=>v_c.turn_timeout_seconds),v_c.ends_at),
      turn_number=turn_number+1,last_feedback=v_feedback,updated_at=v_now
    where challenge_id=v_c.id;
    return jsonb_build_object('ok',true,'answer_submitted',true,'next_student_id',v_next_user,'question_completed',true,'timed_out',p_timed_out);
  end if;

  update public.edu_challenges set
    creator_submitted_at=coalesce(creator_submitted_at,v_now),
    opponent_submitted_at=coalesce(opponent_submitted_at,v_now)
  where id=v_c.id;
  update public.edu_challenge_turn_state set
    current_question_id=null,current_question_order=null,current_student_id=null,
    turn_deadline=null,last_feedback=v_feedback,updated_at=v_now
  where challenge_id=v_c.id;
  perform public.edu_challenge_finalize(v_c.id,'score');
  return jsonb_build_object('ok',true,'answer_submitted',true,'competition_completed',true,'timed_out',p_timed_out);
end;
$$;
revoke all on function public.edu_challenge_advance_turn_internal(uuid,uuid,uuid,text,boolean) from public,anon,authenticated;

create or replace function public.edu_challenge_process_turn_timeout(p_challenge_id uuid)
returns void language plpgsql security definer set search_path=public,auth as $$
declare
  v_c public.edu_challenges%rowtype;
  v_t public.edu_challenge_turn_state%rowtype;
begin
  select * into v_c from public.edu_challenges where id=p_challenge_id for update;
  if not found or v_c.status<>'active' or v_c.competition_format not in ('same','half') then return; end if;
  if v_c.ends_at is not null and v_c.ends_at<=clock_timestamp() then
    perform public.edu_challenge_finalize(v_c.id,'time_up');
    return;
  end if;
  select * into v_t from public.edu_challenge_turn_state
  where challenge_id=v_c.id for update;
  if not found then perform public.edu_challenge_initialize_turn_state(v_c.id); return; end if;
  if v_t.current_question_id is not null and v_t.current_student_id is not null
     and v_t.turn_deadline is not null and v_t.turn_deadline<=clock_timestamp() then
    perform public.edu_challenge_advance_turn_internal(
      v_c.id,v_t.current_student_id,v_t.current_question_id,'',true
    );
  end if;
end;
$$;
revoke all on function public.edu_challenge_process_turn_timeout(uuid) from public,anon,authenticated;

create or replace function public.edu_challenge_submit_turn(
  p_password text,
  p_challenge_id uuid,
  p_question_id uuid,
  p_answer text
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=public.edu_challenge_assert_access(p_password);
begin
  return public.edu_challenge_advance_turn_internal(p_challenge_id,v_user,p_question_id,p_answer,false);
end;
$$;
revoke all on function public.edu_challenge_submit_turn(text,uuid,uuid,text) from public,anon;
grant execute on function public.edu_challenge_submit_turn(text,uuid,uuid,text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Subject-aware mark breakdown (raw marks and percentage).
-- ---------------------------------------------------------------------------
create or replace function public.edu_challenge_score_breakdown(
  p_challenge_id uuid,
  p_student_id uuid
)
returns jsonb language sql stable security definer set search_path=public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'subject_code',s.subject_code,
    'subject_name',coalesce(sub.name,s.subject_code),
    'earned_marks',s.earned_marks,
    'possible_marks',s.possible_marks,
    'percentage',case when s.possible_marks>0 then round(100*s.earned_marks/s.possible_marks,2) else 0 end,
    'answered_count',s.answered_count,
    'question_count',s.question_count
  ) order by s.subject_order),'[]'::jsonb)
  from (
    select q.subject_code,
      min(array_position(c.subject_codes,q.subject_code)) as subject_order,
      coalesce(sum(case when a.id is not null and public.edu_challenge_answer_is_correct(q.id,p_student_id) then q.marks else 0 end),0)::numeric as earned_marks,
      coalesce(sum(q.marks),0)::numeric as possible_marks,
      count(*) filter(where a.id is not null)::integer as answered_count,
      count(*)::integer as question_count
    from public.edu_challenge_questions q
    join public.edu_challenges c on c.id=q.challenge_id
    left join public.edu_challenge_answers a on a.challenge_question_id=q.id and a.student_id=p_student_id
    where q.challenge_id=p_challenge_id and (
      q.assignment_side='both'
      or (q.assignment_side='creator' and c.creator_id=p_student_id)
      or (q.assignment_side='opponent' and c.opponent_id=p_student_id)
    )
    group by q.subject_code
  ) s
  left join public.edu_subjects sub on sub.code=s.subject_code;
$$;
revoke all on function public.edu_challenge_score_breakdown(uuid,uuid) from public,anon,authenticated;

-- ---------------------------------------------------------------------------
-- 5. Current state RPC. A turn-based student receives only the single current
-- question when it is their turn; waiting students receive no question payload.
-- ---------------------------------------------------------------------------
create or replace function public.edu_challenge_current(p_password text)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
  v_turn public.edu_challenge_turn_state%rowtype;
  v_id uuid;
  v_questions jsonb:='[]'::jsonb;
  v_opponent_name text;
  v_my_score numeric:=0;
  v_opponent_score numeric:=0;
  v_my_question_count integer:=0;
  v_opponent_question_count integer:=0;
  v_my_answered_count integer:=0;
  v_opponent_answered_count integer:=0;
  v_my_marks numeric:=0;
  v_opponent_marks numeric:=0;
  v_my_possible_marks numeric:=0;
  v_opponent_possible_marks numeric:=0;
  v_my_subject_scores jsonb:='[]'::jsonb;
  v_opponent_subject_scores jsonb:='[]'::jsonb;
  v_reward jsonb;
  v_rating jsonb;
  v_turn_state jsonb;
  v_feedback jsonb;
  v_my_submitted boolean:=false;
  v_other uuid;
  v_question record;
begin
  update public.edu_challenges set status='expired',completed_at=now()
    where status='waiting' and expires_at<=now() and creator_id=v_user;
  select id into v_id from public.edu_challenges
    where creator_id=v_user or opponent_id=v_user order by created_at desc limit 1;
  if v_id is null then return jsonb_build_object('active',false,'server_now',clock_timestamp()); end if;
  perform public.edu_challenge_process_turn_timeout(v_id);
  select * into v_c from public.edu_challenges where id=v_id;
  if not found then return jsonb_build_object('active',false,'server_now',clock_timestamp()); end if;
  if v_c.status='active' and v_c.ends_at is not null and v_c.ends_at<=clock_timestamp() then
    perform public.edu_challenge_finalize(v_c.id,'time_up');
    select * into v_c from public.edu_challenges where id=v_id;
  end if;
  if v_c.status='active' and v_c.competition_format in ('same','half') then
    perform public.edu_challenge_initialize_turn_state(v_c.id);
    select * into v_turn from public.edu_challenge_turn_state where challenge_id=v_c.id;
  end if;

  if v_c.opponent_id is not null then
    v_other:=case when v_user=v_c.creator_id then v_c.opponent_id else v_c.creator_id end;
    select coalesce(display_name,username,'EDU-AFRIKA Student') into v_opponent_name
    from public.profiles where id=v_other;
  end if;
  v_my_submitted:=case when v_user=v_c.creator_id then v_c.creator_submitted_at is not null else v_c.opponent_submitted_at is not null end;

  select count(*)::integer into v_my_question_count from public.edu_challenge_questions q
  where q.challenge_id=v_c.id and (q.assignment_side='both'
    or (q.assignment_side='creator' and v_c.creator_id=v_user)
    or (q.assignment_side='opponent' and v_c.opponent_id=v_user));
  select count(*)::integer into v_opponent_question_count from public.edu_challenge_questions q
  where q.challenge_id=v_c.id and (q.assignment_side='both'
    or (q.assignment_side='creator' and v_c.creator_id=v_other)
    or (q.assignment_side='opponent' and v_c.opponent_id=v_other));

  if v_c.status='active' then
    if v_c.competition_format in ('same','half') then
      if v_turn.current_student_id=v_user and v_turn.current_question_id is not null then
        select jsonb_build_array(jsonb_build_object(
          'id',q.id,'order',case when v_c.competition_format='same' then q.question_order else (
            select count(*)::integer from public.edu_challenge_questions own_q
            where own_q.challenge_id=v_c.id and own_q.question_order<=q.question_order
              and (own_q.assignment_side='both'
                or (own_q.assignment_side='creator' and v_c.creator_id=v_user)
                or (own_q.assignment_side='opponent' and v_c.opponent_id=v_user))
          ) end,'question',q.question_text,
          'subject_code',q.subject_code,'question_type',q.question_type,
          'options',q.options,'marks',q.marks,'answer',''
        )) into v_questions
        from public.edu_challenge_questions q where q.id=v_turn.current_question_id;
      end if;
    else
      -- Preserve the old independent-answer interface for matches created before
      -- this migration; the frontend retains its legacy rendering branch.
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
    end if;
    select score into v_my_score from public.edu_challenge_calculate_score(v_c.id,v_user);
    select score into v_opponent_score from public.edu_challenge_calculate_score(v_c.id,v_other);
  elsif v_c.status in ('completed','forfeited') then
    select score into v_my_score from public.edu_challenge_calculate_score(v_c.id,v_user);
    select score into v_opponent_score from public.edu_challenge_calculate_score(v_c.id,v_other);
  end if;

  if v_c.opponent_id is not null then
    select coalesce(sum(case when a.id is not null and public.edu_challenge_answer_is_correct(q.id,v_user) then q.marks else 0 end),0),
           coalesce(sum(q.marks),0)
      into v_my_marks,v_my_possible_marks
    from public.edu_challenge_questions q
    left join public.edu_challenge_answers a on a.challenge_question_id=q.id and a.student_id=v_user
    where q.challenge_id=v_c.id and (q.assignment_side='both'
      or (q.assignment_side='creator' and v_c.creator_id=v_user)
      or (q.assignment_side='opponent' and v_c.opponent_id=v_user));
    select coalesce(sum(case when a.id is not null and public.edu_challenge_answer_is_correct(q.id,v_other) then q.marks else 0 end),0),
           coalesce(sum(q.marks),0)
      into v_opponent_marks,v_opponent_possible_marks
    from public.edu_challenge_questions q
    left join public.edu_challenge_answers a on a.challenge_question_id=q.id and a.student_id=v_other
    where q.challenge_id=v_c.id and (q.assignment_side='both'
      or (q.assignment_side='creator' and v_c.creator_id=v_other)
      or (q.assignment_side='opponent' and v_c.opponent_id=v_other));
    select count(*)::integer into v_my_answered_count from public.edu_challenge_answers a
      where a.challenge_id=v_c.id and a.student_id=v_user;
    select count(*)::integer into v_opponent_answered_count from public.edu_challenge_answers a
      where a.challenge_id=v_c.id and a.student_id=v_other;
    v_my_subject_scores:=public.edu_challenge_score_breakdown(v_c.id,v_user);
    v_opponent_subject_scores:=public.edu_challenge_score_breakdown(v_c.id,v_other);
  end if;

  if v_c.status='active' and v_c.competition_format in ('same','half') then
    v_feedback:=null;
    if v_turn.last_feedback is not null then
      if v_c.competition_format='same' then
        v_feedback:=v_turn.last_feedback||jsonb_build_object(
          'my_correct',case when v_user=v_c.creator_id then v_turn.last_feedback->'creator_correct' else v_turn.last_feedback->'opponent_correct' end
        );
      elsif v_turn.last_feedback->>'student_id'=v_user::text then
        v_feedback:=v_turn.last_feedback||jsonb_build_object('my_correct',v_turn.last_feedback->'my_correct');
      end if;
    end if;
    v_turn_state:=jsonb_build_object(
      'current_question_id',v_turn.current_question_id,
      'current_question_order',v_turn.current_question_order,
      'current_student_id',v_turn.current_student_id,
      'is_my_turn',v_turn.current_student_id=v_user,
      'turn_number',v_turn.turn_number,
      'turn_deadline',v_turn.turn_deadline,
      'question_started_at',v_turn.question_started_at,
      'turn_timeout_seconds',v_c.turn_timeout_seconds,
      'my_completed_count',v_my_answered_count,
      'opponent_completed_count',v_opponent_answered_count,
      'my_question_count',v_my_question_count,
      'opponent_question_count',v_opponent_question_count,
      'last_feedback',v_feedback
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
    'competition_format',v_c.competition_format,'mark_mode',v_c.mark_mode,
    'default_question_marks',v_c.default_question_marks,'turn_timeout_seconds',v_c.turn_timeout_seconds,
    'starting_player_id',v_c.starting_player_id,
    'creator_id',v_c.creator_id,'opponent_id',v_c.opponent_id,'is_creator',v_user=v_c.creator_id,
    'opponent_name',coalesce(v_opponent_name,'Waiting for opponent'),'created_at',v_c.created_at,
    'expires_at',v_c.expires_at,'started_at',v_c.started_at,'ends_at',v_c.ends_at,
    'is_me_submitted',v_my_submitted,'creator_submitted',v_c.creator_submitted_at is not null,
    'opponent_submitted',v_c.opponent_submitted_at is not null,
    'my_score',v_my_score,'opponent_score',case when v_c.status in ('completed','forfeited') then v_opponent_score else v_opponent_score end,
    'my_marks',v_my_marks,'my_possible_marks',v_my_possible_marks,
    'opponent_marks',v_opponent_marks,'opponent_possible_marks',v_opponent_possible_marks,
    'my_subject_scores',v_my_subject_scores,'opponent_subject_scores',v_opponent_subject_scores,
    'my_answered_count',v_my_answered_count,'opponent_answered_count',v_opponent_answered_count,
    'winner_id',v_c.winner_id,'loser_id',v_c.loser_id,'forfeit_by',v_c.forfeit_by,
    'i_won',v_c.winner_id=v_user,'is_draw',v_c.result_kind='draw',
    'questions',v_questions,'turn_state',v_turn_state,'reward',v_reward,'rating',v_rating
  ));
end;
$$;
revoke all on function public.edu_challenge_current(text) from public,anon;
grant execute on function public.edu_challenge_current(text) to authenticated;

-- Old answer and submit RPCs remain available for legacy matches only. This
-- prevents a modified browser from bypassing the secure turn engine.
create or replace function public.edu_challenge_save_answer(
  p_password text,p_challenge_id uuid,p_question_id uuid,p_answer text
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
  v_side text;
begin
  select * into v_c from public.edu_challenges where id=p_challenge_id for update;
  if not found or v_c.status<>'active' then raise exception 'This challenge is no longer active.'; end if;
  if v_c.competition_format in ('same','half') then
    raise exception 'This competition uses turn-by-turn answers. Submit only when it is your turn.';
  end if;
  if v_user<>v_c.creator_id and (v_c.opponent_id is null or v_user<>v_c.opponent_id) then raise exception 'You are not a participant in this challenge.'; end if;
  if v_c.ends_at<=now() then raise exception 'The challenge countdown has ended. Refresh the result to see the final score.'; end if;
  if (v_user=v_c.creator_id and v_c.creator_submitted_at is not null) or (v_user=v_c.opponent_id and v_c.opponent_submitted_at is not null) then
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

create or replace function public.edu_challenge_submit(p_password text,p_challenge_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
begin
  select * into v_c from public.edu_challenges where id=p_challenge_id for update;
  if not found then raise exception 'Challenge not found.'; end if;
  if v_c.competition_format in ('same','half') then
    raise exception 'Turn-based competitions complete automatically after every question has been answered.';
  end if;
  if v_user<>v_c.creator_id and (v_c.opponent_id is null or v_user<>v_c.opponent_id) then raise exception 'You are not a participant in this challenge.'; end if;
  if v_c.status='waiting' then raise exception 'The challenge has not started. Wait for your opponent to accept the code.'; end if;
  if v_c.status='active' and v_c.ends_at<=now() then perform public.edu_challenge_finalize(v_c.id,'time_up');
  elsif v_c.status='active' then
    if v_user=v_c.creator_id then update public.edu_challenges set creator_submitted_at=coalesce(creator_submitted_at,now()) where id=v_c.id returning * into v_c;
    else update public.edu_challenges set opponent_submitted_at=coalesce(opponent_submitted_at,now()) where id=v_c.id returning * into v_c; end if;
    if v_c.creator_submitted_at is not null and v_c.opponent_submitted_at is not null then perform public.edu_challenge_finalize(v_c.id,'score'); end if;
  end if;
  return public.edu_challenge_current(p_password);
end;
$$;
revoke all on function public.edu_challenge_submit(text,uuid) from public,anon;
grant execute on function public.edu_challenge_submit(text,uuid) to authenticated;

-- Optional Realtime wake-up signals. Only a challenge id and refresh hint are
-- broadcast; question text, answer content and answer keys are never broadcast.
-- If Supabase Realtime is unavailable, the browser falls back to 1.6-second polling.
create or replace function public.edu_challenge_emit_turn_update()
returns trigger language plpgsql security definer set search_path=public as $$
declare
  v_challenge_id uuid;
  v_payload jsonb;
begin
  if tg_table_name='edu_challenges' then
    if tg_op='DELETE' then v_challenge_id:=old.id; else v_challenge_id:=new.id; end if;
  else
    if tg_op='DELETE' then v_challenge_id:=old.challenge_id; else v_challenge_id:=new.challenge_id; end if;
  end if;
  if v_challenge_id is not null
     and to_regprocedure('realtime.send(jsonb,text,text,boolean)') is not null then
    v_payload:=jsonb_build_object('challenge_id',v_challenge_id,'refresh_only',true);
    execute 'select realtime.send($1,$2,$3,$4)'
      using v_payload,'turn_update','edu-challenge:'||v_challenge_id::text,false;
  end if;
  if tg_op='DELETE' then return old; else return new; end if;
end;
$$;
revoke all on function public.edu_challenge_emit_turn_update() from public,anon,authenticated;
drop trigger if exists edu_challenge_turn_state_realtime on public.edu_challenge_turn_state;
create trigger edu_challenge_turn_state_realtime
after insert or update on public.edu_challenge_turn_state
for each row execute function public.edu_challenge_emit_turn_update();
drop trigger if exists edu_challenge_status_realtime on public.edu_challenges;
create trigger edu_challenge_status_realtime
after update of status,creator_submitted_at,opponent_submitted_at on public.edu_challenges
for each row when (old.status is distinct from new.status
  or old.creator_submitted_at is distinct from new.creator_submitted_at
  or old.opponent_submitted_at is distinct from new.opponent_submitted_at)
execute function public.edu_challenge_emit_turn_update();



-- ---------------------------------------------------------------------------
-- 6. Recent competition history with raw marks and subject-level breakdowns.
-- Challenge snapshots/answers/rewards remain the durable source of record.
-- This RPC exposes only the requesting student's own completed match summaries.
-- ---------------------------------------------------------------------------
create or replace function public.edu_challenge_history(
  p_password text,
  p_limit integer default 10
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_rows jsonb;
begin
  select coalesce(jsonb_agg(x.item order by x.finished_at desc),'[]'::jsonb)
    into v_rows
  from (
    select
      coalesce(c.completed_at,c.created_at) as finished_at,
      jsonb_build_object(
        'challenge_id',c.id,
        'exam_code',c.exam_code,
        'exam_name',coalesce(e.name,c.exam_code),
        'opponent_name',case
          when op.id is null then 'EDU-AFRIKA Student'
          when op.id=v_user or op.profile_visibility='public'
            or (op.profile_visibility='friends' and exists(select 1 from public.friendships f where
              (f.user_a=v_user and f.user_b=op.id) or (f.user_a=op.id and f.user_b=v_user)))
            then coalesce(op.display_name,op.username,'EDU-AFRIKA Student')
          else 'Private student' end,
        'completed_at',coalesce(c.completed_at,c.created_at),
        'result_kind',c.result_kind,
        'winner_id',c.winner_id,
        'did_win',c.winner_id=v_user,
        'is_draw',c.result_kind='draw',
        'competition_format',c.competition_format,
        'my_marks',my_result.earned_marks,
        'my_possible_marks',my_result.possible_marks,
        'my_percentage',case when my_result.possible_marks>0 then round(100*my_result.earned_marks/my_result.possible_marks,2) else 0 end,
        'opponent_marks',opponent_result.earned_marks,
        'opponent_possible_marks',opponent_result.possible_marks,
        'opponent_percentage',case when opponent_result.possible_marks>0 then round(100*opponent_result.earned_marks/opponent_result.possible_marks,2) else 0 end,
        'my_subject_scores',public.edu_challenge_score_breakdown(c.id,v_user),
        'opponent_subject_scores',public.edu_challenge_score_breakdown(c.id,
          case when c.creator_id=v_user then c.opponent_id else c.creator_id end)
      ) as item
    from public.edu_challenges c
    left join public.profiles op on op.id=case when c.creator_id=v_user then c.opponent_id else c.creator_id end
    left join public.edu_exam_types e on e.code=c.exam_code
    cross join lateral (
      select
        coalesce(sum(case when a.id is not null and public.edu_challenge_answer_is_correct(q.id,v_user) then q.marks else 0 end),0)::numeric as earned_marks,
        coalesce(sum(q.marks),0)::numeric as possible_marks
      from public.edu_challenge_questions q
      left join public.edu_challenge_answers a on a.challenge_question_id=q.id and a.student_id=v_user
      where q.challenge_id=c.id and (q.assignment_side='both'
        or (q.assignment_side='creator' and c.creator_id=v_user)
        or (q.assignment_side='opponent' and c.opponent_id=v_user))
    ) my_result
    cross join lateral (
      select
        coalesce(sum(case when a.id is not null and public.edu_challenge_answer_is_correct(q.id,
          case when c.creator_id=v_user then c.opponent_id else c.creator_id end) then q.marks else 0 end),0)::numeric as earned_marks,
        coalesce(sum(q.marks),0)::numeric as possible_marks
      from public.edu_challenge_questions q
      left join public.edu_challenge_answers a on a.challenge_question_id=q.id
        and a.student_id=case when c.creator_id=v_user then c.opponent_id else c.creator_id end
      where q.challenge_id=c.id and (q.assignment_side='both'
        or (q.assignment_side='creator' and c.creator_id=case when c.creator_id=v_user then c.opponent_id else c.creator_id end)
        or (q.assignment_side='opponent' and c.opponent_id=case when c.creator_id=v_user then c.opponent_id else c.creator_id end))
    ) opponent_result
    where (c.creator_id=v_user or c.opponent_id=v_user)
      and c.status in ('completed','forfeited')
    order by coalesce(c.completed_at,c.created_at) desc
    limit least(greatest(coalesce(p_limit,10),1),20)
  ) x;
  return v_rows;
end;
$$;
revoke all on function public.edu_challenge_history(text,integer) from public,anon;
grant execute on function public.edu_challenge_history(text,integer) to authenticated;

comment on table public.edu_challenge_turn_state is 'Private server-authoritative turn and per-question timeout state for EDU-AFRIKA competitions.';
comment on column public.edu_challenges.competition_format is 'legacy preserves pre-upgrade challenges; same gives both students the same ordered paper; half assigns disjoint balanced halves.';
comment on column public.edu_challenges.turn_timeout_seconds is 'Server-authoritative answering time allowed for each student turn.';

commit;

notify pgrst, 'reload schema';
