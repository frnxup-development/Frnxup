-- FRNXUP MONETIZATION PHASE 10: PAID CONTENT & DIGITAL PRODUCTS
-- Reuses the Payment Hub transaction table, provider settings, shared webhook,
-- USD creator earnings ledger and existing FX rate source.
begin;

create table if not exists public.frnxup_digital_product_settings (
  id boolean primary key default true check (id),
  sales_enabled boolean not null default false,
  platform_fee_bps integer not null default 1000 check (platform_fee_bps between 0 and 5000),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.frnxup_digital_product_settings(id) values(true) on conflict(id) do nothing;

create table if not exists public.frnxup_digital_products (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 120),
  description text not null default '' check (char_length(description) <= 3000),
  product_kind text not null check (product_kind in ('article','video','download','template','bundle')),
  price_usd_cents bigint not null check (price_usd_cents between 100 and 100000000),
  content_body text not null default '' check (char_length(content_body) <= 200000),
  asset_path text,
  cover_image_url text,
  status text not null default 'draft' check (status in ('draft','under_review','published','paused','rejected','archived')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(page_id,id),
  check ((product_kind='article' and char_length(trim(content_body))>=40)
    or (product_kind<>'article' and (char_length(trim(content_body))>0 or asset_path is not null or cover_image_url is not null))),
  check (product_kind<>'bundle' or (asset_path is not null and lower(asset_path) like '%.zip'))
);
create index if not exists frnxup_digital_products_page_status_idx on public.frnxup_digital_products(page_id,status,created_at desc);
create index if not exists frnxup_digital_products_owner_idx on public.frnxup_digital_products(owner_user_id,created_at desc);

alter table public.frnxup_payment_transactions
  add column if not exists digital_product_id uuid references public.frnxup_digital_products(id) on delete restrict;
create unique index if not exists frnxup_digital_product_one_open_payment_idx
  on public.frnxup_payment_transactions(digital_product_id,user_id)
  where product_type='digital_product' and status in ('pending','under_review');

-- Phase 8 established the transaction reference constraint. Replace it safely
-- to add the new digital-product branch while preserving the existing products.
alter table public.frnxup_payment_transactions
  drop constraint if exists frnxup_payment_transactions_product_type_check,
  drop constraint if exists frnxup_payment_transactions_product_reference_check,
  drop constraint if exists frnxup_payment_transactions_check;
alter table public.frnxup_payment_transactions
  add constraint frnxup_payment_transactions_product_type_check
    check (product_type in ('ads_campaign','creator_membership','digital_product')),
  add constraint frnxup_payment_transactions_product_reference_check check (
    (product_type='ads_campaign' and campaign_id is not null and membership_plan_id is null and membership_subscription_id is null
      and membership_period_months is null and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is null)
    or
    (product_type='creator_membership' and campaign_id is null and campaign_payment_id is null
      and membership_plan_id is not null and membership_subscription_id is not null
      and membership_period_months is not null and membership_period_months in (1,12)
      and membership_fx_units_per_usd is not null and membership_fx_units_per_usd>0
      and membership_platform_fee_bps is not null and membership_platform_fee_bps between 0 and 5000 and digital_product_id is null)
    or
    (product_type='digital_product' and campaign_id is null and campaign_payment_id is null
      and membership_plan_id is null and membership_subscription_id is null and membership_period_months is null
      and membership_fx_units_per_usd is null and membership_platform_fee_bps is null and digital_product_id is not null)
  );

create table if not exists public.frnxup_digital_product_discount_codes (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.frnxup_pages(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid,
  code text not null check (code=upper(code) and code ~ '^[A-Z0-9_-]{3,32}$'),
  discount_type text not null check (discount_type in ('percent','fixed_usd_cents')),
  discount_value bigint not null check (discount_value>0),
  redeemed_count bigint not null default 0 check (redeemed_count>=0),
  active boolean not null default true,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(page_id,code),
  foreign key(page_id,product_id) references public.frnxup_digital_products(page_id,id) on delete cascade,
  check ((discount_type='percent' and discount_value between 1 and 90) or (discount_type='fixed_usd_cents' and discount_value between 1 and 100000000)),
  check (expires_at is null or expires_at>starts_at)
);
create index if not exists frnxup_digital_product_discount_codes_page_idx on public.frnxup_digital_product_discount_codes(page_id,active,created_at desc);

create table if not exists public.frnxup_digital_product_purchases (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.frnxup_digital_products(id) on delete restrict,
  buyer_user_id uuid not null references public.profiles(id) on delete restrict,
  transaction_id uuid not null unique references public.frnxup_payment_transactions(id) on delete restrict,
  gross_amount_minor bigint not null check (gross_amount_minor>0),
  original_price_usd_cents bigint not null check (original_price_usd_cents>0),
  discounted_price_usd_cents bigint not null check (discounted_price_usd_cents>0),
  discount_usd_cents bigint not null default 0 check (discount_usd_cents>=0),
  discount_code_id uuid references public.frnxup_digital_product_discount_codes(id) on delete set null,
  discount_code_snapshot text,
  currency_code text not null default 'NGN' check (currency_code='NGN'),
  fx_units_per_usd numeric(24,10) not null check (fx_units_per_usd>0),
  platform_fee_bps integer not null check (platform_fee_bps between 0 and 5000),
  creator_net_usd_cents bigint check (creator_net_usd_cents is null or creator_net_usd_cents>=0),
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  paid_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frnxup_digital_product_purchases_buyer_idx on public.frnxup_digital_product_purchases(buyer_user_id,status,created_at desc);
create index if not exists frnxup_digital_product_purchases_product_idx on public.frnxup_digital_product_purchases(product_id,status,created_at desc);
create unique index if not exists frnxup_digital_product_one_paid_entitlement_idx on public.frnxup_digital_product_purchases(product_id,buyer_user_id) where status='paid';

create table if not exists public.frnxup_digital_product_refund_requests (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.frnxup_digital_product_purchases(id) on delete restrict,
  buyer_user_id uuid not null references public.profiles(id) on delete restrict,
  reason text not null check (char_length(trim(reason)) between 10 and 1500),
  status text not null default 'submitted' check (status in ('submitted','in_review','approved_for_manual_processing','rejected','completed')),
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists frnxup_digital_product_one_open_refund_idx on public.frnxup_digital_product_refund_requests(purchase_id) where status in ('submitted','in_review','approved_for_manual_processing');

-- Idempotent USD creator-ledger reversal reference for each completed refund.
alter table public.frnxup_monetization_earnings_ledger
  add column if not exists source_refund_request_id uuid
    references public.frnxup_digital_product_refund_requests(id) on delete restrict;
create unique index if not exists frnxup_monetization_refund_request_ledger_idx
  on public.frnxup_monetization_earnings_ledger(source_refund_request_id)
  where source_refund_request_id is not null;

create table if not exists public.frnxup_digital_product_disputes (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.frnxup_digital_product_purchases(id) on delete restrict,
  buyer_user_id uuid not null references public.profiles(id) on delete restrict,
  reason text not null check (char_length(trim(reason)) between 10 and 2000),
  status text not null default 'submitted' check (status in ('submitted','in_review','escalated','resolved','closed')),
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists frnxup_digital_product_one_open_dispute_idx
  on public.frnxup_digital_product_disputes(purchase_id)
  where status in ('submitted','in_review','escalated');

-- Admin-managed bank directory. A country may contain at most five bank entries.
-- Payment gateways still perform the actual transfer/checkout; this directory is
-- a canonical bank selector, not five separate acquiring integrations.
create table if not exists public.frnxup_payment_bank_directory (
  id uuid primary key default gen_random_uuid(),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  bank_code text not null check (char_length(trim(bank_code)) between 2 and 40),
  bank_name text not null check (char_length(trim(bank_name)) between 2 and 100),
  enabled boolean not null default true,
  priority integer not null default 100 check (priority between 1 and 1000),
  created_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  unique(country_code,bank_code)
);
create index if not exists frnxup_payment_bank_directory_country_idx on public.frnxup_payment_bank_directory(country_code,enabled,priority,bank_name);

create or replace function public.frnxup_payment_bank_directory_limit()
returns trigger language plpgsql set search_path=public,pg_temp as $$
declare v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext('frnxup-bank-dir-'||new.country_code));
  select count(*) into v_count from public.frnxup_payment_bank_directory
    where country_code=new.country_code and id is distinct from new.id;
  if exists(select 1 from public.frnxup_payment_bank_directory where country_code=new.country_code and bank_code=new.bank_code and id is distinct from new.id) then
    return new;
  end if;
  if v_count>=5 then raise exception 'A maximum of five banks can be configured for each country'; end if;
  return new;
end $$;
drop trigger if exists frnxup_payment_bank_directory_limit_trigger on public.frnxup_payment_bank_directory;
create trigger frnxup_payment_bank_directory_limit_trigger before insert or update of country_code,bank_code
  on public.frnxup_payment_bank_directory for each row execute function public.frnxup_payment_bank_directory_limit();

insert into public.frnxup_payment_bank_directory(country_code,bank_code,bank_name,priority) values
 ('NG','ACCESS','Access Bank',10),('NG','UBA','United Bank for Africa (UBA)',20),
 ('NG','PROVIDUS','Providus Bank',30),('NG','ZENITH','Zenith Bank',40),('NG','GTCO','Guaranty Trust Bank (GTBank)',50)
on conflict(country_code,bank_code) do nothing;

alter table public.frnxup_digital_product_settings enable row level security;
alter table public.frnxup_digital_products enable row level security;
alter table public.frnxup_digital_product_purchases enable row level security;
alter table public.frnxup_digital_product_refund_requests enable row level security;
alter table public.frnxup_digital_product_disputes enable row level security;
alter table public.frnxup_digital_product_discount_codes enable row level security;
alter table public.frnxup_payment_bank_directory enable row level security;
revoke all on public.frnxup_digital_product_settings,public.frnxup_digital_products,public.frnxup_digital_product_purchases,
  public.frnxup_digital_product_refund_requests,public.frnxup_digital_product_disputes,public.frnxup_digital_product_discount_codes,public.frnxup_payment_bank_directory from public,anon,authenticated;
grant all on public.frnxup_digital_product_settings,public.frnxup_digital_products,public.frnxup_digital_product_purchases,
  public.frnxup_digital_product_refund_requests,public.frnxup_digital_product_disputes,public.frnxup_digital_product_discount_codes,public.frnxup_payment_bank_directory to service_role;

-- Private storage bucket: uploads are owner-scoped; only the signed-download
-- Edge Function (service role) can mint short-lived links after entitlement checks.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('frnxup-digital-products','frnxup-digital-products',false,104857600,
 array['application/pdf','application/epub+zip','application/zip','application/x-zip-compressed','application/msword',
 'application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel',
 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-powerpoint',
 'application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png','image/webp',
 'audio/mpeg','audio/mp4','video/mp4','video/webm','text/plain'])
on conflict (id) do update set name=excluded.name,public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

-- Users may upload only into their own UUID-prefixed folder. No direct SELECT is
-- granted on private objects; buyers use signed links issued by the server.
drop policy if exists frnxup_digital_product_owner_upload on storage.objects;
create policy frnxup_digital_product_owner_upload on storage.objects for insert to authenticated
  with check (bucket_id='frnxup-digital-products' and split_part(name,'/',1)=auth.uid()::text);
drop policy if exists frnxup_digital_product_owner_update on storage.objects;
create policy frnxup_digital_product_owner_update on storage.objects for update to authenticated
  using (bucket_id='frnxup-digital-products' and split_part(name,'/',1)=auth.uid()::text)
  with check (bucket_id='frnxup-digital-products' and split_part(name,'/',1)=auth.uid()::text);
drop policy if exists frnxup_digital_product_owner_delete on storage.objects;
create policy frnxup_digital_product_owner_delete on storage.objects for delete to authenticated
  using (bucket_id='frnxup-digital-products' and split_part(name,'/',1)=auth.uid()::text);

create or replace function public.frnxup_products_owner_discount_codes(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
begin
  if auth.uid() is null or not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=auth.uid()) then
    raise exception 'This Page does not belong to your account';
  end if;
  return jsonb_build_object('codes',(select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'code',d.code,'discount_type',d.discount_type,'discount_value',d.discount_value,'product_id',d.product_id,'active',d.active,'redeemed_count',d.redeemed_count,'starts_at',d.starts_at,'expires_at',d.expires_at) order by d.created_at desc),'[]'::jsonb) from public.frnxup_digital_product_discount_codes d where d.page_id=p_page_id and d.owner_user_id=auth.uid()),
    'products',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title) order by p.title),'[]'::jsonb) from public.frnxup_digital_products p where p.page_id=p_page_id and p.owner_user_id=auth.uid()));
