-- FRNXUP ADS: repair advertiser-business closure columns.
-- Safe to run on databases where some or all of these columns already exist.
-- Existing business and campaign records are preserved.

begin;

alter table public.ad_business_accounts
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by uuid references public.profiles(id),
  add column if not exists closure_reason text,
  add column if not exists financial_review_required boolean not null default false;

-- The earlier Ads schema allowed only one business for each owner. The closure
-- workflow permits a new business after the previous one has been closed.
alter table public.ad_business_accounts
  drop constraint if exists ad_business_accounts_owner_user_id_key;

create unique index if not exists ad_business_accounts_one_open_per_owner_idx
  on public.ad_business_accounts(owner_user_id)
  where closed_at is null;

create index if not exists ad_business_accounts_closed_idx
  on public.ad_business_accounts(closed_at, created_at desc);

comment on column public.ad_business_accounts.closed_at is
  'When the advertiser business was closed; NULL means the business is open.';
comment on column public.ad_business_accounts.closed_by is
  'Frnxup profile that closed the advertiser business.';
comment on column public.ad_business_accounts.closure_reason is
  'Optional reason supplied when the advertiser business was closed.';
comment on column public.ad_business_accounts.financial_review_required is
  'Whether retained business funds or payments require administrator review.';

-- Refresh PostgREST so the Ads page can immediately see the repaired columns.
notify pgrst, 'reload schema';

commit;
