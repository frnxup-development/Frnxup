-- EDU-AFRIKA repair: reliable moderation/publication, live coverage and per-student reuse.
-- Run AFTER the existing EDU-AFRIKA Intelligent Engine 01-07, Syllabus Topic Library, AI Question Production Centre and Student Challenge Arena migrations (including RUN_THIS_SQL_ONLY.sql where that is your installed syllabus/AI setup).
-- This migration is additive/replace-only: it preserves existing students, attempts and question rows.

-- 1) Configurable question repetition per examination (per student).
create table if not exists public.edu_question_reuse_settings (
  exam_code text primary key references public.edu_exam_types(code) on delete cascade,
  max_deliveries_per_student integer not null default 2 check (max_deliveries_per_student between 1 and 10),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into public.edu_question_reuse_settings(exam_code,max_deliveries_per_student)
select code,2 from public.edu_exam_types
on conflict (exam_code) do nothing;
alter table public.edu_question_reuse_settings enable row level security;
drop policy if exists edu_question_reuse_settings_admin_select on public.edu_question_reuse_settings;
create policy edu_question_reuse_settings_admin_select on public.edu_question_reuse_settings
  for select to authenticated using (public.is_admin());
drop policy if exists edu_question_reuse_settings_admin_write on public.edu_question_reuse_settings;
create policy edu_question_reuse_settings_admin_write on public.edu_question_reuse_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.edu_question_reuse_settings from anon,authenticated;
grant select,insert,update on public.edu_question_reuse_settings to authenticated;

-- 2) Replace the old platform-wide one-time rule. Rebuild per-student history from
-- immutable attempt snapshots before student-specific availability checks are enabled.
drop index if exists public.edu_question_delivery_fingerprint_once_idx;
create index if not exists edu_question_deliveries_student_exam_fingerprint_idx
  on public.edu_question_deliveries(student_id,exam_code,question_fingerprint);
create index if not exists edu_question_deliveries_student_exam_question_idx
  on public.edu_question_deliveries(student_id,exam_code,question_id);
insert into public.edu_question_deliveries(
  attempt_id,question_id,question_fingerprint,student_id,exam_code,programme_id,delivered_at
)
select a.id,i.question_id,
  coalesce(i.question_fingerprint,public.edu_question_fingerprint(i.question_text)),
  a.student_id,a.exam_code,nullif(to_jsonb(a)->>'programme_id','')::uuid,coalesce(a.started_at,now())
from public.edu_attempt_items i
join public.edu_exam_attempts a on a.id=i.attempt_id
where i.question_id is not null and nullif(btrim(i.question_text),'') is not null
on conflict (attempt_id,question_id) do nothing;

-- Full-paper hashes may be reused by another student, but not repeated for the same
-- student and examination. Preserve all historical attempts.
drop index if exists public.edu_exam_attempts_unique_paper_idx;
create unique index if not exists edu_exam_attempts_unique_student_paper_idx
  on public.edu_exam_attempts(student_id,exam_code,question_set_hash)
  where question_set_hash is not null;

-- Track an explicit administrator override separately from a normal academic approval.
-- This keeps a published AI draft from silently bypassing the review stage through a direct API update.
alter table public.edu_questions
  add column if not exists publication_override boolean not null default false,
  add column if not exists publication_override_by uuid references auth.users(id) on delete set null,
  add column if not exists publication_override_at timestamptz;
-- Preserve questions that were already live before this repair; record them as legacy releases.
update public.edu_questions
set publication_override=true,
    publication_override_at=coalesce(publication_override_at,updated_at,created_at,now())
where source_type='ai_draft' and is_active and review_status='published'
  and ai_reviewed_by is null and not publication_override;