end $$;
revoke all on function public.frnxup_products_owner_discount_codes(uuid) from public,anon;
grant execute on function public.frnxup_products_owner_discount_codes(uuid) to authenticated;

create or replace function public.frnxup_products_save_discount_code(p_page_id uuid,p_code text,p_discount_type text,p_discount_value bigint,p_product_id uuid default null,p_expires_at timestamptz default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_id uuid; v_code text:=upper(trim(coalesce(p_code,'')));
begin
  if auth.uid() is null or not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=auth.uid() and status='active') then
    raise exception 'Choose an active Page owned by your account';
  end if;
  if p_product_id is not null and not exists(select 1 from public.frnxup_digital_products where id=p_product_id and page_id=p_page_id and owner_user_id=auth.uid()) then
    raise exception 'The selected product does not belong to this Page';
  end if;
  if v_code !~ '^[A-Z0-9_-]{3,32}$' then raise exception 'Discount codes must be 3–32 letters, numbers, underscores or hyphens'; end if;
  if p_discount_type not in ('percent','fixed_usd_cents') then raise exception 'Choose a supported discount type'; end if;
  if p_discount_type='percent' and p_discount_value not between 1 and 90 then raise exception 'Percentage discounts must be between 1%% and 90%%'; end if;
  if p_discount_type='fixed_usd_cents' and p_discount_value not between 1 and 100000000 then raise exception 'Enter a valid fixed USD discount'; end if;
  if p_expires_at is not null and p_expires_at<=now() then raise exception 'The discount expiry must be in the future'; end if;
  insert into public.frnxup_digital_product_discount_codes(page_id,owner_user_id,product_id,code,discount_type,discount_value,expires_at)
  values(p_page_id,auth.uid(),p_product_id,v_code,p_discount_type,p_discount_value,p_expires_at)
  returning id into v_id;
  return jsonb_build_object('ok',true,'id',v_id,'code',v_code);
