-- EDU-AFRIKA approved-question direct publication workflow.
-- Apply AFTER 20261204_edu_afrika_question_pipeline_repair.sql.
-- Syllabus mapping verification is retained as descriptive metadata but is no longer
-- a condition for AI question publication or student delivery. Approval / audited
-- administrator direct release and structural validation remain enforced.


create or replace function public.edu_question_student_eligible(p_question_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(
    select 1 from public.edu_questions q
    where q.id=p_question_id and q.is_active and q.review_status='published'
      and public.edu_question_delivery_valid(q.question_type,q.options,q.correct_answer)
      and (coalesce(q.source_type,'admin_authored') <> 'ai_draft' or
        q.ai_reviewed_by is not null or q.publication_override)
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


-- Keep the admin subject/exam coverage report consistent with the new publish rules.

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
        (q.ai_reviewed_by is null and not q.publication_override)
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


-- Dashboard blocked counts now reflect approval state only, not syllabus verification.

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
    'blocked_questions',(select count(*) from public.edu_questions q where q.source_type='ai_draft' and q.review_status='approved' and not q.is_active and (q.ai_reviewed_by is null and not q.publication_override)),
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


comment on function public.edu_question_student_eligible(uuid) is
  'AI questions are student-eligible when published, structurally valid, and approved or released by an audited administrator override. Syllabus verification is informational, not a publication gate.';