-- 3) A single structural check is shared by student exam assembly, challenge delivery
-- guards and admin coverage. AI generation already performs these checks before save.
create or replace function public.edu_question_delivery_valid(
  p_question_type text,p_options jsonb,p_correct_answer text
) returns boolean
language plpgsql immutable set search_path=public as $$
declare v_count integer; v_distinct integer; v_valid_keys integer; v_distinct_text integer; v_blank integer; v_correct text;
begin
  v_correct:=upper(btrim(coalesce(p_correct_answer,'')));
  if p_question_type='mcq' then
    if jsonb_typeof(coalesce(p_options,'null'::jsonb))<>'array' then return false; end if;
    if jsonb_array_length(p_options)<>4 then return false; end if;
    select count(*)::integer,
      count(distinct upper(btrim(coalesce(x->>'key',''))))::integer,
      count(*) filter(where upper(btrim(coalesce(x->>'key',''))) = any(array['A','B','C','D']))::integer,
      count(distinct lower(regexp_replace(btrim(coalesce(x->>'text','')),'\s+',' ','g')))::integer,
      count(*) filter(where length(btrim(coalesce(x->>'text','')))=0)::integer
    into v_count,v_distinct,v_valid_keys,v_distinct_text,v_blank
    from jsonb_array_elements(p_options) x;
    return v_count=4 and v_distinct=4 and v_valid_keys=4 and v_distinct_text=4 and v_blank=0 and v_correct=any(array['A','B','C','D']);
  elsif p_question_type='fill_gap' then
    return length(btrim(coalesce(p_correct_answer,'')))>0
      and coalesce(p_options,'[]'::jsonb)='[]'::jsonb;
  end if;
  return false;
exception when others then
  return false;
end;
$$;
revoke all on function public.edu_question_delivery_valid(text,jsonb,text) from public,anon;
grant execute on function public.edu_question_delivery_valid(text,jsonb,text) to authenticated;