end $$;
revoke all on function public.frnxup_products_save_discount_code(uuid,text,text,bigint,uuid,timestamptz) from public,anon;
grant execute on function public.frnxup_products_save_discount_code(uuid,text,text,bigint,uuid,timestamptz) to authenticated;

create or replace function public.frnxup_products_set_discount_code(p_code_id uuid,p_active boolean)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  update public.frnxup_digital_product_discount_codes set active=p_active,updated_at=now()
  where id=p_code_id and owner_user_id=auth.uid();
  if not found then raise exception 'Discount code not found'; end if;
  return jsonb_build_object('ok',true,'active',p_active);
end $$;
revoke all on function public.frnxup_products_set_discount_code(uuid,boolean) from public,anon;
grant execute on function public.frnxup_products_set_discount_code(uuid,boolean) to authenticated;

-- Owner page selector.
create or replace function public.frnxup_products_owner_pages()
returns table(page_id uuid,page_name text)
language sql stable security definer set search_path=public,auth,pg_temp as $$
  select p.id,p.name::text from public.frnxup_pages p where p.owner_user_id=auth.uid() and p.status='active' order by p.name
$$;
revoke all on function public.frnxup_products_owner_pages() from public,anon;
grant execute on function public.frnxup_products_owner_pages() to authenticated;

create or replace function public.frnxup_products_admin_set_settings(p_sales_enabled boolean,p_platform_fee_bps integer)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_platform_fee_bps not between 0 and 5000 then raise exception 'Platform fee must be between 0%% and 50%%'; end if;
  update public.frnxup_digital_product_settings set sales_enabled=p_sales_enabled,platform_fee_bps=p_platform_fee_bps,updated_by=auth.uid(),updated_at=now() where id=true;
  return jsonb_build_object('ok',true,'sales_enabled',p_sales_enabled,'platform_fee_bps',p_platform_fee_bps);
end $$;
revoke all on function public.frnxup_products_admin_set_settings(boolean,integer) from public,anon;
grant execute on function public.frnxup_products_admin_set_settings(boolean,integer) to authenticated;

