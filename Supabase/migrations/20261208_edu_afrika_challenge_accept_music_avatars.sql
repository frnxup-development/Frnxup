-- EDU-AFRIKA instant challenge acceptance acknowledgement.
-- Apply after 20261205_edu_afrika_instant_friend_challenges.sql.
-- The client redeems the private AFRK code through edu_challenge_accept_code;
-- this trigger tells the challenge creator as soon as the shared match starts.

begin;

create or replace function public.edu_challenge_mark_instant_invite_started()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
declare
  v_i public.edu_challenge_invites%rowtype;
  v_acceptor_username text;
begin
  if old.status='waiting' and new.status='active' then
    update public.edu_challenge_invites
       set status='started',
           responded_at=coalesce(responded_at,clock_timestamp()),
           updated_at=clock_timestamp()
     where challenge_id=new.id
       and invite_mode='instant'
       and status='pending'
     returning * into v_i;

    if found then
      select coalesce(username,display_name,'student')
        into v_acceptor_username
        from public.profiles
       where id=v_i.recipient_id;

      -- Explicit sender-facing acceptance event (not merely a generic start notice).
      insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
      values(
        v_i.sender_id,
        v_i.recipient_id,
        'edu_challenge_accepted',
        'Your EDU-AFRIKA challenge was accepted!',
        '@'||coalesce(v_acceptor_username,'your friend')||
          ' accepted your instant challenge. The shared exam countdown has started. Open Challenge Arena to compete now.',
        'edu_challenge_invite',
        v_i.id
      );

      -- Confirm the start to the invited student as well.
      insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
      values(
        v_i.recipient_id,
        v_i.sender_id,
        'edu_challenge_started',
        'Your instant EDU-AFRIKA challenge has started',
        'You accepted the challenge. The shared exam countdown is now running. Open Challenge Arena to answer.',
        'edu_challenge_invite',
        v_i.id
      );
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.edu_challenge_mark_instant_invite_started() from public,anon,authenticated;

drop trigger if exists on_edu_challenge_instant_invite_started on public.edu_challenges;
create trigger on_edu_challenge_instant_invite_started
after update of status on public.edu_challenges
for each row execute function public.edu_challenge_mark_instant_invite_started();

comment on function public.edu_challenge_mark_instant_invite_started() is
  'Marks a directed instant EDU-AFRIKA invitation as started and notifies the challenge creator when the invited student redeems the AFRK code.';

notify pgrst, 'reload schema';
commit;
