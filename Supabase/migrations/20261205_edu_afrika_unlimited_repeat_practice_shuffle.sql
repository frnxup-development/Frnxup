-- EDU-AFRIKA: unlimited repeat practice, randomized paper/options and study-mode support.
-- Apply AFTER the EDU-AFRIKA question pipeline, direct-publish, secure-session and
-- question-pool-routing migrations. Preserves all source questions and historical attempts.
-- Repeated attempts reuse the approved published bank; they do not create unreviewed AI rows.
-- Each new attempt is a separate ledger event. Different learners may receive the same
-- question, and one learner may receive it again; a single attempt still avoids duplicates.

begin;

drop index if exists public.edu_exam_attempts_unique_student_paper_idx;
drop index if exists public.edu_exam_attempts_unique_paper_idx;
drop index if exists public.edu_question_delivery_fingerprint_once_idx;
create index if not exists edu_question_deliveries_fingerprint_history_idx
  on public.edu_question_deliveries(question_fingerprint,delivered_at desc);
create index if not exists edu_exam_attempts_student_exam_paper_history_idx
  on public.edu_exam_attempts(student_id,exam_code,question_set_hash) where question_set_hash is not null;

drop function if exists public.edu_start_exam(text,text,text[],text[],integer,boolean,uuid,text,text);

