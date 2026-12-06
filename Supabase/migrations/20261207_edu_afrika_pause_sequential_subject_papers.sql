-- EDU-AFRIKA: secure pause/resume for personal CBT and active-attempt restore.
-- Apply after 20261206_edu_afrika_automatic_topic_routing.sql and all earlier migrations.
-- Uses the secure EDU session credential helper already installed by the session migration.

begin;

alter table public.edu_exam_attempts
  add column if not exists paused_at timestamptz,
  add column if not exists total_paused_seconds integer not null default 0,
  add column if not exists paused_question_item_id uuid;

alter table public.edu_exam_attempts
  drop constraint if exists edu_exam_attempts_status_check;
alter table public.edu_exam_attempts
  add constraint edu_exam_attempts_status_check
  check (status in ('in_progress','paused','submitted','time_up'));

drop index if exists public.edu_one_active_attempt_per_student_idx;
create unique index edu_one_active_attempt_per_student_idx
  on public.edu_exam_attempts(student_id)
  where status in ('in_progress','paused');

-- Return both in-progress and paused papers so the student can resume the exact
-- same attempt after leaving the browser or signing in again.
create or replace function public.edu_get_active_attempt(p_password text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=auth.uid();
  v_attempt public.edu_exam_attempts%rowtype;
  v_questions jsonb;
begin
  if v_user is null or not public.edu_is_active_frnxup_member() then
    raise exception 'Your active Frnxup account is required.';
  end if;
  if not public.edu_student_credential_valid(v_user,p_password) then
    raise exception 'Your EDU-AFRIKA session is no longer valid.';
  end if;

  select * into v_attempt
  from public.edu_exam_attempts
  where student_id=v_user and status in ('in_progress','paused')
  order by started_at desc
  limit 1;
  if not found then return jsonb_build_object('active',false); end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',i.id,'order',i.question_order,'question',i.question_text,
    'subject_code',i.subject_code,'topic_code',i.topic_code,
    'question_type',i.question_type,'options',i.options,
    'marks',i.marks,'answer',i.student_answer,
    'question_expired',(i.timer_expires_at is not null and i.timer_expires_at<=clock_timestamp()
      and not (v_attempt.status='paused' and i.id is not distinct from v_attempt.paused_question_item_id))
  ) order by i.question_order),'[]'::jsonb)
  into v_questions
  from public.edu_attempt_items i
  where i.attempt_id=v_attempt.id;

  return jsonb_build_object(
    'active',true,'attempt_id',v_attempt.id,'exam_code',v_attempt.exam_code,
    'programme_id',v_attempt.programme_id,'programme_name',v_attempt.programme_name_snapshot,
    'exam_mode',v_attempt.exam_mode,'topic_code',v_attempt.revision_topic_code,
    'subject_codes',v_attempt.subject_codes,'duration_minutes',v_attempt.duration_minutes,
    'question_timer_enabled',v_attempt.question_timer_enabled,
    'question_timer_seconds',v_attempt.question_timer_seconds,
    'question_count',v_attempt.question_count,'total_marks',v_attempt.total_marks,
    'started_at',v_attempt.started_at,'is_paused',(v_attempt.status='paused'),
    'paused_at',v_attempt.paused_at,'total_paused_seconds',v_attempt.total_paused_seconds,
    'questions',v_questions
  );
end;
$$;
revoke all on function public.edu_get_active_attempt(text) from public,anon;
grant execute on function public.edu_get_active_attempt(text) to authenticated;