create or replace function public.edu_question_ai_mapping_verified(p_question_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(
    select 1
    from public.edu_questions q
    join public.edu_subject_topic_exam_map m on m.id=q.ai_syllabus_mapping_id and m.is_active
      and m.verification_status in ('reviewed','official_source_verified')
      and m.subject_code=q.subject_code and m.exam_code=any(q.exam_codes)
    join public.edu_subject_topics t on t.id=m.topic_id and t.is_active
      and t.subject_code=q.subject_code and t.topic_code=q.topic_code
    where q.id=p_question_id and q.source_type='ai_draft'
  );
$$;
revoke all on function public.edu_question_ai_mapping_verified(uuid) from public,anon;
grant execute on function public.edu_question_ai_mapping_verified(uuid) to authenticated;

create or replace function public.edu_question_student_eligible(p_question_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(
    select 1 from public.edu_questions q
    where q.id=p_question_id and q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and (coalesce(q.source_type,'admin_authored') <> 'ai_draft' or (
        (q.ai_reviewed_by is not null or q.publication_override)
        and public.edu_question_ai_mapping_verified(q.id)
      ))
  );
$$;
revoke all on function public.edu_question_student_eligible(uuid) from public,anon;
grant execute on function public.edu_question_student_eligible(uuid) to authenticated;

create or replace function public.edu_guard_question_publication()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.source_type='ai_draft' and new.is_active and new.review_status='published' then
    if new.ai_reviewed_by is null and not new.publication_override then
      raise exception 'Approve this AI-generated question first, or use the explicit administrator direct-release override.';
    end if;
    if new.ai_syllabus_mapping_id is null or not exists(
      select 1
      from public.edu_subject_topic_exam_map m
      join public.edu_subject_topics t on t.id=m.topic_id and t.is_active
      where m.id=new.ai_syllabus_mapping_id and m.is_active
        and m.verification_status in ('reviewed','official_source_verified')
        and m.subject_code=new.subject_code and m.exam_code=any(new.exam_codes)
        and t.subject_code=new.subject_code and t.topic_code=new.topic_code
    ) then
      raise exception 'Verify an active syllabus mapping matching this question subject, examination and topic before publication.';
    end if;
    if not public.edu_question_delivery_valid(new.question_type,new.options,new.correct_answer) then
      raise exception 'This question is structurally invalid and cannot be published to students.';
    end if;
    if new.publication_override then
      if not public.is_admin() then raise exception 'Administrator access is required for direct publication override.'; end if;
      new.publication_override_by:=coalesce(new.publication_override_by,auth.uid());
      new.publication_override_at:=coalesce(new.publication_override_at,now());
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists edu_question_publication_guard on public.edu_questions;
create trigger edu_question_publication_guard
before insert or update of review_status,is_active,source_type,ai_reviewed_by,ai_syllabus_mapping_id,publication_override,question_type,options,correct_answer,subject_code,exam_codes,topic_code
on public.edu_questions
for each row execute function public.edu_guard_question_publication();

-- Reject structurally invalid or no-longer-published source questions at the database
-- boundary, including if an administrator unpublishes a row during paper allocation.
create or replace function public.edu_guard_attempt_question_delivery()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.question_id is not null and not exists(
    select 1 from public.edu_questions q
    where q.id=new.question_id and q.is_active and q.review_status='published'
      and public.edu_question_student_eligible(q.id)
  ) then
    raise exception 'This question is not approved, published and structurally valid for student delivery.';
  end if;
  return new;
end;
$$;
drop trigger if exists edu_attempt_item_delivery_guard on public.edu_attempt_items;
create trigger edu_attempt_item_delivery_guard
before insert or update of question_id,question_text on public.edu_attempt_items
for each row execute function public.edu_guard_attempt_question_delivery();

create or replace function public.edu_guard_challenge_question_delivery()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  -- Preserve an already-created challenge snapshot when its source bank row is
  -- deleted (the FK intentionally SET NULL); only new/retargeted source links need
  -- to pass the current student-delivery eligibility gate.
  if new.source_question_id is null then
    if tg_op='UPDATE' and old.source_question_id is not null then return new; end if;
    raise exception 'A challenge question must be linked to a valid published question-bank record.';
  end if;
  if not exists(
    select 1 from public.edu_questions q
    where q.id=new.source_question_id and q.is_active and q.review_status='published'
      and public.edu_question_student_eligible(q.id)
  ) then
    raise exception 'This challenge question is no longer approved, published and structurally valid.';
  end if;
  return new;
end;
$$;
drop trigger if exists edu_challenge_question_delivery_guard on public.edu_challenge_questions;
create trigger edu_challenge_question_delivery_guard
before insert or update of source_question_id,question_text on public.edu_challenge_questions
for each row execute function public.edu_guard_challenge_question_delivery();

-- 4) Replace the student exam allocator with new-to-this-student-first selection and
-- configurable repeats only after that student's fresh pool has been exhausted.
create or replace function public.edu_start_exam(
  p_password text,
  p_exam_code text,
  p_subject_codes text[],
  p_types text[],
  p_question_count integer,
  p_question_timer_enabled boolean,
  p_programme_id uuid,
  p_exam_mode text,
  p_topic_code text
)
returns jsonb
language plpgsql security definer set search_path=public,auth,extensions as $$
declare
  v_user uuid:=auth.uid();
  v_hash text;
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
  v_allocation_note text:='Questions are selected from the approved student-eligible question bank and shuffled.';
  v_recent_count integer;
  v_max_deliveries_per_student integer:=2;
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  select password_hash into v_hash from public.edu_students where user_id=v_user;
  if v_hash is null or crypt(coalesce(p_password,''),v_hash)<>v_hash then raise exception 'Enter the correct EDU-AFRIKA password.'; end if;

  select * into v_exam from public.edu_exam_types where code=upper(p_exam_code) and is_active;
  if not found then raise exception 'This examination is not currently available.'; end if;
  select coalesce((select max_deliveries_per_student from public.edu_question_reuse_settings where exam_code=v_exam.code),2)
    into v_max_deliveries_per_student;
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

  -- Serialize allocation per student only. Different students may receive the same
  -- approved question; repetition limits are enforced against each student's history.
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
  -- this student has exhausted the fresh pool for a format.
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
        and not exists(select 1 from public.edu_question_deliveries d where d.student_id=v_user and d.exam_code=upper(p_exam_code) and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
      order by md5(q.id::text||v_seed)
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
          and (select count(*) from public.edu_question_deliveries d where d.student_id=v_user and d.exam_code=upper(p_exam_code) and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)) < v_max_deliveries_per_student
          and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by md5(q.id::text||v_seed)
        limit 1;
      end if;
      if not found then
        raise exception 'Both question formats were selected, but no eligible % question remains within your repetition limit for this examination.',v_format;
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
        and not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by md5(candidate.id::text||v_seed)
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
        and not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by md5(candidate.id::text||v_seed)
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
        and not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id))
        and not exists(select 1 from public.edu_attempt_items prior where prior.attempt_id=v_attempt and (prior.question_fingerprint=q.duplicate_hash or prior.question_id=q.id))
        order by q.duplicate_hash,md5(q.id::text||v_seed)
      ) candidate
      order by md5(candidate.id::text||v_seed)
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
        and not exists(select 1 from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id))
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

  -- If the fresh-to-this-student pool is smaller than the requested paper, reuse
  -- previously seen content only while the per-examination repetition cap permits it.
  select count(*) into v_inserted from public.edu_attempt_items where attempt_id=v_attempt;
  if v_inserted<v_requested and v_max_deliveries_per_student>1 then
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
          and (select count(*) from public.edu_question_deliveries used where used.student_id=v_user and used.exam_code=upper(p_exam_code) and (used.question_fingerprint=q.duplicate_hash or used.question_id=q.id)) < v_max_deliveries_per_student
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
    raise exception 'Only % question(s) remain available within your repetition limit of % delivery/deliveries per question for this examination; you requested %. Reduce the question count or ask an administrator to publish more approved questions.',v_inserted,v_max_deliveries_per_student,v_requested;
  end if;

  -- Sort-independent fingerprint prevents two candidates from receiving the exact
  -- same complete question set for the same examination. A conflict fails safely.
  select encode(digest(string_agg(question_id::text,',' order by question_id::text),'sha256'),'hex')
    into v_question_set_hash
  from public.edu_attempt_items where attempt_id=v_attempt and question_id is not null;
  if exists(select 1 from public.edu_exam_attempts a where a.student_id=v_user and a.exam_code=upper(p_exam_code) and a.question_set_hash=v_question_set_hash) then
    delete from public.edu_attempt_items where attempt_id=v_attempt;
    delete from public.edu_exam_attempts where id=v_attempt;
    raise exception 'You have already received this exact paper. Please generate again with another question count, subject combination or exam mode.';
  end if;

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
    v_allocation_note:='Every question in this paper is new to this student for this examination.';
  else
    v_allocation_note:=format('%s question(s) were repeated for this student because the fresh pool was smaller than the requested paper. Each question remains capped at %s delivery/deliveries for this examination.',v_reused,v_max_deliveries_per_student);
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'order',i.question_order,'question',i.question_text,'subject_code',i.subject_code,'topic_code',i.topic_code,'question_type',i.question_type,'options',i.options,'marks',i.marks,'answer',i.student_answer) order by i.question_order),'[]'::jsonb)
    into v_questions from public.edu_attempt_items i where i.attempt_id=v_attempt;
  return jsonb_build_object(
    'ok',true,'attempt_id',v_attempt,'exam_code',upper(p_exam_code),'programme_id',p_programme_id,
    'programme_name',coalesce(v_programme.programme_name,''),'exam_mode',coalesce(p_exam_mode,'practice'),'topic_code',coalesce(nullif(btrim(p_topic_code),''),''),
    'duration_minutes',v_duration,'question_timer_enabled',coalesce(p_question_timer_enabled,true),
    'question_timer_seconds',30,'question_count',v_inserted,'requested_question_count',v_requested,
    'total_marks',v_total,'started_at',now(),'questions',v_questions,
    'reused_question_count',v_reused,'allocation_note',v_allocation_note,'question_set_hash',v_question_set_hash
  );
