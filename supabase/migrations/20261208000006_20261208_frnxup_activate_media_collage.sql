begin;
-- Activate the requested collage + full-screen viewer presentation by default.
-- Ensure post media supports up to 20 photos/videos, including multiple videos and mixed sets.
create or replace function public.enforce_post_media_limits()
returns trigger language plpgsql security invoker set search_path=public as $$
declare current_count integer;
begin
  select count(*) into current_count from public.post_media where post_id=new.post_id;
  if current_count >= 20 then
    raise exception 'A post can contain at most 20 photos and videos.';
  end if;
  return new;
end $$;
drop trigger if exists trg_enforce_post_media_limits on public.post_media;
create trigger trg_enforce_post_media_limits before insert on public.post_media
for each row execute function public.enforce_post_media_limits();
-- Administrators can still switch to Individual Stacked Media Cards in Admin > Posts Interactions Flow.
insert into public.site_settings(key,value)
values ('posts_interactions_flow', '"gallery"'::jsonb)
on conflict (key) do update
set value = excluded.value;
commit;
