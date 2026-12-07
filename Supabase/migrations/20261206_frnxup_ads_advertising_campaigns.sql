-- FRNXUP ADS: advertiser accounts, campaigns, billing ledger, delivery and reporting.
-- Apply after the existing Frnxup migrations. No creator payouts are enabled by this migration.
create extension if not exists pgcrypto;

create table if not exists public.ad_business_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  business_name text not null check (char_length(business_name) between 2 and 120),
  business_type text not null default 'other',
  website_url text,
  contact_email text,
  contact_phone text,
  address text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
  verification_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_user_id)
);
create index if not exists ad_business_accounts_status_idx on public.ad_business_accounts(verification_status);

create table if not exists public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.ad_business_accounts(id) on delete restrict,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  campaign_name text not null check (char_length(campaign_name) between 3 and 120),
  objective text not null default 'awareness' check (objective in ('awareness','traffic','engagement','leads')),
  ad_format text not null default 'feed_image' check (ad_format in ('feed_text','feed_image','feed_video','creator_sponsored')),
  destination_url text,
  target_country text not null default 'Nigeria',
  target_state text,
  target_category text,
  daily_budget_kobo bigint not null default 0 check (daily_budget_kobo >= 0),
  total_budget_kobo bigint not null check (total_budget_kobo >= 100000),
  starts_at timestamptz,
  ends_at timestamptz,
  status text not null default 'draft' check (status in ('draft','pending_payment','pending_review','approved','active','paused','completed','rejected','cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ad_campaign_dates_check check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index if not exists ad_campaigns_owner_idx on public.ad_campaigns(owner_user_id,created_at desc);
create index if not exists ad_campaigns_status_idx on public.ad_campaigns(status,starts_at,ends_at);

create table if not exists public.ad_creatives (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  headline text not null check (char_length(headline) between 2 and 100),
  body text not null default '' check (char_length(body) <= 500),
  media_path text,
  media_type text not null default 'image' check (media_type in ('image','video')),
  call_to_action text not null default 'Learn more' check (call_to_action in ('Learn more','Shop now','Sign up','Contact us','Visit website')),
  destination_url text,
  review_status text not null default 'pending' check (review_status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists ad_creatives_campaign_idx on public.ad_creatives(campaign_id);

create table if not exists public.ad_campaign_payments (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete restrict,
  business_id uuid not null references public.ad_business_accounts(id) on delete restrict,
  payer_user_id uuid not null references public.profiles(id) on delete restrict,
  amount_kobo bigint not null check (amount_kobo > 0),
  payment_method text not null default 'bank_transfer' check (payment_method in ('bank_transfer','paystack','flutterwave','admin_adjustment')),
  payment_reference text,
  payer_note text check (payer_note is null or char_length(payer_note)<=500),
  proof_path text,
  status text not null default 'submitted' check (status in ('submitted','under_review','confirmed','rejected','refunded')),
  gateway_reference text unique,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  admin_note text,
  created_at timestamptz not null default now()
);
create index if not exists ad_campaign_payments_campaign_idx on public.ad_campaign_payments(campaign_id,created_at desc);
create unique index if not exists ad_campaign_payments_one_open_idx on public.ad_campaign_payments(campaign_id) where status in ('submitted','under_review');

create table if not exists public.ad_budget_ledger (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.ad_business_accounts(id) on delete restrict,
  campaign_id uuid references public.ad_campaigns(id) on delete restrict,
  payment_id uuid references public.ad_campaign_payments(id) on delete restrict,
  entry_type text not null check (entry_type in ('funding','spend','refund','adjustment')),
  amount_kobo bigint not null check (amount_kobo <> 0),
  description text not null,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists ad_budget_ledger_business_idx on public.ad_budget_ledger(business_id,created_at desc);

create table if not exists public.ad_impressions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  creative_id uuid not null references public.ad_creatives(id) on delete cascade,
  viewer_user_id uuid references public.profiles(id) on delete set null,
  impression_day date not null default current_date,
  created_at timestamptz not null default now()
);
create unique index if not exists ad_impressions_daily_dedupe_idx on public.ad_impressions(campaign_id,creative_id,viewer_user_id,impression_day) where viewer_user_id is not null;
create index if not exists ad_impressions_campaign_idx on public.ad_impressions(campaign_id,created_at desc);

create table if not exists public.ad_clicks (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  creative_id uuid not null references public.ad_creatives(id) on delete cascade,
  viewer_user_id uuid references public.profiles(id) on delete set null,
  click_day date not null default current_date,
  created_at timestamptz not null default now()
);
create unique index if not exists ad_clicks_daily_dedupe_idx on public.ad_clicks(campaign_id,creative_id,viewer_user_id,click_day) where viewer_user_id is not null;

create table if not exists public.ad_admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ad_platform_settings (
  id boolean primary key default true check (id),
  payment_instructions text not null default 'Contact Frnxup support for current advertising payment instructions.',
  minimum_campaign_kobo bigint not null default 100000 check (minimum_campaign_kobo >= 0),
  ads_enabled boolean not null default true,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
insert into public.ad_platform_settings(id) values(true) on conflict(id) do nothing;

create unique index if not exists ad_budget_ledger_payment_funding_unique
  on public.ad_budget_ledger(payment_id) where payment_id is not null and entry_type='funding';

create or replace function public.frnxup_ads_submit_campaign(p_campaign_id uuid)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_campaign public.ad_campaigns%rowtype;
begin
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id and owner_user_id=auth.uid() for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status not in ('draft','rejected') then raise exception 'Campaign cannot be submitted from its current status'; end if;
  if not exists(select 1 from public.ad_business_accounts where id=v_campaign.business_id and owner_user_id=auth.uid() and verification_status='verified') then
    raise exception 'Your business must be verified before submitting a campaign';
  end if;
  if v_campaign.total_budget_kobo < (select minimum_campaign_kobo from public.ad_platform_settings where id=true) then
    raise exception 'Campaign budget is below the current Frnxup minimum';
  end if;
  if not exists(select 1 from public.ad_creatives where campaign_id=p_campaign_id) then raise exception 'Add at least one advertisement creative first'; end if;
  update public.ad_campaigns set status='pending_payment',updated_at=now() where id=p_campaign_id;
  return jsonb_build_object('ok',true,'status','pending_payment');
end $$;
revoke all on function public.frnxup_ads_submit_campaign(uuid) from public, anon;
grant execute on function public.frnxup_ads_submit_campaign(uuid) to authenticated;

-- RLS
alter table public.ad_business_accounts enable row level security;
alter table public.ad_campaigns enable row level security;
alter table public.ad_creatives enable row level security;
alter table public.ad_campaign_payments enable row level security;
alter table public.ad_budget_ledger enable row level security;
alter table public.ad_impressions enable row level security;
alter table public.ad_clicks enable row level security;
alter table public.ad_admin_logs enable row level security;
alter table public.ad_platform_settings enable row level security;

drop policy if exists ad_business_select_owner_admin on public.ad_business_accounts;
create policy ad_business_select_owner_admin on public.ad_business_accounts for select to authenticated using (owner_user_id=auth.uid() or public.is_admin());
drop policy if exists ad_business_insert_owner on public.ad_business_accounts;
create policy ad_business_insert_owner on public.ad_business_accounts for insert to authenticated with check (owner_user_id=auth.uid() and public.user_is_active());
drop policy if exists ad_business_update_owner_pending on public.ad_business_accounts;
create policy ad_business_update_owner_pending on public.ad_business_accounts for update to authenticated using (owner_user_id=auth.uid() and verification_status in ('pending','rejected')) with check (owner_user_id=auth.uid() and verification_status in ('pending','rejected'));
drop policy if exists ad_business_admin_all on public.ad_business_accounts;
create policy ad_business_admin_all on public.ad_business_accounts for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ad_campaign_select_owner_admin on public.ad_campaigns;
create policy ad_campaign_select_owner_admin on public.ad_campaigns for select to authenticated using (owner_user_id=auth.uid() or public.is_admin());
drop policy if exists ad_campaign_insert_owner_draft on public.ad_campaigns;
create policy ad_campaign_insert_owner_draft on public.ad_campaigns for insert to authenticated with check (owner_user_id=auth.uid() and status='draft' and exists(select 1 from public.ad_business_accounts b where b.id=business_id and b.owner_user_id=auth.uid() and b.verification_status in ('pending','verified','rejected')));
drop policy if exists ad_campaign_delete_owner_draft on public.ad_campaigns;
create policy ad_campaign_delete_owner_draft on public.ad_campaigns for delete to authenticated using (owner_user_id=auth.uid() and status='draft');
drop policy if exists ad_campaign_update_owner_draft on public.ad_campaigns;
create policy ad_campaign_update_owner_draft on public.ad_campaigns for update to authenticated using (owner_user_id=auth.uid() and status='draft') with check (owner_user_id=auth.uid() and status='draft' and exists(select 1 from public.ad_business_accounts b where b.id=business_id and b.owner_user_id=auth.uid()));
drop policy if exists ad_campaign_admin_all on public.ad_campaigns;
create policy ad_campaign_admin_all on public.ad_campaigns for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ad_creative_select_owner_admin on public.ad_creatives;
create policy ad_creative_select_owner_admin on public.ad_creatives for select to authenticated using (exists(select 1 from public.ad_campaigns c where c.id=campaign_id and (c.owner_user_id=auth.uid() or public.is_admin())));
drop policy if exists ad_creative_insert_owner_draft on public.ad_creatives;
create policy ad_creative_insert_owner_draft on public.ad_creatives for insert to authenticated with check (exists(select 1 from public.ad_campaigns c where c.id=campaign_id and c.owner_user_id=auth.uid() and c.status='draft'));
drop policy if exists ad_creative_admin_all on public.ad_creatives;
create policy ad_creative_admin_all on public.ad_creatives for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ad_payment_select_owner_admin on public.ad_campaign_payments;
create policy ad_payment_select_owner_admin on public.ad_campaign_payments for select to authenticated using (payer_user_id=auth.uid() or public.is_admin());
drop policy if exists ad_payment_insert_owner on public.ad_campaign_payments;
create policy ad_payment_insert_owner on public.ad_campaign_payments for insert to authenticated with check (payer_user_id=auth.uid() and exists(select 1 from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id where c.id=campaign_id and c.owner_user_id=auth.uid() and b.owner_user_id=auth.uid()) and status='submitted' and exists(select 1 from public.ad_campaigns c where c.id=campaign_id and c.status='pending_payment' and amount_kobo>=c.total_budget_kobo));
drop policy if exists ad_payment_admin_update on public.ad_campaign_payments;
create policy ad_payment_admin_update on public.ad_campaign_payments for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ad_ledger_select_owner_admin on public.ad_budget_ledger;
create policy ad_ledger_select_owner_admin on public.ad_budget_ledger for select to authenticated using (exists(select 1 from public.ad_business_accounts b where b.id=business_id and b.owner_user_id=auth.uid()) or public.is_admin());
drop policy if exists ad_ledger_admin_insert on public.ad_budget_ledger;
create policy ad_ledger_admin_insert on public.ad_budget_ledger for insert to authenticated with check (public.is_admin());

drop policy if exists ad_impressions_admin_select on public.ad_impressions;
create policy ad_impressions_admin_select on public.ad_impressions for select to authenticated using (public.is_admin());
drop policy if exists ad_clicks_admin_select on public.ad_clicks;
create policy ad_clicks_admin_select on public.ad_clicks for select to authenticated using (public.is_admin());
drop policy if exists ad_logs_admin_select on public.ad_admin_logs;
create policy ad_logs_admin_select on public.ad_admin_logs for select to authenticated using (public.is_admin());
drop policy if exists ad_settings_read_authenticated on public.ad_platform_settings;
create policy ad_settings_read_authenticated on public.ad_platform_settings for select to authenticated using (true);
drop policy if exists ad_settings_admin_update on public.ad_platform_settings;
create policy ad_settings_admin_update on public.ad_platform_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Only approved, funded campaigns with an approved creative can be delivered.
create or replace function public.frnxup_ads_get_feed(p_limit integer default 2)
returns table(campaign_id uuid, creative_id uuid, business_name text, headline text, body text, media_path text, media_type text, call_to_action text, destination_url text)
language sql stable security definer set search_path=public
as $$
  select c.id, cr.id, b.business_name, cr.headline, cr.body, cr.media_path, cr.media_type, cr.call_to_action,
         coalesce(cr.destination_url,c.destination_url)
  from public.ad_campaigns c
  join public.ad_business_accounts b on b.id=c.business_id
  join public.ad_creatives cr on cr.campaign_id=c.id and cr.review_status='approved'
  where c.status='active' and b.verification_status='verified'
    and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
    and (c.starts_at is null or c.starts_at<=now()) and (c.ends_at is null or c.ends_at>now())
    and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding' group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
    and not exists(select 1 from public.ad_impressions seen where seen.campaign_id=c.id and seen.viewer_user_id=auth.uid() and seen.impression_day=current_date)
    -- Respect only profile location/interests that the member has explicitly made public.
    and (c.target_country is null or lower(c.target_country) in ('all','global') or
      not exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public' and pl.country is not null) or
      exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public'
        and lower(pl.country)=lower(c.target_country) and (c.target_state is null or lower(pl.state)=lower(c.target_state))))
    and (c.target_category is null or c.target_category='' or
      not exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public' and cardinality(pd.interests)>0) or
      exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public'
        and exists(select 1 from unnest(pd.interests) interest where lower(interest) like '%'||lower(c.target_category)||'%')))
  order by c.created_at desc
  limit greatest(1,least(coalesce(p_limit,2),5));
$$;
revoke all on function public.frnxup_ads_get_feed(integer) from public, anon;
grant execute on function public.frnxup_ads_get_feed(integer) to authenticated;

create or replace function public.frnxup_ads_record_impression(p_campaign_id uuid,p_creative_id uuid)
returns boolean language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null then return false; end if;
  if not exists(select 1 from public.ad_campaigns c join public.ad_creatives cr on cr.campaign_id=c.id where c.id=p_campaign_id and cr.id=p_creative_id and c.status='active' and cr.review_status='approved') then return false; end if;
  insert into public.ad_impressions(campaign_id,creative_id,viewer_user_id)
  values(p_campaign_id,p_creative_id,auth.uid()) on conflict do nothing;
  return true;
end $$;
revoke all on function public.frnxup_ads_record_impression(uuid,uuid) from public, anon;
grant execute on function public.frnxup_ads_record_impression(uuid,uuid) to authenticated;

create or replace function public.frnxup_ads_record_click(p_campaign_id uuid,p_creative_id uuid)
returns boolean language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null then return false; end if;
  if not exists(select 1 from public.ad_campaigns c join public.ad_creatives cr on cr.campaign_id=c.id where c.id=p_campaign_id and cr.id=p_creative_id and c.status='active' and cr.review_status='approved') then return false; end if;
  insert into public.ad_clicks(campaign_id,creative_id,viewer_user_id)
  values(p_campaign_id,p_creative_id,auth.uid()) on conflict do nothing;
  return true;
end $$;
revoke all on function public.frnxup_ads_record_click(uuid,uuid) from public, anon;
grant execute on function public.frnxup_ads_record_click(uuid,uuid) to authenticated;

create or replace function public.frnxup_ads_admin_review(p_entity text,p_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_status text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_entity='business' then
    v_status := case p_action when 'approve' then 'verified' when 'reject' then 'rejected' when 'suspend' then 'suspended' else null end;
    if v_status is null then raise exception 'Invalid business action'; end if;
    update public.ad_business_accounts set verification_status=v_status,verification_notes=p_note,updated_at=now() where id=p_id;
  elsif p_entity='campaign' then
    v_status := case p_action when 'approve' then 'approved' when 'activate' then 'active' when 'pause' then 'paused' when 'reject' then 'rejected' when 'complete' then 'completed' else null end;
    if v_status is null then raise exception 'Invalid campaign action'; end if;
    if p_action in ('approve','activate') and not exists(select 1 from public.ad_campaigns c where c.id=p_id and exists(select 1 from public.ad_creatives cr where cr.campaign_id=c.id and cr.review_status='approved') and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding' group by l.campaign_id having sum(l.amount_kobo)>= (select total_budget_kobo from public.ad_campaigns where id=p_id))) then
      raise exception 'Campaign needs an approved creative and fully confirmed funding before activation';
    end if;
    update public.ad_campaigns set status=v_status,admin_notes=p_note,updated_at=now() where id=p_id;
  elsif p_entity='creative' then
    v_status := case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid creative action'; end if;
    update public.ad_creatives set review_status=v_status where id=p_id;
  elsif p_entity='payment' then
    v_status := case p_action when 'confirm' then 'confirmed' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid payment action'; end if;
    update public.ad_campaign_payments set status=v_status,reviewed_by=auth.uid(),reviewed_at=now(),admin_note=p_note where id=p_id;
    if p_action='confirm' then
      insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,description,created_by)
      select business_id,campaign_id,id,'funding',amount_kobo,'Confirmed advertiser campaign funding',auth.uid()
      from public.ad_campaign_payments where id=p_id
      on conflict do nothing;
      update public.ad_campaigns set status='pending_review',updated_at=now() where id=(select campaign_id from public.ad_campaign_payments where id=p_id) and status in ('draft','pending_payment');
    end if;
  else raise exception 'Unsupported entity'; end if;
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),p_action,p_entity,p_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end $$;
revoke all on function public.frnxup_ads_admin_review(text,uuid,text,text) from public, anon;
grant execute on function public.frnxup_ads_admin_review(text,uuid,text,text) to authenticated;

create or replace function public.frnxup_ads_business_summary()
returns jsonb language plpgsql stable security definer set search_path=public
as $$
declare v_business public.ad_business_accounts%rowtype; v_campaigns integer; v_spend bigint; v_impressions bigint; v_clicks bigint;
begin
  select * into v_business from public.ad_business_accounts where owner_user_id=auth.uid();
  if not found then return jsonb_build_object('has_business',false); end if;
  select count(*) into v_campaigns from public.ad_campaigns where business_id=v_business.id;
  select coalesce(sum(case when entry_type='spend' then -amount_kobo else 0 end),0) into v_spend from public.ad_budget_ledger where business_id=v_business.id;
  select count(*) into v_impressions from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_clicks from public.ad_clicks i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  return jsonb_build_object('has_business',true,'business',to_jsonb(v_business),'campaign_count',v_campaigns,'spend_kobo',v_spend,'impressions',v_impressions,'clicks',v_clicks);
end $$;
revoke all on function public.frnxup_ads_business_summary() from public, anon;
grant execute on function public.frnxup_ads_business_summary() to authenticated;

create or replace function public.frnxup_ads_admin_summary()
returns jsonb language plpgsql stable security definer set search_path=public
as $$
begin
 if not public.is_admin() then raise exception 'Administrator permission required'; end if;
 return jsonb_build_object(
  'businesses',(select count(*) from public.ad_business_accounts),
  'pending_businesses',(select count(*) from public.ad_business_accounts where verification_status='pending'),
  'campaigns',(select count(*) from public.ad_campaigns),
  'pending_campaigns',(select count(*) from public.ad_campaigns where status in ('pending_review','pending_payment')),
  'payments_pending',(select count(*) from public.ad_campaign_payments where status in ('submitted','under_review')),
  'confirmed_funding_kobo',(select coalesce(sum(amount_kobo),0) from public.ad_budget_ledger where entry_type='funding'),
  'impressions',(select count(*) from public.ad_impressions),
  'clicks',(select count(*) from public.ad_clicks)
 );
end $$;
revoke all on function public.frnxup_ads_admin_summary() from public, anon;
grant execute on function public.frnxup_ads_admin_summary() to authenticated;


create or replace function public.frnxup_ads_log_settings_change()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(coalesce(new.updated_by,auth.uid()),'update','platform_settings',null,
    jsonb_build_object('minimum_campaign_kobo',new.minimum_campaign_kobo,'ads_enabled',new.ads_enabled));
  return new;
end $$;
drop trigger if exists frnxup_ads_settings_audit on public.ad_platform_settings;
create trigger frnxup_ads_settings_audit after update on public.ad_platform_settings
for each row execute function public.frnxup_ads_log_settings_change();

-- Public creative reads are intentionally limited to the feed RPC; raw tables remain owner/admin-only.

-- Explicit PostgREST table privileges are required in addition to the RLS policies.
-- RLS controls which rows each signed-in member can access; GRANT controls which
-- operations the authenticated role may attempt in the first place.
grant usage on schema public to authenticated;
grant select, insert, update on public.ad_business_accounts to authenticated;
grant select, insert, update, delete on public.ad_campaigns to authenticated;
grant select, insert, update on public.ad_creatives to authenticated;
grant select, insert on public.ad_campaign_payments to authenticated;
grant select on public.ad_budget_ledger, public.ad_impressions, public.ad_clicks, public.ad_admin_logs to authenticated;
grant select, update on public.ad_platform_settings to authenticated;
