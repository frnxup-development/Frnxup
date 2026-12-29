-- Allow a member to see the profile photo of people they share an active
-- conversation or room with, and allow recipients to review pending request photos.
-- Does not make private profiles or their media publicly readable.
begin;

create or replace function public.frnxup_conversation_member_profiles(
  p_conversation_ids uuid[],
  p_user_ids uuid[] default null
)
returns table (
  conversation_id uuid,
  user_id uuid,
  username text,
  display_name text,
  avatar_path text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if auth.uid() is null then
    raise exception 'Please sign in to view conversation member profiles';
  end if;
  if p_conversation_ids is null or cardinality(p_conversation_ids) = 0 or cardinality(p_conversation_ids) > 150 then
    raise exception 'Provide between 1 and 150 conversation IDs';
  end if;
  if p_user_ids is not null and cardinality(p_user_ids) > 300 then
    raise exception 'Too many profile IDs requested';
  end if;

  return query
  select distinct
    mine.conversation_id,
    peer.user_id,
    profile.username,
    profile.display_name,
    profile.avatar_path
  from public.conversation_members mine
  join public.conversations conversation
    on conversation.id = mine.conversation_id
   and conversation.status = 'active'
  join public.conversation_members peer
    on peer.conversation_id = mine.conversation_id
   and peer.user_id <> auth.uid()
  join public.profiles profile
    on profile.id = peer.user_id
   and profile.account_status = 'active'
  where mine.user_id = auth.uid()
    and mine.conversation_id = any(p_conversation_ids)
    and (p_user_ids is null or peer.user_id = any(p_user_ids))
    and not exists (
      select 1
      from public.user_blocks blocked
      where (blocked.blocker_id = auth.uid() and blocked.blocked_id = peer.user_id)
         or (blocked.blocker_id = peer.user_id and blocked.blocked_id = auth.uid())
    );
end;
$$;

revoke all on function public.frnxup_conversation_member_profiles(uuid[], uuid[]) from public, anon;
grant execute on function public.frnxup_conversation_member_profiles(uuid[], uuid[]) to authenticated;

create or replace function public.frnxup_chat_avatar_path_visible(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.profiles profile
    where profile.avatar_path = p_path
      and profile.account_status = 'active'
      and (
        exists (
          select 1
          from public.conversation_members viewer_member
          join public.conversations conversation
            on conversation.id = viewer_member.conversation_id
           and conversation.status = 'active'
          join public.conversation_members owner_member
            on owner_member.conversation_id = viewer_member.conversation_id
          where viewer_member.user_id = auth.uid()
            and owner_member.user_id = profile.id
        )
        or exists (
          select 1
          from public.room_members viewer_room
          join public.rooms room
            on room.id = viewer_room.room_id
           and room.status = 'active'
          join public.room_members owner_room
            on owner_room.room_id = viewer_room.room_id
          where viewer_room.user_id = auth.uid()
            and viewer_room.status = 'active'
            and owner_room.user_id = profile.id
            and owner_room.status = 'active'
        )
        or exists (
          select 1
          from public.friend_requests request
          where request.status = 'pending'
            and ((request.receiver_id = auth.uid() and request.sender_id = profile.id)
              or (request.sender_id = auth.uid() and request.receiver_id = profile.id))
        )
        or exists (
          select 1
          from public.frnxup_message_requests request
          where request.status in ('pending', 'spam')
            and ((request.receiver_id = auth.uid() and request.sender_id = profile.id)
              or (request.sender_id = auth.uid() and request.receiver_id = profile.id))
        )
        or exists (
          select 1
          from public.notifications notification
          where notification.user_id = auth.uid()
            and notification.actor_id = profile.id
            and notification.created_at >= now() - interval '90 days'
        )
      )
      and not exists (
        select 1
        from public.user_blocks blocked
        where (blocked.blocker_id = auth.uid() and blocked.blocked_id = profile.id)
           or (blocked.blocker_id = profile.id and blocked.blocked_id = auth.uid())
      )
  );
$$;


-- A narrow profile-card lookup for surfaces where a member has an existing
-- relationship with the signed-in viewer (pending friend/message requests,
-- shared Rooms/conversations, friendships, or a notification actor). It returns
-- only the public-facing identity fields and avatar storage path.
create or replace function public.frnxup_related_member_profiles(p_user_ids uuid[])
returns table (
  user_id uuid,
  username text,
  display_name text,
  avatar_path text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if auth.uid() is null then
    raise exception 'Please sign in to view member profile cards';
  end if;
  if p_user_ids is null or cardinality(p_user_ids) = 0 or cardinality(p_user_ids) > 300 then
    raise exception 'Provide between 1 and 300 profile IDs';
  end if;

  return query
  select profile.id, profile.username, profile.display_name, profile.avatar_path
  from public.profiles profile
  where profile.id = any(p_user_ids)
    and profile.id <> auth.uid()
    and profile.account_status = 'active'
    and not exists (
      select 1 from public.user_blocks blocked
      where (blocked.blocker_id = auth.uid() and blocked.blocked_id = profile.id)
         or (blocked.blocker_id = profile.id and blocked.blocked_id = auth.uid())
    )
    and (
      exists (
        select 1 from public.friendships friendship
        where (friendship.user_a = auth.uid() and friendship.user_b = profile.id)
           or (friendship.user_b = auth.uid() and friendship.user_a = profile.id)
      )
      or exists (
        select 1 from public.friend_requests request
        where request.status = 'pending'
          and ((request.receiver_id = auth.uid() and request.sender_id = profile.id)
            or (request.sender_id = auth.uid() and request.receiver_id = profile.id))
      )
      or exists (
        select 1
        from public.conversation_members viewer_member
        join public.conversations conversation
          on conversation.id = viewer_member.conversation_id
         and conversation.status = 'active'
        join public.conversation_members peer_member
          on peer_member.conversation_id = viewer_member.conversation_id
        where viewer_member.user_id = auth.uid()
          and peer_member.user_id = profile.id
      )
      or exists (
        select 1
        from public.room_members viewer_room
        join public.rooms room
          on room.id = viewer_room.room_id
         and room.status = 'active'
        join public.room_members peer_room
          on peer_room.room_id = viewer_room.room_id
        where viewer_room.user_id = auth.uid()
          and viewer_room.status = 'active'
          and peer_room.user_id = profile.id
          and peer_room.status = 'active'
      )
      or exists (
        select 1 from public.frnxup_message_requests request
        where request.status in ('pending', 'spam')
          and ((request.receiver_id = auth.uid() and request.sender_id = profile.id)
            or (request.sender_id = auth.uid() and request.receiver_id = profile.id))
      )
      or exists (
        select 1 from public.notifications notification
        where notification.user_id = auth.uid()
          and notification.actor_id = profile.id
          and notification.created_at >= now() - interval '90 days'
      )
    );
end;
$$;

revoke all on function public.frnxup_related_member_profiles(uuid[]) from public, anon;
grant execute on function public.frnxup_related_member_profiles(uuid[]) to authenticated;

revoke all on function public.frnxup_chat_avatar_path_visible(text) from public, anon;
grant execute on function public.frnxup_chat_avatar_path_visible(text) to authenticated;

drop policy if exists frnxup_chat_member_profile_avatar_read on storage.objects;
create policy frnxup_chat_member_profile_avatar_read
on storage.objects for select to authenticated
using (
  bucket_id = 'frnxup-media'
  and public.frnxup_chat_avatar_path_visible(name)
);

commit;
