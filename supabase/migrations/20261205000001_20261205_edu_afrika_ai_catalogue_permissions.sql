-- EDU-AFRIKA AI generation permissions: questions, subjects, topics and syllabus.
-- Apply after the EDU-AFRIKA catalogue, question-bank, syllabus-topic-library,
-- and AI Question Production Centre migrations.
-- These are server-side service_role grants only. Existing authenticated/admin
-- RLS policies and grants are intentionally left unchanged.

begin;

grant usage on schema public to service_role;

-- The AI Edge Function checks existing question text and inserts validated drafts.
grant select, insert
  on table public.edu_questions
  to service_role;

-- Read-only catalogue access for every subject/examination destination.
grant select
  on table
    public.edu_exam_types,
    public.edu_subjects,
    public.edu_exam_programmes,
    public.edu_subject_topics,
    public.edu_subject_topic_exam_map
  to service_role;

-- AI generation configuration and batch audit trail used by the Edge Function.
grant select, insert, update
  on table public.edu_ai_provider_configs,
                 public.edu_ai_generation_batches
  to service_role;

-- Insert and inspect unique fingerprints; delete claims only when a question
-- insert fails and the batch must release its reservations.
grant select, insert, delete
  on table public.edu_ai_question_fingerprint_claims
  to service_role;

commit;

-- Permission verification. Every returned value should be TRUE.
select 'edu_questions' as table_name,
       has_table_privilege('service_role', 'public.edu_questions', 'SELECT') as can_select,
       has_table_privilege('service_role', 'public.edu_questions', 'INSERT') as can_insert
union all
select 'edu_exam_types',
       has_table_privilege('service_role', 'public.edu_exam_types', 'SELECT'),
       true
union all
select 'edu_subjects',
       has_table_privilege('service_role', 'public.edu_subjects', 'SELECT'),
       true
union all
select 'edu_exam_programmes',
       has_table_privilege('service_role', 'public.edu_exam_programmes', 'SELECT'),
       true
union all
select 'edu_subject_topics',
       has_table_privilege('service_role', 'public.edu_subject_topics', 'SELECT'),
       true
union all
select 'edu_subject_topic_exam_map',
       has_table_privilege('service_role', 'public.edu_subject_topic_exam_map', 'SELECT'),
       true
union all
select 'edu_ai_provider_configs',
       has_table_privilege('service_role', 'public.edu_ai_provider_configs', 'SELECT'),
       has_table_privilege('service_role', 'public.edu_ai_provider_configs', 'INSERT')
union all
select 'edu_ai_generation_batches',
       has_table_privilege('service_role', 'public.edu_ai_generation_batches', 'SELECT'),
       has_table_privilege('service_role', 'public.edu_ai_generation_batches', 'INSERT')
union all
select 'edu_ai_question_fingerprint_claims',
       has_table_privilege('service_role', 'public.edu_ai_question_fingerprint_claims', 'SELECT'),
       has_table_privilege('service_role', 'public.edu_ai_question_fingerprint_claims', 'INSERT');