create or replace function public.edu_start_exam(
  p_password text,
  p_exam_code text,
  p_subject_codes text[],
  p_types text[],
  p_question_count integer,
  p_question_timer_enabled boolean,
  p_programme_id uuid,
  p_exam_mode text,
  p_topic_code text,
  p_repeat_practice boolean default false
)
returns jsonb
language plpgsql security definer set search_path=public,auth,extensions as $$
declare
  v_user uuid:=auth.uid();
  v_exam public.edu_exam_types%rowtype;
  v_programme public.edu_exam_programmes%rowtype;
  v_group jsonb;
  v_group_subjects text[];
  v_seen_group_subjects text[]:='{}';
  v_group_min integer;
  v_group_max integer;
  v_group_count integer;
  v_total_min integer;
  v_total_max integer;
  v_subject text;
  v_subject_count integer;
  v_requested integer;
  v_original_requested integer;
  v_available integer:=0;
  v_allocation_target integer;
  v_format text;
  v_duration integer;
  v_per integer;
  v_remainder integer;
  v_position integer:=0;
  v_subject_target integer;
  v_easy_target integer;
  v_medium_target integer;
  v_hard_target integer;
  v_easy_pct numeric:=30;
  v_medium_pct numeric:=50;
  v_hard_pct numeric:=20;
  v_weight numeric:=0;
  v_weight_total numeric:=0;
  v_q record;
  v_inserted integer;
  v_attempt uuid;
  v_total numeric(9,2);
  v_questions jsonb;
  v_question_set_hash text;
  v_seed text:=gen_random_uuid()::text;
  v_reused integer:=0;
  v_allocation_note text:='Questions are selected from the approved student-eligible question bank and shuffled for this attempt.';
  v_recent_count integer;
  v_shuffled_options jsonb;
  v_shuffled_correct text;
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not public.edu_student_credential_valid(v_user,p_password) then
    raise exception 'Your EDU-AFRIKA session is no longer valid. Sign in again to continue.';
  end if;

  select * into v_exam from public.edu_exam_types where code=upper(p_exam_code) and is_active;
  if not found then raise exception 'This examination is not currently available.'; end if;
  -- Previously delivered questions remain eligible for unlimited repeat practice.
  if p_subject_codes is null or cardinality(p_subject_codes)<1 or cardinality(p_subject_codes)>12 then raise exception 'Select the required subjects for this examination (maximum 12).'; end if;
  if cardinality(p_subject_codes)<>(select count(distinct x) from unnest(p_subject_codes) x) then raise exception 'A subject has been selected more than once.'; end if;
  if p_types is null or cardinality(p_types)<1 or not (p_types <@ array['mcq','fill_gap']::text[]) then raise exception 'Choose multiple-choice, fill-in-the-gap or both question types.'; end if;
  if cardinality(p_types)<>(select count(distinct x) from unnest(p_types) x) then raise exception 'A question format has been selected more than once.'; end if;
  if coalesce(p_exam_mode,'practice') not in ('practice','timed','mock','revision','challenge') then raise exception 'Choose a valid examination mode.'; end if;
  if coalesce(p_exam_mode,'practice')='revision' and nullif(btrim(p_topic_code),'') is null then raise exception 'Choose a topic for Revision Mode.'; end if;
  if nullif(btrim(p_topic_code),'') is not null and coalesce(p_exam_mode,'practice')<>'revision' then raise exception 'A topic filter can only be used in Revision Mode.'; end if;
  if exists(select 1 from unnest(p_subject_codes) as u(code) where not exists(select 1 from public.edu_subjects s where s.code=u.code and s.is_active)) then raise exception 'One or more selected subjects are unavailable.'; end if;

  if (v_exam.requires_course_selection or exists(select 1 from public.edu_exam_programmes where exam_code=upper(p_exam_code) and is_active and is_verified)) and p_programme_id is null then
    raise exception 'Choose an approved course, stream, trade or subject combination before starting this examination.';
  end if;
  if p_programme_id is not null then
    select * into v_programme from public.edu_exam_programmes
      where id=p_programme_id and exam_code=upper(p_exam_code) and is_active and is_verified;
    if not found then raise exception 'This course / subject combination is not currently approved.'; end if;
    if not (v_programme.required_subject_codes <@ p_subject_codes) then raise exception 'Your selection is missing one or more required subjects for this course combination.'; end if;
    if not (p_subject_codes <@ v_programme.allowed_subject_codes) then raise exception 'One or more selected subjects are outside this course combination.'; end if;
    v_total_min:=coalesce(nullif(v_programme.selection_rules->>'total_min','')::integer,v_programme.min_subject_count);
    v_total_max:=coalesce(nullif(v_programme.selection_rules->>'total_max','')::integer,v_programme.max_subject_count);
    if cardinality(p_subject_codes)<v_total_min or cardinality(p_subject_codes)>v_total_max then
      raise exception 'Select between % and % subjects for this combination.',v_total_min,v_total_max;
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
        select count(*) into v_group_count from unnest(p_subject_codes) selected(code) where selected.code=any(v_group_subjects);
        if v_group_count<v_group_min or v_group_count>v_group_max then
          raise exception 'For %, select between % and % subjects. You currently selected %.',coalesce(v_group->>'label','this subject group'),v_group_min,v_group_max,v_group_count;
        end if;
        if cardinality(v_group_subjects)<>(select count(distinct code) from unnest(v_group_subjects) as g(code)) then
          raise exception 'A subject appears more than once inside a subject group. Ask an administrator to correct it.';
        end if;
        v_seen_group_subjects:=v_seen_group_subjects||v_group_subjects;
      end loop;
      if cardinality(v_seen_group_subjects)>0 and cardinality(v_seen_group_subjects)<>cardinality(v_programme.allowed_subject_codes) then
        raise exception 'Every allowed subject must belong to exactly one configured subject group. Ask an administrator to correct the combination.';
      end if;
    end if;
  end if;

  v_requested:=greatest(cardinality(p_subject_codes),least(coalesce(p_question_count,v_exam.default_question_count),400));
  v_original_requested:=v_requested;
  v_subject_count:=cardinality(p_subject_codes);
  if exists(select 1 from public.edu_exam_attempts where student_id=v_user and status='in_progress') then
    raise exception 'You already have an unfinished examination. Resume or submit it before starting another test.';
  end if;
  foreach v_subject in array p_subject_codes loop
    if not exists(select 1 from public.edu_questions q where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
        and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
        and public.edu_question_student_eligible(q.id) and q.subject_code=v_subject and q.question_type=any(p_types)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))) then
      raise exception 'No approved published questions are available for subject % in this examination yet.',v_subject;
    end if;
  end loop;

  -- Count the exact deduplicated, published pool for this student's exam/subject/
  -- programme/format/topic selection. A requested paper is automatically reduced
  -- to the available pool size instead of failing when fewer questions are published.
  select count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text))::integer
    into v_available
  from public.edu_questions q
  where q.is_active and q.review_status='published'
    and upper(p_exam_code)=any(q.exam_codes)
    and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
    and public.edu_question_student_eligible(q.id)
    and q.subject_code=any(p_subject_codes)
    and q.question_type=any(p_types)
    and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
    and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code));

  if v_available<v_subject_count then
    raise exception 'Only % distinct eligible question(s) exist across the selected subjects. Each selected subject needs at least one distinct published question.',v_available;
  end if;
  if v_available<v_requested then
    v_requested:=v_available;
  end if;

  -- Serialize allocation per student only. Different students may receive the same
  -- approved question; past deliveries never prevent another practice attempt.
  perform pg_advisory_xact_lock(hashtextextended('EDU-AFRIKA|STUDENT-QUESTION-POOL:'||v_user::text,0));

  v_duration:=case when coalesce(p_question_timer_enabled,true)
    then greatest(v_exam.duration_minutes,least(480,ceil(v_requested*0.5)::integer+10)) else 480 end;
  begin
    insert into public.edu_exam_attempts(
      student_id,exam_code,subject_codes,requested_question_count,duration_minutes,
      question_timer_enabled,question_timer_seconds,programme_id,programme_name_snapshot,exam_mode,revision_topic_code,status)
    values(v_user,upper(p_exam_code),p_subject_codes,v_requested,v_duration,
      coalesce(p_question_timer_enabled,true),30,p_programme_id,coalesce(v_programme.programme_name,''),coalesce(p_exam_mode,'practice'),coalesce(nullif(btrim(p_topic_code),''),''),'in_progress')
    returning id into v_attempt;
  exception when unique_violation then
    raise exception 'You already have an unfinished examination. Resume or submit it before starting another test.';
  end;

  -- When both formats are selected, reserve one question each from both formats.
  -- Fresh-to-this-student content is preferred; a permitted repeat is used only when
  -- this student has exhausted the fresh pool for a format; repeats are unlimited.
  v_allocation_target:=v_requested;
  if 'mcq'=any(p_types) and 'fill_gap'=any(p_types) and v_requested>=2 then
    foreach v_format in array array['mcq','fill_gap']::text[] loop
      select q.* into v_q
      from public.edu_questions q
      where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
        and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
        and public.edu_question_student_eligible(q.id)
        and q.subject_code=any(p_subject_codes) and q.question_type=v_format
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
        and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
        and (coalesce(p_repeat_practice,false) or not exists(select 1 from public.edu_question_deliveries d where d.student_id=v_user and d.exam_code=upper(p_exam_code) and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
      order by case when coalesce(p_repeat_practice,false) and exists(select 1 from public.edu_question_deliveries d where d.student_id=v_user and d.exam_code=upper(p_exam_code) and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)) then 0 else 1 end, md5(q.id::text||v_seed)
      limit 1;
      if not found then
        select q.* into v_q
        from public.edu_questions q
        where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
          and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
          and public.edu_question_student_eligible(q.id)
          and q.subject_code=any(p_subject_codes) and q.question_type=v_format
          and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
          and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
          and (select count(*) from public.edu_question_deliveries d where d.student_id=v_user and d.exam_code=upper(p_exam_code) and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)) > 0
          
          and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by md5(q.id::text||v_seed)
        limit 1;
      end if;
      if not found then
        raise exception 'Both question formats were selected, but no eligible % question exists for this examination and subject selection.',v_format;
      end if;
      insert into public.edu_attempt_items(attempt_id,question_id,question_order,question_text,question_fingerprint,subject_code,topic_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
      values(v_attempt,v_q.id,(select count(*)+1 from public.edu_attempt_items where attempt_id=v_attempt),v_q.question_text,v_q.duplicate_hash,v_q.subject_code,v_q.topic_code,v_q.question_type,v_q.options,v_q.correct_answer,v_q.accepted_answers,v_q.explanation,v_q.marks);
      v_allocation_target:=v_allocation_target-1;
    end loop;
  end if;

  v_per:=v_allocation_target / v_subject_count;
  v_remainder:=v_allocation_target % v_subject_count;
  select coalesce(sum(coalesce(w.subject_share_percent,0)),0) into v_weight_total
  from unnest(p_subject_codes) as selected(code)
  left join lateral (
    select b.subject_share_percent
    from public.edu_exam_blueprints b
    where b.exam_code=upper(p_exam_code) and b.subject_code=selected.code
      and ((p_programme_id is not null and b.programme_id=p_programme_id) or b.programme_id is null)
    order by (b.programme_id is not null) desc
    limit 1
  ) w on true;
  foreach v_subject in array p_subject_codes loop
    v_position:=v_position+1;
    if v_weight_total>0 then
      select coalesce(subject_share_percent,0) into v_weight
        from public.edu_exam_blueprints
        where exam_code=upper(p_exam_code) and subject_code=v_subject
          and (programme_id=p_programme_id or programme_id is null)
        order by (programme_id is not null) desc limit 1;
      v_subject_target:=floor(v_allocation_target*coalesce(v_weight,0)/v_weight_total)::integer;
    else
      v_subject_target:=v_per + case when v_position<=v_remainder then 1 else 0 end;
    end if;
    select easy_percent,medium_percent,hard_percent into v_easy_pct,v_medium_pct,v_hard_pct
      from public.edu_exam_blueprints
      where exam_code=upper(p_exam_code) and subject_code=v_subject
        and (programme_id=p_programme_id or programme_id is null)
      order by (programme_id is not null) desc limit 1;
    v_easy_pct:=coalesce(v_easy_pct,30); v_medium_pct:=coalesce(v_medium_pct,50); v_hard_pct:=coalesce(v_hard_pct,20);
    if coalesce(p_exam_mode,'practice')='challenge' then v_easy_pct:=10; v_medium_pct:=25; v_hard_pct:=65; end if;
    v_easy_target:=floor(v_subject_target*v_easy_pct/100)::integer;
    v_medium_target:=floor(v_subject_target*v_medium_pct/100)::integer;
    v_hard_target:=greatest(0,v_subject_target-v_easy_target-v_medium_target);

    for v_q in
      select candidate.*
      from (
        select distinct on (q.duplicate_hash) q.*
        from public.edu_questions q
        where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
        and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
        and public.edu_question_student_eligible(q.id)
        and q.subject_code=v_subject and q.question_type=any(p_types) and q.difficulty='easy'
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
        and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
        and (coalesce(p_repeat_practice,false) or not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id)))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by case when coalesce(p_repeat_practice,false) and exists(
        select 1 from public.edu_question_deliveries used
        where used.student_id=v_user and used.exam_code=upper(p_exam_code)
          and (used.question_fingerprint=candidate.duplicate_hash or used.question_id=candidate.id)
      ) then 0 else 1 end, md5(candidate.id::text||v_seed)
      limit v_easy_target
    loop
      insert into public.edu_attempt_items(attempt_id,question_id,question_order,question_text,question_fingerprint,subject_code,topic_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
      values(v_attempt,v_q.id,(select count(*)+1 from public.edu_attempt_items where attempt_id=v_attempt),v_q.question_text,v_q.duplicate_hash,v_q.subject_code,v_q.topic_code,v_q.question_type,v_q.options,v_q.correct_answer,v_q.accepted_answers,v_q.explanation,v_q.marks);
    end loop;

    for v_q in
      select candidate.*
      from (
        select distinct on (q.duplicate_hash) q.*
        from public.edu_questions q
        where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
        and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
        and public.edu_question_student_eligible(q.id)
        and q.subject_code=v_subject and q.question_type=any(p_types) and q.difficulty='medium'
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
        and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
        and (coalesce(p_repeat_practice,false) or not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id)))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by case when coalesce(p_repeat_practice,false) and exists(
        select 1 from public.edu_question_deliveries used
        where used.student_id=v_user and used.exam_code=upper(p_exam_code)
          and (used.question_fingerprint=candidate.duplicate_hash or used.question_id=candidate.id)
      ) then 0 else 1 end, md5(candidate.id::text||v_seed)
      limit v_medium_target
    loop
      insert into public.edu_attempt_items(attempt_id,question_id,question_order,question_text,question_fingerprint,subject_code,topic_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
      values(v_attempt,v_q.id,(select count(*)+1 from public.edu_attempt_items where attempt_id=v_attempt),v_q.question_text,v_q.duplicate_hash,v_q.subject_code,v_q.topic_code,v_q.question_type,v_q.options,v_q.correct_answer,v_q.accepted_answers,v_q.explanation,v_q.marks);
    end loop;

    for v_q in
      select candidate.*
      from (
        select distinct on (q.duplicate_hash) q.*
        from public.edu_questions q
        where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
        and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
        and public.edu_question_student_eligible(q.id)
        and q.subject_code=v_subject and q.question_type=any(p_types) and q.difficulty='hard'
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
        and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
        and (coalesce(p_repeat_practice,false) or not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id)))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by case when coalesce(p_repeat_practice,false) and exists(
        select 1 from public.edu_question_deliveries used
        where used.student_id=v_user and used.exam_code=upper(p_exam_code)
          and (used.question_fingerprint=candidate.duplicate_hash or used.question_id=candidate.id)
      ) then 0 else 1 end, md5(candidate.id::text||v_seed)
      limit v_hard_target
    loop
      insert into public.edu_attempt_items(attempt_id,question_id,question_order,question_text,question_fingerprint,subject_code,topic_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
      values(v_attempt,v_q.id,(select count(*)+1 from public.edu_attempt_items where attempt_id=v_attempt),v_q.question_text,v_q.duplicate_hash,v_q.subject_code,v_q.topic_code,v_q.question_type,v_q.options,v_q.correct_answer,v_q.accepted_answers,v_q.explanation,v_q.marks);
    end loop;
  end loop;

  -- Fill difficulty-mix shortfalls from fresh-to-this-student questions first.
  -- Repeats are considered only after the student's fresh pool has been exhausted.
  select count(*) into v_inserted from public.edu_attempt_items where attempt_id=v_attempt;
  if v_inserted<v_requested then
    for v_q in
      select candidate.*
      from (
        select distinct on (q.duplicate_hash) q.*
        from public.edu_questions q
        where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
        and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
        and public.edu_question_student_eligible(q.id)
        and q.subject_code=any(p_subject_codes) and q.question_type=any(p_types)
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
        and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
        and not exists(select 1 from public.edu_attempt_items i where i.attempt_id=v_attempt and i.question_id=q.id)
        and (coalesce(p_repeat_practice,false) or not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id)))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by case when coalesce(p_repeat_practice,false) and exists(
        select 1 from public.edu_question_deliveries used
        where used.student_id=v_user and used.exam_code=upper(p_exam_code)
          and (used.question_fingerprint=candidate.duplicate_hash or used.question_id=candidate.id)
      ) then 0 else 1 end, md5(candidate.id::text||v_seed)
      limit greatest(v_requested-v_inserted,0)
    loop
      insert into public.edu_attempt_items(attempt_id,question_id,question_order,question_text,question_fingerprint,subject_code,topic_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
      values(v_attempt,v_q.id,(select count(*)+1 from public.edu_attempt_items where attempt_id=v_attempt),v_q.question_text,v_q.duplicate_hash,v_q.subject_code,v_q.topic_code,v_q.question_type,v_q.options,v_q.correct_answer,v_q.accepted_answers,v_q.explanation,v_q.marks);
    end loop;
  end if;

  -- If the fresh-to-this-student pool is smaller than the requested paper, reuse
  -- previously seen content without a delivery cap. Each source question remains
  -- unique within this one attempt.
  select count(*) into v_inserted from public.edu_attempt_items where attempt_id=v_attempt;
  if v_inserted<v_requested then
    for v_q in
      select candidate.*
      from (
        select distinct on (q.duplicate_hash) q.*
        from public.edu_questions q
        where q.is_active and q.review_status='published' and upper(p_exam_code)=any(q.exam_codes)
          and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
          and public.edu_question_student_eligible(q.id)
          and q.subject_code=any(p_subject_codes) and q.question_type=any(p_types)
          and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
          and (nullif(btrim(p_topic_code),'') is null or q.topic_code=btrim(p_topic_code))
          and (select count(*) from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id)) > 0
          
          and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by md5(candidate.id::text||v_seed)
      limit greatest(v_requested-v_inserted,0)
    loop
      insert into public.edu_attempt_items(attempt_id,question_id,question_order,question_text,question_fingerprint,subject_code,topic_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
      values(v_attempt,v_q.id,(select count(*)+1 from public.edu_attempt_items where attempt_id=v_attempt),v_q.question_text,v_q.duplicate_hash,v_q.subject_code,v_q.topic_code,v_q.question_type,v_q.options,v_q.correct_answer,v_q.accepted_answers,v_q.explanation,v_q.marks);
    end loop;
  end if;

  select count(*),coalesce(sum(marks),0) into v_inserted,v_total
  from public.edu_attempt_items where attempt_id=v_attempt;
  if v_inserted=0 then raise exception 'There are no approved questions for this course / subject combination.'; end if;
  if v_inserted<v_requested then
    raise exception 'Only % unique eligible question(s) exist for the selected subject, exam and format filters; you requested %. Reduce the paper size or ask an administrator to publish more questions.',v_inserted,v_requested;
  end if;

  -- Independently randomize each attempt's question sequence.
  -- Move existing ordinals negative first to respect the unique attempt/order key.
  update public.edu_attempt_items set question_order=-question_order where attempt_id=v_attempt;
  with randomized as (
    select id,row_number() over(order by gen_random_uuid())::integer as new_order
    from public.edu_attempt_items where attempt_id=v_attempt
  )
  update public.edu_attempt_items i set question_order=r.new_order
  from randomized r where r.id=i.id;

  -- Shuffle MCQ options and remap the correct answer to the new A-D key.
  -- This preserves the scoring key even though every new attempt gets new option order.
  for v_q in select id,options,correct_answer from public.edu_attempt_items
    where attempt_id=v_attempt and question_type='mcq'
  loop
    select
      jsonb_agg(jsonb_set(x.option_value,'{key}',to_jsonb(chr(64+x.new_key)::text),true) order by x.new_key),
      max(case when upper(coalesce(x.option_value->>'key',''))=upper(v_q.correct_answer) then chr(64+x.new_key)::text end)
    into v_shuffled_options,v_shuffled_correct
    from (
      select option_value,row_number() over(order by gen_random_uuid())::integer as new_key
      from jsonb_array_elements(coalesce(v_q.options,'[]'::jsonb)) as o(option_value)
    ) x;
    if v_shuffled_options is not null and v_shuffled_correct is not null then
      update public.edu_attempt_items
      set options=v_shuffled_options,correct_answer=v_shuffled_correct
      where id=v_q.id;
    end if;
  end loop;

  -- Paper hash remains useful for history and reporting, but is not a uniqueness gate.
  select encode(digest(string_agg(question_id::text,',' order by question_id::text),'sha256'),'hex')
    into v_question_set_hash
  from public.edu_attempt_items where attempt_id=v_attempt and question_id is not null;

  select count(*)::integer into v_reused
  from public.edu_attempt_items i
  where i.attempt_id=v_attempt
    and exists(select 1 from public.edu_question_deliveries d where d.student_id=v_user and d.exam_code=upper(p_exam_code) and (d.question_fingerprint=i.question_fingerprint or d.question_id=i.question_id));
  update public.edu_exam_attempts
    set question_count=v_inserted,total_marks=v_total,question_set_hash=v_question_set_hash,reused_question_count=v_reused
    where id=v_attempt;

  insert into public.edu_question_deliveries(attempt_id,question_id,question_fingerprint,student_id,exam_code,programme_id)
  select v_attempt,i.question_id,i.question_fingerprint,v_user,upper(p_exam_code),p_programme_id
  from public.edu_attempt_items i
  where i.attempt_id=v_attempt and i.question_id is not null;

  if v_reused=0 then
    v_allocation_note:=case when coalesce(p_repeat_practice,false)
      then 'No previously answered questions were available for this selection, so new published questions were supplied.'
      else 'Every question in this paper is new to this student for this examination.' end;
  else
    v_allocation_note:=format('%s previously delivered question(s) were included. Repeat practice is unlimited; question numbering and MCQ option order have been reshuffled for this attempt.',v_reused);
  end if;
  if v_requested<v_original_requested then
    v_allocation_note:=v_allocation_note||format(' The selected pool contains %s unique published question(s), so this paper uses all questions currently available. Request another practice attempt for a fresh shuffle.',v_requested);
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'order',i.question_order,'question',i.question_text,'subject_code',i.subject_code,'topic_code',i.topic_code,'question_type',i.question_type,'options',i.options,'marks',i.marks,'answer',i.student_answer) order by i.question_order),'[]'::jsonb)
    into v_questions from public.edu_attempt_items i where i.attempt_id=v_attempt;
  return jsonb_build_object(
    'ok',true,'attempt_id',v_attempt,'exam_code',upper(p_exam_code),'programme_id',p_programme_id,
    'programme_name',coalesce(v_programme.programme_name,''),'exam_mode',coalesce(p_exam_mode,'practice'),'topic_code',coalesce(nullif(btrim(p_topic_code),''),''),
    'duration_minutes',v_duration,'question_timer_enabled',coalesce(p_question_timer_enabled,true),
    'question_timer_seconds',30,'question_count',v_inserted,'requested_question_count',v_original_requested,'available_question_count',v_available,
    'total_marks',v_total,'started_at',now(),'questions',v_questions,
    'reused_question_count',v_reused,'allocation_note',v_allocation_note,'question_set_hash',v_question_set_hash
  );