end;
$$;
revoke all on function public.edu_start_exam(text,text,text[],text[],integer,boolean,uuid,text,text) from public,anon;
grant execute on function public.edu_start_exam(text,text,text[],text[],integer,boolean,uuid,text,text) to authenticated;

create or replace function public.edu_available_subjects(p_exam_code text,p_programme_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb; v_user uuid:=auth.uid(); v_limit integer;
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not exists(select 1 from public.edu_exam_types where code=upper(p_exam_code) and is_active) then raise exception 'This examination is not currently available.'; end if;
  if p_programme_id is not null and not exists(select 1 from public.edu_exam_programmes where id=p_programme_id and exam_code=upper(p_exam_code) and is_active and is_verified) then
    raise exception 'This course / subject combination is not currently approved.';
  end if;
  select coalesce((select max_deliveries_per_student from public.edu_question_reuse_settings where exam_code=upper(p_exam_code)),2) into v_limit;
  select coalesce(jsonb_agg(jsonb_build_object(
    'code',s.code,'name',s.name,'question_count',q.total_count,
    'unused_question_count',q.eligible_count,'new_question_count',q.new_count,
    'repeat_limit',v_limit
  ) order by s.sort_order,s.name),'[]'::jsonb)
  into v_result
  from public.edu_subjects s
  join (
    select q.subject_code,count(distinct q.duplicate_hash)::integer total_count,
      count(distinct q.duplicate_hash) filter(where (
        select count(*) from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)
      ) < v_limit)::integer eligible_count,
      count(distinct q.duplicate_hash) filter(where not exists(
        select 1 from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)
      ))::integer new_count
    from public.edu_questions q
    where q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and public.edu_question_student_eligible(q.id)
      and upper(p_exam_code)=any(q.exam_codes)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
    group by q.subject_code
  ) q on q.subject_code=s.code
  where s.is_active;
  return v_result;
