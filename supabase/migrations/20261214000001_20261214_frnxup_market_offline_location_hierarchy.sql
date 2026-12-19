-- Frnxup Market: store seller-selected offline location hierarchy.
-- Run once in Supabase SQL Editor after 20261122_frnxup_market.sql.
-- Coordinates become optional: no map provider or location API is required.

alter table public.market_listings
  alter column latitude drop not null,
  alter column longitude drop not null;

alter table public.market_listings
  add column if not exists country_code text,
  add column if not exists country_name text,
  add column if not exists state_code text,
  add column if not exists state_region text,
  add column if not exists district_code text,
  add column if not exists district_area text,
  add column if not exists town_code text,
  add column if not exists town_city text,
  add column if not exists street_address text;

create index if not exists market_listings_country_code_idx
  on public.market_listings(country_code, status);
create index if not exists market_listings_state_code_idx
  on public.market_listings(country_code, state_code, status);
create index if not exists market_listings_town_city_idx
  on public.market_listings(town_city);

comment on column public.market_listings.location_name is
  'Seller-selected display location assembled from the Frnxup offline country/state/district/town catalogue and optional street or public landmark.';
comment on column public.market_listings.latitude is
  'Optional map coordinate. NULL for listings created with offline location dropdowns.';
comment on column public.market_listings.longitude is
  'Optional map coordinate. NULL for listings created with offline location dropdowns.';