create or replace function public.edu_pause_exam(
  p_password text,
  p_attempt_id uuid,
  p_attempt_item_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=auth.uid();
  v_attempt public.edu_exam_attempts%rowtype;
  v_now timestamptz:=clock_timestamp();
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
  if not found then raise exception 'The examination attempt could not be found.'; end if;
  if v_attempt.status='paused' then
    return jsonb_build_object('ok',true,'is_paused',true,'paused_at',v_attempt.paused_at);
  end if;
  if v_attempt.status<>'in_progress' then
    raise exception 'This examination can no longer be paused.';
  end if;
  if v_now>v_attempt.started_at+make_interval(mins=>v_attempt.duration_minutes) then
    raise exception 'The examination time has ended. Submit the exam to view your result.';
  end if;
  if p_attempt_item_id is not null and not exists(
    select 1 from public.edu_attempt_items i
    where i.id=p_attempt_item_id and i.attempt_id=p_attempt_id
  ) then raise exception 'The current question does not belong to this examination.'; end if;

  update public.edu_exam_attempts
  set status='paused',paused_at=v_now,paused_question_item_id=p_attempt_item_id
  where id=p_attempt_id;

  return jsonb_build_object('ok',true,'is_paused',true,'paused_at',v_now);
end;
$$;
revoke all on function public.edu_pause_exam(text,uuid,uuid) from public,anon;
grant execute on function public.edu_pause_exam(text,uuid,uuid) to authenticated;

create or replace function public.edu_resume_exam(p_password text,p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=auth.uid();
  v_attempt public.edu_exam_attempts%rowtype;
  v_now timestamptz:=clock_timestamp();
  v_pause interval;
  v_started timestamptz;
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
  if not found then raise exception 'The examination attempt could not be found.'; end if;
  if v_attempt.status<>'paused' or v_attempt.paused_at is null then
    raise exception 'This examination is not currently paused.';
  end if;

  v_pause:=greatest(interval '0 seconds',v_now-v_attempt.paused_at);
  -- Freeze only the active question's remaining timer. Earlier questions keep
  -- their original expiry and cannot gain extra time by pausing later.
  if v_attempt.paused_question_item_id is not null then
    update public.edu_attempt_items
    set timer_expires_at=case
          when timer_expires_at>v_attempt.paused_at then timer_expires_at+v_pause
          else timer_expires_at
        end,
        timer_started_at=case
          when timer_started_at is not null and timer_expires_at>v_attempt.paused_at then timer_started_at+v_pause
          else timer_started_at
        end
    where id=v_attempt.paused_question_item_id
      and attempt_id=p_attempt_id
      and timer_expires_at is not null;
  end if;

  v_started:=v_attempt.started_at+v_pause;
  update public.edu_exam_attempts
  set status='in_progress',started_at=v_started,paused_at=null,
      paused_question_item_id=null,
      total_paused_seconds=coalesce(total_paused_seconds,0)+ceil(extract(epoch from v_pause))::integer
  where id=p_attempt_id;

  return jsonb_build_object('ok',true,'is_paused',false,'started_at',v_started,
    'server_now',v_now,'pause_seconds',ceil(extract(epoch from v_pause))::integer);
end;
$$;
revoke all on function public.edu_resume_exam(text,uuid) from public,anon;
grant execute on function public.edu_resume_exam(text,uuid) to authenticated;

-- A paused paper is still an unfinished attempt. Update the existing allocator's
-- guard so a second paper cannot be started while the first one is paused.
do $$
declare
  v_function oid:=to_regprocedure('public.edu_start_exam(text,text,text[],text[],integer,boolean,uuid,text,text,boolean)');
  v_definition text;
  v_updated text;
begin
  if v_function is null then
    raise exception 'The current edu_start_exam function was not found. Apply the EDU-AFRIKA question-bank migrations first.';
  end if;
  v_definition:=pg_get_functiondef(v_function);
  v_updated:=regexp_replace(
    v_definition,
    $pattern$where\s+student_id\s*=\s*v_user\s+and\s+status\s*=\s*'in_progress'$pattern$,
    $replacement$where student_id=v_user and status in ('in_progress','paused')$replacement$,
    'g'
  );
  if v_updated=v_definition and position('status in (''in_progress'',''paused'')' in v_definition)=0 then
    raise exception 'Could not update the active-attempt guard in edu_start_exam. Check the installed allocator migration.';
  elsif v_updated<>v_definition then
    execute v_updated;
  end if;
end;
$$;

notify pgrst, 'reload schema';
commit;
