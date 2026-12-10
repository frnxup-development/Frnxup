-- FRNXUP CREATOR FEED + SPONSORED DISTRIBUTION REPAIR
-- Keeps organic Page posts scoped to their Page and makes an approved campaign
-- visible in every administrator-selected feed. Advertisers/admins can preview
-- their own approved campaign even when audience targeting excludes them.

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

update public.ad_campaigns
set delivery_destinations=array['general_live']::text[]
where status in ('approved','active') and cardinality(delivery_destinations)=0;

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

-- A campaign-level approval is an explicit admin approval of the campaign's
-- creative as well. Pending creatives become approved in the same transaction;
-- rejected creatives remain rejected and are never silently revived.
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

  -- Approving the campaign is the administrator's approval of its pending
  -- creative(s), so the delivery query cannot silently exclude the campaign.
  update public.ad_creatives
  set review_status='approved',
      review_notes=coalesce(nullif(review_notes,''),'Approved with campaign distribution by administrator')
  where campaign_id=p_campaign_id and review_status='pending';

  if not exists(
    select 1 from public.ad_creatives cr
    where cr.campaign_id=p_campaign_id and cr.review_status='approved'
  ) then
    raise exception 'This campaign has no approvable creative. Replace or review the rejected creative first.';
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

-- Feed delivery is keyed to the admin-approved destination, not the organic
-- post's page_id. One campaign yields at most one ad card per feed request.
-- The advertiser/admin can preview an approved campaign without being blocked
-- by their own audience targeting or their own impression history.
drop function if exists public.frnxup_ads_get_feed(integer);
drop function if exists public.frnxup_ads_get_feed(integer,text);
create function public.frnxup_ads_get_feed(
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
  select c.id,
         cr.id,
         b.business_name,
         coalesce(nullif(cr.headline,''),nullif(left(p.body,100),''),c.campaign_name),
         coalesce(nullif(cr.body,''),p.body,''),
         coalesce(nullif(cr.media_path,''),p.media_path),
         case when nullif(cr.media_path,'') is null then coalesce(p.media_type,cr.media_type) else cr.media_type end,
         cr.call_to_action,
         coalesce(cr.destination_url,c.destination_url)
  from public.ad_campaigns c
  join public.ad_business_accounts b on b.id=c.business_id and b.closed_at is null
  join lateral (
    select x.*
    from public.ad_creatives x
    where x.campaign_id=c.id and x.review_status='approved'
    order by x.created_at desc
    limit 1
  ) cr on true
  left join public.posts p on p.id=c.source_post_id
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
    and (
      c.owner_user_id=auth.uid() or public.is_admin()
      or not exists(
        select 1 from public.ad_impressions seen
        where seen.campaign_id=c.id and seen.viewer_user_id=auth.uid()
          and seen.impression_day=current_date and seen.feed_destination=p_destination
      )
    )
    and (
      c.owner_user_id=auth.uid() or public.is_admin()
      or c.target_country is null or lower(c.target_country) in ('all','global')
      or not exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public' and pl.country is not null)
      or exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public'
        and lower(pl.country)=lower(c.target_country) and (c.target_state is null or lower(pl.state)=lower(c.target_state)))
    )
    and (
      c.owner_user_id=auth.uid() or public.is_admin()
      or c.target_category is null or c.target_category=''
      or not exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public' and cardinality(pd.interests)>0)
      or exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public'
        and exists(select 1 from unnest(pd.interests) interest where lower(interest) like '%'||lower(c.target_category)||'%'))
    )
  order by c.created_at desc
  limit greatest(1,least(coalesce(p_limit,2),5));
$$;
revoke all on function public.frnxup_ads_get_feed(integer,text) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer,text) to authenticated;

-- Advertiser/admin preview views must not inflate paid campaign analytics.
drop function if exists public.frnxup_ads_record_impression(uuid,uuid,text);
create function public.frnxup_ads_record_impression(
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
  if exists(select 1 from public.ad_campaigns c where c.id=p_campaign_id and (c.owner_user_id=auth.uid() or public.is_admin())) then
    return true;
  end if;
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

drop function if exists public.frnxup_ads_record_click(uuid,uuid,text);
create function public.frnxup_ads_record_click(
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
  if exists(select 1 from public.ad_campaigns c where c.id=p_campaign_id and (c.owner_user_id=auth.uid() or public.is_admin())) then
    return true;
  end if;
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

-- Signed media remains available while the approved campaign is inside its
-- schedule, including the approved (not-yet-activated) campaign state.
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

notify pgrst, 'reload schema';
