-- Frnxup birthday RPC and Page-post visibility policy repair.
-- Reapplies the existing birthday/Page migration and refreshes PostgREST schema cache.
begin;
-- Frnxup Birthday Page, six administrator-selectable animated banners,
-- private/friend-visible birthday lookup, and feed + profile timeline wishes.
-- Apply after 20261206_frnxup_personalisation_celebrations.sql.

-- Posts may be addressed to a member's profile timeline while remaining
-- authored by the wishing member. Ordinary client inserts cannot set this;
-- only the security-definer birthday-wish RPC below can create wall posts.
alter table public.posts
  add column if not exists wall_owner_id uuid references public.profiles(id) on delete cascade;
create index if not exists posts_wall_owner_feed_idx
  on public.posts(wall_owner_id, created_at desc)
  where wall_owner_id is not null;

-- The existing singleton settings row is protected by the existing
-- frnxup_event_settings_admin RLS policy (public.is_admin()).
alter table public.frnxup_event_settings
  add column if not exists birthday_banner_design text not null default 'birthday-design-01.gif';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname='frnxup_event_settings_birthday_banner_design_check'
      and conrelid='public.frnxup_event_settings'::regclass
  ) then
    alter table public.frnxup_event_settings
      add constraint frnxup_event_settings_birthday_banner_design_check
      check (birthday_banner_design in (
        'birthday-design-01.gif','birthday-design-02.gif','birthday-design-03.gif',
        'birthday-design-04.gif','birthday-design-05.gif','birthday-design-06.gif'
      ));
  end if;
end $$;
insert into public.frnxup_event_settings(singleton) values(true)
on conflict(singleton) do nothing;

-- Return only the selected, pre-approved local GIF path. Birthdays pages do
-- not need read access to the admin settings table itself.
create or replace function public.frnxup_get_birthday_banner_design()
returns text
language plpgsql
stable
security definer
set search_path=public
as $$
declare v_design text;
begin
  if auth.uid() is null then raise exception 'Sign in to view the Frnxup Birthday page.'; end if;
  select birthday_banner_design into v_design
  from public.frnxup_event_settings where singleton=true;
  if v_design not in (
    'birthday-design-01.gif','birthday-design-02.gif','birthday-design-03.gif',
    'birthday-design-04.gif','birthday-design-05.gif','birthday-design-06.gif'
  ) then v_design:='birthday-design-01.gif'; end if;
  return '/Asset/celebrations/'||v_design;
end $$;
revoke all on function public.frnxup_get_birthday_banner_design() from public,anon;
grant execute on function public.frnxup_get_birthday_banner_design() to authenticated;

-- A privacy-filtered lookup for accepted friends. Full DOB/age/year are never
-- returned. "close_friends" birthdays appear only to viewers on that list.
create or replace function public.frnxup_get_friend_birthdays(
  p_days integer default 366,
  p_month integer default null
)
returns table(
  user_id uuid,
  username text,
  display_name text,
  avatar_path text,
  birthday_month integer,
  birthday_day integer,
  birthday_label text,
  days_until integer,
  is_today boolean
)
language plpgsql
stable
security definer
set search_path=public
as $$
declare
  v_viewer uuid:=auth.uid();
  v_timezone text:='Africa/Lagos';
  v_today date;
