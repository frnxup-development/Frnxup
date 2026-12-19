-- Frnxup Page creator analytics. Page impressions are recorded for signed-in
-- visitors; Page owners' own visits are excluded by the RPC.
create table if not exists public.frnxup_page_analytics_daily (
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  day date not null,
  views bigint not null default 0 check (views >= 0),
  unique_visitors bigint not null default 0 check (unique_visitors >= 0),
  primary key (page_id, day)
);

create table if not exists public.frnxup_page_analytics_viewers (
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  day date not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (page_id, day, user_id)
);

create index if not exists frnxup_page_analytics_daily_day_idx
  on public.frnxup_page_analytics_daily(day desc, page_id);

alter table public.frnxup_page_analytics_daily enable row level security;
alter table public.frnxup_page_analytics_viewers enable row level security;

drop policy if exists frnxup_page_analytics_owner_read on public.frnxup_page_analytics_daily;
create policy frnxup_page_analytics_owner_read
  on public.frnxup_page_analytics_daily for select to authenticated
  using (exists (
    select 1 from public.frnxup_pages p
    where p.id = frnxup_page_analytics_daily.page_id
      and p.owner_user_id = auth.uid()
  ));

revoke all on public.frnxup_page_analytics_daily from anon, authenticated;
grant select on public.frnxup_page_analytics_daily to authenticated;
revoke all on public.frnxup_page_analytics_viewers from anon, authenticated;

create or replace function public.frnxup_record_page_view(p_page_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id uuid := auth.uid();
  page_owner_id uuid;
  today_utc date := (now() at time zone 'utc')::date;
  new_viewer_count integer := 0;
begin
  if actor_id is null or p_page_id is null then
    return false;
  end if;

  select owner_user_id into page_owner_id
  from public.frnxup_pages
  where id = p_page_id and status = 'active';

  if not found or page_owner_id = actor_id then
    return false;
  end if;

  insert into public.frnxup_page_analytics_daily(page_id, day, views, unique_visitors)
  values (p_page_id, today_utc, 1, 0)
  on conflict (page_id, day)
  do update set views = public.frnxup_page_analytics_daily.views + 1;

  insert into public.frnxup_page_analytics_viewers(page_id, day, user_id)
  values (p_page_id, today_utc, actor_id)
  on conflict (page_id, day, user_id) do nothing;
  get diagnostics new_viewer_count = row_count;

  if new_viewer_count > 0 then
    update public.frnxup_page_analytics_daily
    set unique_visitors = unique_visitors + 1
    where page_id = p_page_id and day = today_utc;
  end if;
  return true;
end;
$$;

revoke all on function public.frnxup_record_page_view(uuid) from public, anon;
grant execute on function public.frnxup_record_page_view(uuid) to authenticated;

-- Persist the selected Frnxup Page as the actor for comments, reactions and
-- comment-mention notifications while retaining the owner's authenticated user_id.

alter table public.post_comments
  add column if not exists actor_page_id uuid references public.frnxup_pages(id) on delete set null;
alter table public.post_reactions
  add column if not exists actor_page_id uuid references public.frnxup_pages(id) on delete set null;
alter table public.comment_reactions
  add column if not exists actor_page_id uuid references public.frnxup_pages(id) on delete set null;
alter table public.notifications
  add column if not exists actor_page_id uuid references public.frnxup_pages(id) on delete set null;

create index if not exists post_comments_actor_page_idx on public.post_comments(actor_page_id) where actor_page_id is not null;
create index if not exists post_reactions_actor_page_idx on public.post_reactions(actor_page_id) where actor_page_id is not null;
create index if not exists comment_reactions_actor_page_idx on public.comment_reactions(actor_page_id) where actor_page_id is not null;
create index if not exists notifications_actor_page_idx on public.notifications(actor_page_id) where actor_page_id is not null;

create or replace function public.frnxup_validate_page_engagement_actor()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_owner uuid;
begin
  if new.actor_page_id is null then
    return new;
  end if;
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'A Page action must be made by its signed-in owner account';
  end if;
  select owner_user_id into v_owner
  from public.frnxup_pages
  where id = new.actor_page_id and status = 'active';
  if not found or v_owner <> new.user_id then
    raise exception 'This Frnxup Page is not attached to your account';
  end if;
  return new;
end;
$$;

drop trigger if exists frnxup_comment_page_actor_guard on public.post_comments;
create trigger frnxup_comment_page_actor_guard
before insert or update of actor_page_id, user_id on public.post_comments
for each row execute function public.frnxup_validate_page_engagement_actor();

drop trigger if exists frnxup_post_reaction_page_actor_guard on public.post_reactions;
create trigger frnxup_post_reaction_page_actor_guard
before insert or update of actor_page_id, user_id on public.post_reactions
for each row execute function public.frnxup_validate_page_engagement_actor();

drop trigger if exists frnxup_comment_reaction_page_actor_guard on public.comment_reactions;
create trigger frnxup_comment_reaction_page_actor_guard
before insert or update of actor_page_id, user_id on public.comment_reactions
for each row execute function public.frnxup_validate_page_engagement_actor();

-- Keep Page identity on notifications created for @mentions in Page comments.
create or replace function public.frnxup_notify_comment_mentions()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_recipient uuid;
begin
  if jsonb_typeof(coalesce(new.mentions, '[]'::jsonb)) <> 'array' then
    return new;
  end if;
  for v_recipient in
    select distinct (item->>'id')::uuid
    from jsonb_array_elements(coalesce(new.mentions, '[]'::jsonb)) as e(item)
    where coalesce(item->>'id','') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  loop
    if v_recipient <> new.user_id
       and public.user_is_active(v_recipient)
       and not exists (
         select 1 from public.user_blocks b
         where (b.blocker_id = new.user_id and b.blocked_id = v_recipient)
            or (b.blocker_id = v_recipient and b.blocked_id = new.user_id)
       )
       and not exists (
         select 1 from public.notifications n
         where n.user_id = v_recipient and n.actor_id = new.user_id
           and n.type = 'comment_mention' and n.target_type = 'comment' and n.target_id = new.id
       ) then
      insert into public.notifications(user_id, actor_id, actor_page_id, type, title, body, target_type, target_id)
      values(v_recipient, new.user_id, new.actor_page_id, 'comment_mention',
        'You were mentioned in a comment',
        left(coalesce(nullif(trim(new.body), ''), 'Shared an attachment.'), 180),
        'comment', new.id);
    end if;
  end loop;
  return new;
end;
$$;

