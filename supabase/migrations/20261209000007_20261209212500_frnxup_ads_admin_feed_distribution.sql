-- FRNXUP ADS: administrator-controlled sponsored feed placement.
-- Payment confirmation continues to move fully funded campaigns to pending_review.
-- No campaign is delivered until an administrator approves its destination and dates.

alter table public.ad_campaigns
  add column if not exists delivery_destinations text[] not null default '{}'::text[],
  add column if not exists approved_by uuid references public.profiles(id),
  add column if not exists approved_at timestamptz;

alter table public.ad_campaigns
  drop constraint if exists ad_campaigns_delivery_destinations_check;
alter table public.ad_campaigns
  add constraint ad_campaigns_delivery_destinations_check
  check (
    cardinality(delivery_destinations) <= 2
    and delivery_destinations <@ array['general_live','creator_feeds']::text[]
  );

create index if not exists ad_campaigns_delivery_destinations_gin_idx
  on public.ad_campaigns using gin(delivery_destinations);

-- Preserve the delivery behavior of campaigns that were already live before
-- this migration. Newly approved campaigns remain empty until an admin chooses.
update public.ad_campaigns
set delivery_destinations = array['general_live']::text[]
where status in ('approved','active')
  and cardinality(delivery_destinations) = 0;

-- Store a separate impression/click per destination. This allows a campaign
-- approved for BOTH feeds to be eligible in both feeds on the same day.
alter table public.ad_impressions
  add column if not exists feed_destination text not null default 'general_live';
alter table public.ad_clicks
  add column if not exists feed_destination text not null default 'general_live';

alter table public.ad_impressions
  drop constraint if exists ad_impressions_feed_destination_check;
alter table public.ad_impressions
  add constraint ad_impressions_feed_destination_check
  check (feed_destination in ('general_live','creator_feeds'));
alter table public.ad_clicks
  drop constraint if exists ad_clicks_feed_destination_check;
alter table public.ad_clicks
  add constraint ad_clicks_feed_destination_check
  check (feed_destination in ('general_live','creator_feeds'));

drop index if exists public.ad_impressions_daily_dedupe_idx;
create unique index ad_impressions_daily_dedupe_idx
  on public.ad_impressions(campaign_id,creative_id,viewer_user_id,impression_day,feed_destination)
  where viewer_user_id is not null;
drop index if exists public.ad_clicks_daily_dedupe_idx;
create unique index ad_clicks_daily_dedupe_idx
  on public.ad_clicks(campaign_id,creative_id,viewer_user_id,click_day,feed_destination)
  where viewer_user_id is not null;

