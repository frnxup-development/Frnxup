-- Frnxup expanded post menu controls: notification mutes and per-post comment audience.
-- Apply in Supabase after the existing Frnxup Page, social composer and comment migrations.
begin;

alter table public.posts
  add column if not exists comments_audience text not null default 'everyone';

alter table public.room_messages
  add column if not exists comments_enabled boolean not null default true;

alter table public.posts
  drop constraint if exists posts_comments_audience_check;
alter table public.posts
  add constraint posts_comments_audience_check
  check (comments_audience in ('everyone','friends','no_one'));

create table if not exists public.frnxup_notification_mutes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','room')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id,target_type,target_id)
);
alter table public.frnxup_notification_mutes enable row level security;
grant select,insert,delete on public.frnxup_notification_mutes to authenticated;

create table if not exists public.frnxup_saved_room_messages (
  user_id uuid not null references public.profiles(id) on delete cascade,
  room_message_id uuid not null references public.room_messages(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id,room_message_id)
);
alter table public.frnxup_saved_room_messages enable row level security;
grant select,insert,delete on public.frnxup_saved_room_messages to authenticated;
drop policy if exists frnxup_saved_room_messages_read on public.frnxup_saved_room_messages;
create policy frnxup_saved_room_messages_read on public.frnxup_saved_room_messages for select to authenticated using (user_id=auth.uid());
drop policy if exists frnxup_saved_room_messages_insert on public.frnxup_saved_room_messages;
create policy frnxup_saved_room_messages_insert on public.frnxup_saved_room_messages for insert to authenticated with check (user_id=auth.uid() and public.is_room_member((select room_id from public.room_messages where id=room_message_id)));
drop policy if exists frnxup_saved_room_messages_delete on public.frnxup_saved_room_messages;
create policy frnxup_saved_room_messages_delete on public.frnxup_saved_room_messages for delete to authenticated using (user_id=auth.uid());

drop policy if exists frnxup_notification_mutes_read on public.frnxup_notification_mutes;
create policy frnxup_notification_mutes_read on public.frnxup_notification_mutes
  for select to authenticated using (user_id=auth.uid());
drop policy if exists frnxup_notification_mutes_insert on public.frnxup_notification_mutes;
create policy frnxup_notification_mutes_insert on public.frnxup_notification_mutes
  for insert to authenticated with check (user_id=auth.uid() and public.user_is_active(auth.uid()));
drop policy if exists frnxup_notification_mutes_delete on public.frnxup_notification_mutes;
create policy frnxup_notification_mutes_delete on public.frnxup_notification_mutes
  for delete to authenticated using (user_id=auth.uid());

-- A muted post/Room is suppressed at the notification boundary, including notifications
-- produced by server-side triggers. Existing notifications are not deleted.
create or replace function public.frnxup_filter_muted_notifications()
returns trigger
language plpgsql
security definer
set search_path=public,pg_temp
as $$
begin
  if new.target_type in ('post','room') and new.target_id is not null
     and exists (
       select 1 from public.frnxup_notification_mutes m
       where m.user_id=new.user_id
         and m.target_type=new.target_type
         and m.target_id=new.target_id
     ) then
    return null;
  end if;
  return new;
end;
$$;
drop trigger if exists frnxup_filter_muted_notifications on public.notifications;
create trigger frnxup_filter_muted_notifications
before insert on public.notifications
for each row execute function public.frnxup_filter_muted_notifications();

-- Preserve the unified comments implementation while adding the post owner's audience choice.
create or replace function public.frnxup_can_access_comment_context(
  p_context_type text,
  p_context_id uuid,
  p_for_write boolean default false
) returns boolean
language plpgsql
stable
security definer
set search_path=public,pg_temp
as $$
begin
  if p_context_type not in ('post','reel','room','group','media','room_media') or p_context_id is null then
    return false;
  end if;
  if p_for_write and (
    auth.uid() is null
    or not public.user_is_active(auth.uid())
    or not public.site_setting_enabled('comments_enabled',true)
  ) then
    return false;
  end if;

  if p_context_type in ('post','reel') then
    return exists (
      select 1 from public.posts p
      where p.id=p_context_id
        and p.status='published'
        and coalesce(p.comments_enabled,true)=true
        and coalesce(p.comments_audience,'everyone') <> 'no_one'
        and (
          p.user_id=auth.uid()
          or p.visibility='public'
          or (p.visibility='friends' and public.are_friends(auth.uid(),p.user_id))
        )
        and (
          coalesce(p.comments_audience,'everyone')='everyone'
          or p.user_id=auth.uid()
          or (
            coalesce(p.comments_audience,'everyone')='friends'
            and (
              public.are_friends(auth.uid(),p.user_id)
              or (p.page_id is not null and public.frnxup_is_page_follower(p.page_id))
            )
          )
        )
        and not exists (
          select 1 from public.user_blocks b
          where (b.blocker_id=auth.uid() and b.blocked_id=p.user_id)
             or (b.blocker_id=p.user_id and b.blocked_id=auth.uid())
        )
    );
  elsif p_context_type='media' then
    return exists (
      select 1 from public.post_media pm join public.posts p on p.id=pm.post_id
      where pm.id=p_context_id
        and coalesce(p.comments_enabled,true)=true
        and coalesce(p.comments_audience,'everyone') <> 'no_one'
        and (
          coalesce(p.comments_audience,'everyone')='everyone'
          or p.user_id=auth.uid()
          or (coalesce(p.comments_audience,'everyone')='friends' and (
            public.are_friends(auth.uid(),p.user_id)
            or (p.page_id is not null and public.frnxup_is_page_follower(p.page_id))
          ))
        )
        and public.frnxup_can_access_post_media(pm.id,false)
    );
  elsif p_context_type='room_media' then
    return exists (
      select 1 from public.room_message_media rmm
      join public.room_messages rm on rm.id=rmm.room_message_id
      where rmm.id=p_context_id
        and coalesce(rm.comments_enabled,true)=true
        and public.frnxup_can_access_room_message_media(rmm.id,false)
    );
  elsif p_context_type='room' then
    return auth.uid() is not null and exists (
      select 1 from public.room_messages rm
      join public.rooms r on r.id=rm.room_id and r.status='active'
      join public.room_members m on m.room_id=rm.room_id and m.user_id=auth.uid() and m.status='active'
      where rm.id=p_context_id and rm.status='published' and coalesce(rm.comments_enabled,true)=true
    );
  elsif p_context_type='group' then
    return auth.uid() is not null and exists (
      select 1 from public.frnxup_group_comment_members gm
      where gm.group_id=p_context_id and gm.user_id=auth.uid() and gm.status='active'
    );
  end if;
  return false;
end;
$$;
revoke all on function public.frnxup_can_access_comment_context(text,uuid,boolean) from public,anon;
grant execute on function public.frnxup_can_access_comment_context(text,uuid,boolean) to anon,authenticated,service_role;

commit;
