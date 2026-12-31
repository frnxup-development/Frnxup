-- Frnxup Story Composer: persist selected friend tags on personal and Page stories.
-- Run after the existing statuses, friendships and frnxup_page_stories tables exist.

begin;

alter table public.statuses
  add column if not exists mentioned_user_ids uuid[] not null default '{}'::uuid[];

alter table public.frnxup_page_stories
  add column if not exists mentioned_user_ids uuid[] not null default '{}'::uuid[];

create index if not exists statuses_mentioned_user_ids_gin_idx
  on public.statuses using gin (mentioned_user_ids)
  where cardinality(mentioned_user_ids) > 0;

create index if not exists frnxup_page_stories_mentioned_user_ids_gin_idx
  on public.frnxup_page_stories using gin (mentioned_user_ids)
  where cardinality(mentioned_user_ids) > 0;

create or replace function public.frnxup_validate_story_mentioned_users()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_invalid_count integer;
  v_tag_count integer;
begin
  v_owner_id := coalesce(
    nullif(to_jsonb(new)->>'user_id', '')::uuid,
    nullif(to_jsonb(new)->>'owner_user_id', '')::uuid
  );

  if v_owner_id is null then
    raise exception 'The story owner could not be verified.' using errcode = '23514';
  end if;

  select count(distinct tagged.user_id)
    into v_tag_count
  from unnest(coalesce(new.mentioned_user_ids, '{}'::uuid[])) as tagged(user_id)
  where tagged.user_id is not null;

  if v_tag_count > 20 then
    raise exception 'You can tag up to 20 friends in one story.' using errcode = '23514';
  end if;

  select count(*)
    into v_invalid_count
  from unnest(coalesce(new.mentioned_user_ids, '{}'::uuid[])) as tagged(user_id)
  where tagged.user_id is null
     or tagged.user_id = v_owner_id
     or not exists (
       select 1
       from public.friendships f
       where (f.user_a = least(v_owner_id, tagged.user_id)
          and f.user_b = greatest(v_owner_id, tagged.user_id))
     );

  if v_invalid_count > 0 then
    raise exception 'Stories can only tag your accepted Frnxup friends.' using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists frnxup_validate_status_story_mentions on public.statuses;
create trigger frnxup_validate_status_story_mentions
before insert or update of mentioned_user_ids on public.statuses
for each row execute function public.frnxup_validate_story_mentioned_users();

drop trigger if exists frnxup_validate_page_story_mentions on public.frnxup_page_stories;
create trigger frnxup_validate_page_story_mentions
before insert or update of mentioned_user_ids on public.frnxup_page_stories
for each row execute function public.frnxup_validate_story_mentioned_users();

comment on column public.statuses.mentioned_user_ids is
  'Frnxup friends tagged by the story owner; validated against accepted friendships.';
comment on column public.frnxup_page_stories.mentioned_user_ids is
  'Frnxup friends tagged by the Page owner; validated against accepted friendships.';

commit;
