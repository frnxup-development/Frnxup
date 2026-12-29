-- Allow supported documents to be shared in direct and group messages.
-- Existing image, video and audio records remain valid.
alter table public.messages
  drop constraint if exists messages_media_type_check;

alter table public.messages
  add constraint messages_media_type_check
  check (media_type in ('image', 'video', 'audio', 'document') or media_type is null);

-- The private media bucket validates MIME types independently of the client.
-- Keep the existing allowlist and append only the document formats supported
-- by the chat composer.
update storage.buckets
set allowed_mime_types = (
  select array_agg(distinct allowed.mime_type order by allowed.mime_type)
  from unnest(coalesce(allowed_mime_types, array[]::text[]) || array[
    'image/heic',
    'image/heif',
    'image/avif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv',
    'application/vnd.oasis.opendocument.text',
    'application/vnd.oasis.opendocument.spreadsheet',
    'application/vnd.oasis.opendocument.presentation'
  ]) as allowed(mime_type)
)
where id = 'frnxup-media';