-- The one-step approval path requires confirmed funding, a verified business,
-- at least one approved creative, a destination, and a valid scheduled window.
create or replace function public.frnxup_ads_admin_approve_campaign(
  p_campaign_id uuid,
  p_destination text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  v_campaign public.ad_campaigns%rowtype;
  v_funded_kobo bigint;
  v_destinations text[];
begin
  if not public.is_admin() then
    raise exception 'Administrator permission required';
  end if;

  if p_destination is null or p_destination not in ('general_live','creator_feeds','both') then
    raise exception 'Choose General Live Feed, Creator Feeds, or Both';
  end if;
  if p_starts_at is null or p_ends_at is null or p_ends_at <= p_starts_at then
    raise exception 'Choose valid campaign start and end dates';
  end if;
  if p_ends_at <= now() then
    raise exception 'The campaign end date must be in the future';
  end if;

  select c.* into v_campaign
  from public.ad_campaigns c
  where c.id=p_campaign_id
  for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status not in ('pending_review','approved') then
    raise exception 'Only a payment-confirmed campaign awaiting review can be approved';
  end if;

  if not exists(
    select 1 from public.ad_business_accounts b
    where b.id=v_campaign.business_id
      and b.closed_at is null
      and b.verification_status='verified'
  ) then
    raise exception 'The advertiser business must be verified and open';
  end if;

  select coalesce(sum(l.amount_kobo),0) into v_funded_kobo
  from public.ad_budget_ledger l
  where l.campaign_id=p_campaign_id and l.entry_type='funding';
  if v_funded_kobo < v_campaign.total_budget_kobo then
    raise exception 'Campaign must be fully funded before approval';
  end if;
  if not exists(
    select 1 from public.ad_creatives cr
    where cr.campaign_id=p_campaign_id and cr.review_status='approved'
  ) then
    raise exception 'Approve at least one campaign creative before approving delivery';
  end if;

  v_destinations := case p_destination
    when 'general_live' then array['general_live']::text[]
    when 'creator_feeds' then array['creator_feeds']::text[]
    else array['general_live','creator_feeds']::text[]
  end;

  update public.ad_campaigns
  set status='approved',
      delivery_destinations=v_destinations,
      starts_at=p_starts_at,
      ends_at=p_ends_at,
      approved_by=auth.uid(),
      approved_at=now(),
      admin_notes=coalesce(nullif(left(coalesce(p_note,''),1000),''),admin_notes),
      updated_at=now()
  where id=p_campaign_id;

  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(
    auth.uid(),'approve_and_distribute','campaign',p_campaign_id,
    jsonb_build_object(
      'destination',p_destination,
      'delivery_destinations',v_destinations,
      'starts_at',p_starts_at,
      'ends_at',p_ends_at,
      'note',left(coalesce(p_note,''),1000)
    )
  );

  return jsonb_build_object(
    'ok',true,
    'status','approved',
    'destination',p_destination,
    'delivery_destinations',v_destinations,
    'starts_at',p_starts_at,
    'ends_at',p_ends_at
  );
end;
$$;
revoke all on function public.frnxup_ads_admin_approve_campaign(uuid,text,timestamptz,timestamptz,text) from public,anon;
grant execute on function public.frnxup_ads_admin_approve_campaign(uuid,text,timestamptz,timestamptz,text) to authenticated;

-- Keep the old general review RPC from bypassing the new destination selection.
create or replace function public.frnxup_ads_admin_review(p_entity text,p_id uuid,p_action text,p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare v_status text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_entity='business' then
    v_status := case p_action when 'approve' then 'verified' when 'reject' then 'rejected' when 'suspend' then 'suspended' else null end;
    if v_status is null then raise exception 'Invalid business action'; end if;
    update public.ad_business_accounts
      set verification_status=v_status,verification_notes=p_note,updated_at=now()
      where id=p_id and closed_at is null;
  elsif p_entity='campaign' then
    if p_action='approve' then
      raise exception 'Use the campaign distribution approval controls to select a feed and campaign dates';
    end if;
    v_status := case p_action when 'activate' then 'active' when 'pause' then 'paused' when 'reject' then 'rejected' when 'complete' then 'completed' else null end;
    if v_status is null then raise exception 'Invalid campaign action'; end if;
    if p_action='activate' and not exists(
      select 1 from public.ad_campaigns c
      join public.ad_business_accounts b on b.id=c.business_id
      where c.id=p_id and c.status in ('approved','paused')
        and cardinality(c.delivery_destinations)>0
        and b.closed_at is null and b.verification_status='verified'
    ) then raise exception 'Campaign must be destination-approved and belong to an open verified business'; end if;
    if p_action in ('activate','complete') and not exists(
      select 1 from public.ad_campaigns c
      where c.id=p_id
        and exists(select 1 from public.ad_creatives cr where cr.campaign_id=c.id and cr.review_status='approved')
        and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
          group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
    ) then raise exception 'Campaign needs an approved creative and fully confirmed funding'; end if;
    update public.ad_campaigns set status=v_status,admin_notes=p_note,updated_at=now() where id=p_id;
  elsif p_entity='creative' then
    v_status := case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid creative action'; end if;
    update public.ad_creatives set review_status=v_status,review_notes=p_note where id=p_id;
  elsif p_entity='payment' then
    v_status := case p_action when 'confirm' then 'confirmed' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid payment action'; end if;
    update public.ad_campaign_payments
      set status=v_status,reviewed_by=auth.uid(),reviewed_at=now(),admin_note=p_note
      where id=p_id;
    if p_action='confirm' then
      insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,description,created_by)
      select business_id,campaign_id,id,'funding',amount_kobo,'Confirmed advertiser campaign funding',auth.uid()
      from public.ad_campaign_payments where id=p_id
      on conflict do nothing;
      update public.ad_campaigns set status='pending_review',updated_at=now()
      where id=(select campaign_id from public.ad_campaign_payments where id=p_id)
        and status in ('draft','pending_payment');
    end if;
  else
    raise exception 'Unsupported entity';
  end if;
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),p_action,p_entity,p_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end;
$$;
revoke all on function public.frnxup_ads_admin_review(text,uuid,text,text) from public,anon;
grant execute on function public.frnxup_ads_admin_review(text,uuid,text,text) to authenticated;