end;
$$;
revoke all on function public.edu_available_subjects(text,uuid) from public,anon;
grant execute on function public.edu_available_subjects(text,uuid) to authenticated;

create or replace function public.edu_available_topics(p_exam_code text,p_subject_codes text[],p_programme_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb; v_user uuid:=auth.uid(); v_limit integer;
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not exists(select 1 from public.edu_exam_types where code=upper(p_exam_code) and is_active) then raise exception 'This examination is not currently available.'; end if;
  if p_programme_id is not null and not exists(select 1 from public.edu_exam_programmes where id=p_programme_id and exam_code=upper(p_exam_code) and is_active and is_verified) then
    raise exception 'This course / subject combination is not currently approved.';
  end if;
  if p_subject_codes is null or cardinality(p_subject_codes)=0 then return '[]'::jsonb; end if;
  select coalesce((select max_deliveries_per_student from public.edu_question_reuse_settings where exam_code=upper(p_exam_code)),2) into v_limit;
  select coalesce(jsonb_agg(jsonb_build_object(
    'topic_code',t.topic_code,'topic_name',coalesce(st.topic_name,t.topic_code),
    'question_count',t.question_count,'unused_question_count',t.eligible_question_count,
    'new_question_count',t.new_question_count,'repeat_limit',v_limit
  ) order by coalesce(st.topic_name,t.topic_code)),'[]'::jsonb)
  into v_result
  from (
    select q.topic_code,count(distinct q.duplicate_hash)::integer question_count,
      count(distinct q.duplicate_hash) filter(where (
        select count(*) from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)
      ) < v_limit)::integer eligible_question_count,
      count(distinct q.duplicate_hash) filter(where not exists(
        select 1 from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)
      ))::integer new_question_count
    from public.edu_questions q
    where q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and public.edu_question_student_eligible(q.id)
      and upper(p_exam_code)=any(q.exam_codes)
      and q.subject_code=any(p_subject_codes) and nullif(btrim(q.topic_code),'') is not null
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
    group by q.topic_code
  ) t
  left join (select topic_code,min(topic_name) topic_name from public.edu_subject_topics where is_active group by topic_code) st
    on st.topic_code=t.topic_code
  where t.eligible_question_count>0;
  return v_result;
end;
$$;
revoke all on function public.edu_available_topics(text,text[],uuid) from public,anon;
grant execute on function public.edu_available_topics(text,text[],uuid) to authenticated;

