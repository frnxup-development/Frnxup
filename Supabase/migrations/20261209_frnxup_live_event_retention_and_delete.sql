-- Frnxup Live Events: event status retention and owner delete action.
-- Ended events are removed 24 hours after ending. Cancelled events are
-- removed 2 hours after cancellation. Cleanup runs every 5 minutes via pg_cron.

alter table public.frnxup_live_events
  add column if not exists cancelled_at timestamptz;

-- Backfill timestamps for existing records created before this migration.
update public.frnxup_live_events
   set cancelled_at = coalesce(cancelled_at, updated_at, created_at, now())
 where status = 'cancelled' and cancelled_at is null;

update public.frnxup_live_events
   set ended_at = coalesce(ended_at, updated_at, created_at, now())
 where status = 'ended' and ended_at is null;

create index if not exists frnxup_live_events_retention_idx
  on public.frnxup_live_events(status, ended_at, cancelled_at)
  where status in ('ended', 'cancelled');

create or replace function public.frnxup_set_live_event_retention_timestamps()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'cancelled' then new.cancelled_at := coalesce(new.cancelled_at, now()); end if;
    if new.status = 'ended' then new.ended_at := coalesce(new.ended_at, now()); end if;
  else
    if new.status = 'cancelled' and old.status is distinct from 'cancelled' then
      new.cancelled_at := coalesce(new.cancelled_at, now());
    elsif new.status <> 'cancelled' then
      new.cancelled_at := null;
    end if;
    if new.status = 'ended' and old.status is distinct from 'ended' then
      new.ended_at := coalesce(new.ended_at, now());
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_frnxup_set_live_event_retention_timestamps on public.frnxup_live_events;
create trigger trg_frnxup_set_live_event_retention_timestamps
  before insert or update of status on public.frnxup_live_events
  for each row execute function public.frnxup_set_live_event_retention_timestamps();

-- Owners may delete their own scheduled, ended, or cancelled events at once.
-- Live events must be ended first so the event record cannot detach from an
-- active broadcast by accident.
grant delete on public.frnxup_live_events to authenticated;
drop policy if exists frnxup_live_events_delete_own on public.frnxup_live_events;
create policy frnxup_live_events_delete_own
  on public.frnxup_live_events for delete to authenticated
  using (host_user_id = auth.uid() and status in ('scheduled', 'ended', 'cancelled'));

create or replace function public.frnxup_cleanup_expired_live_events()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer := 0;
begin
  delete from public.frnxup_live_events
   where (status = 'ended'
          and coalesce(ended_at, updated_at, created_at) <= now() - interval '24 hours')
      or (status = 'cancelled'
          and coalesce(cancelled_at, updated_at, created_at) <= now() - interval '2 hours');
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.frnxup_cleanup_expired_live_events() from public, anon, authenticated;
grant execute on function public.frnxup_cleanup_expired_live_events() to service_role;

-- Idempotently schedule the cleanup job when pg_cron is enabled in this
-- Supabase project. If pg_cron is unavailable, frontend expiry filters still
-- hide stale events; enable pg_cron to physically remove the stored rows.
do $$
declare
  v_job_id bigint;
begin
  if to_regnamespace('cron') is null then
    raise notice 'pg_cron is not enabled; enable it to run Frnxup Live event retention cleanup automatically.';
    return;
  end if;

  begin
    execute 'select jobid from cron.job where jobname = $1 limit 1'
      into v_job_id using 'frnxup-live-event-retention';
    if v_job_id is not null then
      execute 'select cron.unschedule($1)' using v_job_id;
    end if;
    execute 'select cron.schedule($1, $2, $3)'
      using 'frnxup-live-event-retention', '*/5 * * * *',
            'select public.frnxup_cleanup_expired_live_events();';
  exception when others then
    raise notice 'Could not schedule Frnxup Live event cleanup: %', sqlerrm;
  end;
end;
$$;

comment on column public.frnxup_live_events.cancelled_at is
  'Timestamp used to remove cancelled Frnxup Live events after two hours.';
comment on function public.frnxup_cleanup_expired_live_events() is
  'Deletes Frnxup Live events 24 hours after ending or 2 hours after cancellation.';

notify pgrst, 'reload schema';
