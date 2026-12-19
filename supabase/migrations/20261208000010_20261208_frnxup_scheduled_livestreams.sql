-- Frnxup scheduled livestream events.
-- Events are visible before the start time. A Join Live link is only activated
-- when the host creates a real frnxup_live_streams row linked to the event.

create table if not exists public.frnxup_live_events (
  id uuid primary key default gen_random_uuid(),
  host_user_id uuid not null references auth.users(id) on delete cascade,
  host_display_name text not null default 'Frnxup member',
  title text not null,
  cover_path text not null,
  scheduled_for timestamptz not null,
  timezone text not null default 'UTC',
  status text not null default 'scheduled'
    check (status in ('scheduled','live','ended','cancelled')),
  stream_id uuid references public.frnxup_live_streams(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  actual_started_at timestamptz,
  ended_at timestamptz,
  constraint frnxup_live_event_title_length check (char_length(trim(title)) between 3 and 100),
  constraint frnxup_live_event_host_name_length check (char_length(trim(host_display_name)) between 1 and 70),
  constraint frnxup_live_event_cover_path_length check (char_length(trim(cover_path)) between 1 and 500),
  constraint frnxup_live_event_timezone_length check (char_length(trim(timezone)) between 1 and 80)
);

alter table public.frnxup_live_streams
  add column if not exists scheduled_event_id uuid
  references public.frnxup_live_events(id) on delete set null;

create index if not exists frnxup_live_events_status_schedule_idx
  on public.frnxup_live_events(status, scheduled_for asc);
create index if not exists frnxup_live_events_host_idx
  on public.frnxup_live_events(host_user_id, created_at desc);
create index if not exists frnxup_live_events_live_started_idx
  on public.frnxup_live_events(actual_started_at desc) where status = 'live';
create unique index if not exists frnxup_live_events_stream_unique_idx
  on public.frnxup_live_events(stream_id) where stream_id is not null;

alter table public.frnxup_live_events enable row level security;
grant select, insert, update, delete on public.frnxup_live_events to authenticated;

drop policy if exists frnxup_live_events_read_members on public.frnxup_live_events;
create policy frnxup_live_events_read_members
  on public.frnxup_live_events for select to authenticated
  using (status in ('scheduled','live','ended') or host_user_id = auth.uid());

drop policy if exists frnxup_live_events_insert_own on public.frnxup_live_events;
create policy frnxup_live_events_insert_own
  on public.frnxup_live_events for insert to authenticated
  with check (host_user_id = auth.uid() and status = 'scheduled' and stream_id is null);

drop policy if exists frnxup_live_events_update_own on public.frnxup_live_events;
create policy frnxup_live_events_update_own
  on public.frnxup_live_events for update to authenticated
  using (host_user_id = auth.uid() and status = 'scheduled')
  with check (host_user_id = auth.uid() and status in ('scheduled','cancelled') and stream_id is null);

drop policy if exists frnxup_live_events_delete_own on public.frnxup_live_events;
create policy frnxup_live_events_delete_own
  on public.frnxup_live_events for delete to authenticated
  using (host_user_id = auth.uid() and status in ('scheduled','cancelled'));

-- Event cover photos live in the existing Frnxup media bucket. They can be
-- viewed by signed-in members while the associated event is public on the feed.
drop policy if exists frnxup_live_event_cover_read on storage.objects;
create policy frnxup_live_event_cover_read
  on storage.objects for select to authenticated
  using (
    bucket_id = 'frnxup-media'
    and exists (
      select 1 from public.frnxup_live_events e
      where e.cover_path = storage.objects.name
        and (e.status in ('scheduled','live','ended') or e.host_user_id = auth.uid())
    )
  );

-- A host may attach only their own not-yet-started event to a new broadcast.
create or replace function public.frnxup_validate_scheduled_live_event_link()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_host uuid;
  v_status text;
begin
  if new.scheduled_event_id is null then
    return new;
  end if;
  select host_user_id, status into v_host, v_status
  from public.frnxup_live_events
  where id = new.scheduled_event_id;
  if v_host is null or v_host <> new.host_user_id or v_status <> 'scheduled' then
    raise exception 'This scheduled Frnxup Live event is not available for this account.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_frnxup_validate_scheduled_live_event_link on public.frnxup_live_streams;
create trigger trg_frnxup_validate_scheduled_live_event_link
  before insert or update of scheduled_event_id on public.frnxup_live_streams
  for each row execute function public.frnxup_validate_scheduled_live_event_link();

-- Link event status to real broadcast lifecycle events. SECURITY DEFINER is
-- required because members cannot directly set an event to live or ended.
create or replace function public.frnxup_sync_scheduled_event_with_live_stream()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.scheduled_event_id is not null then
    update public.frnxup_live_events
       set status = 'live', stream_id = new.id,
           actual_started_at = now(), updated_at = now()
     where id = new.scheduled_event_id
       and host_user_id = new.host_user_id
       and status = 'scheduled';
    if not found then
      raise exception 'The scheduled event could not be activated. Refresh the event and try again.';
    end if;
  elsif tg_op = 'UPDATE' and new.status = 'ended' and old.status is distinct from 'ended'
        and new.scheduled_event_id is not null then
    update public.frnxup_live_events
       set status = 'ended', ended_at = coalesce(new.ended_at, now()), updated_at = now()
     where id = new.scheduled_event_id
       and host_user_id = new.host_user_id
       and stream_id = new.id
       and status = 'live';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_frnxup_sync_scheduled_event_with_live_stream on public.frnxup_live_streams;
create trigger trg_frnxup_sync_scheduled_event_with_live_stream
  after insert or update of status on public.frnxup_live_streams
  for each row execute function public.frnxup_sync_scheduled_event_with_live_stream();

create or replace function public.frnxup_touch_live_event_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_frnxup_touch_live_event_updated_at on public.frnxup_live_events;
create trigger trg_frnxup_touch_live_event_updated_at
  before update on public.frnxup_live_events
  for each row execute function public.frnxup_touch_live_event_updated_at();

comment on table public.frnxup_live_events is
  'Upcoming Frnxup livestream announcements, cover photos, share links and real broadcast lifecycle state.';

comment on column public.frnxup_live_streams.scheduled_event_id is
  'Optional scheduled Frnxup Live event which this real broadcast activates.';