create or replace function public.frnxup_products_save(
  p_product_id uuid,p_page_id uuid,p_title text,p_description text,p_product_kind text,
  p_price_usd_cents bigint,p_content_body text default '',p_asset_path text default null,p_cover_image_url text default null
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_page public.frnxup_pages%rowtype; v_id uuid:=coalesce(p_product_id,gen_random_uuid());
begin
  if v_user is null then raise exception 'Sign in to manage digital products'; end if;
  select * into v_page from public.frnxup_pages where id=p_page_id and owner_user_id=v_user and status='active';
  if not found then raise exception 'Choose an active Frnxup Page owned by your account'; end if;
  if exists(select 1 from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user and (status<>'approved' or risk_status<>'clear'))
    or not exists(select 1 from public.frnxup_monetization_accounts where page_id=p_page_id and owner_user_id=v_user and status='approved' and risk_status='clear') then
    raise exception 'This Page must be approved for monetization before selling digital products';
  end if;
  if p_product_kind not in ('article','video','download','template','bundle') then raise exception 'Unsupported product type'; end if;
  if p_product_kind='bundle' and (coalesce(p_asset_path,'')='' or lower(p_asset_path) not like '%.zip') then raise exception 'Bundle products must include a private ZIP archive'; end if;
  if p_product_kind in ('video','download','template') and coalesce(p_asset_path,'')='' then raise exception 'Upload the private product file before submitting this product'; end if;
  if p_product_kind='video' and lower(coalesce(p_asset_path,'')) !~ '\.(mp4|webm)$' then raise exception 'Video products must use an MP4 or WebM file'; end if;
  if nullif(trim(coalesce(p_cover_image_url,'')),'') is not null and p_cover_image_url !~* '^https://[^[:space:]]+$' then raise exception 'Cover images must use a valid HTTPS URL'; end if;
  if p_price_usd_cents<100 or p_price_usd_cents>100000000 then raise exception 'Price must be between $1 and $1,000,000'; end if;
  if coalesce(p_asset_path,'')<>'' and split_part(p_asset_path,'/',1)<>v_user::text then raise exception 'Uploaded asset path must belong to your account'; end if;
  if p_product_kind='article' and char_length(trim(coalesce(p_content_body,'')))<40 then raise exception 'Paid articles need at least 40 characters of content'; end if;
  if p_product_kind<>'article' and char_length(trim(coalesce(p_content_body,'')))=0 and coalesce(p_asset_path,'')='' and coalesce(p_cover_image_url,'')='' then
    raise exception 'Add product content or upload a private product file';
  end if;
  if p_product_id is null or not exists(select 1 from public.frnxup_digital_products where id=p_product_id) then
    insert into public.frnxup_digital_products(id,page_id,owner_user_id,title,description,product_kind,price_usd_cents,content_body,asset_path,cover_image_url,status)
    values(v_id,p_page_id,v_user,trim(p_title),coalesce(p_description,''),p_product_kind,p_price_usd_cents,coalesce(p_content_body,''),nullif(p_asset_path,''),nullif(p_cover_image_url,''),'under_review');
  else
    update public.frnxup_digital_products set title=trim(p_title),description=coalesce(p_description,''),product_kind=p_product_kind,
      price_usd_cents=p_price_usd_cents,content_body=coalesce(p_content_body,''),asset_path=nullif(p_asset_path,''),cover_image_url=nullif(p_cover_image_url,''),
      status='under_review',review_note=null,reviewed_by=null,reviewed_at=null,updated_at=now()
    where id=p_product_id and page_id=p_page_id and owner_user_id=v_user and status not in ('archived');
    if not found then raise exception 'Product not found or cannot be edited'; end if;
  end if;
  return jsonb_build_object('ok',true,'product_id',v_id,'status','under_review');
end $$;
revoke all on function public.frnxup_products_save(uuid,uuid,text,text,text,bigint,text,text,text) from public,anon;
grant execute on function public.frnxup_products_save(uuid,uuid,text,text,text,bigint,text,text,text) to authenticated;

create or replace function public.frnxup_products_get_owner_product(p_product_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_digital_products%rowtype;
begin
  select * into v_p from public.frnxup_digital_products where id=p_product_id and owner_user_id=auth.uid();
  if not found then raise exception 'Product not found for this creator account'; end if;
  return to_jsonb(v_p);
end $$;
revoke all on function public.frnxup_products_get_owner_product(uuid) from public,anon;
grant execute on function public.frnxup_products_get_owner_product(uuid) to authenticated;

create or replace function public.frnxup_products_owner_dashboard(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_rows jsonb;
begin
  if auth.uid() is null or not exists(select 1 from public.frnxup_pages where id=p_page_id and owner_user_id=auth.uid()) then raise exception 'This Page does not belong to your account'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'description',p.description,'product_kind',p.product_kind,'price_usd_cents',p.price_usd_cents,
    'status',p.status,'review_note',p.review_note,'created_at',p.created_at,'updated_at',p.updated_at,
    'sales',(select count(*) from public.frnxup_digital_product_purchases x where x.product_id=p.id and x.status='paid'),
    'gross_ngn_minor',(select coalesce(sum(x.gross_amount_minor),0) from public.frnxup_digital_product_purchases x where x.product_id=p.id and x.status in ('paid','refunded')),
    'creator_net_usd_cents',(select coalesce(sum(x.creator_net_usd_cents),0) from public.frnxup_digital_product_purchases x where x.product_id=p.id and x.status='paid')) order by p.created_at desc),'[]'::jsonb)
  into v_rows from public.frnxup_digital_products p where p.page_id=p_page_id and p.owner_user_id=auth.uid();
  return jsonb_build_object('ok',true,'products',v_rows);
end $$;
revoke all on function public.frnxup_products_owner_dashboard(uuid) from public,anon;
grant execute on function public.frnxup_products_owner_dashboard(uuid) to authenticated;

create or replace function public.frnxup_products_set_status(p_product_id uuid,p_status text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if p_status not in ('draft','paused','archived') then raise exception 'Creators may only draft, pause or archive products'; end if;
  update public.frnxup_digital_products set status=p_status,updated_at=now() where id=p_product_id and owner_user_id=auth.uid();
  if not found then raise exception 'Product not found'; end if;
  return jsonb_build_object('ok',true,'status',p_status);
end $$;
revoke all on function public.frnxup_products_set_status(uuid,text) from public,anon;
grant execute on function public.frnxup_products_set_status(uuid,text) to authenticated;

create or replace function public.frnxup_products_public_catalog(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_page public.frnxup_pages%rowtype; v_products jsonb;
begin
  select * into v_page from public.frnxup_pages where id=p_page_id and status='active' and visibility_mode='public';
  if not found then raise exception 'This public Frnxup Page could not be found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'description',p.description,'product_kind',p.product_kind,
    'price_usd_cents',p.price_usd_cents,'price_ngn_minor',round(p.price_usd_cents::numeric*(select r.units_per_usd from public.frnxup_monetization_fx_rates r where r.target_currency_code='NGN' and r.status='active' and r.valid_from<=now() and r.expires_at>now() order by r.valid_from desc limit 1))::bigint,
    'cover_image_url',p.cover_image_url,'creator_name',v_page.name) order by p.created_at desc),'[]'::jsonb)
    into v_products from public.frnxup_digital_products p where p.page_id=p_page_id and p.status='published';
  return jsonb_build_object('ok',true,'page_id',v_page.id,'page_name',v_page.name,'products',v_products,
    'sales_available',coalesce((select s.sales_enabled from public.frnxup_digital_product_settings s where s.id=true),false)
      and exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=v_page.id and a.owner_user_id=v_page.owner_user_id and a.status='approved' and a.risk_status='clear')
      and not exists(select 1 from public.frnxup_monetization_risk_flags f where f.page_id=v_page.id and f.status='active')
      and exists(select 1 from public.frnxup_monetization_fx_rates r where r.target_currency_code='NGN' and r.status='active' and r.valid_from<=now() and r.expires_at>now()));
