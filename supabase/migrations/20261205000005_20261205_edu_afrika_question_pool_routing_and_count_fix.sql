-- EDU-AFRIKA question-pool routing and count consistency repair
-- Apply AFTER:
--   1) EDU-AFRIKA Intelligent Engine migrations 01-07
--   2) 20261204_edu_afrika_question_pipeline_repair.sql
--   3) 20261205_edu_afrika_approved_question_direct_publish.sql
-- This migration does not invent or copy questions. It makes destination counts
-- explicit and gives administrators a safe way to route selected published rows.

-- 1) Repair legacy missing fingerprints. The allocator groups by duplicate_hash;
--    NULL hashes can collapse unrelated questions into one group or disappear from
--    COUNT(DISTINCT duplicate_hash). Backfill before the updated RPCs are used.
update public.edu_questions
set duplicate_hash = public.edu_question_fingerprint(question_text)
where duplicate_hash is null or btrim(duplicate_hash) = '';

alter table public.edu_questions
  add column if not exists publication_override boolean not null default false,
  add column if not exists publication_override_by uuid references auth.users(id) on delete set null,
  add column if not exists publication_override_at timestamptz;
update public.edu_questions
set publication_override=true,
    publication_override_at=coalesce(publication_override_at,updated_at,created_at,now())
where source_type='ai_draft' and is_active and review_status='published'
  and ai_reviewed_by is null and not publication_override;

create or replace function public.edu_set_question_duplicate_hash()
returns trigger language plpgsql set search_path=public,extensions as $$
begin
  new.duplicate_hash := public.edu_question_fingerprint(new.question_text);
  return new;
end;
$$;
drop trigger if exists edu_questions_duplicate_hash_trigger on public.edu_questions;
create trigger edu_questions_duplicate_hash_trigger
before insert or update of question_text on public.edu_questions
for each row execute function public.edu_set_question_duplicate_hash();

update public.edu_question_deliveries d
set question_fingerprint=q.duplicate_hash
from public.edu_questions q
where d.question_id=q.id
  and (d.question_fingerprint is null or btrim(d.question_fingerprint)='');

-- Reassert the current direct-publication policy: syllabus verification is
-- informational, while recorded approval / audited override and structural validity
-- remain required for AI-generated questions.
create or replace function public.edu_question_student_eligible(p_question_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(
    select 1 from public.edu_questions q
    where q.id=p_question_id and q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and (coalesce(q.source_type,'admin_authored') <> 'ai_draft'
        or q.ai_reviewed_by is not null or q.publication_override)
  );
$$;
revoke all on function public.edu_question_student_eligible(uuid) from public,anon;
grant execute on function public.edu_question_student_eligible(uuid) to authenticated;

create or replace function public.edu_guard_question_publication()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.source_type='ai_draft' and new.is_active and new.review_status='published' then
    if new.ai_reviewed_by is null and not new.publication_override then
      raise exception 'Approve this AI-generated question first, or use the explicit administrator direct-release action.';
    end if;
    if nullif(btrim(new.subject_code),'') is null or coalesce(array_length(new.exam_codes,1),0)=0 then
      raise exception 'Assign this AI question to a subject and at least one examination before publication.';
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

-- 2) Student subject counts use precisely the same exam, subject, programme,
--    publication, structural-validity and per-student repeat rules as exam assembly.
--    Also return row-vs-unique counts so duplicate bank rows are not mistaken for
--    separate questions.
create or replace function public.edu_available_subjects(p_exam_code text,p_programme_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb; v_user uuid:=auth.uid(); v_limit integer;
begin
  if v_user is null then raise exception 'Sign in to Frnxup to continue.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if not exists(select 1 from public.edu_exam_types where code=upper(p_exam_code) and is_active) then
    raise exception 'This examination is not currently available.';
  end if;
  if p_programme_id is not null and not exists(
    select 1 from public.edu_exam_programmes where id=p_programme_id and exam_code=upper(p_exam_code) and is_active and is_verified
  ) then raise exception 'This course / subject combination is not currently approved.'; end if;

  select coalesce((select max_deliveries_per_student from public.edu_question_reuse_settings where exam_code=upper(p_exam_code)),2)
    into v_limit;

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
      count(distinct e.fingerprint) filter(where (
        select count(*) from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=e.fingerprint or d.question_id=e.id)
      ) < v_limit)::integer as available_count,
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
    'repeat_limit',v_limit
  ) order by s.sort_order,s.name),'[]'::jsonb)
  into v_result
  from public.edu_subjects s join counts c on c.subject_code=s.code
  where s.is_active;

  return v_result;