end;
$$;

-- Keep the secure student-session contract while returning the exact shuffled
-- option snapshot needed for reliable post-result study exports.
create or replace function public.edu_submit_exam(
  p_password text,
  p_attempt_id uuid,
  p_answers jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql security definer set search_path=public,auth,extensions as $$
declare
  v_user uuid:=auth.uid();
  v_attempt public.edu_exam_attempts%rowtype;
  v_item public.edu_attempt_items%rowtype;
  v_answer text;
  v_correct boolean;
  v_earned numeric(9,2);
  v_total numeric(9,2);
  v_review jsonb;
  v_status text;
begin
  if v_user is null or not public.edu_is_active_frnxup_member() then
    raise exception 'Your active Frnxup account is required.';
  end if;
  if not public.edu_student_credential_valid(v_user,p_password) then
    raise exception 'Your EDU-AFRIKA session is no longer valid.';
  end if;
  select * into v_attempt
  from public.edu_exam_attempts
  where id=p_attempt_id and student_id=v_user
  for update;
  if not found then raise exception 'Exam attempt not found.'; end if;
  if v_attempt.status<>'in_progress' then raise exception 'This exam has already been submitted.'; end if;

  for v_item in
    select * from public.edu_attempt_items
    where attempt_id=p_attempt_id
    order by question_order
  loop
    if v_attempt.question_timer_enabled then
      if v_item.timer_expires_at is not null and now()<=v_item.timer_expires_at then
        v_answer:=coalesce(nullif(p_answers->>(v_item.id::text),''),v_item.student_answer,'');
      else
        v_answer:=coalesce(v_item.student_answer,'');
      end if;
    else
      v_answer:=coalesce(nullif(p_answers->>(v_item.id::text),''),v_item.student_answer,'');
    end if;

    if v_item.question_type='mcq' then
      v_correct:=upper(trim(v_answer))=upper(trim(v_item.correct_answer));
    else
      v_correct:=lower(regexp_replace(trim(v_answer),'\s+',' ','g'))=lower(regexp_replace(trim(v_item.correct_answer),'\s+',' ','g'))
        or exists(
          select 1 from unnest(v_item.accepted_answers) accepted
          where lower(regexp_replace(trim(accepted),'\s+',' ','g'))=lower(regexp_replace(trim(v_answer),'\s+',' ','g'))
        );
    end if;
    update public.edu_attempt_items
    set student_answer=nullif(v_answer,''),
        is_correct=case when v_answer='' then false else v_correct end,
        awarded_marks=case when v_answer<>'' and v_correct then marks else 0 end
    where id=v_item.id;
  end loop;

  select coalesce(sum(awarded_marks),0),coalesce(sum(marks),0)
    into v_earned,v_total
  from public.edu_attempt_items where attempt_id=p_attempt_id;
  v_status:=case
    when now()>v_attempt.started_at+(v_attempt.duration_minutes||' minutes')::interval then 'time_up'
    else 'submitted'
  end;
  update public.edu_exam_attempts
    set earned_marks=v_earned,total_marks=v_total,status=v_status,submitted_at=now()
  where id=p_attempt_id;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',id,
    'subject_code',subject_code,
    'topic_code',topic_code,
    'question',question_text,
    'question_type',question_type,
    'options_snapshot',options,
    'your_answer',coalesce(student_answer,''),
    'correct_answer',correct_answer,
    'is_correct',is_correct,
    'marks_awarded',awarded_marks,
    'marks',marks,
    'explanation',explanation
  ) order by question_order),'[]'::jsonb)
  into v_review
  from public.edu_attempt_items where attempt_id=p_attempt_id;

  return jsonb_build_object(
    'ok',true,
    'status',v_status,
    'exam_code',v_attempt.exam_code,
    'programme_name',v_attempt.programme_name_snapshot,
    'exam_mode',v_attempt.exam_mode,
    'topic_code',v_attempt.revision_topic_code,
    'earned_marks',v_earned,
    'total_marks',v_total,
    'percentage',case when v_total=0 then 0 else round((v_earned/v_total)*100,2) end,
    'question_count',v_attempt.question_count,
    'review',v_review
  );