begin
  if v_viewer is null then raise exception 'Sign in to view friends’ birthdays.'; end if;
  if p_month is not null and p_month not between 1 and 12 then raise exception 'Choose a valid month.'; end if;
  select coalesce(nullif(pref.timezone,''),'Africa/Lagos') into v_timezone
  from public.frnxup_user_preferences pref where pref.user_id=v_viewer;
  v_today:=public.frnxup_local_date(v_timezone);

  return query
  with eligible as (
    select p.id as friend_id,p.username,p.display_name,p.avatar_path,
      extract(month from bd.birth_date)::integer as bm,
      extract(day from bd.birth_date)::integer as bd
    from public.profiles p
    join public.frnxup_private_birthday bd on bd.user_id=p.id
    where p.id<>v_viewer
      and p.account_status='active'
      and bd.birth_date is not null
      and public.are_friends(v_viewer,p.id)
      and (
        bd.visibility='friends'
        or (bd.visibility='close_friends' and exists(
          select 1 from public.frnxup_close_friends cf
          where cf.owner_id=p.id and cf.friend_id=v_viewer
        ))
      )
      and (p_month is null or extract(month from bd.birth_date)::integer=p_month)
      and not exists(
        select 1 from public.user_blocks b
        where (b.blocker_id=v_viewer and b.blocked_id=p.id)
           or (b.blocker_id=p.id and b.blocked_id=v_viewer)
      )
  ), this_year as (
    select e.*,
      make_date(extract(year from v_today)::integer,e.bm,
        least(e.bd,extract(day from (make_date(extract(year from v_today)::integer,e.bm,1)+interval '1 month - 1 day'))::integer)
      ) as birthday_this_year
    from eligible e
  ), upcoming as (
    select t.*,
      case when t.birthday_this_year<v_today then
        make_date(extract(year from v_today)::integer+1,t.bm,
          least(t.bd,extract(day from (make_date(extract(year from v_today)::integer+1,t.bm,1)+interval '1 month - 1 day'))::integer)
        )
      else t.birthday_this_year end as next_birthday
    from this_year t
  )
  select u.friend_id,u.username,u.display_name,u.avatar_path,u.bm,u.bd,
    to_char(make_date(2000,u.bm,u.bd),'FMDD FMMonth'),
    (u.next_birthday-v_today)::integer,
    (u.next_birthday=v_today)
  from upcoming u
  where u.next_birthday<=v_today+least(greatest(coalesce(p_days,366),0),366)
  order by (u.next_birthday-v_today),coalesce(u.display_name,u.username);
end $$;
revoke all on function public.frnxup_get_friend_birthdays(integer,integer) from public,anon;
grant execute on function public.frnxup_get_friend_birthdays(integer,integer) to authenticated;

-- Publish a wish as a normal public Frnxup post. wall_owner_id places the same
-- post on the recipient's timeline; the live feed sees it through posts_read.
-- A server check enforces friendship, birthday visibility and block rules.
create or replace function public.frnxup_send_birthday_wish(
  p_friend_id uuid,
  p_message text default 'Wishing you happiness, good health and a wonderful year ahead!'
)
returns uuid
language plpgsql
security definer
set search_path=public
as $$
declare
  v_sender uuid:=auth.uid();
  v_friend_name text;
  v_sender_name text;
  v_visibility text;
  v_body text;
  v_post_id uuid;
begin
  if v_sender is null then raise exception 'Sign in to send a birthday wish.'; end if;
  if p_friend_id is null or p_friend_id=v_sender then raise exception 'Choose a friend to wish.'; end if;
  if not public.user_is_active(v_sender) then raise exception 'Your account cannot publish posts right now.'; end if;
  if not public.site_setting_enabled('posting_enabled',true) then raise exception 'Posting is currently disabled.'; end if;
  if not public.are_friends(v_sender,p_friend_id) then raise exception 'Birthday wishes can only be sent to accepted Frnxup friends.'; end if;
  if exists(select 1 from public.user_blocks b where (b.blocker_id=v_sender and b.blocked_id=p_friend_id) or (b.blocker_id=p_friend_id and b.blocked_id=v_sender)) then
    raise exception 'This profile is not available.';
  end if;

  select coalesce(nullif(p.display_name,''),p.username,'Frnxup friend'),bd.visibility
    into v_friend_name,v_visibility
  from public.profiles p
  join public.frnxup_private_birthday bd on bd.user_id=p.id
  where p.id=p_friend_id and p.account_status='active'
    and bd.birth_date is not null
    and (
      bd.visibility='friends'
      or (bd.visibility='close_friends' and exists(
        select 1 from public.frnxup_close_friends cf
        where cf.owner_id=p_friend_id and cf.friend_id=v_sender
      ))
    );
  if not found then raise exception 'This friend has not shared their birthday with you.'; end if;

  select coalesce(nullif(display_name,''),username,'A Frnxup friend') into v_sender_name
  from public.profiles where id=v_sender;
  v_body:='🎂 Happy birthday, '||v_friend_name||'! 🎉'||E'\n\n'||
    coalesce(nullif(trim(p_message),''),'Wishing you happiness, good health and a wonderful year ahead!');
  if char_length(v_body)>1500 then raise exception 'Keep your birthday wish under 1,500 characters.'; end if;

  insert into public.posts(user_id,wall_owner_id,page_id,body,visibility,status)
  values(v_sender,p_friend_id,null,v_body,'public','published')
  returning id into v_post_id;

  insert into public.notifications(user_id,actor_id,type,title,body,target_type,target_id)
  values(p_friend_id,v_sender,'birthday_wish','A friend wished you happy birthday',
    v_sender_name||' shared a birthday wish on your timeline.','post',v_post_id);

  return v_post_id;
