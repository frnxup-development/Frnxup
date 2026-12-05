begin;

-- EDU-AFRIKA student portal recovery
-- Repairs student registration/password RPC permissions and restores the active exam catalogue.
-- Run once in Supabase SQL Editor after the core EDU-AFRIKA schema migrations.

create extension if not exists pgcrypto;

-- Keep the catalogue columns expected by the current student and Challenge Arena pages.
alter table public.edu_exam_types
  add column if not exists requires_course_selection boolean not null default false,
  add column if not exists course_selection_label text not null default 'Course / programme combination';

-- Idempotently restore the platform's built-in catalogue entries. Existing administrator
-- settings (including active/inactive status, durations and question counts) are preserved.
insert into public.edu_exam_types(code,name,category,duration_minutes,default_question_count,sort_order) values
 ('JAMB','JAMB (UTME)','Nigerian examination',180,40,1),
 ('WAEC','WAEC (WASSCE)','Nigerian examination',180,40,2),
 ('NECO','NECO (SSCE)','Nigerian examination',180,40,3),
 ('NABTEB','NABTEB','Nigerian examination',180,40,4),
 ('POST_UTME','Post-UTME','Nigerian examination',60,30,5),
 ('ICAN','ICAN (Institute of Chartered Accountants of Nigeria)','Professional / certification',180,40,20),
 ('ACCA','ACCA (Association of Chartered Certified Accountants)','International examination',180,40,21),
 ('CFA','CFA (Chartered Financial Analyst)','International examination',180,40,22),
 ('CIMA','CIMA (Chartered Institute of Management Accountants)','International examination',120,40,23),
 ('CIPM','CIPM (Chartered Institute of Personnel Management of Nigeria)','Professional / certification',120,40,24),
 ('CPA','CPA (Certified Public Accountant)','International examination',180,40,25),
 ('FRM','FRM (Financial Risk Manager)','International examination',120,40,26),
 ('IELTS','IELTS','International examination',60,40,27),
 ('TOEFL','TOEFL iBT','International examination',120,40,28),
 ('SAT','SAT','International examination',120,40,29),
 ('ACT','ACT','International examination',180,40,30),
 ('GRE','GRE General Test','International examination',120,40,31),
 ('GMAT','GMAT Focus Edition','International examination',135,40,32),
 ('LSAT','LSAT','International examination',210,40,33),
 ('MCAT','MCAT','International examination',450,50,34),
 ('USMLE','USMLE','Professional / certification',240,40,35),
 ('PLAB','PLAB','Professional / certification',180,40,36),
 ('NCLEX','NCLEX-RN','Professional / certification',180,40,37),
 ('PMP','PMP (Project Management Professional)','Professional / certification',180,40,38),
 ('PRINCE2','PRINCE2','Professional / certification',150,40,39),
 ('CISSP','CISSP','Professional / certification',180,40,40),
 ('CCNA','Cisco CCNA','Professional / certification',120,40,41),
 ('COMPTIA_A','CompTIA A+','Professional / certification',90,40,42),
 ('AWS_CERT','AWS Certification','Professional / certification',130,40,43),
 ('CAMBRIDGE_IGCSE','Cambridge IGCSE','International examination',120,40,44),
 ('A_LEVEL','GCE A-Level','International examination',120,40,45),
 ('IB_DIPLOMA','International Baccalaureate (IB)','International examination',120,40,46),
 ('GCSE','GCSE','International examination',120,40,47),
 ('SCRUM','Professional Scrum (PSM)','Professional / certification',60,40,48),
 ('PTE','PTE Academic','International examination',120,40,49),
 ('DUOLINGO_ENGLISH','Duolingo English Test','International examination',60,40,50),
 ('OET','Occupational English Test (OET)','International examination',180,40,51),
 ('CAMBRIDGE_C1','Cambridge English C1 Advanced','International examination',120,40,52),
 ('CAMBRIDGE_C2','Cambridge English C2 Proficiency','International examination',120,40,53),
 ('AP','Advanced Placement (AP)','International examination',120,40,54),
 ('LNAT','LNAT (Law National Aptitude Test)','International examination',135,40,55),
 ('UCAT','UCAT (University Clinical Aptitude Test)','International examination',120,40,56),
 ('GED','GED High School Equivalency','International examination',115,40,57),
 ('TOEIC','TOEIC','International examination',120,40,58),
 ('GRE_SUBJECT','GRE Subject Tests','International examination',150,40,59)
on conflict (code) do update set
  name=excluded.name,
  category=excluded.category,
  sort_order=excluded.sort_order;

-- Students need read access to active examination types. Admin write policies are untouched.
alter table public.edu_exam_types enable row level security;
grant select on public.edu_exam_types to authenticated;
drop policy if exists edu_exam_types_student_recovery_read on public.edu_exam_types;
create policy edu_exam_types_student_recovery_read
  on public.edu_exam_types for select to authenticated
  using (is_active = true);

-- A secure catalogue RPC is provided as a fallback when a client-side PostgREST table
-- query is blocked by a stale schema cache or restrictive table grants.
create or replace function public.edu_get_exam_catalogue()
returns table(
  code text,
  name text,
  category text,
  duration_minutes integer,
  default_question_count integer,
  requires_course_selection boolean,
  course_selection_label text
)
language plpgsql
stable
security definer
set search_path=public,auth
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to your Frnxup account to view examinations.';
  end if;
  if not exists(select 1 from public.profiles p where p.id=auth.uid() and p.account_status='active') then
    raise exception 'Your Frnxup account is not active.';
  end if;
  return query
    select e.code,e.name,e.category,e.duration_minutes,e.default_question_count,
           e.requires_course_selection,e.course_selection_label
    from public.edu_exam_types e
    where e.is_active=true
    order by e.sort_order,e.name;
