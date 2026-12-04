-- Frnxup SUPPORT terminology, owner-selected primary public Page and supporter notifications.
-- Existing frnxup_page_followers rows are deliberately retained as the underlying support relationship.

alter table public.frnxup_pages
  add column if not exists is_primary boolean not null default false;

-- Give every owner who does not yet have a primary Page their newest active, public Page.
with ranked_pages as (
  select id,
         owner_user_id,
         row_number() over (partition by owner_user_id order by created_at desc, id desc) as page_rank
  from public.frnxup_pages
  where status = 'active' and visibility_mode = 'public'
)
update public.frnxup_pages p
set is_primary = true
from ranked_pages r
where r.id = p.id
  and r.page_rank = 1
  and not exists (
    select 1 from public.frnxup_pages existing
    where existing.owner_user_id = p.owner_user_id and existing.is_primary = true
  );

create unique index if not exists frnxup_pages_one_primary_per_owner_idx
  on public.frnxup_pages(owner_user_id)
  where is_primary = true;

-- The first public Page created by a member becomes primary automatically.
create or replace function public.frnxup_default_primary_page()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.owner_user_id::text, 0));
  if new.is_primary then
    update public.frnxup_pages
       set is_primary = false
     where owner_user_id = new.owner_user_id and is_primary = true;
  elsif new.status = 'active'
        and new.visibility_mode = 'public'
        and not exists (
          select 1 from public.frnxup_pages p
          where p.owner_user_id = new.owner_user_id and p.is_primary = true
        ) then
    new.is_primary := true;
  end if;
  return new;
end;
$$;

drop trigger if exists frnxup_default_primary_page_before_insert on public.frnxup_pages;
create trigger frnxup_default_primary_page_before_insert
before insert on public.frnxup_pages
for each row execute function public.frnxup_default_primary_page();

-- Owners can choose a single active, public Page to receive their SUPPORT badge traffic.
create or replace function public.frnxup_set_primary_page(p_page_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  member_id uuid := auth.uid();
begin
  if member_id is null then
    raise exception 'Sign in to choose your primary Page.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(member_id::text, 0));

  if not exists (
    select 1 from public.frnxup_pages p
    where p.id = p_page_id
      and p.owner_user_id = member_id
      and p.status = 'active'
      and p.visibility_mode = 'public'
  ) then
    raise exception 'Only an active, public Page that you own can be your primary Page.';
  end if;

  update public.frnxup_pages
     set is_primary = false
   where owner_user_id = member_id and is_primary = true;

  update public.frnxup_pages
     set is_primary = true
   where id = p_page_id and owner_user_id = member_id;

  return true;
end;
$$;
revoke all on function public.frnxup_set_primary_page(uuid) from public;
grant execute on function public.frnxup_set_primary_page(uuid) to authenticated;

-- When the current primary Page becomes hidden or unavailable, move primary status
-- to the owner's newest remaining active public Page (or leave none if there is no replacement).
create or replace function public.frnxup_reselect_primary_page()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  replacement_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.owner_user_id::text, 0));

  if old.is_primary = true
     and old.status = 'active'
     and old.visibility_mode = 'public'
     and (new.status <> 'active' or new.visibility_mode <> 'public') then
    update public.frnxup_pages
       set is_primary = false
     where id = new.id and is_primary = true;

    select id into replacement_id
      from public.frnxup_pages
     where owner_user_id = new.owner_user_id
       and id <> new.id
       and status = 'active'
       and visibility_mode = 'public'
     order by created_at desc, id desc
     limit 1;

    if replacement_id is not null then
      update public.frnxup_pages
         set is_primary = true
       where id = replacement_id;
    end if;
  elsif new.status = 'active'
        and new.visibility_mode = 'public'
        and not exists (
          select 1 from public.frnxup_pages p
          where p.owner_user_id = new.owner_user_id and p.is_primary = true
        ) then
    -- A Page that becomes public again becomes primary when the owner has no other eligible Page.
    update public.frnxup_pages
       set is_primary = true
     where id = new.id and is_primary = false;
  end if;
  return new;
end;
$$;

drop trigger if exists frnxup_reselect_primary_page_after_visibility on public.frnxup_pages;
create trigger frnxup_reselect_primary_page_after_visibility
after update of status, visibility_mode on public.frnxup_pages
for each row execute function public.frnxup_reselect_primary_page();

-- Keep the existing follower table and trigger identity for backward compatibility,
-- but emit the new SUPPORT language and notification type.
create or replace function public.frnxup_notify_page_follow()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner_id uuid;
  page_name text;
  member_name text;
begin
  select owner_user_id, name
    into owner_id, page_name
    from public.frnxup_pages
   where id = new.page_id and status = 'active' and visibility_mode = 'public';

  if owner_id is not null and owner_id <> new.user_id then
    select coalesce(display_name, username, 'Someone')
      into member_name
      from public.profiles
     where id = new.user_id;

    insert into public.notifications(user_id, actor_id, type, title, body, target_type, target_id)
    values (
      owner_id,
      new.user_id,
      'page_support',
      'New Page supporter',
      coalesce(member_name, 'Someone') || ' started supporting ' || coalesce(page_name, 'your Page'),
      'page',
      new.page_id
    );
  end if;
  return new;
end;
$$;

-- frnxup_page_follow_notify is already attached to frnxup_page_followers by the Pages migration.
-- Replacing the trigger function above updates notifications without duplicating triggers.