end;
$$;
revoke all on function public.edu_available_subjects(text,uuid) from public,anon;
grant execute on function public.edu_available_subjects(text,uuid) to authenticated;

-- 3) Revision topic counts use the same stable fingerprint fallback and eligibility.
create or replace function public.edu_available_topics(p_exam_code text,p_subject_codes text[],p_programme_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb; v_user uuid:=auth.uid(); v_limit integer;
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

  select coalesce((select max_deliveries_per_student from public.edu_question_reuse_settings where exam_code=upper(p_exam_code)),2)
    into v_limit;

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
      count(distinct e.fingerprint) filter(where (
        select count(*) from public.edu_question_deliveries d
        where d.student_id=v_user and d.exam_code=upper(p_exam_code)
          and (d.question_fingerprint=e.fingerprint or d.question_id=e.id)
      ) < v_limit)::integer as available_count,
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
    'unused_question_count',c.available_count,'new_question_count',c.new_count,'repeat_limit',v_limit
  ) order by coalesce(st.topic_name,c.topic_code)),'[]'::jsonb)
  into v_result
  from counts c
  left join (select topic_code,min(topic_name) topic_name from public.edu_subject_topics where is_active group by topic_code) st
    on st.topic_code=c.topic_code
  where c.available_count>0;

  return v_result;
end;
$$;
revoke all on function public.edu_available_topics(text,text[],uuid) from public,anon;
grant execute on function public.edu_available_topics(text,text[],uuid) to authenticated;

-- 4) Administrator-only, exact exam/subject distribution. The Admin headline cards
--    are global totals; this RPC is the destination-level view students actually use.
create or replace function public.edu_admin_question_destination_summary(p_exam_code text default null)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_result jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required.'; end if;

  with destinations as (
    select e.code as exam_code,e.name as exam_name,s.code as subject_code,s.name as subject_name,
      count(q.id)::integer as total_rows,
      count(q.id) filter(where q.is_active and q.review_status='published')::integer as published_rows,
      count(q.id) filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id))::integer as eligible_rows,
      count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text))
        filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id))::integer as eligible_unique,
      count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text))
        filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id)
          and cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0)::integer as general_unique,
      count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text))
        filter(where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id)
          and cardinality(coalesce(q.programme_ids,'{}'::uuid[]))>0)::integer as programme_scoped_unique
    from public.edu_exam_types e
    cross join public.edu_subjects s
    left join public.edu_questions q on e.code=any(q.exam_codes) and q.subject_code=s.code
    where e.is_active and s.is_active and (p_exam_code is null or e.code=upper(p_exam_code))
    group by e.code,e.name,s.code,s.name
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'exam_code',d.exam_code,'exam_name',d.exam_name,
    'subject_code',d.subject_code,'subject_name',d.subject_name,
    'total_rows',d.total_rows,'published_rows',d.published_rows,
    'eligible_rows',d.eligible_rows,'eligible_unique',d.eligible_unique,
    'duplicate_rows',greatest(d.eligible_rows-d.eligible_unique,0),
    'general_unique',d.general_unique,'programme_scoped_unique',d.programme_scoped_unique
  ) order by d.exam_name,d.subject_name),'[]'::jsonb)
  into v_result from destinations d;

  return v_result;
end;
$$;
revoke all on function public.edu_admin_question_destination_summary(text) from public,anon;
grant execute on function public.edu_admin_question_destination_summary(text) to authenticated;