end;
$$;
revoke all on function public.edu_submit_exam(text,uuid,jsonb) from public,anon;
grant execute on function public.edu_submit_exam(text,uuid,jsonb) to authenticated;

create or replace function public.edu_available_subjects(p_exam_code text,p_programme_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb; v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not exists(select 1 from public.edu_exam_types where code=upper(p_exam_code) and is_active) then
    raise exception 'This examination is not currently available.';
  end if;
  if p_programme_id is not null and not exists(
    select 1 from public.edu_exam_programmes where id=p_programme_id and exam_code=upper(p_exam_code) and is_active and is_verified
  ) then raise exception 'This course / subject combination is not currently approved.'; end if;

  -- Availability equals the full unique published pool, including previously seen questions.

  with eligible as (
    select q.id,q.subject_code,
      coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text) as fingerprint
    from public.edu_questions q
    where q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and public.edu_question_student_eligible(q.id)
      and upper(p_exam_code)=any(q.exam_codes)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0
        or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
  ), counts as (
    select e.subject_code,
      count(*)::integer as published_row_count,
      count(distinct e.fingerprint)::integer as unique_question_count,
      count(distinct e.fingerprint)::integer as available_count,
      count(distinct e.fingerprint) filter(where not exists(
        select 1 from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=e.fingerprint or d.question_id=e.id)
      ))::integer as new_count
    from eligible e group by e.subject_code
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'code',s.code,'name',s.name,
    'question_count',c.unique_question_count,
    'published_row_count',c.published_row_count,
    'duplicate_row_count',greatest(c.published_row_count-c.unique_question_count,0),
    'unused_question_count',c.available_count,
    'new_question_count',c.new_count,
    'repeat_policy','unlimited'
  ) order by s.sort_order,s.name),'[]'::jsonb)
  into v_result
  from public.edu_subjects s join counts c on c.subject_code=s.code
  where s.is_active;

  return v_result;
