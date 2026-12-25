-- FRNXUP ADS: repair missing media cleanup queue relation.
-- Safe to run on databases where the table already exists.

begin;

create table if not exists public.ad_media_cleanup_queue (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  requested_at timestamptz not null default now(),
  delete_after timestamptz not null default (now() + interval '30 days'),
  status text not null default 'pending'
    check (status in ('pending','processed','failed')),
  processed_at timestamptz,
  last_error text
);

create index if not exists ad_media_cleanup_due_idx
  on public.ad_media_cleanup_queue(status, delete_after);

alter table public.ad_media_cleanup_queue enable row level security;

drop policy if exists ad_media_cleanup_admin_select
  on public.ad_media_cleanup_queue;
create policy ad_media_cleanup_admin_select
  on public.ad_media_cleanup_queue
  for select to authenticated
  using (public.is_admin());

grant select on public.ad_media_cleanup_queue to authenticated;

commit;