end $$;
revoke all on function public.frnxup_products_public_catalog(uuid) from public,anon;
grant execute on function public.frnxup_products_public_catalog(uuid) to anon,authenticated;

drop function if exists public.frnxup_products_prepare_checkout(uuid);
create or replace function public.frnxup_products_prepare_checkout(p_product_id uuid,p_discount_code text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user uuid:=auth.uid(); v_p public.frnxup_digital_products%rowtype; v_page public.frnxup_pages%rowtype;
 v_account public.frnxup_monetization_accounts%rowtype; v_settings public.frnxup_digital_product_settings%rowtype;
 v_rate public.frnxup_monetization_fx_rates%rowtype; v_amount bigint; v_existing public.frnxup_digital_product_purchases%rowtype; v_tx public.frnxup_payment_transactions%rowtype;
 v_discount public.frnxup_digital_product_discount_codes%rowtype; v_discount_cents bigint:=0; v_final_price bigint; v_code text:=upper(trim(coalesce(p_discount_code,'')));
begin
  if v_user is null then raise exception 'Sign in before purchasing this product'; end if;
  select * into v_p from public.frnxup_digital_products where id=p_product_id and status='published';
  if not found then raise exception 'This digital product is not available'; end if;
  if v_p.owner_user_id=v_user then raise exception 'You cannot purchase your own product'; end if;
  select * into v_page from public.frnxup_pages where id=v_p.page_id and status='active' and visibility_mode='public';
  if not found then raise exception 'This creator Page is not available'; end if;
  select * into v_settings from public.frnxup_digital_product_settings where id=true;
  if not coalesce(v_settings.sales_enabled,false) then raise exception 'Digital product sales are temporarily unavailable'; end if;
  select * into v_account from public.frnxup_monetization_accounts where page_id=v_p.page_id and owner_user_id=v_p.owner_user_id;
  if v_account.status is distinct from 'approved' or v_account.risk_status is distinct from 'clear' then raise exception 'This creator is not currently approved to sell digital products'; end if;
  if exists(select 1 from public.frnxup_monetization_risk_flags where page_id=v_p.page_id and status='active') then raise exception 'This creator Page is temporarily restricted from sales'; end if;
  if exists(select 1 from public.frnxup_digital_product_purchases where product_id=p_product_id and buyer_user_id=v_user and status='paid') then raise exception 'You already own this product'; end if;
  select * into v_rate from public.frnxup_monetization_fx_rates where target_currency_code='NGN' and status='active' and valid_from<=now() and expires_at>now() order by valid_from desc limit 1;
  if not found then raise exception 'A current USD to NGN exchange rate is required before product checkout'; end if;
  select * into v_existing from public.frnxup_digital_product_purchases where product_id=p_product_id and buyer_user_id=v_user and status='pending' order by created_at desc limit 1;
  if found then
    select * into v_tx from public.frnxup_payment_transactions where id=v_existing.transaction_id;
    if found and v_tx.status='pending' and v_tx.checkout_url is not null then
      return jsonb_build_object('ok',true,'existing_checkout_url',v_tx.checkout_url,'existing_reference',v_tx.merchant_reference,'existing_provider',v_tx.provider,'existing_method',v_tx.payment_method,
        'product_id',v_p.id,'product_title',v_p.title,'amount_minor',v_existing.gross_amount_minor,'currency_code','NGN','fx_units_per_usd',v_existing.fx_units_per_usd,'platform_fee_bps',v_existing.platform_fee_bps,'discount_code',v_existing.discount_code_snapshot,'discount_usd_cents',v_existing.discount_usd_cents);
    elsif found and v_tx.status='pending' and v_tx.created_at>=now()-interval '10 minutes' then
      raise exception 'A previous checkout is still being prepared. Try again shortly.';
    elsif found and v_tx.status in ('under_review','successful') then
      raise exception 'A previous payment is still being verified. Check your purchase library before trying again.';
    elsif found and v_tx.status='pending' then
      update public.frnxup_payment_transactions set status='failed',failure_reason='Checkout initialization expired before a provider URL was saved.',updated_at=now() where id=v_tx.id;
      update public.frnxup_digital_product_purchases set status='failed',updated_at=now() where id=v_existing.id;
    else
      update public.frnxup_digital_product_purchases set status='failed',updated_at=now() where id=v_existing.id;
    end if;
  end if;
  v_final_price:=v_p.price_usd_cents;
  if v_code<>'' then
    select * into v_discount from public.frnxup_digital_product_discount_codes d
      where d.page_id=v_p.page_id and d.code=v_code and d.active=true
        and (d.product_id is null or d.product_id=v_p.id) and d.starts_at<=now() and (d.expires_at is null or d.expires_at>now())
      for update;
    if not found then raise exception 'This discount code is invalid, expired or not applicable to this product'; end if;
    v_discount_cents:=case when v_discount.discount_type='percent' then round(v_p.price_usd_cents::numeric*v_discount.discount_value/100)::bigint else v_discount.discount_value end;
    v_discount_cents:=least(v_discount_cents,greatest(0,v_p.price_usd_cents-100));
    if v_discount_cents<=0 then raise exception 'This discount cannot be applied to the current product price'; end if;
    v_final_price:=v_p.price_usd_cents-v_discount_cents;
  end if;
  v_amount:=round(v_final_price::numeric*v_rate.units_per_usd)::bigint;
  if v_amount<=0 then raise exception 'The converted product price is invalid'; end if;
  return jsonb_build_object('ok',true,'product_id',v_p.id,'product_title',v_p.title,'page_id',v_p.page_id,'page_name',v_page.name,
    'creator_user_id',v_p.owner_user_id,'price_usd_cents',v_final_price,'original_price_usd_cents',v_p.price_usd_cents,'discount_usd_cents',v_discount_cents,
    'discount_code_id',case when v_code<>'' then v_discount.id else null end,'discount_code',case when v_code<>'' then v_discount.code else null end,
    'amount_minor',v_amount,'currency_code','NGN','fx_units_per_usd',v_rate.units_per_usd,'platform_fee_bps',coalesce(v_settings.platform_fee_bps,0));
end $$;
revoke all on function public.frnxup_products_prepare_checkout(uuid,text) from public,anon;
grant execute on function public.frnxup_products_prepare_checkout(uuid,text) to authenticated;

create or replace function public.frnxup_payment_confirm_digital_product(
  p_transaction_id uuid,p_provider_reference text,p_provider_status text default null
) returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_tx public.frnxup_payment_transactions%rowtype; v_p public.frnxup_digital_products%rowtype;
 v_purchase public.frnxup_digital_product_purchases%rowtype; v_fee bigint; v_net bigint; v_usd bigint; v_now timestamptz:=now();
begin
  select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id for update;
  if not found or v_tx.product_type<>'digital_product' or v_tx.digital_product_id is null then raise exception 'Digital product payment not found'; end if;
  if v_tx.status='successful' then return jsonb_build_object('ok',true,'already_processed',true); end if;
  if v_tx.status not in ('pending','under_review') then raise exception 'Digital product payment is not eligible for settlement'; end if;
  select * into v_p from public.frnxup_digital_products where id=v_tx.digital_product_id;
  if not found then raise exception 'Digital product record could not be found for the verified payment'; end if;
  select * into v_purchase from public.frnxup_digital_product_purchases where transaction_id=v_tx.id for update;
  if not found or v_purchase.buyer_user_id<>v_tx.user_id or v_purchase.product_id<>v_p.id then raise exception 'Purchase order does not match the payment transaction'; end if;
  if v_tx.currency_code<>'NGN' or v_purchase.currency_code<>'NGN' then raise exception 'Unsupported product settlement currency'; end if;
  v_fee:=round(v_purchase.gross_amount_minor::numeric*v_purchase.platform_fee_bps/10000)::bigint;
  v_net:=greatest(0,v_purchase.gross_amount_minor-v_fee);
  v_usd:=round(v_net::numeric/v_purchase.fx_units_per_usd)::bigint;
  if v_usd<=0 then raise exception 'Product proceeds are below the minimum USD ledger unit'; end if;
  update public.frnxup_digital_product_purchases set status='paid',creator_net_usd_cents=v_usd,paid_at=v_now,updated_at=v_now where id=v_purchase.id;
  if v_purchase.discount_code_id is not null then
    update public.frnxup_digital_product_discount_codes set redeemed_count=redeemed_count+1,updated_at=v_now where id=v_purchase.discount_code_id;
  end if;
  insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,qualified_views,qualified_ad_impressions,description,created_by,source_payment_transaction_id)
  values(v_p.page_id,v_p.owner_user_id,'earning',v_usd,v_usd,'USD',0,0,'Digital product sale: '||v_p.title||' (net USD converted from NGN using checkout FX snapshot)',null,v_tx.id)
  on conflict(source_payment_transaction_id) where source_payment_transaction_id is not null do nothing;
  update public.frnxup_payment_transactions set status='successful',provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=v_now,updated_at=v_now,failure_reason=null where id=v_tx.id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(null,'digital_product_payment_settled','digital_product_purchase',v_purchase.id,jsonb_build_object('transaction_id',v_tx.id,'product_id',v_p.id,'gross_ngn_minor',v_purchase.gross_amount_minor,'fee_ngn_minor',v_fee,'creator_net_usd_cents',v_usd,'fx_units_per_usd',v_purchase.fx_units_per_usd));
  return jsonb_build_object('ok',true,'purchase_id',v_purchase.id,'creator_net_usd_cents',v_usd);