-- 5) Per-examination / subject lifecycle counts and the same delivery eligibility
-- check used by the student examination engine.
create or replace function public.edu_admin_question_coverage(p_exam_code text default null)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_result jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required.'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'exam_code',x.exam_code,'exam_name',x.exam_name,
    'programme_id',x.programme_id,'programme_name',x.programme_name,
    'programme_active',x.programme_active,'programme_verified',x.programme_verified,
    'subject_code',x.subject_code,'subject_name',x.subject_name,
    'total_questions',x.total_questions,'generated_count',x.generated_count,
    'draft_count',x.draft_count,'review_count',x.review_count,
    'approved_count',x.approved_count,'published_count',x.published_count,
    'unused_count',x.never_issued_count,'never_issued_count',x.never_issued_count,
    'ever_issued_count',x.ever_issued_count,'rejected_count',x.rejected_count,
    'blocked_count',x.blocked_count,'invalid_published_count',x.invalid_published_count,
    'available_to_new_students_count',x.published_count,
    'repeat_limit',x.repeat_limit,
    'student_delivery_ready',(x.published_count>0 and x.programme_active and x.programme_verified)
  ) order by x.programme_name,x.subject_name),'[]'::jsonb)
  into v_result
  from (
    select e.code exam_code,e.name exam_name,p.id programme_id,
      coalesce(p.programme_name,'General question pool') programme_name,
      coalesce(p.is_active,true) programme_active,coalesce(p.is_verified,true) programme_verified,
      s.code subject_code,s.name subject_name,
      count(distinct q.id)::integer total_questions,
      count(distinct q.id) filter(where q.source_type='ai_draft')::integer generated_count,
      count(distinct q.id) filter(where q.review_status='draft' and not q.is_active)::integer draft_count,
      count(distinct q.id) filter(where q.review_status='review' and not q.is_active)::integer review_count,
      count(distinct q.id) filter(where q.review_status='approved' and not q.is_active)::integer approved_count,
      count(distinct q.id) filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id))::integer published_count,
      count(distinct q.duplicate_hash) filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id) and not exists(
        select 1 from public.edu_question_deliveries d where d.question_fingerprint=q.duplicate_hash or d.question_id=q.id
      ))::integer never_issued_count,
      count(distinct q.duplicate_hash) filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id) and exists(
        select 1 from public.edu_question_deliveries d where d.question_fingerprint=q.duplicate_hash or d.question_id=q.id
      ))::integer ever_issued_count,
      count(distinct q.id) filter(where q.review_status='rejected')::integer rejected_count,
      count(distinct q.id) filter(where q.source_type='ai_draft' and q.review_status='approved' and not q.is_active and (
        (q.ai_reviewed_by is null and not q.publication_override) or q.ai_syllabus_mapping_id is null or not public.edu_question_ai_mapping_verified(q.id)
      ))::integer blocked_count,
      count(distinct q.id) filter(where q.is_active and q.review_status='published' and not public.edu_question_student_eligible(q.id))::integer invalid_published_count,
      coalesce((select rs.max_deliveries_per_student from public.edu_question_reuse_settings rs where rs.exam_code=e.code),2)::integer repeat_limit
    from public.edu_exam_types e
    cross join public.edu_subjects s
    left join lateral (
      select ep.id,ep.programme_name,ep.is_active,ep.is_verified
      from public.edu_exam_programmes ep where ep.exam_code=e.code
      union all
      select null::uuid,'General question pool',true,true
      where not exists(select 1 from public.edu_exam_programmes ep where ep.exam_code=e.code)
    ) p on true
    left join public.edu_questions q on e.code=any(q.exam_codes) and q.subject_code=s.code
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p.id is not null and p.id=any(q.programme_ids)))
    where e.is_active and s.is_active and (p_exam_code is null or e.code=upper(p_exam_code))
    group by e.code,e.name,p.id,p.programme_name,p.is_active,p.is_verified,s.code,s.name
  ) x;
  return v_result;
end;
$$;
revoke all on function public.edu_admin_question_coverage(text) from public,anon;
grant execute on function public.edu_admin_question_coverage(text) to authenticated;


-- 6) Complete dashboard metrics. Names match the live Admin dashboard contract.
create or replace function public.edu_admin_analytics()
returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare v_result jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required.'; end if;
  select jsonb_build_object(
    'students',(select count(*) from public.edu_students),
    'questions',(select count(*) from public.edu_questions),
    'generated_questions',(select count(*) from public.edu_questions where source_type='ai_draft'),
    'draft_questions',(select count(*) from public.edu_questions where review_status='draft' and not is_active),
    'review_questions',(select count(*) from public.edu_questions where review_status='review' and not is_active),
    'approved_questions',(select count(*) from public.edu_questions where review_status='approved' and not is_active),
    'published_questions',(select count(*) from public.edu_questions q where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id)),
    'blocked_questions',(select count(*) from public.edu_questions q where q.source_type='ai_draft' and q.review_status='approved' and not q.is_active and ((q.ai_reviewed_by is null and not q.publication_override) or q.ai_syllabus_mapping_id is null or not public.edu_question_ai_mapping_verified(q.id))),
    'rejected_questions',(select count(*) from public.edu_questions where review_status='rejected'),
    'invalid_published_questions',(select count(*) from public.edu_questions q where q.is_active and q.review_status='published' and not public.edu_question_student_eligible(q.id)),
    'unused_questions',(select count(distinct q.duplicate_hash) from public.edu_questions q where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id) and not exists(select 1 from public.edu_question_deliveries d where d.question_fingerprint=q.duplicate_hash or d.question_id=q.id)),
    'question_deliveries',(select count(*) from public.edu_question_deliveries),
    'active_attempts',(select count(*) from public.edu_exam_attempts where status='in_progress'),
    'open_reports',(select count(*) from public.edu_question_reports where status='open'),
    'topics',(select count(*) from public.edu_subject_topics where is_active)
  ) into v_result;
  return v_result;
