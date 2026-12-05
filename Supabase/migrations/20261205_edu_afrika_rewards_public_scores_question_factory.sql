-- EDU-AFRIKA: exam readiness/reward/share support and scalable question-factory queue.
-- Apply after 20261205_edu_afrika_unlimited_repeat_practice_shuffle.sql and all earlier EDU migrations.
-- This migration does not expose answer keys or student identity in public leaderboard queries.

begin;

-- -----------------------------------------------------------------------------
-- 1. Student achievements and anti-abuse points ledger
-- -----------------------------------------------------------------------------
create table if not exists public.edu_student_rewards (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null unique references public.edu_exam_attempts(id) on delete cascade,
  student_id uuid not null references public.edu_students(user_id) on delete cascade,
  exam_code text not null references public.edu_exam_types(code),
  percentage numeric(6,2) not null default 0 check (percentage between 0 and 100),
  reward_code text not null check (reward_code in ('diamond','gold','silver','bronze','aluminium','flower')),
  reward_label text not null,
  reward_emoji text not null,
  base_points integer not null default 0 check (base_points >= 0),
  points_earned integer not null default 0 check (points_earned >= 0),
  points_awarded_today boolean not null default false,
  reward_date date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists edu_student_rewards_student_recent_idx
  on public.edu_student_rewards(student_id,created_at desc);
create index if not exists edu_student_rewards_student_points_idx
  on public.edu_student_rewards(student_id,points_earned desc);
create unique index if not exists edu_student_rewards_daily_points_idx
  on public.edu_student_rewards(student_id,exam_code,reward_date)
  where points_awarded_today;
alter table public.edu_student_rewards enable row level security;
revoke all on public.edu_student_rewards from public,anon,authenticated;
grant all on public.edu_student_rewards to service_role;

create or replace function public.edu_record_exam_reward()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare
  v_pct numeric(6,2);
  v_code text;
  v_label text;
  v_emoji text;
  v_points integer;
  v_inserted uuid;
  v_day date:=current_date;
begin
  if old.status='in_progress' and new.status in ('submitted','time_up') then
    v_pct:=case when coalesce(new.total_marks,0)<=0 then 0 else round((coalesce(new.earned_marks,0)/new.total_marks)*100,2) end;
    if v_pct>=95 then v_code:='diamond';v_label:='Diamond Achievement';v_emoji:='💎';v_points:=50;
    elsif v_pct>=85 then v_code:='gold';v_label:='Gold Achievement';v_emoji:='🪙';v_points:=35;
    elsif v_pct>=75 then v_code:='silver';v_label:='Silver Achievement';v_emoji:='🥈';v_points:=25;
    elsif v_pct>=60 then v_code:='bronze';v_label:='Bronze Achievement';v_emoji:='🥉';v_points:=15;
    elsif v_pct>=40 then v_code:='aluminium';v_label:='Aluminum Achievement';v_emoji:='⚙️';v_points:=8;
    else v_code:='flower';v_label:='Participation Flower';v_emoji:='🌹';v_points:=3;
    end if;

    insert into public.edu_student_rewards(
      attempt_id,student_id,exam_code,percentage,reward_code,reward_label,reward_emoji,
      base_points,points_earned,points_awarded_today,reward_date
    ) values (
      new.id,new.student_id,new.exam_code,v_pct,v_code,v_label,v_emoji,
      v_points,v_points,true,v_day
    )
    on conflict (student_id,exam_code,reward_date) where points_awarded_today do nothing
    returning id into v_inserted;

    if v_inserted is null then
      -- Keep the badge on every attempt, but award points only once per student/exam/day.
      insert into public.edu_student_rewards(
        attempt_id,student_id,exam_code,percentage,reward_code,reward_label,reward_emoji,
        base_points,points_earned,points_awarded_today,reward_date
      ) values (
        new.id,new.student_id,new.exam_code,v_pct,v_code,v_label,v_emoji,
        v_points,0,false,v_day
      ) on conflict (attempt_id) do nothing;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists edu_exam_attempt_reward_trigger on public.edu_exam_attempts;
create trigger edu_exam_attempt_reward_trigger
after update of status on public.edu_exam_attempts
for each row execute function public.edu_record_exam_reward();

create or replace function public.edu_get_attempt_reward(p_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_user uuid:=auth.uid(); v_result jsonb;
begin
  if v_user is null or not public.edu_is_active_frnxup_member() then raise exception 'Sign in to view your EDU-AFRIKA award.'; end if;
  select jsonb_build_object(
    'reward_code',r.reward_code,'reward_label',r.reward_label,'reward_emoji',r.reward_emoji,
    'percentage',r.percentage,'base_points',r.base_points,'points_earned',r.points_earned,
    'points_awarded_today',r.points_awarded_today,
    'reward_description',case r.reward_code
      when 'diamond' then 'Outstanding result: 95% or above.'
      when 'gold' then 'Excellent result: 85% to 94.99%.'
      when 'silver' then 'Strong result: 75% to 84.99%.'
      when 'bronze' then 'Good progress: 60% to 74.99%.'
      when 'aluminium' then 'Building your mastery: 40% to 59.99%.'
      else 'You completed the examination. Keep learning and improving.' end,
    'created_at',r.created_at
  ) into v_result
  from public.edu_student_rewards r
  join public.edu_exam_attempts a on a.id=r.attempt_id
  where r.attempt_id=p_attempt_id and a.student_id=v_user;
  return coalesce(v_result,'{}'::jsonb);
end;
$$;
revoke all on function public.edu_get_attempt_reward(uuid) from public,anon;
grant execute on function public.edu_get_attempt_reward(uuid) to authenticated;

create or replace function public.edu_get_student_reward_summary()
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_user uuid:=auth.uid(); v_result jsonb;
begin
  if v_user is null or not public.edu_is_active_frnxup_member() then raise exception 'Sign in to view your rewards.'; end if;
  select jsonb_build_object(
    'total_points',coalesce(sum(points_earned),0),
    'completed_awards',count(*),
    'diamond_count',count(*) filter(where reward_code='diamond'),
    'gold_count',count(*) filter(where reward_code='gold'),
    'silver_count',count(*) filter(where reward_code='silver'),
    'bronze_count',count(*) filter(where reward_code='bronze'),
    'aluminium_count',count(*) filter(where reward_code='aluminium'),
    'flower_count',count(*) filter(where reward_code='flower'),
    'recent_awards',coalesce(jsonb_agg(jsonb_build_object('reward_label',reward_label,'reward_emoji',reward_emoji,'percentage',percentage,'points_earned',points_earned,'created_at',created_at) order by created_at desc) filter(where created_at is not null),'[]'::jsonb)
  ) into v_result from public.edu_student_rewards where student_id=v_user;
  return coalesce(v_result,'{}'::jsonb);
end;
$$;
revoke all on function public.edu_get_student_reward_summary() from public,anon;
grant execute on function public.edu_get_student_reward_summary() to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Opt-in public score cards. No email, auth ID, roll number or answer data.
-- -----------------------------------------------------------------------------
create table if not exists public.edu_public_score_shares (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null unique references public.edu_exam_attempts(id) on delete cascade,
  student_id uuid not null references public.edu_students(user_id) on delete cascade,
  public_name text not null check (char_length(public_name) between 2 and 60),
  exam_code text not null references public.edu_exam_types(code),
  subject_codes text[] not null default '{}',
  percentage numeric(6,2) not null check (percentage between 0 and 100),
  reward_code text not null,
  reward_label text not null,
  reward_emoji text not null,
  points_earned integer not null default 0,
  is_public boolean not null default true,
  consented_at timestamptz not null default now(),
  shared_at timestamptz not null default now()
);
alter table public.edu_public_score_shares add column if not exists total_questions integer not null default 0;
alter table public.edu_public_score_shares add column if not exists correct_answers integer not null default 0;
alter table public.edu_public_score_shares add column if not exists subject_performance jsonb not null default '[]'::jsonb;
create index if not exists edu_public_score_shares_public_rank_idx
  on public.edu_public_score_shares(is_public,percentage desc,shared_at desc);
alter table public.edu_public_score_shares enable row level security;
revoke all on public.edu_public_score_shares from public,anon,authenticated;
grant all on public.edu_public_score_shares to service_role;

create or replace function public.edu_share_attempt_score(
  p_session_token text,
  p_attempt_id uuid,
  p_public_name text,
  p_consent boolean
) returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=auth.uid();
  v_attempt public.edu_exam_attempts%rowtype;
  v_reward public.edu_student_rewards%rowtype;
  v_name text;
  v_pct numeric(6,2);
  v_share_id uuid;
  v_total_questions integer:=0;
  v_correct_answers integer:=0;
  v_subject_performance jsonb:='[]'::jsonb;
begin
  if v_user is null or not public.edu_is_active_frnxup_member()
     or not public.edu_student_credential_valid(v_user,p_session_token) then
    raise exception 'Your EDU-AFRIKA session is invalid or expired. Sign in again before sharing.';
  end if;
  if p_consent is distinct from true then raise exception 'Explicit public-sharing consent is required.'; end if;
  v_name:=left(regexp_replace(btrim(coalesce(p_public_name,'')),'[[:cntrl:]]','','g'),60);
  if char_length(v_name)<2 then raise exception 'Enter a public display name between 2 and 60 characters.'; end if;
  select * into v_attempt from public.edu_exam_attempts where id=p_attempt_id and student_id=v_user and status in ('submitted','time_up');
  if not found then raise exception 'Only your completed examination results can be shared.'; end if;
  select * into v_reward from public.edu_student_rewards where attempt_id=p_attempt_id and student_id=v_user;
  if not found then raise exception 'Your achievement record is not ready yet. Refresh your result and try again.'; end if;
  v_pct:=case when coalesce(v_attempt.total_marks,0)<=0 then 0 else round((v_attempt.earned_marks/v_attempt.total_marks)*100,2) end;
  select count(*)::integer,count(*) filter(where is_correct is true)::integer
    into v_total_questions,v_correct_answers
    from public.edu_attempt_items where attempt_id=p_attempt_id;
  select coalesce(jsonb_agg(jsonb_build_object('subject_code',x.subject_code,'subject_name',x.subject_name,'attempted',x.attempted,'correct',x.correct,'accuracy',case when x.attempted=0 then 0 else round(x.correct::numeric/x.attempted*100,1) end) order by x.subject_name),'[]'::jsonb)
    into v_subject_performance
    from (
      select i.subject_code,coalesce(s.name,i.subject_code) subject_name,count(*)::integer attempted,count(*) filter(where i.is_correct is true)::integer correct
      from public.edu_attempt_items i left join public.edu_subjects s on s.code=i.subject_code
      where i.attempt_id=p_attempt_id group by i.subject_code,s.name
    ) x;
  insert into public.edu_public_score_shares(
    attempt_id,student_id,public_name,exam_code,subject_codes,percentage,
    reward_code,reward_label,reward_emoji,points_earned,total_questions,correct_answers,subject_performance,is_public,consented_at,shared_at
  ) values (
    p_attempt_id,v_user,v_name,v_attempt.exam_code,v_attempt.subject_codes,v_pct,
    v_reward.reward_code,v_reward.reward_label,v_reward.reward_emoji,v_reward.points_earned,v_total_questions,v_correct_answers,v_subject_performance,true,now(),now()
  )
  on conflict (attempt_id) do update set
    public_name=excluded.public_name,percentage=excluded.percentage,
    reward_code=excluded.reward_code,reward_label=excluded.reward_label,reward_emoji=excluded.reward_emoji,
    points_earned=excluded.points_earned,total_questions=excluded.total_questions,correct_answers=excluded.correct_answers,
    subject_performance=excluded.subject_performance,is_public=true,consented_at=now(),shared_at=now()
  where public.edu_public_score_shares.student_id=v_user
  returning id into v_share_id;
  if v_share_id is null then raise exception 'This score share could not be updated for your account.'; end if;
  return jsonb_build_object('ok',true,'share_id',v_share_id,'message','Your score and award have been shared publicly.','public_url','/Edu-Afrika/public-scores.html');
end;
$$;
revoke all on function public.edu_share_attempt_score(text,uuid,text,boolean) from public,anon;
grant execute on function public.edu_share_attempt_score(text,uuid,text,boolean) to authenticated;

drop function if exists public.edu_public_score_leaderboard(integer);
create function public.edu_public_score_leaderboard(p_limit integer default 50)
returns table(
  public_name text,exam_code text,exam_name text,subject_names text[],percentage numeric,
  total_questions integer,correct_answers integer,subject_performance jsonb,
  reward_label text,reward_emoji text,points_earned integer,shared_at timestamptz
) language sql stable security definer set search_path=public,auth as $$
  select s.public_name,s.exam_code,coalesce(e.name,s.exam_code),
    coalesce(array(select distinct su.name from unnest(s.subject_codes) c(code) join public.edu_subjects su on su.code=c.code order by su.name),'{}'::text[]),
    s.percentage,s.total_questions,s.correct_answers,s.subject_performance,s.reward_label,s.reward_emoji,s.points_earned,s.shared_at
  from public.edu_public_score_shares s
  left join public.edu_exam_types e on e.code=s.exam_code
  where s.is_public=true
  order by s.percentage desc,s.shared_at desc
  limit greatest(1,least(coalesce(p_limit,50),100));
$$;
revoke all on function public.edu_public_score_leaderboard(integer) from public;
grant execute on function public.edu_public_score_leaderboard(integer) to anon,authenticated;

-- -----------------------------------------------------------------------------
-- 3. Durable question factory targets and resumable micro-batch queue
-- -----------------------------------------------------------------------------
create table if not exists public.edu_ai_topic_targets (
  id uuid primary key default gen_random_uuid(),
  exam_code text not null references public.edu_exam_types(code) on delete cascade,
  subject_code text not null references public.edu_subjects(code) on delete cascade,
  topic_code text not null,
  programme_id uuid references public.edu_exam_programmes(id) on delete cascade,
  target_questions integer not null check (target_questions between 1 and 3000000),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists edu_ai_topic_targets_scope_idx
  on public.edu_ai_topic_targets(exam_code,subject_code,topic_code,coalesce(programme_id,'00000000-0000-0000-0000-000000000000'::uuid));

create table if not exists public.edu_ai_question_factory_jobs (
  id uuid primary key default gen_random_uuid(),
  target_id uuid not null references public.edu_ai_topic_targets(id) on delete cascade,
  exam_code text not null,
  subject_code text not null,
  topic_code text not null,
  programme_id uuid references public.edu_exam_programmes(id) on delete set null,
  provider_code text not null references public.edu_ai_provider_configs(provider_code),
  target_question_count integer not null check (target_question_count between 1 and 3000000),
  starting_question_count integer not null default 0,
  batch_size integer not null default 25 check (batch_size in (25,50)),
  generation_format text not null default 'mixed' check (generation_format in ('mixed','mcq','fill_gap')),
  difficulty text not null default 'mixed' check (difficulty in ('mixed','easy','medium','hard')),
  syllabus_year integer,
  second_pass_check boolean not null default true,
  accepted_count integer not null default 0,
  generated_count integer not null default 0,
  duplicate_count integer not null default 0,
  invalid_count integer not null default 0,
  attempt_count integer not null default 0,
  empty_streak integer not null default 0,
  status text not null default 'queued' check (status in ('queued','running','paused','completed','failed','cancelled')),
  worker_user_id uuid references auth.users(id) on delete set null,
  lease_expires_at timestamptz,
  last_error text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists edu_ai_question_factory_jobs_claim_idx
  on public.edu_ai_question_factory_jobs(status,created_at)
  where status in ('queued','running');
with ranked_active_jobs as (
  select id,row_number() over(partition by target_id order by created_at desc,id desc) as rn
  from public.edu_ai_question_factory_jobs where status in ('queued','running')
)
update public.edu_ai_question_factory_jobs j set status='cancelled',worker_user_id=null,lease_expires_at=null,
  last_error='Superseded by a newer active job for the same topic target.'
from ranked_active_jobs r where j.id=r.id and r.rn>1;
create unique index if not exists edu_ai_question_factory_one_active_job_per_topic_idx
  on public.edu_ai_question_factory_jobs(target_id) where status in ('queued','running');
create index if not exists edu_questions_factory_lookup_idx
  on public.edu_questions(subject_code,topic_code,review_status,is_active,duplicate_hash);
create index if not exists edu_questions_duplicate_hash_factory_lookup_idx
  on public.edu_questions(duplicate_hash);
create index if not exists edu_questions_factory_exam_codes_idx
  on public.edu_questions using gin(exam_codes);

alter table public.edu_ai_topic_targets enable row level security;
alter table public.edu_ai_question_factory_jobs enable row level security;
revoke all on public.edu_ai_topic_targets from public,anon,authenticated;
revoke all on public.edu_ai_question_factory_jobs from public,anon,authenticated;
grant select on public.edu_ai_topic_targets,public.edu_ai_question_factory_jobs to authenticated;
grant all on public.edu_ai_topic_targets,public.edu_ai_question_factory_jobs to service_role;
drop policy if exists edu_ai_topic_targets_admin_read on public.edu_ai_topic_targets;
create policy edu_ai_topic_targets_admin_read on public.edu_ai_topic_targets for select to authenticated using (public.is_admin());
drop policy if exists edu_ai_question_factory_jobs_admin_read on public.edu_ai_question_factory_jobs;
create policy edu_ai_question_factory_jobs_admin_read on public.edu_ai_question_factory_jobs for select to authenticated using (public.is_admin());

create or replace function public.edu_admin_queue_question_factory_job(
  p_exam_code text,p_subject_code text,p_topic_code text,p_programme_id uuid,
  p_provider_code text,p_target_count integer,p_batch_size integer,
  p_format text default 'mixed',p_difficulty text default 'mixed',
  p_syllabus_year integer default null,p_second_pass_check boolean default true
) returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare
  v_user uuid:=auth.uid();v_exam text:=upper(btrim(coalesce(p_exam_code,'')));
  v_subject text:=upper(btrim(coalesce(p_subject_code,'')));v_topic text:=upper(btrim(coalesce(p_topic_code,'')));
  v_target uuid;v_current integer:=0;v_remaining integer;v_job uuid;v_existing public.edu_ai_question_factory_jobs%rowtype;
begin
  if v_user is null or not public.is_admin() then raise exception 'Administrator access is required to queue question generation.'; end if;
  if p_target_count is null or p_target_count<1 or p_target_count>3000000 then raise exception 'Choose a target between 1 and 3,000,000 questions for this topic.'; end if;
  if p_batch_size is null or p_batch_size not in (25,50) then raise exception 'Choose a generation batch size of 25 or 50.'; end if;
  if p_format not in ('mixed','mcq','fill_gap') or p_difficulty not in ('mixed','easy','medium','hard') then raise exception 'Choose valid question format and difficulty values.'; end if;
  if not exists(select 1 from public.edu_exam_types where code=v_exam and is_active) then raise exception 'The selected examination is not active.'; end if;
  if not exists(select 1 from public.edu_subjects where code=v_subject and is_active) then raise exception 'The selected subject is not active.'; end if;
  if not exists(select 1 from public.edu_subject_topics where subject_code=v_subject and topic_code=v_topic and is_active) then raise exception 'Choose an active syllabus topic for this subject.'; end if;
  if not exists(select 1 from public.edu_subject_topic_exam_map m join public.edu_subject_topics t on t.id=m.topic_id where m.exam_code=v_exam and m.subject_code=v_subject and m.is_active and t.topic_code=v_topic and t.is_active) then raise exception 'The topic is not actively mapped to the selected examination and subject.'; end if;
  if not exists(select 1 from public.edu_ai_provider_configs where provider_code=p_provider_code and is_enabled) then raise exception 'Choose a configured and enabled AI provider.'; end if;
  if p_programme_id is not null and not exists(select 1 from public.edu_exam_programmes where id=p_programme_id and exam_code=v_exam and is_active and is_verified) then raise exception 'The programme must be active and verified.'; end if;

  select count(distinct coalesce(nullif(q.duplicate_hash,''),md5(regexp_replace(lower(btrim(q.question_text)),'[[:space:]]+',' ','g'))))::integer into v_current
  from public.edu_questions q
  where q.subject_code=v_subject and q.topic_code=v_topic and v_exam=any(q.exam_codes)
    and q.review_status<>'rejected'
    and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (p_programme_id is not null and p_programme_id=any(q.programme_ids)));
  v_remaining:=greatest(0,p_target_count-v_current);
  insert into public.edu_ai_topic_targets(exam_code,subject_code,topic_code,programme_id,target_questions,created_by,updated_at)
  values(v_exam,v_subject,v_topic,p_programme_id,p_target_count,v_user,now())
  on conflict (exam_code,subject_code,topic_code,(coalesce(programme_id,'00000000-0000-0000-0000-000000000000'::uuid)))
  do update set target_questions=excluded.target_questions,updated_by=excluded.created_by,updated_at=now()
  returning id into v_target;
  if v_remaining=0 then return jsonb_build_object('ok',true,'target_id',v_target,'current_count',v_current,'target_count',p_target_count,'remaining_count',0,'message','This topic has already reached its requested question target.'); end if;
  select * into v_existing from public.edu_ai_question_factory_jobs
  where target_id=v_target and status in ('queued','running')
  order by created_at desc limit 1;
  if found then
    return jsonb_build_object('ok',true,'job_id',v_existing.id,'target_id',v_target,'current_count',v_current,
      'target_count',p_target_count,'remaining_count',greatest(0,p_target_count-v_existing.starting_question_count-v_existing.accepted_count),
      'message','A generation job for this topic is already queued or running. The existing job will be continued instead of creating a duplicate worker.');
  end if;
  insert into public.edu_ai_question_factory_jobs(
    target_id,exam_code,subject_code,topic_code,programme_id,provider_code,target_question_count,
    starting_question_count,batch_size,generation_format,difficulty,syllabus_year,second_pass_check,created_by
  ) values (
    v_target,v_exam,v_subject,v_topic,p_programme_id,p_provider_code,p_target_count,
    v_current,p_batch_size,p_format,p_difficulty,p_syllabus_year,coalesce(p_second_pass_check,true),v_user
  ) returning id into v_job;
  return jsonb_build_object('ok',true,'job_id',v_job,'target_id',v_target,'current_count',v_current,'target_count',p_target_count,'remaining_count',v_remaining,'message',format('Question generation queued: %s additional accepted question(s) are needed.',v_remaining));
end;
$$;
revoke all on function public.edu_admin_queue_question_factory_job(text,text,text,uuid,text,integer,integer,text,text,integer,boolean) from public,anon;
grant execute on function public.edu_admin_queue_question_factory_job(text,text,text,uuid,text,integer,integer,text,text,integer,boolean) to authenticated;

create or replace function public.edu_admin_claim_question_factory_job()
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=auth.uid();v_job public.edu_ai_question_factory_jobs%rowtype;
begin
  if v_user is null or not public.is_admin() then raise exception 'Administrator access is required.'; end if;
  select * into v_job from public.edu_ai_question_factory_jobs
  where (status='queued' or (status='running' and lease_expires_at<now()))
    and starting_question_count+accepted_count<target_question_count
  order by created_at for update skip locked limit 1;
  if not found then return null; end if;
  update public.edu_ai_question_factory_jobs set status='running',worker_user_id=v_user,
    lease_expires_at=now()+interval '10 minutes',attempt_count=attempt_count+1,updated_at=now()
  where id=v_job.id returning * into v_job;
  return to_jsonb(v_job);
end;
$$;
revoke all on function public.edu_admin_claim_question_factory_job() from public,anon;
grant execute on function public.edu_admin_claim_question_factory_job() to authenticated;

create or replace function public.edu_admin_finish_question_factory_batch(
  p_job_id uuid,p_generated integer,p_accepted integer,p_duplicates integer,p_invalid integer,p_error text default ''
) returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=auth.uid();v_job public.edu_ai_question_factory_jobs%rowtype;v_status text;v_streak integer;v_error text:=left(coalesce(p_error,''),1000);
begin
  if v_user is null or not public.is_admin() then raise exception 'Administrator access is required.'; end if;
  select * into v_job from public.edu_ai_question_factory_jobs where id=p_job_id and worker_user_id=v_user for update;
  if not found then raise exception 'The generation job is not currently leased to this administrator.'; end if;
  v_streak:=case when p_accepted>0 then 0 else v_job.empty_streak+1 end;
  if v_job.status='paused' then v_status:='paused';
  elsif v_job.starting_question_count+v_job.accepted_count+greatest(0,coalesce(p_accepted,0))>=v_job.target_question_count then v_status:='completed';
  elsif v_streak>=8 or v_error ilike '%daily limit%' or v_error ilike '%429%' or v_error ilike '%quota%' then v_status:='paused';
  else v_status:='queued'; end if;
  update public.edu_ai_question_factory_jobs set
    generated_count=generated_count+greatest(0,coalesce(p_generated,0)),
    accepted_count=accepted_count+greatest(0,coalesce(p_accepted,0)),
    duplicate_count=duplicate_count+greatest(0,coalesce(p_duplicates,0)),
    invalid_count=invalid_count+greatest(0,coalesce(p_invalid,0)),
    empty_streak=v_streak,status=v_status,lease_expires_at=null,
    last_error=v_error,worker_user_id=null,updated_at=now(),
    completed_at=case when v_status='completed' then now() else null end
  where id=p_job_id returning * into v_job;
  return jsonb_build_object('ok',true,'job_id',v_job.id,'status',v_job.status,'accepted_count',v_job.accepted_count,
    'generated_count',v_job.generated_count,'target_count',v_job.target_question_count,
    'progress_percent',round(least(100,(v_job.starting_question_count+v_job.accepted_count)::numeric/nullif(v_job.target_question_count,0)*100),2),
    'message',case when v_status='completed' then 'This topic has reached its configured question target.' when v_status='paused' then 'The job is paused. Review the provider quota or last error, then resume it.' else 'Batch saved. The next generation batch is queued.' end);
end;
$$;
revoke all on function public.edu_admin_finish_question_factory_batch(uuid,integer,integer,integer,integer,text) from public,anon;
grant execute on function public.edu_admin_finish_question_factory_batch(uuid,integer,integer,integer,integer,text) to authenticated;

create or replace function public.edu_admin_pause_question_factory_job(p_job_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'Administrator access is required.'; end if;
  update public.edu_ai_question_factory_jobs set status='paused',lease_expires_at=null,worker_user_id=null,updated_at=now()
  where id=p_job_id and status in ('queued','running');
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.edu_admin_pause_question_factory_job(uuid) from public,anon;
grant execute on function public.edu_admin_pause_question_factory_job(uuid) to authenticated;

create or replace function public.edu_admin_resume_question_factory_job(p_job_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_row public.edu_ai_question_factory_jobs%rowtype;
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'Administrator access is required.'; end if;
  update public.edu_ai_question_factory_jobs set status='queued',empty_streak=0,last_error='',worker_user_id=null,lease_expires_at=null,updated_at=now(),completed_at=null
  where id=p_job_id and status in ('paused','failed') returning * into v_row;
  if not found then raise exception 'This job cannot be resumed from its current status.'; end if;
  return jsonb_build_object('ok',true,'job_id',v_row.id,'status',v_row.status);
end;
$$;
revoke all on function public.edu_admin_resume_question_factory_job(uuid) from public,anon;
grant execute on function public.edu_admin_resume_question_factory_job(uuid) to authenticated;

create or replace function public.edu_admin_question_factory_overview()
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_result jsonb;
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'Administrator access is required.'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'target_id',t.id,'exam_code',t.exam_code,'subject_code',t.subject_code,'topic_code',t.topic_code,
    'target_questions',t.target_questions,'current_count',coalesce(c.current_count,0),
    'published_count',coalesce(c.published_count,0),'draft_count',coalesce(c.draft_count,0),
    'rejected_count',coalesce(c.rejected_count,0),'updated_at',t.updated_at,
    'latest_job',j.id,'job_status',j.status,'job_accepted',j.accepted_count,'job_generated',j.generated_count,
    'job_target',j.target_question_count,'job_error',j.last_error
  ) order by t.updated_at desc),'[]'::jsonb) into v_result
  from public.edu_ai_topic_targets t
  left join lateral (
    select count(distinct coalesce(nullif(q.duplicate_hash,''),md5(regexp_replace(lower(btrim(q.question_text)),'[[:space:]]+',' ','g')))) filter(where q.review_status<>'rejected')::integer current_count,
      count(distinct coalesce(nullif(q.duplicate_hash,''),md5(regexp_replace(lower(btrim(q.question_text)),'[[:space:]]+',' ','g')))) filter(where q.review_status='published' and q.is_active)::integer published_count,
      count(distinct coalesce(nullif(q.duplicate_hash,''),md5(regexp_replace(lower(btrim(q.question_text)),'[[:space:]]+',' ','g')))) filter(where q.review_status in ('draft','review','approved'))::integer draft_count,
      count(distinct coalesce(nullif(q.duplicate_hash,''),md5(regexp_replace(lower(btrim(q.question_text)),'[[:space:]]+',' ','g')))) filter(where q.review_status='rejected')::integer rejected_count
    from public.edu_questions q
    where q.subject_code=t.subject_code and q.topic_code=t.topic_code and t.exam_code=any(q.exam_codes)
      and (cardinality(coalesce(q.programme_ids,'{}'::uuid[]))=0 or (t.programme_id is not null and t.programme_id=any(q.programme_ids)))
  ) c on true
  left join lateral (select * from public.edu_ai_question_factory_jobs x where x.target_id=t.id order by x.created_at desc limit 1) j on true;
  return v_result;
end;
$$;
revoke all on function public.edu_admin_question_factory_overview() from public,anon;
grant execute on function public.edu_admin_question_factory_overview() to authenticated;


-- ----------------------------------------------------------------------------
-- 4. Public sharing controls: inspect and revoke consent at any time.
-- ----------------------------------------------------------------------------
create or replace function public.edu_get_attempt_share_status(p_session_token text,p_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_user uuid:=auth.uid();v_row public.edu_public_score_shares%rowtype;
begin
  if v_user is null or not public.edu_is_active_frnxup_member()
     or not public.edu_student_credential_valid(v_user,p_session_token) then
    raise exception 'Your EDU-AFRIKA session is invalid or expired.';
  end if;
  select * into v_row from public.edu_public_score_shares
  where attempt_id=p_attempt_id and student_id=v_user;
  return jsonb_build_object('is_public',coalesce(v_row.is_public,false),'shared_at',v_row.shared_at);
end;
$$;
revoke all on function public.edu_get_attempt_share_status(text,uuid) from public,anon;
grant execute on function public.edu_get_attempt_share_status(text,uuid) to authenticated;

create or replace function public.edu_unshare_attempt_score(p_session_token text,p_attempt_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare v_user uuid:=auth.uid();v_count integer;
begin
  if v_user is null or not public.edu_is_active_frnxup_member()
     or not public.edu_student_credential_valid(v_user,p_session_token) then
    raise exception 'Your EDU-AFRIKA session is invalid or expired.';
  end if;
  update public.edu_public_score_shares set is_public=false
  where attempt_id=p_attempt_id and student_id=v_user and is_public=true;
  get diagnostics v_count=row_count;
  return jsonb_build_object('ok',true,'is_public',false,'message',case when v_count>0 then 'Your score has been removed from the public achievements page. Your private result remains saved.' else 'This score is already private.' end);
end;
$$;
revoke all on function public.edu_unshare_attempt_score(text,uuid) from public,anon;
grant execute on function public.edu_unshare_attempt_score(text,uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 5. Question version history and quality-audit trail.
-- Existing AI batch rows already preserve provider/model/token/cost/quality summary.
-- The new tables add immutable question snapshots and per-question review flags.
-- ----------------------------------------------------------------------------
create table if not exists public.edu_question_versions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null,
  version_no integer not null,
  change_kind text not null check (change_kind in ('created','updated')),
  question_snapshot jsonb not null,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(question_id,version_no)
);
create index if not exists edu_question_versions_recent_idx on public.edu_question_versions(question_id,version_no desc);
alter table public.edu_question_versions enable row level security;
revoke all on public.edu_question_versions from public,anon,authenticated;
grant select on public.edu_question_versions to authenticated;
grant all on public.edu_question_versions to service_role;
drop policy if exists edu_question_versions_admin_read on public.edu_question_versions;
create policy edu_question_versions_admin_read on public.edu_question_versions for select to authenticated using (public.is_admin());

create table if not exists public.edu_question_quality_checks (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null,
  check_code text not null,
  result text not null check (result in ('passed','flagged','review_required','failed')),
  details jsonb not null default '{}'::jsonb,
  checked_at timestamptz not null default now()
);
create index if not exists edu_question_quality_checks_question_idx on public.edu_question_quality_checks(question_id,checked_at desc);
create index if not exists edu_question_quality_checks_result_idx on public.edu_question_quality_checks(result,checked_at desc);
alter table public.edu_question_quality_checks enable row level security;
revoke all on public.edu_question_quality_checks from public,anon,authenticated;
grant select on public.edu_question_quality_checks to authenticated;
grant all on public.edu_question_quality_checks to service_role;
drop policy if exists edu_question_quality_checks_admin_read on public.edu_question_quality_checks;
create policy edu_question_quality_checks_admin_read on public.edu_question_quality_checks for select to authenticated using (public.is_admin());

create or replace function public.edu_capture_question_audit()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare v_question_id uuid;v_snapshot jsonb;v_version integer;v_flags jsonb;v_source text;v_syllabus text;
begin
  v_question_id:=new.id;
  if tg_op='UPDATE' then
    if (to_jsonb(old)-'updated_at')=(to_jsonb(new)-'updated_at') then return new; end if;
    -- Retain the previous content only when a real edit occurs; avoid doubling
    -- storage for every newly generated question at million-row scale.
    v_snapshot:=to_jsonb(old);
    select coalesce(max(version_no),0)+1 into v_version from public.edu_question_versions where question_id=v_question_id;
    insert into public.edu_question_versions(question_id,version_no,change_kind,question_snapshot,changed_by)
    values(v_question_id,v_version,'updated',v_snapshot,coalesce(auth.uid(),new.created_by));
    return new;
  end if;

  v_flags:=coalesce(to_jsonb(new)->'ai_quality_flags','[]'::jsonb);
  v_source:=coalesce(to_jsonb(new)->>'source_type','manual');
  v_syllabus:=coalesce(to_jsonb(new)->>'ai_syllabus_verification_status','');
  insert into public.edu_question_quality_checks(question_id,check_code,result,details) values
    (v_question_id,'database_structure','passed',jsonb_build_object('question_type',new.question_type,'option_count',case when jsonb_typeof(new.options)='array' then jsonb_array_length(new.options) else 0 end)),
    (v_question_id,'ai_quality_flags',case when jsonb_typeof(v_flags)='array' then case when jsonb_array_length(v_flags)>0 then 'flagged' else 'passed' end else 'review_required' end,jsonb_build_object('flags',v_flags)),
    (v_question_id,'syllabus_provenance',case when v_source<>'ai_draft' or v_syllabus='official_source_verified' then 'passed' else 'review_required' end,jsonb_build_object('source_type',v_source,'syllabus_status',v_syllabus,'human_review_required',v_source='ai_draft'));
  return new;
end;
$$;
drop trigger if exists edu_question_audit_capture_trigger on public.edu_questions;
create trigger edu_question_audit_capture_trigger
after insert or update on public.edu_questions
for each row execute function public.edu_capture_question_audit();

-- ----------------------------------------------------------------------------
-- 6. Admin capacity monitor. Uses PostgreSQL catalog estimates, not a full scan.
-- ----------------------------------------------------------------------------
create or replace function public.edu_admin_question_bank_capacity()
returns jsonb language plpgsql stable security definer set search_path=public,auth as $$
declare v_rows bigint;v_total bigint;v_heap bigint;v_indexes bigint;v_avg numeric;v_active integer;v_targets integer;
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'Administrator access is required.'; end if;
  select greatest(0,c.reltuples)::bigint into v_rows from pg_class c where c.oid='public.edu_questions'::regclass;
  v_total:=pg_total_relation_size('public.edu_questions'::regclass);
  v_heap:=pg_relation_size('public.edu_questions'::regclass);
  v_indexes:=pg_indexes_size('public.edu_questions'::regclass);
  select coalesce(avg(pg_column_size(q)),0)::numeric(12,1) into v_avg from (select * from public.edu_questions limit 1000) q;
  select count(*)::integer into v_active from public.edu_ai_question_factory_jobs where status in ('queued','running');
  select count(*)::integer into v_targets from public.edu_ai_topic_targets;
  return jsonb_build_object('estimated_question_rows',coalesce(v_rows,0),'total_size_bytes',v_total,'heap_size_bytes',v_heap,'index_size_bytes',v_indexes,
    'total_size_pretty',pg_size_pretty(v_total),'avg_row_bytes',coalesce(v_avg,0),'active_jobs',v_active,'topic_targets',v_targets,
    'capacity_note','Catalog row counts are estimates. Use database metrics and load tests before moving to partitioned or sharded deployments.');
end;
$$;
revoke all on function public.edu_admin_question_bank_capacity() from public,anon;
grant execute on function public.edu_admin_question_bank_capacity() to authenticated;

commit;
notify pgrst,'reload schema';
