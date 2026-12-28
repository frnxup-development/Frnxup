-- Allow one Frnxup Reel post to contain up to eight ordered video clips.
-- Photo posts retain the existing 20-image limit; mixed media remains prohibited.

create or replace function public.enforce_post_media_limits()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  current_count integer;
  current_type text;
begin
  select count(*), max(media_type)
    into current_count, current_type
    from public.post_media
   where post_id = new.post_id;

  if current_type is not null and current_type <> new.media_type then
    raise exception 'Choose photos or videos for a post. Mixed media posts are not supported.';
  end if;

  if new.media_type = 'video' then
    if current_count >= 8 then
      raise exception 'A Reel can contain at most 8 video clips.';
    end if;
  elsif new.media_type = 'image' then
    if current_count >= 20 then
      raise exception 'A photo post can contain at most 20 images.';
    end if;
  else
    raise exception 'Unsupported post media type.';
  end if;

  return new;
end;
$$;