-- 5) Safely route selected published rows to an exam. Appends the destination and
--    preserves existing destinations. Subject reassignment and general-pool release
--    are explicit optional parameters; no rows are silently changed in bulk.
create or replace function public.edu_admin_route_published_questions(
  p_question_ids uuid[],p_exam_code text,p_subject_code text default null,p_make_general boolean default false
) returns jsonb language plpgsql security definer set search_path=public as $$
declare v_expected integer; v_updated integer; v_exam text:=upper(btrim(coalesce(p_exam_code,''))); v_subject text:=nullif(upper(btrim(coalesce(p_subject_code,''))), '');
begin
  if not public.is_admin() then raise exception 'Administrator access required.'; end if;
  if p_question_ids is null or cardinality(p_question_ids)<1 or cardinality(p_question_ids)>500 then
    raise exception 'Select between 1 and 500 question rows to route.';
  end if;
  if cardinality(p_question_ids)<>(select count(distinct x) from unnest(p_question_ids) x) then
    raise exception 'The selection contains duplicate question IDs. Clear the selection and try again.';
  end if;
  if not exists(select 1 from public.edu_exam_types where code=v_exam and is_active) then
    raise exception 'Choose an active examination destination.';
  end if;
  if v_subject is not null and not exists(select 1 from public.edu_subjects where code=v_subject and is_active) then
    raise exception 'Choose an active subject destination.';
  end if;

  select count(*) into v_expected
  from public.edu_questions q
  where q.id=any(p_question_ids) and q.is_active and q.review_status='published';
  if v_expected<>cardinality(p_question_ids) then
    raise exception 'Only published and active questions can be routed. Your selection contains % eligible row(s) out of %.',v_expected,cardinality(p_question_ids);
  end if;

  update public.edu_questions q
  set exam_codes=array(
        select distinct upper(btrim(code))
        from unnest(coalesce(q.exam_codes,'{}'::text[])||array[v_exam]) as codes(code)
        where nullif(btrim(code),'') is not null
        order by upper(btrim(code))
      ),
      subject_code=coalesce(v_subject,q.subject_code),
      programme_ids=case when coalesce(p_make_general,false) then '{}'::uuid[] else q.programme_ids end,
      updated_at=now()
  where q.id=any(p_question_ids) and q.is_active and q.review_status='published';

  get diagnostics v_updated=row_count;
  if v_updated<>v_expected then raise exception 'Only % of % selected questions could be routed. No partial routing was committed.',v_updated,v_expected; end if;

  return jsonb_build_object(
    'ok',true,'updated_count',v_updated,'exam_code',v_exam,
    'subject_code',v_subject,'subject_mode',case when v_subject is null then 'preserved' else 'reassigned' end,
    'programme_scope',case when coalesce(p_make_general,false) then 'general' else 'preserved' end
  );
end;
$$;
revoke all on function public.edu_admin_route_published_questions(uuid[],text,text,boolean) from public,anon;
grant execute on function public.edu_admin_route_published_questions(uuid[],text,text,boolean) to authenticated;

-- 6) Keep the familiar analytics keys but distinguish global published rows from
--    unique student-ready content. This avoids comparing a global row total with a
--    single exam/subject's deduplicated availability.
create or replace function public.edu_admin_analytics()
returns jsonb language plpgsql stable security definer set search_path=public as $$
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
    'published_question_rows',(select count(*) from public.edu_questions q where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id)),
    'unique_published_questions',(select count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text)) from public.edu_questions q where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id)),
    'blocked_questions',(select count(*) from public.edu_questions q where q.source_type='ai_draft' and q.review_status='approved' and not q.is_active and q.ai_reviewed_by is null and not q.publication_override),
    'rejected_questions',(select count(*) from public.edu_questions where review_status='rejected'),
    'invalid_published_questions',(select count(*) from public.edu_questions q where q.is_active and q.review_status='published' and not public.edu_question_student_eligible(q.id)),
    'unused_questions',(select count(distinct coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text)) from public.edu_questions q where q.is_active and q.review_status='published' and public.edu_question_student_eligible(q.id) and not exists(select 1 from public.edu_question_deliveries d where d.question_fingerprint=coalesce(nullif(q.duplicate_hash,''),public.edu_question_fingerprint(q.question_text),q.id::text) or d.question_id=q.id)),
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

comment on function public.edu_available_subjects(text,uuid) is
  'Returns unique valid published questions for the exact exam, subject, programme scope and student repetition history, plus row counts for duplicate diagnostics.';
comment on function public.edu_admin_question_destination_summary(text) is
  'Administrator-only breakdown of published row counts and unique student-eligible question counts by exact exam and subject destination.';
comment on function public.edu_admin_route_published_questions(uuid[],text,text,boolean) is
  'Administrator-only append routing for selected published questions; preserves existing exam destinations and programme scope unless explicitly changed.';