end $$;
revoke all on function public.frnxup_payment_confirm_digital_product(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_digital_product(uuid,text,text) to service_role;

create or replace function public.frnxup_products_payment_status(p_reference text)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_tx public.frnxup_payment_transactions%rowtype;
begin
  select * into v_tx from public.frnxup_payment_transactions where merchant_reference=p_reference and user_id=auth.uid() and product_type='digital_product';
  if not found then raise exception 'Product payment reference not found'; end if;
  return jsonb_build_object('ok',true,'payment_status',v_tx.status,'message',case when v_tx.status='successful' then 'Payment verified. Your product is available in your purchase library.' when v_tx.status='failed' then 'Payment was not completed.' when v_tx.status='under_review' then 'Payment is awaiting Frnxup review.' else 'Waiting for provider confirmation.' end);
end $$;
revoke all on function public.frnxup_products_payment_status(text) from public,anon;
grant execute on function public.frnxup_products_payment_status(text) to authenticated;

create or replace function public.frnxup_products_member_library()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_rows jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in to view your purchases'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('purchase_id',x.id,'product_id',p.id,'title',p.title,'description',p.description,'product_kind',p.product_kind,
    'cover_image_url',p.cover_image_url,'creator_name',pg.name,'page_id',p.page_id,'paid_at',x.paid_at,'creator_net_usd_cents',x.creator_net_usd_cents,
    'has_download',p.asset_path is not null,'refund_window_open',x.paid_at>=now()-interval '7 days','dispute_window_open',x.paid_at>=now()-interval '30 days') order by x.paid_at desc),'[]'::jsonb)
  into v_rows from public.frnxup_digital_product_purchases x join public.frnxup_digital_products p on p.id=x.product_id
  join public.frnxup_pages pg on pg.id=p.page_id where x.buyer_user_id=auth.uid() and x.status='paid';
  return jsonb_build_object('ok',true,'purchases',v_rows);
end $$;
revoke all on function public.frnxup_products_member_library() from public,anon;
grant execute on function public.frnxup_products_member_library() to authenticated;