end;
$$;

-- Restore the password generator and student account RPC definitions. Passwords remain
-- one-time outputs; only bcrypt hashes are stored in edu_students.
create or replace function public.edu_make_password()
returns text
language plpgsql
volatile
security definer
set search_path=public,extensions
as $$
declare
  v_letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  v_digits constant text := '23456789';
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  v_password text := '';
  v_index integer;
begin
  v_password := substr(v_letters,1+(get_byte(gen_random_bytes(1),0)%length(v_letters)),1)
             || substr(v_digits,1+(get_byte(gen_random_bytes(1),0)%length(v_digits)),1);
  for v_index in 3..12 loop
    v_password := v_password || substr(v_alphabet,1+(get_byte(gen_random_bytes(1),0)%length(v_alphabet)),1);
  end loop;
  return v_password;
end;
$$;

create or replace function public.edu_is_active_frnxup_member()
returns boolean
language sql
stable
security definer
set search_path=public,auth
as $$
  select auth.uid() is not null
     and exists(select 1 from public.profiles p where p.id=auth.uid() and p.account_status='active')
$$;

create or replace function public.edu_portal_status()
returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_name text;
  v_exists boolean;
begin
  if v_user is null then
    raise exception 'Sign in to your Frnxup account to continue.';
  end if;
  select u.email into v_email from auth.users u where u.id=v_user;
  select coalesce(p.display_name,p.username,'EDU-AFRIKA Student') into v_name
    from public.profiles p where p.id=v_user and p.account_status='active';
  if v_name is null then
    raise exception 'Your Frnxup account is not active.';
  end if;
  select exists(select 1 from public.edu_students s where s.user_id=v_user) into v_exists;
  return jsonb_build_object('registered',v_exists,'email',v_email,'display_name',v_name);
end;
$$;

create or replace function public.edu_register_student()
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_confirmed timestamptz;
  v_name text;
  v_password text;
begin
  if v_user is null then raise exception 'Sign in to your Frnxup account first.'; end if;
  select u.email,u.email_confirmed_at into v_email,v_confirmed from auth.users u where u.id=v_user;
  if v_email is null or v_confirmed is null then
    raise exception 'Verify your Frnxup email address before creating an EDU-AFRIKA account.';
  end if;
  select coalesce(p.display_name,p.username,'EDU-AFRIKA Student') into v_name
    from public.profiles p where p.id=v_user and p.account_status='active';
  if v_name is null then raise exception 'Your Frnxup account is not active.'; end if;
  if exists(select 1 from public.edu_students s where s.user_id=v_user) then
    raise exception 'An EDU-AFRIKA account already exists. Sign in with your EDU password.';
  end if;
  v_password := public.edu_make_password();
  insert into public.edu_students(user_id,email,display_name,password_hash)
  values(v_user,lower(v_email),v_name,crypt(v_password,gen_salt('bf')));
  return jsonb_build_object('ok',true,'password',v_password,'email',v_email,'display_name',v_name);
end;
$$;

create or replace function public.edu_student_login(p_password text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid := auth.uid();
  v_hash text;
  v_email text;
begin
  if v_user is null then raise exception 'Sign in to your Frnxup account first.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  if p_password is null or length(p_password)<8 then raise exception 'Enter your 12-character EDU-AFRIKA password.'; end if;
  select s.password_hash,s.email into v_hash,v_email from public.edu_students s where s.user_id=v_user;
  if v_hash is null or crypt(p_password,v_hash)<>v_hash then
    raise exception 'The EDU-AFRIKA password is incorrect.';
  end if;
  update public.edu_students
    set last_login_at=now(),updated_at=now(),email=lower((select u.email from auth.users u where u.id=v_user))
    where user_id=v_user;
  return jsonb_build_object('ok',true,'email',v_email);
end;
$$;

create or replace function public.edu_recover_password()
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_confirmed timestamptz;
  v_password text;
begin
  if v_user is null then raise exception 'Sign in to your Frnxup account first.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  select u.email,u.email_confirmed_at into v_email,v_confirmed from auth.users u where u.id=v_user;
  if v_email is null or v_confirmed is null then
    raise exception 'A verified Frnxup email is required to reset your EDU password.';
  end if;
  if not exists(select 1 from public.edu_students s where s.user_id=v_user) then
    raise exception 'No EDU-AFRIKA account was found for this Frnxup account.';
  end if;
  v_password := public.edu_make_password();
  update public.edu_students
    set password_hash=crypt(v_password,gen_salt('bf')),email=lower(v_email),updated_at=now()
    where user_id=v_user;
  return jsonb_build_object('ok',true,'password',v_password,'email',v_email);
end;
$$;

-- Keep privileged helpers private. Student-facing RPCs are available only to signed-in members.
revoke all on function public.edu_make_password() from public,anon,authenticated;
revoke all on function public.edu_is_active_frnxup_member() from public,anon,authenticated;
revoke all on function public.edu_portal_status() from public,anon;
revoke all on function public.edu_register_student() from public,anon;
revoke all on function public.edu_student_login(text) from public,anon;
revoke all on function public.edu_recover_password() from public,anon;
revoke all on function public.edu_get_exam_catalogue() from public,anon;
grant execute on function public.edu_portal_status() to authenticated;
grant execute on function public.edu_register_student() to authenticated;
grant execute on function public.edu_student_login(text) to authenticated;
grant execute on function public.edu_recover_password() to authenticated;
grant execute on function public.edu_get_exam_catalogue() to authenticated;

commit;

notify pgrst, 'reload schema';
