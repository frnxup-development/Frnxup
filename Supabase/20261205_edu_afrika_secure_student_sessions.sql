-- EDU-AFRIKA secure, tab-scoped student sessions.
-- Apply after the EDU-AFRIKA student/account and intelligent-engine migrations.
-- The browser stores only a short-lived random session token, never the EDU password.

begin;

create table if not exists public.edu_student_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique check (length(token_hash)=64),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint edu_student_sessions_expiry_check check (expires_at > created_at)
);

create index if not exists edu_student_sessions_user_expiry_idx
  on public.edu_student_sessions(user_id, expires_at desc)
  where revoked_at is null;

alter table public.edu_student_sessions enable row level security;
revoke all on public.edu_student_sessions from public, anon, authenticated;
grant all on public.edu_student_sessions to service_role;

create or replace function public.edu_student_session_start(p_password text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=auth.uid();
  v_hash text;
  v_email text;
  v_token text:=encode(gen_random_bytes(32),'hex');
  v_expires timestamptz:=now()+interval '12 hours';
begin
  if v_user is null then raise exception 'Sign in to your Frnxup account first.'; end if;
  if not public.edu_is_active_frnxup_member() then raise exception 'Your Frnxup account is not active.'; end if;
  select password_hash,email into v_hash,v_email
    from public.edu_students where user_id=v_user for update;
  if v_hash is null or p_password is null or crypt(p_password,v_hash)<>v_hash then
    raise exception 'The EDU-AFRIKA password is incorrect.';
  end if;

  -- updated_at acts as a credential version: resetting the EDU password invalidates
  -- tokens issued before the reset, without ever keeping the password in the browser.
  update public.edu_students
    set last_login_at=now(),updated_at=now(),
        email=lower(coalesce((select email from auth.users where id=v_user),v_email))
    where user_id=v_user;

  delete from public.edu_student_sessions
    where user_id=v_user and (expires_at<=now() or revoked_at is not null or created_at<now()-interval '2 days');
  insert into public.edu_student_sessions(user_id,token_hash,expires_at)
    values(v_user,encode(digest(v_token,'sha256'),'hex'),v_expires);

  return jsonb_build_object('ok',true,'session_token',v_token,'expires_at',v_expires);
end;
$$;

create or replace function public.edu_student_session_validate(p_session_token text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
declare
  v_user uuid:=auth.uid();
  v_expires timestamptz;
  v_valid boolean:=false;
begin
  if v_user is null or not public.edu_is_active_frnxup_member() or nullif(p_session_token,'') is null then
    return jsonb_build_object('valid',false);
  end if;

  select s.expires_at into v_expires
  from public.edu_student_sessions s
  join public.edu_students e on e.user_id=s.user_id
  where s.user_id=v_user
    and s.token_hash=encode(digest(p_session_token,'sha256'),'hex')
    and s.revoked_at is null
    and s.expires_at>now()
    and s.created_at>=e.updated_at;

  v_valid:=found;
  if v_valid then
    update public.edu_student_sessions
      set last_seen_at=now()
      where user_id=v_user and token_hash=encode(digest(p_session_token,'sha256'),'hex');
  end if;
  return jsonb_build_object('valid',v_valid,'expires_at',case when v_valid then v_expires else null end);
end;
$$;

create or replace function public.edu_student_session_end(p_session_token text)
returns jsonb
language plpgsql
security definer
set search_path=public,auth,extensions
as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok',true); end if;
  update public.edu_student_sessions
    set revoked_at=coalesce(revoked_at,now())
    where user_id=auth.uid()
      and token_hash=encode(digest(coalesce(p_session_token,''),'sha256'),'hex');
  return jsonb_build_object('ok',true);
end;
$$;

-- Existing EDU RPCs keep their API shape (p_password text), but now accept either
-- the original password (backward compatibility) or a valid short-lived session token.
create or replace function public.edu_student_credential_valid(p_user uuid,p_credential text)
returns boolean
language plpgsql
stable
security definer
set search_path=public,auth,extensions
as $$
declare
  v_hash text;
begin
  if p_user is null or auth.uid() is distinct from p_user
     or not public.edu_is_active_frnxup_member()
     or nullif(p_credential,'') is null then
    return false;
  end if;

  select password_hash into v_hash from public.edu_students where user_id=p_user;
  if v_hash is null then return false; end if;
  if crypt(p_credential,v_hash)=v_hash then return true; end if;

  return exists(
    select 1
    from public.edu_student_sessions s
    join public.edu_students e on e.user_id=s.user_id
    where s.user_id=p_user
      and s.token_hash=encode(digest(p_credential,'sha256'),'hex')
      and s.revoked_at is null
      and s.expires_at>now()
      and s.created_at>=e.updated_at
  );
end;
$$;

revoke all on function public.edu_student_session_start(text) from public,anon;
revoke all on function public.edu_student_session_validate(text) from public,anon;
revoke all on function public.edu_student_session_end(text) from public,anon;
revoke all on function public.edu_student_credential_valid(uuid,text) from public,anon,authenticated;
grant execute on function public.edu_student_session_start(text) to authenticated;
grant execute on function public.edu_student_session_validate(text) to authenticated;
grant execute on function public.edu_student_session_end(text) to authenticated;

-- Update the existing password-gated RPCs without changing their signatures or
-- question allocation/scoring logic. These are the calls used by the CBT screen.
do $$
declare
  r record;
  v_definition text;
  v_original text;
  v_changed integer:=0;
  v_ready integer:=0;
  v_target_names text[]:=array[
    'edu_start_exam',
    'edu_get_active_attempt',
    'edu_get_student_history',
    'edu_get_student_analytics',
    'edu_get_student_topic_analytics',
    'edu_open_question',
    'edu_save_answer',
    'edu_submit_exam',
    'edu_report_question'
  ];
begin
  for r in
    select p.oid,p.proname,p.prosrc
    from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public'
      and p.prokind='f'
      and p.proname=any(v_target_names)
      and p.proargnames is not null
      and 'p_password'=any(p.proargnames)
  loop
    v_definition:=pg_get_functiondef(r.oid);
    v_original:=v_definition;
    if position($find$crypt(coalesce(p_password,''),v_hash)<>v_hash$find$ in v_definition)>0 then
      v_definition:=replace(
        v_definition,
        $find$v_hash is null or crypt(coalesce(p_password,''),v_hash)<>v_hash$find$,
        $replace$not public.edu_student_credential_valid(v_user,p_password)$replace$
      );
      if v_definition=v_original then
        raise exception 'Could not update the EDU credential check in %.',r.proname;
      end if;
      execute v_definition;
      v_changed:=v_changed+1;
      v_ready:=v_ready+1;
    elsif position($done$edu_student_credential_valid(v_user,p_password)$done$ in v_definition)>0 then
      -- Safe to re-run this migration after a successful prior application.
      v_ready:=v_ready+1;
    else
      raise exception 'Unexpected credential-check definition for %. Confirm the installed EDU-AFRIKA migration version.',r.proname;
    end if;
  end loop;

  if v_ready<9 then
    raise exception 'EDU-AFRIKA session migration expected 9 student RPCs but found %. Confirm the prerequisite student exam migrations are installed.',v_ready;
  end if;
end;
$$;

commit;

notify pgrst,'reload schema';