create or replace function public.frnxup_products_get_content(p_product_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_digital_products%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to access purchased content'; end if;
  select * into v_p from public.frnxup_digital_products where id=p_product_id;
  if not found then raise exception 'Product is unavailable'; end if;
  if v_p.owner_user_id<>auth.uid() and not exists(select 1 from public.frnxup_digital_product_purchases where product_id=p_product_id and buyer_user_id=auth.uid() and status='paid') then
    raise exception 'Purchase this product to access its content';
  end if;
  return jsonb_build_object('ok',true,'id',v_p.id,'title',v_p.title,'description',v_p.description,'product_kind',v_p.product_kind,'content_body',v_p.content_body,'has_download',v_p.asset_path is not null);
end $$;
revoke all on function public.frnxup_products_get_content(uuid) from public,anon;
grant execute on function public.frnxup_products_get_content(uuid) to authenticated;

create or replace function public.frnxup_products_request_refund(p_purchase_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_digital_product_purchases%rowtype; v_id uuid;
begin
  select * into v_p from public.frnxup_digital_product_purchases where id=p_purchase_id and buyer_user_id=auth.uid() and status='paid' for update;
  if not found then raise exception 'Paid purchase not found'; end if;
  if v_p.paid_at<now()-interval '7 days' then raise exception 'Refund requests must be submitted within seven days of purchase'; end if;
  insert into public.frnxup_digital_product_refund_requests(purchase_id,buyer_user_id,reason) values(p_purchase_id,auth.uid(),trim(p_reason)) returning id into v_id;
  return jsonb_build_object('ok',true,'request_id',v_id);
end $$;
revoke all on function public.frnxup_products_request_refund(uuid,text) from public,anon;
grant execute on function public.frnxup_products_request_refund(uuid,text) to authenticated;

create or replace function public.frnxup_products_request_dispute(p_purchase_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_p public.frnxup_digital_product_purchases%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to report a purchase problem'; end if;
  select * into v_p from public.frnxup_digital_product_purchases where id=p_purchase_id and buyer_user_id=auth.uid() and status='paid' for update;
  if not found then raise exception 'Paid purchase not found'; end if;
  if v_p.paid_at<now()-interval '30 days' then raise exception 'Purchase disputes must be submitted within 30 days'; end if;
  if char_length(trim(coalesce(p_reason,''))) not between 10 and 2000 then raise exception 'Explain the purchase problem in 10 to 2,000 characters'; end if;
  insert into public.frnxup_digital_product_disputes(purchase_id,buyer_user_id,reason)
  values(p_purchase_id,auth.uid(),trim(p_reason)) returning id into v_id;
  return jsonb_build_object('ok',true,'dispute_id',v_id);
end $$;
revoke all on function public.frnxup_products_request_dispute(uuid,text) from public,anon;
grant execute on function public.frnxup_products_request_dispute(uuid,text) to authenticated;

create or replace function public.frnxup_products_admin_overview()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  return jsonb_build_object('settings',(select to_jsonb(s) from public.frnxup_digital_product_settings s where id=true),
    'products',(select count(*) from public.frnxup_digital_products),'pending_review',(select count(*) from public.frnxup_digital_products where status='under_review'),
    'published',(select count(*) from public.frnxup_digital_products where status='published'),
    'sales',(select count(*) from public.frnxup_digital_product_purchases where status='paid'),
    'gross_ngn_minor',(select coalesce(sum(gross_amount_minor),0) from public.frnxup_digital_product_purchases where status in ('paid','refunded')),
    'refund_requests',(select count(*) from public.frnxup_digital_product_refund_requests where status in ('submitted','in_review','approved_for_manual_processing')),
    'open_disputes',(select count(*) from public.frnxup_digital_product_disputes where status in ('submitted','in_review','escalated')),
    'dispute_queue',(select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'purchase_id',d.purchase_id,'reason',d.reason,'status',d.status,'admin_note',d.admin_note,'created_at',d.created_at,'product_title',p.title,'buyer_user_id',d.buyer_user_id) order by d.created_at),'[]'::jsonb) from public.frnxup_digital_product_disputes d join public.frnxup_digital_product_purchases x on x.id=d.purchase_id join public.frnxup_digital_products p on p.id=x.product_id where d.status in ('submitted','in_review','escalated')),
    'queue',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'description',p.description,'product_kind',p.product_kind,'price_usd_cents',p.price_usd_cents,'status',p.status,'review_note',p.review_note,'owner_user_id',p.owner_user_id,'page_id',p.page_id,'page_name',pg.name,'created_at',p.created_at) order by p.created_at),'[]'::jsonb) from public.frnxup_digital_products p join public.frnxup_pages pg on pg.id=p.page_id where p.status in ('under_review','published','rejected')),
    'refund_queue',(select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'purchase_id',r.purchase_id,'reason',r.reason,'status',r.status,'admin_note',r.admin_note,'created_at',r.created_at,'product_title',p.title,'buyer_user_id',r.buyer_user_id) order by r.created_at),'[]'::jsonb) from public.frnxup_digital_product_refund_requests r join public.frnxup_digital_product_purchases x on x.id=r.purchase_id join public.frnxup_digital_products p on p.id=x.product_id where r.status in ('submitted','in_review','approved_for_manual_processing')));
end $$;
revoke all on function public.frnxup_products_admin_overview() from public,anon;
grant execute on function public.frnxup_products_admin_overview() to authenticated;

create or replace function public.frnxup_products_admin_review(p_product_id uuid,p_status text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_status not in ('published','rejected','under_review') then raise exception 'Unsupported moderation decision'; end if;
  update public.frnxup_digital_products set status=p_status,review_note=nullif(trim(coalesce(p_note,'')),''),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_product_id;
  if not found then raise exception 'Product not found'; end if;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'digital_product_reviewed','digital_product',p_product_id,jsonb_build_object('status',p_status,'note',left(coalesce(p_note,''),1000)));
  return jsonb_build_object('ok',true,'status',p_status);
end $$;
revoke all on function public.frnxup_products_admin_review(uuid,text,text) from public,anon;
grant execute on function public.frnxup_products_admin_review(uuid,text,text) to authenticated;