end $$;
revoke all on function public.frnxup_send_birthday_wish(uuid,text) from public,anon;
grant execute on function public.frnxup_send_birthday_wish(uuid,text) to authenticated;

-- Preserve the current Page archive visibility checks while allowing a wall
-- owner to read posts addressed to their profile. A sender's blocked accounts
-- remain excluded exactly as they are for ordinary member posts.
drop policy if exists posts_read on public.posts;
create policy posts_read on public.posts for select to anon,authenticated using(
  status='published' and (
    (page_id is null and (
      user_id=auth.uid() or wall_owner_id=auth.uid() or visibility='public'
      or (visibility='friends' and public.are_friends(auth.uid(),user_id))
    ) and not exists(
      select 1 from public.user_blocks b
      where (b.blocker_id=auth.uid() and b.blocked_id=user_id)
         or (b.blocker_id=user_id and b.blocked_id=auth.uid())
    ))
    or (page_id is not null and exists(
      select 1 from public.frnxup_pages p
      where p.id=public.posts.page_id and p.status='active'
        and (p.owner_user_id=auth.uid() or (p.visibility_mode='public' and (public.posts.visibility='public' or public.frnxup_is_page_follower(p.id))))
        and (p.owner_user_id=auth.uid() or not public.frnxup_is_page_post_archived(p.id,public.posts.id))
    ))
  )
);

-- Client-created ordinary posts may not attach themselves to another member's
-- profile. Birthday wall posts are created only by the RPC above.
drop policy if exists posts_insert on public.posts;
create policy posts_insert on public.posts for insert to authenticated with check(
  user_id=auth.uid() and wall_owner_id is null
  and public.user_is_active(auth.uid())
  and public.site_setting_enabled('posting_enabled',true)
  and (page_id is null or public.frnxup_owns_page(page_id))
);

-- Keep the destination immutable after publication, while preserving the
-- existing ability to edit the wish text itself. Ordinary client inserts are
-- already prevented from setting wall_owner_id by the posts_insert policy.
create or replace function public.frnxup_guard_post_wall_owner()
returns trigger language plpgsql set search_path=public as $$
begin
  if old.wall_owner_id is distinct from new.wall_owner_id
     and auth.uid() is not null and not public.is_admin() then
    raise exception 'A published post cannot be moved to another profile timeline.';
  end if;
  return new;
end $$;
drop trigger if exists trg_frnxup_guard_post_wall_owner on public.posts;
create trigger trg_frnxup_guard_post_wall_owner
before update of wall_owner_id on public.posts
for each row execute function public.frnxup_guard_post_wall_owner();

drop policy if exists posts_update_own on public.posts;
create policy posts_update_own on public.posts for update to authenticated
using(user_id=auth.uid() and status='published'
  and (page_id is null or public.frnxup_owns_page(page_id)) and public.user_is_active(auth.uid()))
with check(user_id=auth.uid() and status='published'
  and (page_id is null or public.frnxup_owns_page(page_id)) and public.user_is_active(auth.uid()));

comment on column public.posts.wall_owner_id is 'Optional profile timeline recipient; set by trusted server-side flows such as birthday wishes.';
comment on function public.frnxup_get_friend_birthdays(integer,integer) is 'Returns only accepted friends whose birthday visibility permits the viewer; never exposes birth year or full DOB.';
comment on function public.frnxup_send_birthday_wish(uuid,text) is 'Publishes a birthday wish to the Frnxup live feed and the selected friend profile timeline.';

commit;

notify pgrst, 'reload schema';
