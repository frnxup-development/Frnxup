-- FRNXUP PHASE 11: LIVE GIFTS + MULTI-CURRENCY MEMBER WALLETS
-- Gift Credits and Promotion Credits are non-withdrawable wallet units.
-- Creator proceeds are posted only as USD cents into the existing creator earnings ledger.
-- Top-ups use the Phase 6 currency catalogue and audited USD FX-rate snapshots.

begin;

-- Expand the existing FX currency catalogue. Enabling a currency here does not
-- imply that a payment provider or payout rail supports it; provider routes are
-- separately enabled by Frnxup administrators below.
insert into public.frnxup_monetization_currency_catalog
  (currency_code,currency_name,currency_symbol,minor_unit_digits,enabled,payout_route_note,sort_order)
values
  ('USD','US Dollar','$',2,true,'USD ledger currency.',1),
  ('NGN','Nigerian Naira','₦',2,true,'Local collection and payout routes depend on provider configuration.',2),
  ('GBP','British Pound','£',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',3),
  ('EUR','Euro','€',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',4),
  ('GHS','Ghanaian Cedi','GH₵',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',5),
  ('KES','Kenyan Shilling','KSh',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',6),
  ('ZAR','South African Rand','R',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',7),
  ('GMD','Gambian Dalasi','D',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',8),
  ('XOF','West African CFA Franc','CFA',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',9),
  ('XAF','Central African CFA Franc','FCFA',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',10),
  ('CAD','Canadian Dollar','C$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',11),
  ('AUD','Australian Dollar','A$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',12),
  ('UGX','Ugandan Shilling','USh',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',13),
  ('TZS','Tanzanian Shilling','TSh',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',14),
  ('RWF','Rwandan Franc','RF',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',15),
  ('ZMW','Zambian Kwacha','ZK',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',16),
  ('BWP','Botswana Pula','P',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',17),
  ('EGP','Egyptian Pound','E£',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',18),
  ('MAD','Moroccan Dirham','د.م.',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',19),
  ('INR','Indian Rupee','₹',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',20),
  ('JPY','Japanese Yen','¥',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',21),
  ('CNY','Chinese Yuan','¥',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',22),
  ('AED','UAE Dirham','د.إ',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',23),
  ('SAR','Saudi Riyal','﷼',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',24),
  ('CHF','Swiss Franc','CHF',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',25),
  ('SEK','Swedish Krona','kr',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',26),
  ('NOK','Norwegian Krone','kr',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',27),
  ('DKK','Danish Krone','kr',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',28),
  ('NZD','New Zealand Dollar','NZ$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',29),
  ('SGD','Singapore Dollar','S$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',30),
  ('HKD','Hong Kong Dollar','HK$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',31),
  ('BRL','Brazilian Real','R$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',32),
  ('MXN','Mexican Peso','$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',33),
  ('TRY','Turkish Lira','₺',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',34),
  ('PLN','Polish Zloty','zł',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',35),
  ('CZK','Czech Koruna','Kč',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',36),
  ('HUF','Hungarian Forint','Ft',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',37),
  ('RON','Romanian Leu','lei',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',38),
  ('THB','Thai Baht','฿',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',39),
  ('IDR','Indonesian Rupiah','Rp',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',40),
  ('PHP','Philippine Peso','₱',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',41),
  ('VND','Vietnamese Dong','₫',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',42),
  ('KRW','South Korean Won','₩',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',43),
  ('KWD','Kuwaiti Dinar','KD',3,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',44),
  ('BHD','Bahraini Dinar','BD',3,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',45),
  ('OMR','Omani Rial','OMR',3,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',46),
  ('JOD','Jordanian Dinar','JD',3,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',47),
  ('TND','Tunisian Dinar','DT',3,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',48),
  ('CLP','Chilean Peso','CLP$',0,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',49),
  ('COP','Colombian Peso','COL$',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',50),
  ('PEN','Peruvian Sol','S/',2,true,'Configure an eligible collection route and current FX rate before wallet top-ups.',51)
on conflict(currency_code) do update set
  currency_name=excluded.currency_name,currency_symbol=excluded.currency_symbol,
  minor_unit_digits=excluded.minor_unit_digits,enabled=true,
  payout_route_note=excluded.payout_route_note,sort_order=excluded.sort_order,updated_at=now();

create table if not exists public.frnxup_wallet_settings (
  id boolean primary key default true check(id),
  gift_wallet_enabled boolean not null default false,
  promotion_wallet_enabled boolean not null default false,
  live_gifts_enabled boolean not null default false,
  topup_fee_bps integer not null default 0 check(topup_fee_bps between 0 and 1500),
  live_gift_platform_fee_bps integer not null default 2000 check(live_gift_platform_fee_bps between 0 and 5000),
  minimum_topup_usd_cents bigint not null default 500 check(minimum_topup_usd_cents between 100 and 100000000),
  maximum_topup_usd_cents bigint not null default 500000 check(maximum_topup_usd_cents between 1000 and 1000000000),
  maximum_gift_credits_per_send bigint not null default 100000 check(maximum_gift_credits_per_send between 100 and 100000000),
  allow_direct_gift_checkout boolean not null default true,
  allow_promotional_gifts boolean not null default true,
  leaderboard_enabled boolean not null default true,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_wallet_settings(id) values(true) on conflict(id) do nothing;

create table if not exists public.frnxup_wallet_payment_routes (
  id uuid primary key default gen_random_uuid(),
  provider text not null references public.frnxup_payment_provider_settings(provider) on delete restrict,
  currency_code text not null references public.frnxup_monetization_currency_catalog(currency_code) on delete restrict,
  payment_method text not null,
  enabled boolean not null default false,
  minimum_amount_minor bigint not null default 100 check(minimum_amount_minor>0),
  maximum_amount_minor bigint not null default 100000000000 check(maximum_amount_minor>=minimum_amount_minor),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  unique(provider,currency_code,payment_method)
);
insert into public.frnxup_wallet_payment_routes(provider,currency_code,payment_method,enabled,minimum_amount_minor) values
 ('paystack','NGN','card',true,10000),('paystack','NGN','bank_transfer',true,10000),
 ('flutterwave','NGN','card',true,10000),('flutterwave','NGN','bank_transfer',true,10000),('flutterwave','NGN','opay',true,10000),('flutterwave','NGN','ussd',true,10000),
 ('monnify','NGN','card',true,10000),('monnify','NGN','bank_transfer',true,10000),('monnify','NGN','moniepoint',false,10000),
 ('opay','NGN','opay_wallet',true,10000),('opay','NGN','opay_bank_transfer',true,10000),('opay','NGN','opay_bank_account',true,10000),('opay','NGN','opay_ussd',true,10000),
 ('palmpay','NGN','palmpay_checkout',true,10000),
 ('paystack','USD','card',false,100),('flutterwave','USD','card',false,100),('flutterwave','USD','bank_transfer',false,100)
on conflict(provider,currency_code,payment_method) do nothing;

create table if not exists public.frnxup_wallet_balances (
  user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_type text not null check(wallet_type in ('gift','promotion')),
  cash_credits bigint not null default 0 check(cash_credits>=0),
  promotional_credits bigint not null default 0 check(promotional_credits>=0),
  lifetime_cash_credits bigint not null default 0 check(lifetime_cash_credits>=0),
  lifetime_promotional_credits bigint not null default 0 check(lifetime_promotional_credits>=0),
  updated_at timestamptz not null default now(),
  primary key(user_id,wallet_type)
);

create table if not exists public.frnxup_live_gift_catalog (
  id uuid primary key default gen_random_uuid(),
  gift_code text not null unique check(gift_code ~ '^[a-z0-9_-]{2,48}$'),
  gift_name text not null check(char_length(trim(gift_name)) between 2 and 60),
  category text not null check(category in ('hearts','flowers','celebration','premium','luxury','vehicles','special')),
  price_credits bigint not null check(price_credits between 1 and 10000000),
  icon text not null default '🎁' check(char_length(icon) between 1 and 16),
  animation_url text check(animation_url is null or animation_url like 'https://%'),
  animation_path text,
  active boolean not null default true,
  featured boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_live_gift_catalog(gift_code,gift_name,category,price_credits,icon,featured,sort_order) values
 ('rose','Rose','flowers',10,'🌹',true,1),('heart','Heart','hearts',20,'❤️',true,2),('clap','Applause','celebration',25,'👏',false,3),
 ('sunflower','Sunflower','flowers',35,'🌻',false,4),('love-bouquet','Love Bouquet','flowers',75,'💐',true,5),('blue-heart','Blue Heart','hearts',80,'💙',false,6),
 ('star','Shining Star','celebration',100,'⭐',true,7),('crown','Crown','premium',250,'👑',true,8),('trophy','Golden Trophy','premium',350,'🏆',false,9),
 ('diamond','Diamond','luxury',500,'💎',true,10),('ring','Diamond Ring','luxury',750,'💍',false,11),('fireworks','Fireworks','celebration',900,'🎆',false,12),
 ('rocket','Rocket','premium',1200,'🚀',true,13),('sports-car','Sports Car','vehicles',1800,'🏎️',false,14),('yacht','Luxury Yacht','luxury',2500,'🛥️',false,15),
 ('private-jet','Private Jet','luxury',5000,'🛩️',true,16),('castle','Dream Castle','luxury',7500,'🏰',false,17),('universe','Universe','special',10000,'🌌',true,18),
 ('rainbow','Rainbow','special',150,'🌈',false,19),('birthday-cake','Birthday Cake','celebration',120,'🎂',false,20),('champagne','Celebration Toast','celebration',200,'🥂',false,21),
 ('music','Music Note','special',30,'🎵',false,22),('teddy','Teddy Bear','hearts',60,'🧸',false,23),('butterfly','Butterfly','flowers',90,'🦋',false,24),
 ('moon','Moonlight','special',300,'🌙',false,25),('comet','Comet','special',650,'☄️',false,26),('golden-mic','Golden Microphone','premium',1100,'🎤',false,27),
 ('football','Football','celebration',130,'⚽',false,28),('basketball','Basketball','celebration',130,'🏀',false,29),('drum','Drum Roll','special',180,'🥁',false,30),
 ('golden-crown','Golden Crown','luxury',3500,'👸',false,31),('planet','Planet','special',4200,'🪐',false,32)
on conflict(gift_code) do update set gift_name=excluded.gift_name,category=excluded.category,price_credits=excluded.price_credits,icon=excluded.icon,featured=excluded.featured,sort_order=excluded.sort_order,updated_at=now();

alter table public.frnxup_live_gift_catalog add column if not exists animation_path text;

create table if not exists public.frnxup_wallet_topup_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_type text not null check(wallet_type in ('gift','promotion')),
  purpose text not null default 'topup' check(purpose in ('topup','direct_gift')),
  source_currency_code text not null references public.frnxup_monetization_currency_catalog(currency_code),
  source_amount_minor bigint not null check(source_amount_minor>0),
  source_minor_unit_digits smallint not null check(source_minor_unit_digits between 0 and 3),
  fx_units_per_usd numeric(24,10) not null check(fx_units_per_usd>0),
  fx_rate_id uuid references public.frnxup_monetization_fx_rates(id),
  wallet_credits bigint not null check(wallet_credits>0),
  gross_usd_cents bigint not null check(gross_usd_cents>0),
  fee_credits bigint not null default 0 check(fee_credits>=0),
  gift_id uuid references public.frnxup_live_gift_catalog(id) on delete restrict,
  stream_id uuid references public.frnxup_live_streams(id) on delete restrict,
  gift_quantity integer,
  status text not null default 'pending' check(status in ('pending','paid','failed','expired','under_review')),
  direct_gift_status text check(direct_gift_status is null or direct_gift_status in ('not_applicable','delivered','wallet_credited')),
  expires_at timestamptz not null default now()+interval '25 minutes',
  paid_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((purpose='topup' and gift_id is null and stream_id is null and gift_quantity is null)
      or (purpose='direct_gift' and wallet_type='gift' and gift_id is not null and stream_id is not null and gift_quantity between 1 and 20))
);
create index if not exists frnxup_wallet_topup_orders_user_idx on public.frnxup_wallet_topup_orders(user_id,created_at desc);
create index if not exists frnxup_wallet_topup_orders_status_idx on public.frnxup_wallet_topup_orders(status,expires_at);

alter table public.frnxup_payment_transactions
  add column if not exists wallet_topup_order_id uuid references public.frnxup_wallet_topup_orders(id) on delete restrict;
alter table public.frnxup_payment_transactions
  drop constraint if exists frnxup_payment_transactions_product_type_check,
  drop constraint if exists frnxup_payment_transactions_product_reference_check,
  drop constraint if exists frnxup_payment_transactions_check;
alter table public.frnxup_payment_transactions
  add constraint frnxup_payment_transactions_product_type_check
    check(product_type in ('ads_campaign','creator_membership','digital_product','wallet_topup')),
  add constraint frnxup_payment_transactions_product_reference_check check(
    (product_type='ads_campaign' and campaign_id is not null and membership_plan_id is null and membership_subscription_id is null
      and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is null and wallet_topup_order_id is null)
    or
    (product_type='creator_membership' and campaign_id is null and campaign_payment_id is null and membership_plan_id is not null
      and membership_subscription_id is not null and membership_period_months is not null and membership_period_months in (1,12)
      and membership_fx_units_per_usd is not null and membership_fx_units_per_usd>0
      and membership_platform_fee_bps is not null and membership_platform_fee_bps between 0 and 5000 and digital_product_id is null and wallet_topup_order_id is null)
    or
    (product_type='digital_product' and campaign_id is null and campaign_payment_id is null and membership_plan_id is null
      and membership_subscription_id is null and membership_period_months is null and membership_fx_units_per_usd is null
      and membership_platform_fee_bps is null and digital_product_id is not null and wallet_topup_order_id is null)
    or
    (product_type='wallet_topup' and campaign_id is null and campaign_payment_id is null and membership_plan_id is null
      and membership_subscription_id is null and membership_period_months is null and membership_fx_units_per_usd is null
      and membership_platform_fee_bps is null and digital_product_id is null and wallet_topup_order_id is not null)
  );
create unique index if not exists frnxup_wallet_topup_one_payment_idx
  on public.frnxup_payment_transactions(wallet_topup_order_id) where wallet_topup_order_id is not null;

create table if not exists public.frnxup_wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_type text not null check(wallet_type in ('gift','promotion')),
  credit_class text not null check(credit_class in ('cash','promotional')),
  entry_type text not null check(entry_type in ('topup','spend','promotional_credit','refund','admin_adjustment','reversal')),
  amount_credits bigint not null check(amount_credits<>0),
  reference_type text not null,
  reference_id uuid,
  source_topup_order_id uuid references public.frnxup_wallet_topup_orders(id) on delete restrict,
  source_gift_event_id uuid,
  description text not null check(char_length(description) between 3 and 300),
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists frnxup_wallet_ledger_user_idx on public.frnxup_wallet_ledger(user_id,wallet_type,created_at desc);
create unique index if not exists frnxup_wallet_ledger_topup_unique
  on public.frnxup_wallet_ledger(source_topup_order_id,credit_class) where source_topup_order_id is not null;

create table if not exists public.frnxup_live_creator_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  gifts_enabled boolean not null default true,
  leaderboard_opt_out boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.frnxup_live_gift_events (
  id uuid primary key default gen_random_uuid(),
  stream_id uuid not null references public.frnxup_live_streams(id) on delete restrict,
  gift_id uuid not null references public.frnxup_live_gift_catalog(id) on delete restrict,
  page_id uuid not null references public.frnxup_pages(id) on delete restrict,
  sender_user_id uuid not null references public.profiles(id) on delete restrict,
  host_user_id uuid not null references public.profiles(id) on delete restrict,
  quantity integer not null check(quantity between 1 and 20),
  total_credits bigint not null check(total_credits>0),
  cash_credits_spent bigint not null default 0 check(cash_credits_spent>=0),
  promotional_credits_spent bigint not null default 0 check(promotional_credits_spent>=0),
  cash_value_usd_cents bigint not null default 0 check(cash_value_usd_cents>=0),
  promotional_value_usd_cents bigint not null default 0 check(promotional_value_usd_cents>=0),
  creator_share_usd_cents bigint not null default 0 check(creator_share_usd_cents>=0),
  platform_fee_usd_cents bigint not null default 0 check(platform_fee_usd_cents>=0),
  message_text text not null default '' check(char_length(message_text)<=160),
  status text not null default 'settled' check(status in ('settled','under_review','refunded','reversed')),
  source_topup_order_id uuid references public.frnxup_wallet_topup_orders(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_live_gift_events_stream_idx on public.frnxup_live_gift_events(stream_id,created_at desc);
create index if not exists frnxup_live_gift_events_page_idx on public.frnxup_live_gift_events(page_id,created_at desc);
create index if not exists frnxup_live_gift_events_sender_idx on public.frnxup_live_gift_events(sender_user_id,created_at desc);
create index if not exists frnxup_live_gift_events_status_idx on public.frnxup_live_gift_events(status,created_at desc);
create unique index if not exists frnxup_live_gift_events_direct_order_unique
  on public.frnxup_live_gift_events(source_topup_order_id) where source_topup_order_id is not null;

alter table public.frnxup_monetization_earnings_ledger
  add column if not exists source_live_gift_id uuid references public.frnxup_live_gift_events(id) on delete restrict,
  add column if not exists source_live_gift_reversal_id uuid references public.frnxup_live_gift_events(id) on delete restrict;
create unique index if not exists frnxup_monetization_live_gift_reversal_unique
  on public.frnxup_monetization_earnings_ledger(source_live_gift_reversal_id) where source_live_gift_reversal_id is not null;
create unique index if not exists frnxup_monetization_live_gift_earning_unique
  on public.frnxup_monetization_earnings_ledger(source_live_gift_id) where source_live_gift_id is not null;

alter table public.frnxup_wallet_settings enable row level security;
alter table public.frnxup_wallet_payment_routes enable row level security;
alter table public.frnxup_wallet_balances enable row level security;
alter table public.frnxup_wallet_ledger enable row level security;
alter table public.frnxup_wallet_topup_orders enable row level security;
alter table public.frnxup_live_gift_catalog enable row level security;
drop policy if exists frnxup_live_gift_animation_public_read on storage.objects;
create policy frnxup_live_gift_animation_public_read on storage.objects for select to anon,authenticated
  using(bucket_id='frnxup-media' and exists(select 1 from public.frnxup_live_gift_catalog g where g.animation_path=storage.objects.name and g.active=true));
drop policy if exists frnxup_live_gift_animation_admin_upload on storage.objects;
create policy frnxup_live_gift_animation_admin_upload on storage.objects for insert to authenticated
  with check(bucket_id='frnxup-media' and split_part(name,'/',1)=auth.uid()::text and split_part(name,'/',2)='live-gifts' and public.is_admin());
alter table public.frnxup_live_creator_settings enable row level security;
alter table public.frnxup_live_gift_events enable row level security;
revoke all on public.frnxup_wallet_settings,public.frnxup_wallet_payment_routes,public.frnxup_wallet_balances,
  public.frnxup_wallet_ledger,public.frnxup_wallet_topup_orders,public.frnxup_live_gift_catalog,
  public.frnxup_live_creator_settings,public.frnxup_live_gift_events from public,anon,authenticated;
grant all on public.frnxup_wallet_settings,public.frnxup_wallet_payment_routes,public.frnxup_wallet_balances,
  public.frnxup_wallet_ledger,public.frnxup_wallet_topup_orders,public.frnxup_live_gift_catalog,
  public.frnxup_live_creator_settings,public.frnxup_live_gift_events to service_role;

grant select on public.frnxup_monetization_currency_catalog to authenticated;
revoke insert,update,delete on public.frnxup_monetization_currency_catalog from authenticated;

-- Create a wallet top-up order from the authenticated member session. One credit
-- equals one US cent of Gift or Promotion Wallet value. FX is snapshotted at quote.
create or replace function public.frnxup_wallet_prepare_topup(
  p_wallet_type text,p_currency_code text,p_amount_minor bigint,
  p_provider text,p_payment_method text,p_purpose text default 'topup',
  p_stream_id uuid default null,p_gift_id uuid default null,p_quantity integer default 1
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_wallet text:=lower(trim(coalesce(p_wallet_type,'')));
  v_currency text:=upper(trim(coalesce(p_currency_code,''))); v_purpose text:=lower(trim(coalesce(p_purpose,'topup')));
  v_provider text:=lower(trim(coalesce(p_provider,''))); v_method text:=lower(trim(coalesce(p_payment_method,'')));
  v_catalog public.frnxup_monetization_currency_catalog%rowtype; v_rate public.frnxup_monetization_fx_rates%rowtype;
  v_settings public.frnxup_wallet_settings%rowtype; v_units_per_usd numeric(24,10):=1;
  v_minor bigint:=p_amount_minor; v_wallet_credits bigint; v_gross_usd bigint; v_fee bigint:=0;
  v_gift public.frnxup_live_gift_catalog%rowtype; v_order uuid;
begin
  if v_user is null then raise exception 'Sign in to fund your Frnxup Wallet'; end if;
  if v_wallet not in ('gift','promotion') then raise exception 'Choose Gift Wallet or Promotion Wallet'; end if;
  if v_purpose not in ('topup','direct_gift') then raise exception 'Invalid wallet purchase purpose'; end if;
  select * into v_settings from public.frnxup_wallet_settings where id=true;
  if not found then raise exception 'Frnxup Wallet settings are unavailable'; end if;
  if v_wallet='gift' and not v_settings.gift_wallet_enabled then raise exception 'Gift Wallet top-ups are temporarily unavailable'; end if;
  if v_wallet='promotion' and not v_settings.promotion_wallet_enabled then raise exception 'Promotion Wallet top-ups are temporarily unavailable'; end if;
  if v_purpose='direct_gift' then
    if v_wallet<>'gift' or not v_settings.allow_direct_gift_checkout then raise exception 'Direct gift checkout is unavailable'; end if;
    if p_stream_id is null or p_gift_id is null or p_quantity is null or p_quantity<1 or p_quantity>20 then raise exception 'Choose a live stream and a valid gift quantity'; end if;
    select * into v_gift from public.frnxup_live_gift_catalog where id=p_gift_id and active=true;
    if not found then raise exception 'This gift is not currently available'; end if;
  elsif p_amount_minor is null or p_amount_minor<=0 then raise exception 'Enter a valid top-up amount';
  end if;
  select * into v_catalog from public.frnxup_monetization_currency_catalog where currency_code=v_currency and enabled=true;
  if not found then raise exception 'This currency is not enabled by Frnxup'; end if;
  if v_currency='USD' then
    v_units_per_usd:=1;
  else
    select * into v_rate from public.frnxup_monetization_fx_rates
      where target_currency_code=v_currency and status='active' and valid_from<=now() and expires_at>now()
      order by valid_from desc limit 1;
    if not found then raise exception 'Frnxup has not published a current USD conversion rate for %',v_currency; end if;
    v_units_per_usd:=v_rate.units_per_usd;
  end if;
  if not exists(select 1 from public.frnxup_payment_provider_settings where provider=v_provider and enabled=true) then
    raise exception 'This payment provider is not enabled by Frnxup';
  end if;
  if not exists(select 1 from public.frnxup_wallet_payment_routes where provider=v_provider and currency_code=v_currency
    and payment_method=v_method and enabled=true) then
    raise exception 'This provider and payment method are not enabled for the selected currency';
  end if;
  if v_purpose='direct_gift' then
    v_minor:=ceil(((v_gift.price_credits::numeric*p_quantity/100)/(1-(v_settings.topup_fee_bps::numeric/10000)))*v_units_per_usd*power(10::numeric,v_catalog.minor_unit_digits))::bigint+1;
  end if;
  if v_minor is null or v_minor<=0 or v_minor>1000000000000 then raise exception 'Top-up amount is outside Frnxup limits'; end if;
  if not exists(select 1 from public.frnxup_wallet_payment_routes where provider=v_provider and currency_code=v_currency
    and payment_method=v_method and enabled=true and v_minor between minimum_amount_minor and maximum_amount_minor) then
    raise exception 'This amount is outside the configured payment route limits';
  end if;
  v_gross_usd:=floor((v_minor::numeric/power(10::numeric,v_catalog.minor_unit_digits))/v_units_per_usd*100)::bigint;
  if v_gross_usd<=0 then raise exception 'This amount is too small after currency conversion'; end if;
  if v_purpose='topup' and (v_gross_usd<v_settings.minimum_topup_usd_cents or v_gross_usd>v_settings.maximum_topup_usd_cents) then
    raise exception 'Top-up amount is outside the current Frnxup USD-equivalent limits';
  end if;
  v_fee:=floor(v_gross_usd*v_settings.topup_fee_bps/10000)::bigint;
  v_wallet_credits:=v_gross_usd-v_fee;
  if v_wallet_credits<=0 then raise exception 'Top-up fees leave no wallet credits'; end if;
  if v_purpose='direct_gift' and v_wallet_credits<v_gift.price_credits*p_quantity then
    raise exception 'The selected payment currency cannot cover this gift at the current FX rate';
  end if;
  insert into public.frnxup_wallet_topup_orders(user_id,wallet_type,purpose,source_currency_code,source_amount_minor,
    source_minor_unit_digits,fx_units_per_usd,fx_rate_id,wallet_credits,gross_usd_cents,fee_credits,gift_id,stream_id,gift_quantity,direct_gift_status)
  values(v_user,v_wallet,v_purpose,v_currency,v_minor,v_catalog.minor_unit_digits,v_units_per_usd,
    case when v_currency='USD' then null else v_rate.id end,v_wallet_credits,v_gross_usd,v_fee,
    case when v_purpose='direct_gift' then p_gift_id else null end,
    case when v_purpose='direct_gift' then p_stream_id else null end,
    case when v_purpose='direct_gift' then p_quantity else null end,
    case when v_purpose='direct_gift' then 'not_applicable' else null end)
  returning id into v_order;
  return jsonb_build_object('ok',true,'order_id',v_order,'wallet_type',v_wallet,'purpose',v_purpose,
    'currency_code',v_currency,'amount_minor',v_minor,'minor_unit_digits',v_catalog.minor_unit_digits,
    'gross_usd_cents',v_gross_usd,'fee_credits',v_fee,'wallet_credits',v_wallet_credits,
    'fx_units_per_usd',v_units_per_usd,'expires_at',now()+interval '25 minutes');
end $$;
revoke all on function public.frnxup_wallet_prepare_topup(text,text,bigint,text,text,text,uuid,uuid,integer) from public,anon;
grant execute on function public.frnxup_wallet_prepare_topup(text,text,bigint,text,text,text,uuid,uuid,integer) to authenticated;

-- Internal gift delivery. Promotional credits are consumed before cash-backed
-- credits; only the cash-backed portion can create withdrawable creator revenue.
create or replace function public.frnxup_live_deliver_gift_internal(
  p_sender_user_id uuid,p_stream_id uuid,p_gift_id uuid,p_quantity integer,p_message text default '',p_source_order_id uuid default null,p_cash_first boolean default false
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_stream public.frnxup_live_streams%rowtype; v_gift public.frnxup_live_gift_catalog%rowtype;
  v_creator public.frnxup_live_creator_settings%rowtype; v_page public.frnxup_pages%rowtype;
  v_account public.frnxup_monetization_accounts%rowtype; v_settings public.frnxup_wallet_settings%rowtype;
  v_balance public.frnxup_wallet_balances%rowtype; v_total bigint; v_promo bigint; v_cash bigint;
  v_cash_value bigint; v_promo_value bigint; v_creator_share bigint; v_platform_fee bigint;
  v_status text:='settled'; v_event uuid:=gen_random_uuid();
begin
  if p_sender_user_id is null or p_stream_id is null or p_gift_id is null then raise exception 'Gift details are incomplete'; end if;
  if p_quantity is null or p_quantity<1 or p_quantity>20 then raise exception 'Gift quantity must be between 1 and 20'; end if;
  select * into v_stream from public.frnxup_live_streams where id=p_stream_id and status='live'
    and last_heartbeat_at>now()-interval '2 minutes' for update;
  if not found then raise exception 'This live broadcast has ended or is temporarily unavailable'; end if;
  if v_stream.host_user_id=p_sender_user_id then raise exception 'You cannot send gifts to your own live broadcast'; end if;
  select * into v_settings from public.frnxup_wallet_settings where id=true;
  if not found or not v_settings.live_gifts_enabled then raise exception 'Frnxup Live Gifts are temporarily unavailable'; end if;
  select * into v_gift from public.frnxup_live_gift_catalog where id=p_gift_id and active=true;
  if not found then raise exception 'This gift is no longer available'; end if;
  v_total:=v_gift.price_credits*p_quantity;
  if v_total>v_settings.maximum_gift_credits_per_send then raise exception 'This gift amount exceeds the current sending limit'; end if;
  select * into v_creator from public.frnxup_live_creator_settings where user_id=v_stream.host_user_id and gifts_enabled=true;
  if not found then raise exception 'This creator has not enabled live gifts'; end if;
  select * into v_page from public.frnxup_pages where id=v_creator.page_id and owner_user_id=v_stream.host_user_id and status='active' and visibility_mode='public';
  if not found then raise exception 'The creator monetization Page is not eligible for live gifts'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=v_page.id and owner_user_id=v_stream.host_user_id and status='approved';
  if not found then raise exception 'The creator Page is not approved for monetization'; end if;
  if v_account.risk_status<>'clear' or exists(select 1 from public.frnxup_monetization_risk_flags where page_id=v_page.id and status='active') then
    v_status:='under_review';
  end if;
  insert into public.frnxup_wallet_balances(user_id,wallet_type) values(p_sender_user_id,'gift') on conflict(user_id,wallet_type) do nothing;
  select * into v_balance from public.frnxup_wallet_balances where user_id=p_sender_user_id and wallet_type='gift' for update;
  if coalesce(v_balance.cash_credits,0)+coalesce(v_balance.promotional_credits,0)<v_total then raise exception 'Your Gift Wallet balance is too low. Top up your Gift Wallet to send this gift'; end if;
  if coalesce(p_cash_first,false) then
    v_cash:=least(v_total,v_balance.cash_credits); v_promo:=v_total-v_cash;
  else
    v_promo:=least(v_total,v_balance.promotional_credits); v_cash:=v_total-v_promo;
  end if;
  update public.frnxup_wallet_balances set promotional_credits=promotional_credits-v_promo,
    cash_credits=cash_credits-v_cash,updated_at=now()
  where user_id=p_sender_user_id and wallet_type='gift';
  if v_promo>0 then
    insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,source_gift_event_id,description)
    values(p_sender_user_id,'gift','promotional','spend',-v_promo,'live_gift',p_source_order_id,v_event,'Promotional Gift Credits spent');
  end if;
  if v_cash>0 then
    insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,source_gift_event_id,description)
    values(p_sender_user_id,'gift','cash','spend',-v_cash,'live_gift',p_source_order_id,v_event,'Cash-backed Gift Credits spent');
  end if;
  v_cash_value:=v_cash;
  v_promo_value:=v_promo;
  v_creator_share:=floor(v_cash_value*(10000-v_settings.live_gift_platform_fee_bps)/10000)::bigint;
  v_platform_fee:=v_cash_value-v_creator_share;
  insert into public.frnxup_live_gift_events(id,stream_id,gift_id,page_id,sender_user_id,host_user_id,quantity,total_credits,
    cash_credits_spent,promotional_credits_spent,cash_value_usd_cents,promotional_value_usd_cents,
    creator_share_usd_cents,platform_fee_usd_cents,message_text,status,source_topup_order_id)
  values(v_event,p_stream_id,p_gift_id,v_page.id,p_sender_user_id,v_stream.host_user_id,p_quantity,v_total,
    v_cash,v_promo,v_cash_value,v_promo_value,v_creator_share,v_platform_fee,left(trim(coalesce(p_message,'')),160),v_status,p_source_order_id);
  if v_status='settled' and v_creator_share>0 then
    insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,
      description,created_by,source_live_gift_id)
    values(v_page.id,v_stream.host_user_id,'earning',v_creator_share,v_creator_share,'USD',
      'Verified Frnxup Live gift earnings',null,v_event)
    on conflict(source_live_gift_id) where source_live_gift_id is not null do nothing;
  end if;
  return jsonb_build_object('ok',true,'gift_event_id',v_event,'status',v_status,'gift_name',v_gift.gift_name,
    'gift_icon',v_gift.icon,'quantity',p_quantity,'total_credits',v_total,'creator_share_usd_cents',v_creator_share,
    'cash_credits_spent',v_cash,'promotional_credits_spent',v_promo);
end $$;
revoke all on function public.frnxup_live_deliver_gift_internal(uuid,uuid,uuid,integer,text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.frnxup_live_deliver_gift_internal(uuid,uuid,uuid,integer,text,uuid,boolean) to service_role;

create or replace function public.frnxup_live_send_gift(p_stream_id uuid,p_gift_id uuid,p_quantity integer default 1,p_message text default '')
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if auth.uid() is null then raise exception 'Sign in to send a live gift'; end if;
  return public.frnxup_live_deliver_gift_internal(auth.uid(),p_stream_id,p_gift_id,p_quantity,p_message,null,false);
end $$;
revoke all on function public.frnxup_live_send_gift(uuid,uuid,integer,text) from public,anon;
grant execute on function public.frnxup_live_send_gift(uuid,uuid,integer,text) to authenticated;

create or replace function public.frnxup_wallet_confirm_topup(p_transaction_id uuid,p_provider_reference text,p_provider_status text default 'success')
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_tx public.frnxup_payment_transactions%rowtype; v_order public.frnxup_wallet_topup_orders%rowtype;
  v_balance public.frnxup_wallet_balances%rowtype; v_direct jsonb; v_now timestamptz:=now();
begin
  if not exists(select 1 from public.frnxup_payment_transactions where id=p_transaction_id) then raise exception 'Payment transaction not found'; end if;
  select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id for update;
  if v_tx.product_type<>'wallet_topup' or v_tx.wallet_topup_order_id is null then raise exception 'Unsupported wallet payment type'; end if;
  if v_tx.status='successful' then return jsonb_build_object('ok',true,'already_processed',true); end if;
  if v_tx.status not in ('pending','under_review') then raise exception 'This wallet payment is not eligible for settlement'; end if;
  select * into v_order from public.frnxup_wallet_topup_orders where id=v_tx.wallet_topup_order_id and user_id=v_tx.user_id for update;
  if not found or v_order.status not in ('pending','under_review') then raise exception 'Wallet top-up order is not available'; end if;
  if v_order.source_currency_code is distinct from v_tx.currency_code or v_order.source_amount_minor is distinct from v_tx.amount_minor then
    raise exception 'Wallet order does not match the verified provider payment';
  end if;
  -- A provider-verified payment must not be stranded solely because a bank transfer settled late.
  update public.frnxup_payment_transactions set status='successful',provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=v_now,updated_at=v_now,failure_reason=null where id=v_tx.id;
  update public.frnxup_wallet_topup_orders set status='paid',paid_at=v_now,updated_at=v_now where id=v_order.id;
  insert into public.frnxup_wallet_balances(user_id,wallet_type) values(v_order.user_id,v_order.wallet_type)
    on conflict(user_id,wallet_type) do nothing;
  update public.frnxup_wallet_balances set cash_credits=cash_credits+v_order.wallet_credits,
    lifetime_cash_credits=lifetime_cash_credits+v_order.wallet_credits,updated_at=v_now
  where user_id=v_order.user_id and wallet_type=v_order.wallet_type;
  insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,
    source_topup_order_id,description,metadata)
  values(v_order.user_id,v_order.wallet_type,'cash','topup',v_order.wallet_credits,'topup_order',v_order.id,
    v_order.id,'Verified Frnxup wallet top-up',jsonb_build_object('source_currency',v_order.source_currency_code,'source_amount_minor',v_order.source_amount_minor,
      'usd_cents',v_order.gross_usd_cents,'fx_units_per_usd',v_order.fx_units_per_usd,'fee_credits',v_order.fee_credits))
  on conflict(source_topup_order_id,credit_class) where source_topup_order_id is not null do nothing;
  if v_order.purpose='direct_gift' then
    begin
      v_direct:=public.frnxup_live_deliver_gift_internal(v_order.user_id,v_order.stream_id,v_order.gift_id,v_order.gift_quantity,
        'Sent from direct gift checkout',v_order.id,true);
      update public.frnxup_wallet_topup_orders set direct_gift_status='delivered',updated_at=now() where id=v_order.id;
    exception when others then
      update public.frnxup_wallet_topup_orders set direct_gift_status='wallet_credited',failure_reason=left(sqlerrm,400),updated_at=now() where id=v_order.id;
      v_direct:=jsonb_build_object('delivered',false,'wallet_credited',true,'message','The payment is safe in your Gift Wallet. The live session may have ended, so you can send the gift from your balance.');
    end;
  end if;
  select * into v_balance from public.frnxup_wallet_balances where user_id=v_order.user_id and wallet_type=v_order.wallet_type;
  return jsonb_build_object('ok',true,'already_processed',false,'wallet_type',v_order.wallet_type,
    'cash_credits',v_balance.cash_credits,'promotional_credits',v_balance.promotional_credits,
    'wallet_credits_added',v_order.wallet_credits,'direct_gift',v_direct);
end $$;
revoke all on function public.frnxup_wallet_confirm_topup(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_wallet_confirm_topup(uuid,text,text) to service_role;

create or replace function public.frnxup_wallet_summary()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_data jsonb; v_routes jsonb; v_currencies jsonb; v_ledger jsonb;
begin
  if v_user is null then raise exception 'Sign in to view your Frnxup Wallet'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('wallet_type',wallet_type,'cash_credits',cash_credits,'promotional_credits',promotional_credits,
    'total_credits',cash_credits+promotional_credits,'lifetime_cash_credits',lifetime_cash_credits,'lifetime_promotional_credits',lifetime_promotional_credits)
    order by wallet_type),'[]'::jsonb) into v_data from public.frnxup_wallet_balances where user_id=v_user;
  select coalesce(jsonb_agg(jsonb_build_object('provider',r.provider,'currency_code',r.currency_code,'payment_method',r.payment_method,
    'minimum_amount_minor',r.minimum_amount_minor,'maximum_amount_minor',r.maximum_amount_minor)
    order by r.currency_code,r.provider,r.payment_method),'[]'::jsonb) into v_routes
  from public.frnxup_wallet_payment_routes r join public.frnxup_payment_provider_settings p on p.provider=r.provider and p.enabled=true
  join public.frnxup_monetization_currency_catalog c on c.currency_code=r.currency_code and c.enabled=true
  where r.enabled=true and (r.currency_code='USD' or exists(select 1 from public.frnxup_monetization_fx_rates f where f.target_currency_code=r.currency_code and f.status='active' and f.valid_from<=now() and f.expires_at>now()));
  select coalesce(jsonb_agg(jsonb_build_object('currency_code',c.currency_code,'currency_name',c.currency_name,'currency_symbol',c.currency_symbol,
    'minor_unit_digits',c.minor_unit_digits,'units_per_usd',case when c.currency_code='USD' then 1 else f.units_per_usd end,
    'rate_source',case when c.currency_code='USD' then 'USD' else f.rate_source end,'rate_expires_at',f.expires_at)
    order by c.sort_order,c.currency_code),'[]'::jsonb) into v_currencies
  from public.frnxup_monetization_currency_catalog c left join lateral (
    select units_per_usd,rate_source,expires_at from public.frnxup_monetization_fx_rates x
    where x.target_currency_code=c.currency_code and x.status='active' and x.valid_from<=now() and x.expires_at>now()
    order by valid_from desc limit 1
  ) f on true
  where c.enabled=true and (c.currency_code='USD' or f.units_per_usd is not null);
  select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'wallet_type',l.wallet_type,'credit_class',l.credit_class,'entry_type',l.entry_type,
    'amount_credits',l.amount_credits,'description',l.description,'created_at',l.created_at,'reference_type',l.reference_type)
    order by l.created_at desc),'[]'::jsonb) into v_ledger
  from (select * from public.frnxup_wallet_ledger where user_id=v_user order by created_at desc limit 40) l;
  return jsonb_build_object('wallets',v_data,'currencies',v_currencies,'payment_routes',v_routes,'ledger',v_ledger,
    'wallet_settings',(select jsonb_build_object('gift_wallet_enabled',gift_wallet_enabled,'promotion_wallet_enabled',promotion_wallet_enabled,
      'live_gifts_enabled',live_gifts_enabled,'minimum_topup_usd_cents',minimum_topup_usd_cents,'maximum_topup_usd_cents',maximum_topup_usd_cents)
      from public.frnxup_wallet_settings where id=true));
end $$;
revoke all on function public.frnxup_wallet_summary() from public,anon;
grant execute on function public.frnxup_wallet_summary() to authenticated;

create or replace function public.frnxup_live_gift_catalog()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_gifts jsonb; v_balances jsonb;
begin
  if v_user is null then raise exception 'Sign in to view the gift store'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'gift_code',gift_code,'gift_name',gift_name,'category',category,
    'price_credits',price_credits,'icon',icon,'animation_url',animation_url,'animation_path',animation_path,'featured',featured)
    order by featured desc,sort_order,gift_name),'[]'::jsonb) into v_gifts
  from public.frnxup_live_gift_catalog where active=true;
  select coalesce(jsonb_agg(jsonb_build_object('wallet_type',wallet_type,'cash_credits',cash_credits,'promotional_credits',promotional_credits,
    'total_credits',cash_credits+promotional_credits)),'[]'::jsonb) into v_balances
  from public.frnxup_wallet_balances where user_id=v_user;
  return jsonb_build_object('gifts',v_gifts,'wallets',v_balances,'max_gifts',200);
end $$;
revoke all on function public.frnxup_live_gift_catalog() from public,anon;
grant execute on function public.frnxup_live_gift_catalog() to authenticated;

create or replace function public.frnxup_live_gifting_public_status(p_stream_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_stream public.frnxup_live_streams%rowtype; v_creator public.frnxup_live_creator_settings%rowtype;
  v_account public.frnxup_monetization_accounts%rowtype; v_page public.frnxup_pages%rowtype; v_settings public.frnxup_wallet_settings%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to view live gifting status'; end if;
  select * into v_stream from public.frnxup_live_streams where id=p_stream_id and status='live' and last_heartbeat_at>now()-interval '2 minutes';
  if not found then return jsonb_build_object('available',false,'reason','This live broadcast is no longer active'); end if;
  select * into v_settings from public.frnxup_wallet_settings where id=true;
  select * into v_creator from public.frnxup_live_creator_settings where user_id=v_stream.host_user_id and gifts_enabled=true;
  if not found or not coalesce(v_settings.live_gifts_enabled,false) then return jsonb_build_object('available',false,'reason','Live gifts are not enabled for this creator'); end if;
  select * into v_page from public.frnxup_pages where id=v_creator.page_id and owner_user_id=v_stream.host_user_id and status='active' and visibility_mode='public';
  if not found then return jsonb_build_object('available',false,'reason','Creator Page is unavailable'); end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=v_page.id and owner_user_id=v_stream.host_user_id and status='approved' and risk_status='clear';
  if not found or exists(select 1 from public.frnxup_monetization_risk_flags where page_id=v_page.id and status='active') then
    return jsonb_build_object('available',false,'reason','Creator gifting is temporarily under review');
  end if;
  return jsonb_build_object('available',true,'stream_id',v_stream.id,'host_user_id',v_stream.host_user_id,
    'host_display_name',v_stream.host_display_name,'stream_title',v_stream.title,'page_id',v_page.id);
end $$;
revoke all on function public.frnxup_live_gifting_public_status(uuid) from public,anon;
grant execute on function public.frnxup_live_gifting_public_status(uuid) to authenticated;

create or replace function public.frnxup_live_creator_pages()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_pages jsonb; v_selected uuid;
begin
  if v_user is null then raise exception 'Sign in to manage live gifts'; end if;
  select page_id into v_selected from public.frnxup_live_creator_settings where user_id=v_user;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'status',a.status,'risk_status',a.risk_status,'selected',p.id=v_selected)
    order by (p.id=v_selected) desc,p.name),'[]'::jsonb) into v_pages
  from public.frnxup_pages p join public.frnxup_monetization_accounts a on a.page_id=p.id
  where p.owner_user_id=v_user and p.status='active' and p.visibility_mode='public' and a.status='approved' and a.risk_status='clear'
    and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p.id and rf.status='active');
  return jsonb_build_object('pages',v_pages,'selected_page_id',v_selected);
end $$;
revoke all on function public.frnxup_live_creator_pages() from public,anon;
grant execute on function public.frnxup_live_creator_pages() to authenticated;

create or replace function public.frnxup_live_set_creator_page(p_page_id uuid,p_gifts_enabled boolean default true,p_leaderboard_opt_out boolean default false)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to save live gift settings'; end if;
  if not exists(select 1 from public.frnxup_pages p join public.frnxup_monetization_accounts a on a.page_id=p.id
    where p.id=p_page_id and p.owner_user_id=v_user and p.status='active' and p.visibility_mode='public'
      and a.status='approved' and a.risk_status='clear'
      and not exists(select 1 from public.frnxup_monetization_risk_flags rf where rf.page_id=p.id and rf.status='active')) then
    raise exception 'Select an active monetized Page that is approved for creator payouts';
  end if;
  insert into public.frnxup_live_creator_settings(user_id,page_id,gifts_enabled,leaderboard_opt_out)
  values(v_user,p_page_id,coalesce(p_gifts_enabled,true),coalesce(p_leaderboard_opt_out,false))
  on conflict(user_id) do update set page_id=excluded.page_id,gifts_enabled=excluded.gifts_enabled,
    leaderboard_opt_out=excluded.leaderboard_opt_out,updated_at=now();
  return jsonb_build_object('ok',true,'page_id',p_page_id,'gifts_enabled',coalesce(p_gifts_enabled,true));
end $$;
revoke all on function public.frnxup_live_set_creator_page(uuid,boolean,boolean) from public,anon;
grant execute on function public.frnxup_live_set_creator_page(uuid,boolean,boolean) to authenticated;

create or replace function public.frnxup_live_creator_dashboard(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_totals jsonb; v_recent jsonb; v_count bigint; v_earnings jsonb;
begin
  if v_user is null or not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=v_user) then
    raise exception 'This creator Page is not available to your account';
  end if;
  select jsonb_build_object('total_gifts',count(*),'total_credits',coalesce(sum(total_credits),0),
    'cash_value_usd_cents',coalesce(sum(cash_value_usd_cents),0),'creator_share_usd_cents',coalesce(sum(creator_share_usd_cents),0),
    'under_review_count',count(*) filter(where status='under_review')) into v_totals
  from public.frnxup_live_gift_events where page_id=p_page_id and status in ('settled','under_review');
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_recent from (
    select jsonb_build_object('id',g.id,'gift_name',c.gift_name,'icon',c.icon,'quantity',g.quantity,'total_credits',g.total_credits,
      'cash_value_usd_cents',g.cash_value_usd_cents,'creator_share_usd_cents',g.creator_share_usd_cents,'status',g.status,'created_at',g.created_at,
      'sender_name',coalesce(p.display_name,p.full_name,p.username,'Frnxup member'),'stream_id',g.stream_id) x
    from public.frnxup_live_gift_events g join public.frnxup_live_gift_catalog c on c.id=g.gift_id
      join public.profiles p on p.id=g.sender_user_id
    where g.page_id=p_page_id order by g.created_at desc limit 25
  ) q;
  select jsonb_build_object('available_usd_cents',coalesce(sum(amount_usd_cents),0)) into v_earnings
  from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and owner_user_id=v_user and currency_code='USD';
  return jsonb_build_object('page_id',p_page_id,'totals',coalesce(v_totals,'{}'::jsonb),'recent_gifts',v_recent,'earnings',v_earnings,
    'creator_page_settings',(select jsonb_build_object('gifts_enabled',gifts_enabled,'leaderboard_opt_out',leaderboard_opt_out)
      from public.frnxup_live_creator_settings where user_id=v_user));
end $$;
revoke all on function public.frnxup_live_creator_dashboard(uuid) from public,anon;
grant execute on function public.frnxup_live_creator_dashboard(uuid) to authenticated;

create or replace function public.frnxup_live_gift_history()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_sent jsonb; v_received jsonb;
begin
  if v_user is null then raise exception 'Sign in to view gift history'; end if;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_sent from (
    select jsonb_build_object('id',g.id,'direction','sent','gift_name',c.gift_name,'icon',c.icon,'quantity',g.quantity,
      'total_credits',g.total_credits,'status',g.status,'created_at',g.created_at,'other_party',coalesce(p.display_name,p.full_name,p.username,'Frnxup member')) x
    from public.frnxup_live_gift_events g join public.frnxup_live_gift_catalog c on c.id=g.gift_id
      join public.profiles p on p.id=g.host_user_id where g.sender_user_id=v_user order by g.created_at desc limit 100
  ) q;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_received from (
    select jsonb_build_object('id',g.id,'direction','received','gift_name',c.gift_name,'icon',c.icon,'quantity',g.quantity,
      'total_credits',g.total_credits,'creator_share_usd_cents',g.creator_share_usd_cents,'status',g.status,'created_at',g.created_at,
      'other_party',coalesce(p.display_name,p.full_name,p.username,'Frnxup member')) x
    from public.frnxup_live_gift_events g join public.frnxup_live_gift_catalog c on c.id=g.gift_id
      join public.profiles p on p.id=g.sender_user_id where g.host_user_id=v_user order by g.created_at desc limit 100
  ) q;
  return jsonb_build_object('sent',v_sent,'received',v_received);
end $$;
revoke all on function public.frnxup_live_gift_history() from public,anon;
grant execute on function public.frnxup_live_gift_history() to authenticated;

create or replace function public.frnxup_live_gift_leaderboard(p_stream_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_rows jsonb; v_settings public.frnxup_wallet_settings%rowtype;
begin
  if v_user is null then raise exception 'Sign in to view supporter rankings'; end if;
  select * into v_settings from public.frnxup_wallet_settings where id=true;
  if not coalesce(v_settings.leaderboard_enabled,false) then return jsonb_build_object('enabled',false,'leaders','[]'::jsonb); end if;
  if p_stream_id is not null and not exists(select 1 from public.frnxup_live_streams where id=p_stream_id and status='live'
    and (host_user_id=v_user or exists(select 1 from public.frnxup_live_viewers where stream_id=p_stream_id and user_id=v_user))) then
    raise exception 'You are not a participant in this live session';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('user_name',display_name,'gift_count',gift_count,'credits',credits,'rank',rank_no)
    order by rank_no),'[]'::jsonb) into v_rows from (
      select coalesce(p.display_name,p.full_name,p.username,'Frnxup member') display_name,count(g.id) gift_count,
        sum(g.total_credits) credits,row_number() over(order by sum(g.total_credits) desc,count(g.id) desc) rank_no
      from public.frnxup_live_gift_events g join public.profiles p on p.id=g.sender_user_id
      where g.status='settled' and (p_stream_id is null or g.stream_id=p_stream_id)
        and not exists(select 1 from public.frnxup_live_creator_settings cs where cs.user_id=g.host_user_id and cs.leaderboard_opt_out=true)
      group by p.id,p.display_name,p.full_name,p.username order by credits desc limit 50
  ) q;
  return jsonb_build_object('enabled',true,'leaders',v_rows);
end $$;
revoke all on function public.frnxup_live_gift_leaderboard(uuid) from public,anon;
grant execute on function public.frnxup_live_gift_leaderboard(uuid) to authenticated;

create or replace function public.frnxup_live_stream_recent_gifts(p_stream_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_rows jsonb;
begin
  if v_user is null then raise exception 'Sign in to view live gifts'; end if;
  if not exists(select 1 from public.frnxup_live_streams s where s.id=p_stream_id and (s.host_user_id=v_user or exists(
      select 1 from public.frnxup_live_viewers v where v.stream_id=s.id and v.user_id=v_user and v.last_heartbeat_at>now()-interval '2 minutes'))) then
    raise exception 'Join this live broadcast before viewing gift activity';
  end if;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into v_rows from (
    select jsonb_build_object('id',g.id,'gift_name',c.gift_name,'icon',c.icon,'animation_url',c.animation_url,'animation_path',c.animation_path,'quantity',g.quantity,
      'sender_name',coalesce(p.display_name,p.full_name,p.username,'Frnxup member'),'created_at',g.created_at,'message_text',g.message_text) x
    from public.frnxup_live_gift_events g join public.frnxup_live_gift_catalog c on c.id=g.gift_id
      join public.profiles p on p.id=g.sender_user_id
    where g.stream_id=p_stream_id and g.status='settled' and g.created_at>now()-interval '10 minutes'
    order by g.created_at desc limit 12
  ) q;
  return v_rows;
end $$;
revoke all on function public.frnxup_live_stream_recent_gifts(uuid) from public,anon;
grant execute on function public.frnxup_live_stream_recent_gifts(uuid) to authenticated;

create table if not exists public.frnxup_live_gift_disputes (
  id uuid primary key default gen_random_uuid(),
  gift_event_id uuid not null references public.frnxup_live_gift_events(id) on delete restrict,
  opened_by uuid not null references public.profiles(id) on delete restrict,
  reason text not null check(reason in ('not_authorized','wrong_gift','payment_issue','abusive_gifting','other')),
  description text not null check(char_length(trim(description)) between 5 and 2000),
  status text not null default 'open' check(status in ('open','in_review','resolved','rejected')),
  gift_status_before_review text check(gift_status_before_review is null or gift_status_before_review in ('settled','under_review')),
  resolution text,
  admin_note text,
  assigned_to uuid references public.profiles(id),
  resolved_by uuid references public.profiles(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_live_gift_disputes_status_idx on public.frnxup_live_gift_disputes(status,created_at desc);
create unique index if not exists frnxup_live_gift_disputes_one_open_idx
  on public.frnxup_live_gift_disputes(gift_event_id) where status in ('open','in_review');
alter table public.frnxup_live_gift_disputes enable row level security;
revoke all on public.frnxup_live_gift_disputes from public,anon,authenticated;
grant all on public.frnxup_live_gift_disputes to service_role;

create or replace function public.frnxup_live_open_gift_dispute(p_gift_event_id uuid,p_reason text,p_description text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_gift public.frnxup_live_gift_events%rowtype; v_id uuid;
begin
  if v_user is null then raise exception 'Sign in to report a gift issue'; end if;
  select * into v_gift from public.frnxup_live_gift_events where id=p_gift_event_id and (sender_user_id=v_user or host_user_id=v_user);
  if not found then raise exception 'Gift transaction not found for your account'; end if;
  if v_gift.status in ('refunded','reversed') then raise exception 'This gift transaction has already been reversed'; end if;
  if p_reason not in ('not_authorized','wrong_gift','payment_issue','abusive_gifting','other') then raise exception 'Choose a valid dispute reason'; end if;
  if char_length(trim(coalesce(p_description,'')))<5 or char_length(p_description)>2000 then raise exception 'Describe the issue in at least five characters'; end if;
  insert into public.frnxup_live_gift_disputes(gift_event_id,opened_by,reason,description,gift_status_before_review)
  values(p_gift_event_id,v_user,p_reason,trim(p_description),v_gift.status) returning id into v_id;
  update public.frnxup_live_gift_events set status='under_review',updated_at=now() where id=p_gift_event_id;
  return jsonb_build_object('ok',true,'dispute_id',v_id,'status','open');
end $$;
revoke all on function public.frnxup_live_open_gift_dispute(uuid,text,text) from public,anon;
grant execute on function public.frnxup_live_open_gift_dispute(uuid,text,text) to authenticated;

-- Admin read model and controlled mutations.
create or replace function public.frnxup_wallet_admin_overview()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_settings jsonb; v_routes jsonb; v_currencies jsonb; v_gifts jsonb; v_disputes jsonb; v_wallet_stats jsonb; v_recent jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select to_jsonb(s) into v_settings from public.frnxup_wallet_settings s where id=true;
  select coalesce(jsonb_agg(to_jsonb(r) order by r.currency_code,r.provider,r.payment_method),'[]'::jsonb) into v_routes from public.frnxup_wallet_payment_routes r;
  select coalesce(jsonb_agg(jsonb_build_object('currency_code',c.currency_code,'currency_name',c.currency_name,'currency_symbol',c.currency_symbol,
    'minor_unit_digits',c.minor_unit_digits,'enabled',c.enabled,'units_per_usd',case when c.currency_code='USD' then 1 else f.units_per_usd end,
    'rate_source',case when c.currency_code='USD' then 'USD' else f.rate_source end,'rate_expires_at',f.expires_at)
    order by c.sort_order,c.currency_code),'[]'::jsonb) into v_currencies from public.frnxup_monetization_currency_catalog c left join lateral (
      select units_per_usd,rate_source,expires_at from public.frnxup_monetization_fx_rates x
      where x.target_currency_code=c.currency_code and x.status='active' order by valid_from desc limit 1
    ) f on true;
  select coalesce(jsonb_agg(to_jsonb(g) order by g.sort_order,g.gift_name),'[]'::jsonb) into v_gifts from public.frnxup_live_gift_catalog g;
  select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'gift_event_id',d.gift_event_id,'opened_by',d.opened_by,'reason',d.reason,
    'description',d.description,'status',d.status,'admin_note',d.admin_note,'created_at',d.created_at,
    'gift_name',c.gift_name,'gift_icon',c.icon,'gift_credits',g.total_credits,'original_gift_status',d.gift_status_before_review,'sender_user_id',g.sender_user_id,
    'host_user_id',g.host_user_id,'creator_share_usd_cents',g.creator_share_usd_cents,'gift_status',g.status)
    order by d.created_at desc),'[]'::jsonb) into v_disputes
  from public.frnxup_live_gift_disputes d join public.frnxup_live_gift_events g on g.id=d.gift_event_id
    join public.frnxup_live_gift_catalog c on c.id=g.gift_id;
  select jsonb_build_object('gift_wallet_accounts',(select count(*) from public.frnxup_wallet_balances where wallet_type='gift'),
    'promotion_wallet_accounts',(select count(*) from public.frnxup_wallet_balances where wallet_type='promotion'),
    'gift_cash_credits',(select coalesce(sum(cash_credits),0) from public.frnxup_wallet_balances where wallet_type='gift'),
    'promotion_cash_credits',(select coalesce(sum(cash_credits),0) from public.frnxup_wallet_balances where wallet_type='promotion'),
    'gift_events_today',(select count(*) from public.frnxup_live_gift_events where created_at>=current_date),
    'gift_events_under_review',(select count(*) from public.frnxup_live_gift_events where status='under_review')) into v_wallet_stats;
  select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'gift_name',c.gift_name,'icon',c.icon,'credits',g.total_credits,
    'cash_value_usd_cents',g.cash_value_usd_cents,'creator_share_usd_cents',g.creator_share_usd_cents,'status',g.status,
    'sender_user_id',g.sender_user_id,'host_user_id',g.host_user_id,'created_at',g.created_at)
    order by g.created_at desc),'[]'::jsonb) into v_recent
  from (select * from public.frnxup_live_gift_events order by created_at desc limit 50) g
    join public.frnxup_live_gift_catalog c on c.id=g.gift_id;
  return jsonb_build_object('settings',v_settings,'routes',v_routes,'currencies',v_currencies,'gifts',v_gifts,
    'disputes',v_disputes,'wallet_stats',v_wallet_stats,'recent_gifts',v_recent,'gift_catalog_limit',200);
end $$;
revoke all on function public.frnxup_wallet_admin_overview() from public,anon;
grant execute on function public.frnxup_wallet_admin_overview() to authenticated;

create or replace function public.frnxup_wallet_admin_set_route(p_provider text,p_currency_code text,p_payment_method text,p_enabled boolean)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_provider text:=lower(trim(coalesce(p_provider,''))); v_currency text:=upper(trim(coalesce(p_currency_code,'')));
  v_method text:=lower(trim(coalesce(p_payment_method,''))); v_id uuid;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if not exists(select 1 from public.frnxup_payment_provider_settings where provider=v_provider and enabled=true) and p_enabled then
    raise exception 'Enable and configure this provider in the Payment Hub first';
  end if;
  if not exists(select 1 from public.frnxup_monetization_currency_catalog where currency_code=v_currency and enabled=true) then
    raise exception 'Enable this currency in the currency catalogue first';
  end if;
  if v_method not in ('card','bank_transfer','opay','ussd','moniepoint','opay_wallet','opay_bank_transfer','opay_bank_account','opay_ussd','palmpay_checkout') then
    raise exception 'Unsupported payment method';
  end if;
  insert into public.frnxup_wallet_payment_routes(provider,currency_code,payment_method,enabled,updated_by,updated_at)
  values(v_provider,v_currency,v_method,coalesce(p_enabled,false),auth.uid(),now())
  on conflict(provider,currency_code,payment_method) do update set enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now()
  returning id into v_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'wallet_payment_route_changed','wallet_payment_route',v_id,jsonb_build_object('provider',v_provider,'currency_code',v_currency,'payment_method',v_method,'enabled',p_enabled));
  return jsonb_build_object('ok',true,'route_id',v_id,'enabled',p_enabled);
end $$;
revoke all on function public.frnxup_wallet_admin_set_route(text,text,text,boolean) from public,anon;
grant execute on function public.frnxup_wallet_admin_set_route(text,text,text,boolean) to authenticated;

create or replace function public.frnxup_wallet_admin_upsert_currency(
  p_currency_code text,p_currency_name text,p_currency_symbol text,p_minor_unit_digits integer,p_enabled boolean default true
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_code text:=upper(trim(coalesce(p_currency_code,'')));
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if v_code !~ '^[A-Z]{3}$' or char_length(trim(coalesce(p_currency_name,'')))<2 or char_length(trim(coalesce(p_currency_symbol,'')))<1 then
    raise exception 'Enter a valid ISO currency code, name and symbol'; end if;
  if p_minor_unit_digits not between 0 and 3 then raise exception 'Minor unit digits must be between zero and three'; end if;
  insert into public.frnxup_monetization_currency_catalog(currency_code,currency_name,currency_symbol,minor_unit_digits,enabled,payout_route_note)
  values(v_code,trim(p_currency_name),trim(p_currency_symbol),p_minor_unit_digits,coalesce(p_enabled,true),'Configure a current FX rate and eligible payment route before enabling wallet top-ups.')
  on conflict(currency_code) do update set currency_name=excluded.currency_name,currency_symbol=excluded.currency_symbol,
    minor_unit_digits=excluded.minor_unit_digits,enabled=excluded.enabled,updated_at=now();
  return jsonb_build_object('ok',true,'currency_code',v_code,'enabled',coalesce(p_enabled,true));
end $$;
revoke all on function public.frnxup_wallet_admin_upsert_currency(text,text,text,integer,boolean) from public,anon;
grant execute on function public.frnxup_wallet_admin_upsert_currency(text,text,text,integer,boolean) to authenticated;

create or replace function public.frnxup_wallet_admin_set_settings(
  p_gift_wallet_enabled boolean,p_promotion_wallet_enabled boolean,p_live_gifts_enabled boolean,
  p_topup_fee_bps integer,p_live_gift_platform_fee_bps integer,p_minimum_topup_usd_cents bigint,
  p_maximum_topup_usd_cents bigint,p_maximum_gift_credits_per_send bigint,p_allow_direct_gift_checkout boolean
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_topup_fee_bps not between 0 and 1500 or p_live_gift_platform_fee_bps not between 0 and 5000 then raise exception 'Fee settings are outside allowed limits'; end if;
  if p_minimum_topup_usd_cents<100 or p_maximum_topup_usd_cents<p_minimum_topup_usd_cents or p_maximum_topup_usd_cents>1000000000 then
    raise exception 'Top-up limits are invalid'; end if;
  if p_maximum_gift_credits_per_send<100 or p_maximum_gift_credits_per_send>100000000 then raise exception 'Gift limit is invalid'; end if;
  update public.frnxup_wallet_settings set gift_wallet_enabled=coalesce(p_gift_wallet_enabled,false),
    promotion_wallet_enabled=coalesce(p_promotion_wallet_enabled,false),live_gifts_enabled=coalesce(p_live_gifts_enabled,false),
    topup_fee_bps=p_topup_fee_bps,live_gift_platform_fee_bps=p_live_gift_platform_fee_bps,
    minimum_topup_usd_cents=p_minimum_topup_usd_cents,maximum_topup_usd_cents=p_maximum_topup_usd_cents,
    maximum_gift_credits_per_send=p_maximum_gift_credits_per_send,allow_direct_gift_checkout=coalesce(p_allow_direct_gift_checkout,false),
    updated_by=auth.uid(),updated_at=now() where id=true;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'wallet_settings_updated','wallet_settings',jsonb_build_object('gift_wallet_enabled',p_gift_wallet_enabled,
    'promotion_wallet_enabled',p_promotion_wallet_enabled,'live_gifts_enabled',p_live_gifts_enabled,'topup_fee_bps',p_topup_fee_bps,
    'live_gift_platform_fee_bps',p_live_gift_platform_fee_bps));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_wallet_admin_set_settings(boolean,boolean,boolean,integer,integer,bigint,bigint,bigint,boolean) from public,anon;
grant execute on function public.frnxup_wallet_admin_set_settings(boolean,boolean,boolean,integer,integer,bigint,bigint,bigint,boolean) to authenticated;

create or replace function public.frnxup_wallet_admin_upsert_gift(
  p_gift_id uuid,p_gift_code text,p_gift_name text,p_category text,p_price_credits bigint,p_icon text,
  p_animation_url text,p_active boolean,p_featured boolean,p_sort_order integer
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_id uuid; v_count integer;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  select count(*) into v_count from public.frnxup_live_gift_catalog;
  if p_gift_id is null and v_count>=200 then raise exception 'Frnxup supports a maximum of 200 live gifts'; end if;
  if trim(coalesce(p_gift_code,'')) !~ '^[a-z0-9_-]{2,48}$' then raise exception 'Gift code must use lowercase letters, numbers, hyphens or underscores'; end if;
  if trim(coalesce(p_gift_name,''))='' or p_category not in ('hearts','flowers','celebration','premium','luxury','vehicles','special') then raise exception 'Enter a gift name and valid category'; end if;
  if p_price_credits<1 or p_price_credits>10000000 then raise exception 'Gift credit price is outside the allowed range'; end if;
  if p_animation_url is not null and p_animation_url not like 'https://%' then raise exception 'Animation URL must use HTTPS'; end if;
  if p_gift_id is null then
    insert into public.frnxup_live_gift_catalog(gift_code,gift_name,category,price_credits,icon,animation_url,active,featured,sort_order)
    values(lower(trim(p_gift_code)),trim(p_gift_name),p_category,p_price_credits,coalesce(nullif(trim(p_icon),''),'🎁'),nullif(trim(p_animation_url),''),
      coalesce(p_active,true),coalesce(p_featured,false),coalesce(p_sort_order,100)) returning id into v_id;
  else
    update public.frnxup_live_gift_catalog set gift_code=lower(trim(p_gift_code)),gift_name=trim(p_gift_name),category=p_category,
      price_credits=p_price_credits,icon=coalesce(nullif(trim(p_icon),''),'🎁'),animation_url=nullif(trim(p_animation_url),''),
      active=coalesce(p_active,false),featured=coalesce(p_featured,false),sort_order=coalesce(p_sort_order,100),updated_at=now()
    where id=p_gift_id returning id into v_id;
    if not found then raise exception 'Gift catalogue item was not found'; end if;
  end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'live_gift_catalog_upsert','live_gift',v_id,jsonb_build_object('gift_code',p_gift_code,'gift_name',p_gift_name,'price_credits',p_price_credits,'active',p_active));
  return jsonb_build_object('ok',true,'gift_id',v_id,'catalog_count',v_count+case when p_gift_id is null then 1 else 0 end);
end $$;
revoke all on function public.frnxup_wallet_admin_upsert_gift(uuid,text,text,text,bigint,text,text,boolean,boolean,integer) from public,anon;
grant execute on function public.frnxup_wallet_admin_upsert_gift(uuid,text,text,text,bigint,text,text,boolean,boolean,integer) to authenticated;

create or replace function public.frnxup_wallet_admin_set_gift_asset(p_gift_id uuid,p_animation_path text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_animation_path is not null and (p_animation_path !~ '^[0-9a-fA-F-]{36}/live-gifts/[A-Za-z0-9._-]{3,180}$'
    or split_part(p_animation_path,'/',1)<>auth.uid()::text) then
    raise exception 'Gift animation must be uploaded to your Frnxup live-gifts folder';
  end if;
  update public.frnxup_live_gift_catalog set animation_path=p_animation_path,updated_at=now() where id=p_gift_id;
  if not found then raise exception 'Gift catalogue item was not found'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'live_gift_asset_updated','live_gift',p_gift_id,jsonb_build_object('has_animation',p_animation_path is not null));
  return jsonb_build_object('ok',true,'gift_id',p_gift_id,'animation_path',p_animation_path);
end $$;
revoke all on function public.frnxup_wallet_admin_set_gift_asset(uuid,text) from public,anon;
grant execute on function public.frnxup_wallet_admin_set_gift_asset(uuid,text) to authenticated;

create or replace function public.frnxup_wallet_admin_adjust_credits(
  p_user_id uuid,p_wallet_type text,p_credit_class text,p_amount_credits bigint,p_note text
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_user_id is null or p_wallet_type not in ('gift','promotion') or p_credit_class not in ('cash','promotional') then raise exception 'Choose a valid user and wallet'; end if;
  if p_amount_credits is null or p_amount_credits=0 or abs(p_amount_credits)>100000000 then raise exception 'Credit adjustment is outside the allowed range'; end if;
  if char_length(trim(coalesce(p_note,'')))<5 then raise exception 'Enter an audit note for this adjustment'; end if;
  insert into public.frnxup_wallet_balances(user_id,wallet_type) values(p_user_id,p_wallet_type) on conflict(user_id,wallet_type) do nothing;
  if p_amount_credits<0 then
    update public.frnxup_wallet_balances set cash_credits=case when p_credit_class='cash' then cash_credits+p_amount_credits else cash_credits end,
      promotional_credits=case when p_credit_class='promotional' then promotional_credits+p_amount_credits else promotional_credits end,updated_at=now()
    where user_id=p_user_id and wallet_type=p_wallet_type
      and (case when p_credit_class='cash' then cash_credits else promotional_credits end)>=abs(p_amount_credits);
    if not found then raise exception 'The wallet does not have enough credits for this adjustment'; end if;
  else
    update public.frnxup_wallet_balances set cash_credits=case when p_credit_class='cash' then cash_credits+p_amount_credits else cash_credits end,
      promotional_credits=case when p_credit_class='promotional' then promotional_credits+p_amount_credits else promotional_credits end,
      lifetime_cash_credits=lifetime_cash_credits+case when p_credit_class='cash' then p_amount_credits else 0 end,
      lifetime_promotional_credits=lifetime_promotional_credits+case when p_credit_class='promotional' then p_amount_credits else 0 end,updated_at=now()
    where user_id=p_user_id and wallet_type=p_wallet_type;
  end if;
  insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,description,metadata,created_by)
  values(p_user_id,p_wallet_type,p_credit_class,'admin_adjustment',p_amount_credits,'admin_adjustment',left(trim(p_note),300),
    jsonb_build_object('admin_user_id',auth.uid()),auth.uid());
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,details)
  values(auth.uid(),'wallet_credit_adjustment','wallet',jsonb_build_object('user_id',p_user_id,'wallet_type',p_wallet_type,
    'credit_class',p_credit_class,'amount_credits',p_amount_credits,'note',p_note));
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_wallet_admin_adjust_credits(uuid,text,text,bigint,text) from public,anon;
grant execute on function public.frnxup_wallet_admin_adjust_credits(uuid,text,text,bigint,text) to authenticated;

create or replace function public.frnxup_live_admin_resolve_dispute(p_dispute_id uuid,p_action text,p_admin_note text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_dispute public.frnxup_live_gift_disputes%rowtype; v_gift public.frnxup_live_gift_events%rowtype; v_balance public.frnxup_wallet_balances%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_action not in ('close_no_action','refund_wallet','release_earnings','reverse_earnings') then raise exception 'Choose a valid dispute resolution'; end if;
  if char_length(trim(coalesce(p_admin_note,'')))<5 then raise exception 'Enter the resolution notes'; end if;
  select * into v_dispute from public.frnxup_live_gift_disputes where id=p_dispute_id for update;
  if not found or v_dispute.status in ('resolved','rejected') then raise exception 'This dispute is no longer open'; end if;
  select * into v_gift from public.frnxup_live_gift_events where id=v_dispute.gift_event_id for update;
  if p_action='refund_wallet' or p_action='reverse_earnings' then
    insert into public.frnxup_wallet_balances(user_id,wallet_type) values(v_gift.sender_user_id,'gift') on conflict(user_id,wallet_type) do nothing;
    update public.frnxup_wallet_balances set cash_credits=cash_credits+v_gift.cash_credits_spent,
      promotional_credits=promotional_credits+v_gift.promotional_credits_spent,
      lifetime_cash_credits=lifetime_cash_credits+v_gift.cash_credits_spent,
      lifetime_promotional_credits=lifetime_promotional_credits+v_gift.promotional_credits_spent,updated_at=now()
    where user_id=v_gift.sender_user_id and wallet_type='gift';
    if v_gift.cash_credits_spent>0 then
      insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,description,metadata,created_by)
      values(v_gift.sender_user_id,'gift','cash','refund',v_gift.cash_credits_spent,'gift_dispute',p_dispute_id,'Frnxup Live gift cash-credit refund',
        jsonb_build_object('gift_event_id',v_gift.id),auth.uid());
    end if;
    if v_gift.promotional_credits_spent>0 then
      insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,description,metadata,created_by)
      values(v_gift.sender_user_id,'gift','promotional','refund',v_gift.promotional_credits_spent,'gift_dispute',p_dispute_id,'Frnxup Live gift promotional-credit refund',
        jsonb_build_object('gift_event_id',v_gift.id),auth.uid());
    end if;
    -- Reverse only proceeds that were actually credited. Under-review gifts have
    -- not entered the withdrawable USD ledger and must not create a negative credit.
    if coalesce(v_dispute.gift_status_before_review,v_gift.status)='settled' and v_gift.creator_share_usd_cents>0
      and exists(select 1 from public.frnxup_monetization_earnings_ledger l where l.source_live_gift_id=v_gift.id and l.entry_type='earning') then
      insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,
        description,created_by,source_live_gift_reversal_id)
      values(v_gift.page_id,v_gift.host_user_id,'reversal',-v_gift.creator_share_usd_cents,-v_gift.creator_share_usd_cents,'USD',
        'Reversal of disputed Frnxup Live gift',auth.uid(),v_gift.id)
      on conflict(source_live_gift_reversal_id) where source_live_gift_reversal_id is not null do nothing;
    end if;
    update public.frnxup_live_gift_events set status='refunded',updated_at=now() where id=v_gift.id;
  elsif p_action='release_earnings' then
    if v_gift.status='under_review' and v_gift.creator_share_usd_cents>0 then
      insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,
        description,created_by,source_live_gift_id)
      values(v_gift.page_id,v_gift.host_user_id,'earning',v_gift.creator_share_usd_cents,v_gift.creator_share_usd_cents,'USD',
        'Released verified Frnxup Live gift earnings',auth.uid(),v_gift.id)
      on conflict(source_live_gift_id) where source_live_gift_id is not null do nothing;
    end if;
    update public.frnxup_live_gift_events set status='settled',updated_at=now() where id=v_gift.id;
  elsif p_action='close_no_action' then
    update public.frnxup_live_gift_events set status=case when status='under_review' then 'settled' else status end,updated_at=now() where id=v_gift.id;
    if v_gift.status='under_review' and v_gift.creator_share_usd_cents>0 then
      insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,
        description,created_by,source_live_gift_id)
      values(v_gift.page_id,v_gift.host_user_id,'earning',v_gift.creator_share_usd_cents,v_gift.creator_share_usd_cents,'USD',
        'Released Frnxup Live gift earnings after review',auth.uid(),v_gift.id)
      on conflict(source_live_gift_id) where source_live_gift_id is not null do nothing;
    end if;
  end if;
  update public.frnxup_live_gift_disputes set status=case when p_action='close_no_action' then 'rejected' else 'resolved' end,
    resolution=p_action,admin_note=left(trim(p_admin_note),2000),resolved_by=auth.uid(),resolved_at=now(),updated_at=now()
  where id=p_dispute_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'live_gift_dispute_resolved','live_gift_dispute',p_dispute_id,jsonb_build_object('action',p_action,'gift_event_id',v_gift.id,'admin_note',p_admin_note));
  return jsonb_build_object('ok',true,'dispute_id',p_dispute_id,'action',p_action);
end $$;
revoke all on function public.frnxup_live_admin_resolve_dispute(uuid,text,text) from public,anon;
grant execute on function public.frnxup_live_admin_resolve_dispute(uuid,text,text) to authenticated;

-- The FX publisher is the existing, audited Phase 6 function:
-- public.frnxup_monetization_admin_set_fx_rate(text,numeric,text,text,integer).
-- Payouts stay USD-denominated until the existing Phase 7 quote/settlement flow.


-- Promotion Wallet funds the existing Advertising budget ledger. The member's
-- wallet value is USD cents; campaign funding is converted to the campaign's
-- own currency using a fresh Phase 6 FX snapshot. No parallel ads platform is made.
create or replace function public.frnxup_promotion_wallet_fund_campaign(p_campaign_id uuid,p_amount_usd_cents bigint)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare
  v_user uuid:=auth.uid(); v_campaign public.ad_campaigns%rowtype; v_business public.ad_business_accounts%rowtype;
  v_setting public.frnxup_wallet_settings%rowtype; v_currency public.frnxup_monetization_currency_catalog%rowtype;
  v_rate public.frnxup_monetization_fx_rates%rowtype; v_wallet public.frnxup_wallet_balances%rowtype;
  v_units numeric(24,10):=1; v_campaign_minor bigint; v_funded bigint; v_promo bigint; v_cash bigint;
  v_remainder bigint; v_due bigint; v_digits integer;
begin
  if v_user is null then raise exception 'Sign in to fund an advertising campaign'; end if;
  if p_amount_usd_cents is null or p_amount_usd_cents<100 or p_amount_usd_cents>100000000 then
    raise exception 'Enter a valid Promotion Wallet amount in USD'; end if;
  select * into v_setting from public.frnxup_wallet_settings where id=true;
  if not found or not v_setting.promotion_wallet_enabled then raise exception 'Promotion Wallet is temporarily unavailable'; end if;
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id and owner_user_id=v_user for update;
  if not found then raise exception 'Campaign not found or access denied'; end if;
  if v_campaign.status<>'pending_payment' then raise exception 'Submit the campaign for payment before using Promotion Wallet'; end if;
  select * into v_business from public.ad_business_accounts where id=v_campaign.business_id and owner_user_id=v_user and verification_status='verified';
  if not found then raise exception 'A verified advertising business is required'; end if;
  select * into v_currency from public.frnxup_monetization_currency_catalog where currency_code=upper(v_campaign.currency_code) and enabled=true;
  if not found then raise exception 'Campaign currency is not enabled in Frnxup'; end if;
  if v_currency.currency_code='USD' then v_units:=1;
  else
    select * into v_rate from public.frnxup_monetization_fx_rates where target_currency_code=v_currency.currency_code and status='active'
      and valid_from<=now() and expires_at>now() order by valid_from desc limit 1;
    if not found then raise exception 'No current FX rate is available for this campaign currency'; end if;
    v_units:=v_rate.units_per_usd;
  end if;
  v_digits:=v_currency.minor_unit_digits;
  v_campaign_minor:=floor((p_amount_usd_cents::numeric/100)*v_units*power(10::numeric,v_digits))::bigint;
  if v_campaign_minor<=0 then raise exception 'Funding amount is too small after currency conversion'; end if;
  select coalesce(sum(amount_kobo),0) into v_funded from public.ad_budget_ledger
    where campaign_id=p_campaign_id and entry_type='funding' and currency_code=v_currency.currency_code;
  v_due:=v_campaign.total_budget_kobo-v_funded;
  if v_campaign_minor>v_due then raise exception 'This amount is greater than the campaign amount due'; end if;
  insert into public.frnxup_wallet_balances(user_id,wallet_type) values(v_user,'promotion') on conflict(user_id,wallet_type) do nothing;
  select * into v_wallet from public.frnxup_wallet_balances where user_id=v_user and wallet_type='promotion' for update;
  if v_wallet.cash_credits+v_wallet.promotional_credits<p_amount_usd_cents then raise exception 'Promotion Wallet balance is insufficient'; end if;
  v_promo:=least(v_wallet.promotional_credits,p_amount_usd_cents); v_cash:=p_amount_usd_cents-v_promo;
  update public.frnxup_wallet_balances set promotional_credits=promotional_credits-v_promo,cash_credits=cash_credits-v_cash,updated_at=now()
    where user_id=v_user and wallet_type='promotion';
  if v_promo>0 then
    insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,description,metadata)
    values(v_user,'promotion','promotional','spend',-v_promo,'ad_campaign',p_campaign_id,'Promotion Wallet credits used for campaign',
      jsonb_build_object('campaign_currency',v_currency.currency_code,'campaign_amount_minor',v_campaign_minor,'fx_units_per_usd',v_units));
  end if;
  if v_cash>0 then
    insert into public.frnxup_wallet_ledger(user_id,wallet_type,credit_class,entry_type,amount_credits,reference_type,reference_id,description,metadata)
    values(v_user,'promotion','cash','spend',-v_cash,'ad_campaign',p_campaign_id,'Promotion Wallet funds used for campaign',
      jsonb_build_object('campaign_currency',v_currency.currency_code,'campaign_amount_minor',v_campaign_minor,'fx_units_per_usd',v_units));
  end if;
  insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,description,created_by,currency_code)
  values(v_campaign.business_id,p_campaign_id,null,'funding',v_campaign_minor,'Funded from Frnxup Promotion Wallet',v_user,v_currency.currency_code);
  select coalesce(sum(amount_kobo),0) into v_funded from public.ad_budget_ledger
    where campaign_id=p_campaign_id and entry_type='funding' and currency_code=v_currency.currency_code;
  if v_funded>=v_campaign.total_budget_kobo then
    update public.ad_campaigns set status='pending_review',updated_at=now() where id=p_campaign_id and owner_user_id=v_user;
  end if;
  return jsonb_build_object('ok',true,'campaign_id',p_campaign_id,'wallet_usd_cents_debited',p_amount_usd_cents,
    'campaign_currency',v_currency.currency_code,'campaign_amount_minor_credited',v_campaign_minor,'campaign_funded_minor',v_funded,
    'campaign_total_minor',v_campaign.total_budget_kobo,'campaign_status',case when v_funded>=v_campaign.total_budget_kobo then 'pending_review' else 'pending_payment' end,
    'fx_units_per_usd',v_units);
end $$;
revoke all on function public.frnxup_promotion_wallet_fund_campaign(uuid,bigint) from public,anon;
grant execute on function public.frnxup_promotion_wallet_fund_campaign(uuid,bigint) to authenticated;


commit;