end;
$$;

create or replace function public.edu_available_topics(p_exam_code text,p_subject_codes text[],p_programme_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb; v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not exists(select 1 from public.edu_exam_types where code=upper(p_exam_code) and is_active) then
    raise exception 'This examination is not currently available.';
  end if;
  if p_programme_id is not null and not exists(
    select 1 from public.edu_exam_programmes where id=p_programme_id and exam_code=upper(p_exam_code) and is_active and is_verified
  ) then raise exception 'This course / subject combination is not currently approved.'; end if;
  if p_subject_codes is null or cardinality(p_subject_codes)=0 then return '[]'::jsonb; end if;

  -- Availability equals the full unique published pool, including previously seen questions.

  with eligible as (
    select q.id,q.subject_code,q.topic_code,
      coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text) as fingerprint
    from public.edu_questions q
    where q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and public.edu_question_student_eligible(q.id)
      and upper(p_exam_code)=any(q.exam_codes)
      and q.subject_code=any(p_subject_codes)
      and nullif(btrim(q.topic_code),'') is not null
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0
        or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
  ), counts as (
    select e.topic_code,
      count(*)::integer as published_row_count,
      count(distinct e.fingerprint)::integer as unique_question_count,
      count(distinct e.fingerprint)::integer as available_count,
      count(distinct e.fingerprint) filter(where not exists(
        select 1 from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=e.fingerprint or d.question_id=e.id)
      ))::integer as new_count
    from eligible e group by e.topic_code
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'topic_code',c.topic_code,'topic_name',coalesce(st.topic_name,c.topic_code),
    'question_count',c.unique_question_count,'published_row_count',c.published_row_count,
    'duplicate_row_count',greatest(c.published_row_count-c.unique_question_count,0),
    'unused_question_count',c.available_count,'new_question_count',c.new_count,'repeat_policy','unlimited'
  ) order by coalesce(st.topic_name,c.topic_code)),'[]'::jsonb)
  into v_result
  from counts c
  left join (select topic_code,min(topic_name) topic_name from public.edu_subject_topics where is_active group by topic_code) st
    on st.topic_code=c.topic_code
  where c.available_count>0;

  return v_result;
end;
$$;
revoke all on function public.edu_start_exam(text,text,text[],text[],integer,boolean,uuid,text,text,boolean) from public,anon;
grant execute on function public.edu_start_exam(text,text,text[],text[],integer,boolean,uuid,text,text,boolean) to authenticated;
revoke all on function public.edu_available_subjects(text,uuid) from public,anon;
grant execute on function public.edu_available_subjects(text,uuid) to authenticated;
revoke all on function public.edu_available_topics(text,text[],uuid) from public,anon;
grant execute on function public.edu_available_topics(text,text[],uuid) to authenticated;

comment on table public.edu_question_deliveries is 'Append-only question delivery history by attempt, student and examination. The same approved question may be delivered to the same or different learners repeatedly; each attempt records its own delivery.';
comment on column public.edu_exam_attempts.question_set_hash is 'Sort-independent question-set fingerprint retained for history and analytics; repeated sets are allowed for the same or different learners.';

commit;

notify pgrst,'reload schema';