end;
$$;
revoke all on function public.edu_admin_analytics() from public,anon;
grant execute on function public.edu_admin_analytics() to authenticated;


-- 7) Challenge papers use their own snapshot table, so align challenge creation with
-- the same verified, structurally-valid student question bank before snapshotting.
create or replace function public.edu_challenge_create(
  p_password text,p_exam_code text,p_subject_codes text[],p_question_count integer,
  p_duration_minutes integer,p_programme_id uuid default null
)
returns jsonb language plpgsql security definer set search_path=public,auth,extensions as $$
declare
  v_user uuid:=public.edu_challenge_assert_access(p_password);
  v_exam public.edu_exam_types%rowtype; v_programme public.edu_exam_programmes%rowtype;
  v_code text; v_token text; v_hash text; v_id uuid; v_available integer; v_inserted integer;
  v_alphabet constant text:='0123456789'; v_i integer; v_j integer;
  v_group jsonb; v_group_subjects text[]; v_seen_group_subjects text[]:='{}';
  v_group_min integer; v_group_max integer; v_group_count integer; v_total_min integer; v_total_max integer; v_subject text;
begin
  perform pg_advisory_xact_lock(hashtextextended('EDU-CHALLENGE-USER:'||v_user::text,0));
  if exists(select 1 from public.edu_challenges where status in ('waiting','active') and (creator_id=v_user or opponent_id=v_user)) then
    raise exception 'Finish or cancel your current challenge before creating another one.';
  end if;
  select * into v_exam from public.edu_exam_types where code=upper(p_exam_code) and is_active;
  if not found then raise exception 'This examination is not currently active.'; end if;
  if p_subject_codes is null or cardinality(p_subject_codes)<1 or cardinality(p_subject_codes)>12 then raise exception 'Choose between 1 and 12 subjects.'; end if;
  if cardinality(p_subject_codes)<>(select count(distinct code) from unnest(p_subject_codes) as selected(code)) then raise exception 'A subject was selected more than once.'; end if;
  if p_question_count is null or p_question_count not in (30,50,100,150,200,300) then raise exception 'Choose 30, 50, 100, 150, 200 or 300 questions.'; end if;
  if p_duration_minutes is null or p_duration_minutes not in (15,30,45,60,90,120) then raise exception 'Choose a valid countdown duration.'; end if;
  if exists(select 1 from unnest(p_subject_codes) as selected(code) where not exists(select 1 from public.edu_subjects sub where sub.code=selected.code and sub.is_active)) then
    raise exception 'One or more selected subjects are unavailable.';
  end if;
  foreach v_subject in array p_subject_codes loop
    if not exists(select 1 from public.edu_questions q where q.is_active and q.review_status='published'
      and v_exam.code=any(q.exam_codes) and q.subject_code=v_subject
      and public.edu_question_student_eligible(q.id)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))) then
      raise exception 'No approved, verified and structurally valid questions are available for subject % in this examination yet.',v_subject;
    end if;
  end loop;
  if (coalesce(v_exam.requires_course_selection,false) or exists(select 1 from public.edu_exam_programmes where exam_code=v_exam.code and is_active and is_verified)) and p_programme_id is null then
    raise exception 'Choose an approved course or subject combination for this examination.';
  end if;
  if p_programme_id is not null then
    select * into v_programme from public.edu_exam_programmes where id=p_programme_id and exam_code=v_exam.code and is_active and is_verified;
    if not found then raise exception 'This course or subject combination is not currently approved.'; end if;
    if not (v_programme.required_subject_codes <@ p_subject_codes) or not (p_subject_codes <@ v_programme.allowed_subject_codes) then
      raise exception 'Your selected subjects do not match the approved course combination.';
    end if;
    v_total_min:=coalesce(nullif(v_programme.selection_rules->>'total_min','')::integer,v_programme.min_subject_count);
    v_total_max:=coalesce(nullif(v_programme.selection_rules->>'total_max','')::integer,v_programme.max_subject_count);
    if cardinality(p_subject_codes)<v_total_min or cardinality(p_subject_codes)>v_total_max then
      raise exception 'Select between % and % subjects for this course combination.',v_total_min,v_total_max;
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
          raise exception 'A subject appears more than once inside a subject group. Ask an administrator to correct the combination.';
        end if;
        v_seen_group_subjects:=v_seen_group_subjects||v_group_subjects;
      end loop;
      if cardinality(v_seen_group_subjects)>0 and cardinality(v_seen_group_subjects)<>cardinality(v_programme.allowed_subject_codes) then
        raise exception 'Every allowed subject must belong to exactly one configured subject group. Ask an administrator to correct the combination.';
      end if;
    end if;
  end if;
  select count(distinct coalesce(q.duplicate_hash,q.id::text)) into v_available from public.edu_questions q
    where q.is_active and q.review_status='published' and v_exam.code=any(q.exam_codes)
      and q.subject_code=any(p_subject_codes)
      and public.edu_question_student_eligible(q.id)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)));
  if v_available<p_question_count then
    raise exception 'Only % approved, verified and structurally valid questions are available across those subjects. Choose fewer questions or more subjects.',v_available;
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
  insert into public.edu_challenges(code_hash,creator_id,exam_code,programme_id,subject_codes,question_count,duration_minutes)
  values(v_hash,v_user,v_exam.code,p_programme_id,p_subject_codes,p_question_count,p_duration_minutes)
  returning id into v_id;

  with candidates as (
    select unique_questions.*,row_number() over(partition by unique_questions.subject_code order by random()) as subject_rank
    from (
      select distinct on (coalesce(q.duplicate_hash,q.id::text)) q.*
      from public.edu_questions q
      where q.is_active and q.review_status='published' and v_exam.code=any(q.exam_codes)
        and q.subject_code=any(p_subject_codes)
        and public.edu_question_student_eligible(q.id)
        and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)))
      order by coalesce(q.duplicate_hash,q.id::text),random()
    ) unique_questions
  ), picked as (
    select * from candidates order by subject_rank,random() limit p_question_count
  )
  insert into public.edu_challenge_questions(challenge_id,source_question_id,question_order,question_text,subject_code,question_type,options,correct_answer,accepted_answers,explanation,marks)
  select v_id,picked.id,row_number() over(order by random()),picked.question_text,picked.subject_code,picked.question_type,
    picked.options,picked.correct_answer,picked.accepted_answers,picked.explanation,picked.marks
  from picked;
  get diagnostics v_inserted=row_count;
  if v_inserted<>p_question_count then raise exception 'The approved question bank changed while this challenge was being created. Please try again.'; end if;
  return jsonb_build_object('ok',true,'challenge_id',v_id,'challenge_code',v_code,'exam_code',v_exam.code,
    'exam_name',v_exam.name,'question_count',p_question_count,'duration_minutes',p_duration_minutes,
    'expires_in_hours',48,'message','Challenge created. Share this code with one EDU-AFRIKA student.');
end;
$$;
revoke all on function public.edu_challenge_create(text,text,text[],integer,integer,uuid) from public,anon;
grant execute on function public.edu_challenge_create(text,text,text[],integer,integer,uuid) to authenticated;

-- Refresh historical comments to match the per-student / per-exam reuse policy.
comment on table public.edu_question_deliveries is 'Append-only question-delivery history by student, examination and attempt. A question may be reused for another student, subject to each learner’s configured repetition cap.';
comment on column public.edu_exam_attempts.question_set_hash is 'Sort-independent paper fingerprint; the same complete paper is blocked only for repeat delivery to the same student in the same examination.';
