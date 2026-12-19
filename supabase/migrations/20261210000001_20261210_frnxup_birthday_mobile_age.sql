-- Compact mobile Birthday page: return an age only for a friend celebrating today.
-- The function preserves the existing birthday visibility and block checks.
create or replace function public.frnxup_get_friend_birthdays_mobile(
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
  is_today boolean,
  age integer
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
    select p.id as friend_id,p.username,p.display_name,p.avatar_path,bd.birth_date,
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
    (u.next_birthday=v_today),
    case when u.next_birthday=v_today then extract(year from v_today)::integer - extract(year from u.birth_date)::integer else null end
  from upcoming u
  where u.next_birthday<=v_today+least(greatest(coalesce(p_days,366),0),366)
  order by (u.next_birthday-v_today),coalesce(u.display_name,u.username);
end $$;
revoke all on function public.frnxup_get_friend_birthdays_mobile(integer,integer) from public,anon;
grant execute on function public.frnxup_get_friend_birthdays_mobile(integer,integer) to authenticated;
comment on function public.frnxup_get_friend_birthdays_mobile(integer,integer) is
  'Returns accepted friends whose birthday visibility permits the viewer; returns age only for a friend celebrating today and never returns full DOB or birth year.';