-- Sponsored cards are returned only to the feed the administrator selected.
drop function if exists public.frnxup_ads_get_feed(integer);
create or replace function public.frnxup_ads_get_feed(
  p_limit integer default 2,
  p_destination text default 'general_live'
)
returns table(
  campaign_id uuid,
  creative_id uuid,
  business_name text,
  headline text,
  body text,
  media_path text,
  media_type text,
  call_to_action text,
  destination_url text
)
language sql
stable
security definer
set search_path=public
as $$
  select c.id,cr.id,b.business_name,cr.headline,cr.body,cr.media_path,cr.media_type,
         cr.call_to_action,coalesce(cr.destination_url,c.destination_url)
  from public.ad_campaigns c
  join public.ad_business_accounts b on b.id=c.business_id and b.closed_at is null
  join public.ad_creatives cr on cr.campaign_id=c.id and cr.review_status='approved'
  where auth.uid() is not null
    and p_destination in ('general_live','creator_feeds')
    and p_destination=any(c.delivery_destinations)
    and c.status in ('approved','active')
    and b.verification_status='verified'
    and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
    and (c.starts_at is null or c.starts_at<=now())
    and (c.ends_at is null or c.ends_at>now())
    and exists(
      select 1 from public.ad_budget_ledger l
      where l.campaign_id=c.id and l.entry_type='funding'
      group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo
    )
    and not exists(
      select 1 from public.ad_impressions seen
      where seen.campaign_id=c.id and seen.viewer_user_id=auth.uid()
        and seen.impression_day=current_date and seen.feed_destination=p_destination
    )
    and (
      c.target_country is null or lower(c.target_country) in ('all','global')
      or not exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public' and pl.country is not null)
      or exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public'
        and lower(pl.country)=lower(c.target_country) and (c.target_state is null or lower(pl.state)=lower(c.target_state)))
    )
    and (
      c.target_category is null or c.target_category=''
      or not exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public' and cardinality(pd.interests)>0)
      or exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public'
        and exists(select 1 from unnest(pd.interests) interest where lower(interest) like '%'||lower(c.target_category)||'%'))
    )
  order by c.created_at desc
  limit greatest(1,least(coalesce(p_limit,2),5));
$$;
revoke all on function public.frnxup_ads_get_feed(integer,text) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer,text) to authenticated;

-- Track impressions by feed destination, rather than hiding a BOTH campaign
-- from a member's second feed after its first impression.
drop function if exists public.frnxup_ads_record_impression(uuid,uuid);
create or replace function public.frnxup_ads_record_impression(
  p_campaign_id uuid,
  p_creative_id uuid,
  p_destination text default 'general_live'
)
returns boolean
language plpgsql
security definer
set search_path=public
as $$
begin
  if auth.uid() is null or p_destination not in ('general_live','creator_feeds') then return false; end if;
  if not exists(
    select 1 from public.ad_campaigns c
    join public.ad_creatives cr on cr.campaign_id=c.id
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=p_campaign_id and cr.id=p_creative_id
      and c.status in ('approved','active')
      and p_destination=any(c.delivery_destinations)
      and cr.review_status='approved'
      and b.closed_at is null and b.verification_status='verified'
      and (c.starts_at is null or c.starts_at<=now())
      and (c.ends_at is null or c.ends_at>now())
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
        group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
  ) then return false; end if;
  insert into public.ad_impressions(campaign_id,creative_id,viewer_user_id,feed_destination)
  values(p_campaign_id,p_creative_id,auth.uid(),p_destination)
  on conflict do nothing;
  return true;
end;
$$;
revoke all on function public.frnxup_ads_record_impression(uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_ads_record_impression(uuid,uuid,text) to authenticated;

-- Click tracking follows the same placement validation and records destination.
drop function if exists public.frnxup_ads_record_click(uuid,uuid);
create or replace function public.frnxup_ads_record_click(
  p_campaign_id uuid,
  p_creative_id uuid,
  p_destination text default 'general_live'
)
returns boolean
language plpgsql
security definer
set search_path=public
as $$
begin
  if auth.uid() is null or p_destination not in ('general_live','creator_feeds') then return false; end if;
  if not exists(
    select 1 from public.ad_campaigns c
    join public.ad_creatives cr on cr.campaign_id=c.id
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=p_campaign_id and cr.id=p_creative_id
      and c.status in ('approved','active')
      and p_destination=any(c.delivery_destinations)
      and cr.review_status='approved'
      and b.closed_at is null and b.verification_status='verified'
      and (c.starts_at is null or c.starts_at<=now())
      and (c.ends_at is null or c.ends_at>now())
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
        group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
  ) then return false; end if;
  insert into public.ad_clicks(campaign_id,creative_id,viewer_user_id,feed_destination)
  values(p_campaign_id,p_creative_id,auth.uid(),p_destination)
  on conflict do nothing;
  return true;
end;
$$;
revoke all on function public.frnxup_ads_record_click(uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_ads_record_click(uuid,uuid,text) to authenticated;

-- Storage signing must permit campaigns in the approved state as well as those
-- explicitly activated through the legacy action. A valid placement and date
-- window are still mandatory.
create or replace function public.frnxup_ads_media_is_deliverable(p_storage_path text)
returns boolean
language sql
stable
security definer
set search_path=public
as $$
  select public.is_admin() or exists(
    select 1 from public.ad_creatives cr
    join public.ad_campaigns c on c.id=cr.campaign_id
    join public.ad_business_accounts b on b.id=c.business_id
    where cr.media_path=p_storage_path and cr.review_status='approved'
      and c.status in ('approved','active')
      and cardinality(c.delivery_destinations)>0
      and b.verification_status='verified' and b.closed_at is null
      and (c.starts_at is null or c.starts_at<=now())
      and (c.ends_at is null or c.ends_at>now())
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
        group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
  );
$$;
revoke all on function public.frnxup_ads_media_is_deliverable(text) from public;
grant execute on function public.frnxup_ads_media_is_deliverable(text) to anon,authenticated;
