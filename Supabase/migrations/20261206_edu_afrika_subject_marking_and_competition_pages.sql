-- EDU-AFRIKA subject-based competition marking and dedicated competition entry pages.
-- Apply AFTER 20261206_edu_afrika_turn_based_competition.sql and the invitation/acceptance migrations.
-- The replacement configure RPC repairs the previous unsupported JSON object-size check.

begin;

alter table public.edu_challenges
  add column if not exists subject_mark_values jsonb;

alter table public.edu_challenges
  drop constraint if exists edu_challenges_mark_mode_check;
alter table public.edu_challenges
  add constraint edu_challenges_mark_mode_check
  check (mark_mode in ('bank','uniform','custom','subject'));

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
  v_mark_key_count integer;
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
    -- Count the keys using PostgreSQL's supported jsonb_object_keys() set-returning function.
    select count(*)::integer into v_mark_key_count
    from jsonb_object_keys(p_question_marks) as mark_key;
    if v_mark_key_count<>v_count then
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


-- Set one 1-5 marks-per-question value for each selected subject. The values are
-- applied to the question snapshots for this challenge only; the bank is untouched.
create or replace function public.edu_challenge_configure_subject_marks(
  p_password text,
  p_challenge_id uuid,
  p_competition_format text,
  p_subject_marks jsonb,
  p_turn_timeout_seconds integer default 60
)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_c public.edu_challenges%rowtype;
  v_subject_count integer;
  v_mark_key_count integer;
  v_bad integer;
  v_config jsonb;
begin
  select * into v_c
  from public.edu_challenges
  where id=p_challenge_id and creator_id=v_user and status='waiting'
  for update;
  if not found then raise exception 'This challenge can no longer be configured.'; end if;
  if exists(select 1 from public.edu_challenge_invites i where i.challenge_id=v_c.id) then
    raise exception 'Competition settings are locked because the invitation has already been sent.';
  end if;
  if p_subject_marks is null or jsonb_typeof(p_subject_marks)<>'object' then
    raise exception 'Set a mark value for every selected subject.';
  end if;

  select count(distinct q.subject_code)::integer into v_subject_count
  from public.edu_challenge_questions q where q.challenge_id=v_c.id;
  select count(*)::integer into v_mark_key_count
  from jsonb_each_text(p_subject_marks);
  if v_subject_count<1 or v_mark_key_count<>v_subject_count then
    raise exception 'Set exactly one mark value for every selected subject.';
  end if;

  select count(*)::integer into v_bad
  from jsonb_each_text(p_subject_marks) as supplied(subject_code,mark_value)
  where coalesce(supplied.mark_value,'') !~ '^[1-5]$'
     or not exists(
       select 1 from public.edu_challenge_questions q
       where q.challenge_id=v_c.id and q.subject_code=supplied.subject_code
     );
  if v_bad>0 then raise exception 'Every subject must be assigned between 1 and 5 marks per question.'; end if;

  if exists(
    select 1 from (
      select distinct q.subject_code
      from public.edu_challenge_questions q where q.challenge_id=v_c.id
    ) paper_subjects
    where not (p_subject_marks ? paper_subjects.subject_code)
  ) then
    raise exception 'A mark value is missing for one or more selected subjects.';
  end if;

  update public.edu_challenge_questions q
     set marks=(p_subject_marks->>q.subject_code)::numeric
   where q.challenge_id=v_c.id;

  -- Reuse the hardened existing preparation path for paper order, paper format,
  -- turn timeout and half-paper balance. Bank mode means no per-question map is parsed.
  v_config:=public.edu_challenge_configure(
    p_password,
    p_challenge_id,
    p_competition_format,
    'bank',
    1,
    '{}'::jsonb,
    p_turn_timeout_seconds
  );

  update public.edu_challenges
     set mark_mode='subject',
         subject_mark_values=p_subject_marks,
         default_question_marks=null
   where id=v_c.id;

  return coalesce(v_config,'{}'::jsonb) || jsonb_build_object(
    'mark_mode','subject',
    'subject_mark_values',p_subject_marks,
    'subject_count',v_subject_count
  );
end;
$$;
revoke all on function public.edu_challenge_configure_subject_marks(text,uuid,text,jsonb,integer) from public,anon;
grant execute on function public.edu_challenge_configure_subject_marks(text,uuid,text,jsonb,integer) to authenticated;

notify pgrst, 'reload schema';
commit;