create or replace function public.frnxup_products_admin_review_refund(p_request_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_r public.frnxup_digital_product_refund_requests%rowtype; v_x public.frnxup_digital_product_purchases%rowtype; v_p public.frnxup_digital_products%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select * into v_r from public.frnxup_digital_product_refund_requests where id=p_request_id for update;
  if not found then raise exception 'Refund request not found'; end if;
  if p_action not in ('in_review','approved_for_manual_processing','rejected','completed') then raise exception 'Unsupported refund action'; end if;
  if v_r.status in ('completed','rejected') then raise exception 'This refund case is already closed and cannot be changed'; end if;
  if v_r.status='submitted' and p_action not in ('in_review','approved_for_manual_processing','rejected') then raise exception 'Review or approve this refund before completing it'; end if;
  if v_r.status='in_review' and p_action not in ('in_review','approved_for_manual_processing','rejected') then raise exception 'Approve this refund for manual processing before completing it'; end if;
  if v_r.status='approved_for_manual_processing' and p_action not in ('approved_for_manual_processing','completed') then raise exception 'An approved refund may only be completed after provider processing'; end if;
  if p_action='completed' then
    if v_r.status<>'approved_for_manual_processing' then raise exception 'Approve the refund for manual processing before marking it completed'; end if;
    select * into v_x from public.frnxup_digital_product_purchases where id=v_r.purchase_id for update;
    if not found or v_x.status<>'paid' then raise exception 'The purchase is not in a refundable paid state'; end if;
    select * into v_p from public.frnxup_digital_products where id=v_x.product_id;
    update public.frnxup_digital_product_purchases set status='refunded',refunded_at=now(),updated_at=now() where id=v_x.id and status='paid';
    if not found then raise exception 'The purchase was already refunded or changed'; end if;
    if v_x.discount_code_id is not null then
      update public.frnxup_digital_product_discount_codes set redeemed_count=greatest(0,redeemed_count-1),updated_at=now() where id=v_x.discount_code_id;
    end if;
    insert into public.frnxup_monetization_earnings_ledger(page_id,owner_user_id,entry_type,amount_kobo,amount_usd_cents,currency_code,qualified_views,qualified_ad_impressions,description,created_by,source_refund_request_id)
    values(v_p.page_id,v_p.owner_user_id,'reversal',-greatest(1,coalesce(v_x.creator_net_usd_cents,0)),-greatest(1,coalesce(v_x.creator_net_usd_cents,0)),'USD',0,0,'Refund reversal for digital product: '||v_p.title,auth.uid(),v_r.id)
    on conflict(source_refund_request_id) where source_refund_request_id is not null do nothing;
  end if;
  update public.frnxup_digital_product_refund_requests set status=p_action,admin_note=nullif(trim(coalesce(p_note,'')),''),reviewed_by=auth.uid(),reviewed_at=now(),completed_at=case when p_action='completed' then now() else completed_at end where id=p_request_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'digital_product_refund_reviewed','digital_product_refund',p_request_id,jsonb_build_object('action',p_action,'note',left(coalesce(p_note,''),1000)));
  return jsonb_build_object('ok',true,'status',p_action,'manual_gateway_action_required',p_action='approved_for_manual_processing');
end $$;
revoke all on function public.frnxup_products_admin_review_refund(uuid,text,text) from public,anon;
grant execute on function public.frnxup_products_admin_review_refund(uuid,text,text) to authenticated;

create or replace function public.frnxup_products_admin_review_dispute(p_dispute_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_d public.frnxup_digital_product_disputes%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select * into v_d from public.frnxup_digital_product_disputes where id=p_dispute_id for update;
  if not found then raise exception 'Purchase dispute not found'; end if;
  if v_d.status in ('resolved','closed') then raise exception 'This dispute is already closed'; end if;
  if p_action not in ('in_review','escalated','resolved','closed') then raise exception 'Unsupported dispute action'; end if;
  update public.frnxup_digital_product_disputes set status=p_action,admin_note=nullif(trim(coalesce(p_note,'')),''),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where id=p_dispute_id;
  insert into public.frnxup_monetization_audit_log(actor_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'digital_product_dispute_reviewed','digital_product_dispute',p_dispute_id,jsonb_build_object('action',p_action,'note',left(coalesce(p_note,''),1000)));
  return jsonb_build_object('ok',true,'status',p_action,'refund_is_separate',true);
end $$;
revoke all on function public.frnxup_products_admin_review_dispute(uuid,text,text) from public,anon;
grant execute on function public.frnxup_products_admin_review_dispute(uuid,text,text) to authenticated;

create or replace function public.frnxup_payment_admin_list_banks()
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  return jsonb_build_object('banks',(select coalesce(jsonb_agg(to_jsonb(b) order by b.country_code,b.priority,b.bank_name),'[]'::jsonb) from public.frnxup_payment_bank_directory b));
end $$;
revoke all on function public.frnxup_payment_admin_list_banks() from public,anon;
grant execute on function public.frnxup_payment_admin_list_banks() to authenticated;

create or replace function public.frnxup_payment_admin_upsert_bank(p_country_code text,p_bank_code text,p_bank_name text,p_enabled boolean default true,p_priority integer default 100)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if upper(trim(p_country_code)) !~ '^[A-Z]{2}$' then raise exception 'Enter a two-letter ISO country code'; end if;
  if p_priority not between 1 and 1000 then raise exception 'Bank priority must be between 1 and 1000'; end if;
  insert into public.frnxup_payment_bank_directory(country_code,bank_code,bank_name,enabled,priority,created_by)
  values(upper(trim(p_country_code)),upper(trim(p_bank_code)),trim(p_bank_name),coalesce(p_enabled,true),p_priority,auth.uid())
  on conflict(country_code,bank_code) do update set bank_name=excluded.bank_name,enabled=excluded.enabled,priority=excluded.priority,updated_at=now()
  returning id into v_id;
  return jsonb_build_object('ok',true,'id',v_id);
end $$;
revoke all on function public.frnxup_payment_admin_upsert_bank(text,text,text,boolean,integer) from public,anon;
grant execute on function public.frnxup_payment_admin_upsert_bank(text,text,text,boolean,integer) to authenticated;

create or replace function public.frnxup_payment_admin_delete_bank(p_id uuid)
returns jsonb language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  delete from public.frnxup_payment_bank_directory where id=p_id;
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.frnxup_payment_admin_delete_bank(uuid) from public,anon;
grant execute on function public.frnxup_payment_admin_delete_bank(uuid) to authenticated;

commit;

notify pgrst,'reload schema';
