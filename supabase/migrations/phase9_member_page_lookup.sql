-- Phase 9 Page ID lookup fix. Safe to run independently after the Phase 8 membership migration.
create or replace function public.frnxup_memberships_member_pages()
returns table(page_id uuid, page_name text, page_slug text)
language sql stable security definer set search_path=public,auth,pg_temp as $$
  select distinct pg.id, pg.name::text, pg.slug::text
  from public.frnxup_creator_membership_subscriptions s
  join public.frnxup_pages pg on pg.id=s.page_id
  where auth.uid() is not null
    and s.member_user_id=auth.uid()
    and s.status='active'
    and s.current_period_start<=now()
    and s.current_period_end>now()
    and pg.status='active'
  order by pg.name::text;
$$;
revoke all on function public.frnxup_memberships_member_pages() from public,anon;
grant execute on function public.frnxup_memberships_member_pages() to authenticated;
