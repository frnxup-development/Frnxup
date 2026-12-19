-- Frnxup Live: authenticated live-broadcast metadata and private Realtime signalling.
-- Video/audio flows directly between the broadcaster and up to four viewers over WebRTC.
-- No service-role key or external streaming-provider secret is used in the browser.

create table if not exists public.frnxup_live_streams (
  id uuid primary key default gen_random_uuid(),
  host_user_id uuid not null references auth.users(id) on delete cascade,
  host_display_name text not null default 'Frnxup member',
  title text not null default 'Live on Frnxup',
  status text not null default 'live' check (status in ('live','ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_heartbeat_at timestamptz not null default now(),
  ended_at timestamptz,
  constraint frnxup_live_title_length check (char_length(trim(title)) between 1 and 100),
  constraint frnxup_live_host_name_length check (char_length(trim(host_display_name)) between 1 and 70)
);

create index if not exists frnxup_live_streams_active_idx
  on public.frnxup_live_streams(status, last_heartbeat_at desc, created_at desc);
create index if not exists frnxup_live_streams_host_idx
  on public.frnxup_live_streams(host_user_id, created_at desc);

alter table public.frnxup_live_streams enable row level security;

grant select, insert, update on public.frnxup_live_streams to authenticated;

drop policy if exists frnxup_live_streams_read_active on public.frnxup_live_streams;
create policy frnxup_live_streams_read_active
  on public.frnxup_live_streams for select to authenticated
  using (
    host_user_id = auth.uid()
    or (status = 'live' and last_heartbeat_at > now() - interval '2 minutes')
  );

drop policy if exists frnxup_live_streams_insert_own on public.frnxup_live_streams;
create policy frnxup_live_streams_insert_own
  on public.frnxup_live_streams for insert to authenticated
  with check (
    host_user_id = auth.uid()
    and status = 'live'
    and last_heartbeat_at > now() - interval '2 minutes'
  );

drop policy if exists frnxup_live_streams_update_own on public.frnxup_live_streams;
create policy frnxup_live_streams_update_own
  on public.frnxup_live_streams for update to authenticated
  using (host_user_id = auth.uid())
  with check (host_user_id = auth.uid());

create or replace function public.frnxup_protect_live_stream_identity()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.id is distinct from old.id or new.host_user_id is distinct from old.host_user_id then
    raise exception 'A Frnxup Live broadcast owner and ID cannot be changed.';
  end if;
  if old.status = 'ended' and new.status <> 'ended' then
    raise exception 'An ended Frnxup Live broadcast cannot be restarted.';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_frnxup_protect_live_stream_identity on public.frnxup_live_streams;
create trigger trg_frnxup_protect_live_stream_identity
  before update on public.frnxup_live_streams
  for each row execute function public.frnxup_protect_live_stream_identity();

comment on table public.frnxup_live_streams is
  'Frnxup Live broadcast directory and host heartbeat. Media is transported peer-to-peer using WebRTC.';


-- The viewer ledger prevents unauthenticated signalling and keeps one peer per
-- signed-in member, rather than trusting a client-supplied viewer count.
create table if not exists public.frnxup_live_viewers (
  stream_id uuid not null references public.frnxup_live_streams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_heartbeat_at timestamptz not null default now(),
  primary key (stream_id, user_id)
);

create index if not exists frnxup_live_viewers_stream_heartbeat_idx
  on public.frnxup_live_viewers(stream_id, last_heartbeat_at desc);

alter table public.frnxup_live_viewers enable row level security;
grant select, insert, update, delete on public.frnxup_live_viewers to authenticated;

drop policy if exists frnxup_live_viewers_read_member_or_host on public.frnxup_live_viewers;
create policy frnxup_live_viewers_read_member_or_host
  on public.frnxup_live_viewers for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.frnxup_live_streams s
      where s.id = stream_id and s.host_user_id = auth.uid()
    )
  );

drop policy if exists frnxup_live_viewers_join_self on public.frnxup_live_viewers;
create policy frnxup_live_viewers_join_self
  on public.frnxup_live_viewers for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.frnxup_live_streams s
      where s.id = stream_id and s.status = 'live'
        and s.last_heartbeat_at > now() - interval '2 minutes'
    )
  );

drop policy if exists frnxup_live_viewers_heartbeat_self on public.frnxup_live_viewers;
create policy frnxup_live_viewers_heartbeat_self
  on public.frnxup_live_viewers for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.frnxup_live_streams s
      where s.id = stream_id and s.status = 'live'
        and s.last_heartbeat_at > now() - interval '2 minutes'
    )
  );

drop policy if exists frnxup_live_viewers_leave_self_or_host on public.frnxup_live_viewers;
create policy frnxup_live_viewers_leave_self_or_host
  on public.frnxup_live_viewers for delete to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.frnxup_live_streams s
      where s.id = stream_id and s.host_user_id = auth.uid()
    )
  );

-- Realtime channels are private. Authenticated members can join only a currently
-- heartbeating Frnxup Live stream channel; all other private topics remain protected.
grant select, insert on realtime.messages to authenticated;

drop policy if exists frnxup_live_realtime_receive on realtime.messages;
create policy frnxup_live_realtime_receive
  on realtime.messages for select to authenticated
  using (
    split_part(realtime.topic(), ':', 1) = 'frnxup-live'
    and exists (
      select 1
      from public.frnxup_live_streams s
      where s.id::text = split_part(realtime.topic(), ':', 2)
        and s.status = 'live'
        and s.last_heartbeat_at > now() - interval '2 minutes'
        and (
          s.host_user_id = auth.uid()
          or exists (
            select 1 from public.frnxup_live_viewers v
            where v.stream_id = s.id and v.user_id = auth.uid()
              and v.last_heartbeat_at > now() - interval '2 minutes'
          )
        )
    )
  );

drop policy if exists frnxup_live_realtime_send on realtime.messages;
create policy frnxup_live_realtime_send
  on realtime.messages for insert to authenticated
  with check (
    split_part(realtime.topic(), ':', 1) = 'frnxup-live'
    and exists (
      select 1
      from public.frnxup_live_streams s
      where s.id::text = split_part(realtime.topic(), ':', 2)
        and s.status = 'live'
        and s.last_heartbeat_at > now() - interval '2 minutes'
        and (
          s.host_user_id = auth.uid()
          or exists (
            select 1 from public.frnxup_live_viewers v
            where v.stream_id = s.id and v.user_id = auth.uid()
              and v.last_heartbeat_at > now() - interval '2 minutes'
          )
        )
    )
  );
