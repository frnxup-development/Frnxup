-- FRNXUP ADS PHASE 4
-- Record verified viewable impressions even while CPM billing is disabled.
-- Add per-feed analytics and protect delivery from refresh/token duplication.
begin;

create index if not exists ad_delivery_tokens_active_lookup_idx
  on public.ad_delivery_tokens(campaign_id, viewer_user_id, feed_destination, expires_at)
  where consumed_at is null;

-- Feed request lock + one active token per campaign/viewer/feed/creative.
-- A prior verified view also suppresses repeat delivery for that campaign/feed/day.
create or replace function public.frnxup_ads_get_feed(
  p_limit integer default 2,
  p_destination text default 'general_live'
)
returns table(
  campaign_id uuid,
  creative_id uuid,
  business_name text,
  business_avatar_path text,
  business_verified boolean,
  headline text,
  body text,
  media_path text,
  media_type text,
  call_to_action text,
  destination_url text,
  delivery_token uuid
)
language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_ad record;
  v_token uuid;
begin
  if v_user is null or p_destination is null or p_destination not in ('general_live','creator_feeds') then
    return;
  end if;

  -- Serialize concurrent refreshes for this viewer/feed so two tabs cannot
  -- create duplicate active delivery tokens for the same campaign.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text||':'||p_destination,0));

  -- Expired, unconsumed tokens are retired before new placements are chosen.
  update public.ad_delivery_tokens
     set consumed_at=now()
   where viewer_user_id=v_user
     and feed_destination=p_destination
     and consumed_at is null
     and expires_at<=now();

  for v_ad in
    select
      c.id as campaign_id,
      cr.id as creative_id,
      b.business_name,
      p.avatar_path as business_avatar_path,
      (b.verification_status='verified') as business_verified,
      coalesce(nullif(cr.headline,''),nullif(left(post.body,100),''),c.campaign_name) as headline,
      coalesce(nullif(cr.body,''),post.body,'') as body,
      coalesce(nullif(cr.media_path,''),post.media_path) as media_path,
      case when nullif(cr.media_path,'') is null then coalesce(post.media_type,cr.media_type) else cr.media_type end as media_type,
      cr.call_to_action,
      coalesce(cr.destination_url,c.destination_url) as destination_url,
      delivery.last_token_at,
      delivery.last_token_key,
      delivery.active_delivery_token
    from public.ad_campaigns c
    join public.ad_business_accounts b on b.id=c.business_id and b.closed_at is null
    left join public.profiles p on p.id=b.owner_user_id
    join lateral (
      select x.* from public.ad_creatives x
       where x.campaign_id=c.id and x.review_status='approved'
       order by x.created_at desc limit 1
    ) cr on true
    left join public.posts post on post.id=c.source_post_id
    left join lateral (
      select max(t.created_at) as last_token_at,
        (array_agg(t.id order by t.created_at desc,t.id desc))[1] as last_token_key,
        (array_agg(t.id order by t.created_at desc,t.id desc)
          filter(where t.creative_id=cr.id and t.consumed_at is null and t.expires_at>now()))[1] as active_delivery_token
        from public.ad_delivery_tokens t
       where t.campaign_id=c.id and t.viewer_user_id=v_user and t.feed_destination=p_destination
    ) delivery on true
    where p_destination=any(c.delivery_destinations)
      and c.status in ('approved','active')
      and b.verification_status='verified'
      and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
      and (c.starts_at is null or c.starts_at<=now())
      and (c.ends_at is null or c.ends_at>now())
      and exists(
        select 1 from public.ad_budget_ledger l
         where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
           and l.currency_code=coalesce(c.currency_code,'NGN')
         group by l.campaign_id
        having sum(case when l.entry_type='funding' or (l.entry_type='adjustment' and l.amount_kobo>0)
                        then l.amount_kobo else 0 end)>=c.total_budget_kobo
      )
      and public.frnxup_ads_campaign_has_budget(c.id)
      and (c.owner_user_id=v_user or public.is_admin() or not exists(
        select 1 from public.ad_hidden_campaigns h where h.campaign_id=c.id and h.user_id=v_user
      ))
      and (c.owner_user_id=v_user or public.is_admin() or c.target_country is null
        or lower(c.target_country) in ('all','global')
        or not exists(select 1 from public.profile_locations pl where pl.profile_id=v_user
          and pl.location_visibility='public' and pl.country is not null)
        or exists(select 1 from public.profile_locations pl where pl.profile_id=v_user
          and pl.location_visibility='public' and lower(pl.country)=lower(c.target_country)
          and (c.target_state is null or lower(pl.state)=lower(c.target_state)))
      )
      and (c.owner_user_id=v_user or public.is_admin() or c.target_category is null or c.target_category=''
        or not exists(select 1 from public.profile_details pd where pd.profile_id=v_user
          and pd.details_visibility='public' and cardinality(pd.interests)>0)
        or exists(select 1 from public.profile_details pd where pd.profile_id=v_user
          and pd.details_visibility='public'
          and exists(select 1 from unnest(pd.interests) interest
            where lower(interest) like '%'||lower(c.target_category)||'%'))
      )
      -- Respect the existing feed-specific daily impression deduplication key.
      and (c.owner_user_id=v_user or public.is_admin() or not exists(
        select 1 from public.ad_impressions seen
         where seen.campaign_id=c.id and seen.viewer_user_id=v_user
           and seen.impression_day=current_date and seen.feed_destination=p_destination
      ))
      -- Cap repeated unviewed delivery attempts so a single campaign cannot
      -- dominate the feed when a card is repeatedly skipped or fails to load.
      and (c.owner_user_id=v_user or public.is_admin() or delivery.active_delivery_token is not null or (
        select count(*) from public.ad_delivery_tokens attempts
         where attempts.campaign_id=c.id and attempts.viewer_user_id=v_user
           and attempts.feed_destination=p_destination
           and attempts.created_at>=date_trunc('day',now())
      )<3)
    order by delivery.last_token_at nulls first,delivery.last_token_key nulls first,c.created_at desc
    limit greatest(1,least(coalesce(p_limit,2),10))
  loop
    -- Reuse a still-live token for the same approved creative on feed refresh.
    -- This avoids minting multiple active tokens without making the card disappear.
    v_token:=v_ad.active_delivery_token;
    if v_token is null then
      insert into public.ad_delivery_tokens(campaign_id,creative_id,viewer_user_id,feed_destination)
      values(v_ad.campaign_id,v_ad.creative_id,v_user,p_destination)
      returning id into v_token;
    end if;

    return query select v_ad.campaign_id,v_ad.creative_id,v_ad.business_name,
      v_ad.business_avatar_path,v_ad.business_verified,v_ad.headline,v_ad.body,
      v_ad.media_path,v_ad.media_type,v_ad.call_to_action,v_ad.destination_url,v_token;
  end loop;
end;
$$;
revoke all on function public.frnxup_ads_get_feed(integer,text) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer,text) to authenticated;

-- Viewability is a measurement event. It must not be discarded merely because
-- the platform has intentionally kept CPM billing switched off for testing.
create or replace function public.frnxup_ads_record_viewable_impression(
  p_delivery_token uuid,
  p_visible_ms integer,
  p_monetized_page_id uuid default null,
  p_monetized_post_id uuid default null
)
returns boolean
language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_token public.ad_delivery_tokens%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_impression_id uuid;
  v_now timestamptz:=now();
  v_enabled boolean:=false;
  v_rate bigint;
  v_funded bigint:=0;
  v_balance bigint:=0;
  v_spent bigint:=0;
  v_daily_spent bigint:=0;
  v_billed_count bigint:=0;
  v_charge bigint:=0;
  v_can_bill boolean:=false;
  v_billing_status text:='unbilled';
  v_day_start timestamptz;
begin
  if auth.uid() is null or p_delivery_token is null then return false; end if;
  if p_visible_ms is null or p_visible_ms<1000 or p_visible_ms>120000 then return false; end if;

  select * into v_token
    from public.ad_delivery_tokens
   where id=p_delivery_token and viewer_user_id=auth.uid()
   for update;
  if not found or v_token.consumed_at is not null or v_token.expires_at<=v_now
     or v_token.created_at>v_now-interval '1 second' then
    return false;
  end if;

  if exists(select 1 from public.ad_campaigns c where c.id=v_token.campaign_id and c.owner_user_id=auth.uid())
     or public.is_admin() then
    update public.ad_delivery_tokens
       set consumed_at=v_now,reported_visible_ms=p_visible_ms
     where id=v_token.id;
    return false;
  end if;

  -- Monetization context is optional attribution, not a condition for an ad view.
  -- Invalid or incomplete creator context is discarded; the independently
  -- verified ad view can still be recorded without creator attribution.
  if (p_monetized_page_id is null)<>(p_monetized_post_id is null) then
    p_monetized_page_id:=null;
    p_monetized_post_id:=null;
  end if;
  if p_monetized_page_id is not null and (
    v_token.feed_destination<>'creator_feeds' or not exists(
      select 1
        from public.frnxup_monetization_content mc
        join public.posts p on p.id=mc.post_id and p.page_id=mc.page_id
          and p.user_id=mc.owner_user_id and p.status='published' and p.visibility='public'
        join public.frnxup_pages pg on pg.id=mc.page_id and pg.owner_user_id=mc.owner_user_id
          and pg.status='active' and pg.visibility_mode='public'
        join public.frnxup_monetization_accounts a on a.page_id=mc.page_id
          and a.owner_user_id=mc.owner_user_id and a.status='approved' and a.risk_status='clear'
       where mc.page_id=p_monetized_page_id and mc.post_id=p_monetized_post_id and mc.status='monetized'
         and (
           exists(select 1 from public.frnxup_monetization_watch_sessions ws
             where ws.page_id=mc.page_id and ws.post_id=mc.post_id and ws.viewer_user_id=auth.uid()
               and ws.watch_seconds>=8 and ws.last_heartbeat_at>=v_now-interval '30 minutes')
           or exists(select 1 from public.frnxup_monetization_content_sessions cs
             where cs.page_id=mc.page_id and cs.post_id=mc.post_id and cs.viewer_user_id=auth.uid()
               and cs.qualified_seconds>=8 and cs.last_heartbeat_at>=v_now-interval '30 minutes')
         )
         and not exists(select 1 from public.frnxup_monetization_risk_flags rf
           where rf.page_id=mc.page_id and rf.status='active')
    )
  ) then
    p_monetized_page_id:=null;
    p_monetized_post_id:=null;
  end if;

  select * into v_campaign from public.ad_campaigns where id=v_token.campaign_id for update;
  if not found then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  -- Validate the campaign and exact creative that produced this delivery token.
  if not exists(
    select 1 from public.ad_campaigns c
    join public.ad_creatives cr on cr.campaign_id=c.id
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=v_campaign.id and cr.id=v_token.creative_id
      and c.status in ('approved','active')
      and v_token.feed_destination=any(c.delivery_destinations)
      and cr.review_status='approved'
      and b.closed_at is null and b.verification_status='verified'
      and (c.starts_at is null or c.starts_at<=v_now)
      and (c.ends_at is null or c.ends_at>v_now)
      and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
      and public.frnxup_ads_campaign_has_budget(c.id)
      and exists(
        select 1 from public.ad_budget_ledger l
        where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
          and l.currency_code=coalesce(c.currency_code,'NGN')
        group by l.campaign_id
        having sum(case when l.entry_type='funding' or (l.entry_type='adjustment' and l.amount_kobo>0)
                        then l.amount_kobo else 0 end)>=c.total_budget_kobo
      )
  ) then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  -- The browser cannot choose whether billing is enabled or what rate applies.
  select coalesce(s.ads_cpm_billing_enabled,false),
    case when coalesce(v_campaign.currency_code,'NGN')='USD'
      then s.cpm_rate_usd_cents_per_1000 else s.cpm_rate_ngn_kobo_per_1000 end
    into v_enabled,v_rate
    from public.ad_platform_settings s where s.id=true;
  v_rate:=coalesce(v_campaign.cpm_rate_minor_per_1000,v_rate);

  -- Default while billing is disabled: record a verified, unbilled view and
  -- consume the one-use token. No spend ledger row is written in this branch.
  v_billing_status:=case when v_enabled then 'excluded' else 'unbilled' end;

  if v_enabled then
    if coalesce(v_rate,0)<=0 then raise exception 'Advertising CPM rate is not configured'; end if;

    select coalesce(sum(amount_kobo),0) into v_balance
      from public.ad_budget_ledger where campaign_id=v_campaign.id
        and currency_code=coalesce(v_campaign.currency_code,'NGN');
    select coalesce(sum(-amount_kobo),0) into v_spent
      from public.ad_budget_ledger where campaign_id=v_campaign.id
        and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN');
    select coalesce(sum(case when entry_type='funding' then amount_kobo
      when entry_type='adjustment' and amount_kobo>0 then amount_kobo else 0 end),0)
      into v_funded from public.ad_budget_ledger
      where campaign_id=v_campaign.id and entry_type in ('funding','adjustment')
        and currency_code=coalesce(v_campaign.currency_code,'NGN');
    select count(*) into v_billed_count from public.ad_impressions
      where campaign_id=v_campaign.id and billing_status='billed';

    v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    v_day_start:=date_trunc('day',v_now at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';
    select coalesce(sum(-amount_kobo),0) into v_daily_spent
      from public.ad_budget_ledger where campaign_id=v_campaign.id
        and entry_type='spend' and currency_code=coalesce(v_campaign.currency_code,'NGN')
        and created_at>=v_day_start and created_at<v_day_start+interval '1 day';

    v_can_bill:=v_funded>=v_campaign.total_budget_kobo
      and v_balance>0 and (v_campaign.total_budget_kobo-v_spent)>0
      and (v_campaign.total_budget_kobo-v_spent)>=v_charge and v_balance>=v_charge
      and (coalesce(v_campaign.daily_budget_kobo,0)=0
        or (v_daily_spent<v_campaign.daily_budget_kobo
          and v_daily_spent+v_charge<=v_campaign.daily_budget_kobo));

    if v_can_bill then
      v_billing_status:='billed';
      if v_campaign.cpm_rate_minor_per_1000 is null then
        update public.ad_campaigns set cpm_rate_minor_per_1000=v_rate,updated_at=v_now
         where id=v_campaign.id;
        v_campaign.cpm_rate_minor_per_1000:=v_rate;
      end if;
    end if;
  end if;

  -- Do not create a second daily impression for the same viewer/campaign/feed,
  -- even if a second tab or token raced the first request.
  if exists(select 1 from public.ad_impressions i
    where i.campaign_id=v_token.campaign_id
      and i.viewer_user_id=auth.uid() and i.impression_day=current_date
      and i.feed_destination=v_token.feed_destination) then
    update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
    return false;
  end if;

  insert into public.ad_impressions(
    campaign_id,creative_id,viewer_user_id,feed_destination,
    monetized_page_id,monetized_post_id,delivery_token_id,
    is_viewable,viewable_ms,viewable_at,measurement_version,
    billing_status,billed_amount_minor,billing_rate_minor_per_1000,billed_at
  ) values(
    v_token.campaign_id,v_token.creative_id,auth.uid(),v_token.feed_destination,
    p_monetized_page_id,p_monetized_post_id,v_token.id,
    true,p_visible_ms,v_now,2,
    v_billing_status,case when v_can_bill then v_charge else 0 end,
    case when v_enabled then v_rate else null end,
    case when v_can_bill then v_now else null end
  ) on conflict do nothing returning id into v_impression_id;

  update public.ad_delivery_tokens set consumed_at=v_now,reported_visible_ms=p_visible_ms where id=v_token.id;
  if v_impression_id is null then return false; end if;

  if v_enabled and v_can_bill and v_charge>0 then
    insert into public.ad_budget_ledger(
      business_id,campaign_id,payment_id,source_impression_id,entry_type,
      amount_kobo,currency_code,description,created_by
    ) values(
      v_campaign.business_id,v_campaign.id,null,v_impression_id,'spend',-v_charge,
      coalesce(v_campaign.currency_code,'NGN'),
      'CPM charge for verified viewable ad impression at rate '||v_rate||' minor units per 1,000.',null
    ) on conflict do nothing;
  elsif v_enabled and v_funded>=v_campaign.total_budget_kobo
    and (v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge) then
    update public.ad_campaigns set status='completed',updated_at=v_now
      where id=v_campaign.id and status in ('approved','active');
  end if;

  if v_enabled and v_can_bill then
    v_balance:=v_balance-v_charge;
    v_spent:=v_spent+v_charge;
    v_billed_count:=v_billed_count+1;
    v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    if v_balance<=0 or (v_campaign.total_budget_kobo-v_spent)<=0
      or v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge then
      update public.ad_campaigns set status='completed',updated_at=v_now
        where id=v_campaign.id and status in ('approved','active');
    end if;
  end if;

  return true;
end;
$$;
revoke all on function public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid) from public,anon;
grant execute on function public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid) to authenticated;

-- Only count clicks associated with a recent delivery token for that viewer,
-- creative and feed. An active token permits a quick click; a consumed token
-- permits a click after a verified viewability event.
create or replace function public.frnxup_ads_record_click(
  p_campaign_id uuid,
  p_creative_id uuid,
  p_destination text default 'general_live'
)
returns boolean
language plpgsql volatile security definer
set search_path=public,auth,pg_temp
as $$
begin
  if auth.uid() is null or p_campaign_id is null or p_creative_id is null
     or p_destination is null or p_destination not in ('general_live','creator_feeds') then
    return false;
  end if;

  if exists(select 1 from public.ad_campaigns c
    where c.id=p_campaign_id and (c.owner_user_id=auth.uid() or public.is_admin())) then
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
      and exists(
        select 1 from public.ad_budget_ledger l
        where l.campaign_id=c.id and l.entry_type in ('funding','adjustment')
          and l.currency_code=coalesce(c.currency_code,'NGN')
        group by l.campaign_id
        having sum(case when l.entry_type='funding' or (l.entry_type='adjustment' and l.amount_kobo>0)
                        then l.amount_kobo else 0 end)>=c.total_budget_kobo
      )
      and exists(
        select 1 from public.ad_delivery_tokens t
        where t.campaign_id=c.id and t.creative_id=cr.id
          and t.viewer_user_id=auth.uid() and t.feed_destination=p_destination
          and (
            (t.consumed_at is null and t.expires_at>now())
            or (t.consumed_at>=now()-interval '30 minutes'
              and t.reported_visible_ms between 1000 and 120000)
          )
      )
  ) then return false; end if;

  insert into public.ad_clicks(campaign_id,creative_id,viewer_user_id,feed_destination)
  values(p_campaign_id,p_creative_id,auth.uid(),p_destination)
  on conflict do nothing;
  return true;
end;
$$;
revoke all on function public.frnxup_ads_record_click(uuid,uuid,text) from public,anon;
grant execute on function public.frnxup_ads_record_click(uuid,uuid,text) to authenticated;

-- Advertiser-safe, per-feed analytics: token delivery is not represented as an
-- impression; only the verified viewable_impressions count is a view metric.
create or replace function public.frnxup_ads_business_summary()
returns jsonb
language plpgsql stable security definer
set search_path=public,pg_temp
as $$
declare
  v_business public.ad_business_accounts%rowtype;
  v_campaigns bigint:=0;
  v_spend_ngn bigint:=0;
  v_spend_usd bigint:=0;
  v_impressions bigint:=0;
  v_viewable_impressions bigint:=0;
  v_billed_impressions bigint:=0;
  v_unbilled_viewable bigint:=0;
  v_clicks bigint:=0;
  v_likes bigint:=0;
  v_comments bigint:=0;
  v_saves bigint:=0;
  v_shares bigint:=0;
  v_general_tokens bigint:=0;
  v_creator_tokens bigint:=0;
  v_general_views bigint:=0;
  v_creator_views bigint:=0;
  v_general_clicks bigint:=0;
  v_creator_clicks bigint:=0;
begin
  select * into v_business from public.ad_business_accounts
   where owner_user_id=auth.uid() and closed_at is null;
  if not found then return jsonb_build_object('has_business',false); end if;

  select count(*) into v_campaigns from public.ad_campaigns where business_id=v_business.id;
  select coalesce(sum(-amount_kobo),0) into v_spend_ngn from public.ad_budget_ledger
   where business_id=v_business.id and currency_code='NGN' and entry_type='spend';
  select coalesce(sum(-amount_kobo),0) into v_spend_usd from public.ad_budget_ledger
   where business_id=v_business.id and currency_code='USD' and entry_type='spend';
  select count(*) into v_impressions from public.ad_impressions i
   join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) filter(where i.is_viewable=true),
         count(*) filter(where i.billing_status='billed'),
         count(*) filter(where i.is_viewable=true and i.billing_status<>'billed')
    into v_viewable_impressions,v_billed_impressions,v_unbilled_viewable
    from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id
   where c.business_id=v_business.id;
  select count(*) into v_clicks from public.ad_clicks i
   join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_likes from public.ad_reactions r
   join public.ad_campaigns c on c.id=r.campaign_id where c.business_id=v_business.id;
  select count(*) into v_comments from public.post_comments pc
   join public.ad_campaigns c on c.id=pc.context_id
   where c.business_id=v_business.id and pc.context_type='ad' and pc.status='published';
  select count(*) into v_saves from public.ad_saves s
   join public.ad_campaigns c on c.id=s.campaign_id where c.business_id=v_business.id;
  select count(*) into v_shares from public.ad_share_events sh
   join public.ad_campaigns c on c.id=sh.campaign_id where c.business_id=v_business.id;

  select count(*) filter(where t.feed_destination='general_live'),
         count(*) filter(where t.feed_destination='creator_feeds')
    into v_general_tokens,v_creator_tokens
    from public.ad_delivery_tokens t join public.ad_campaigns c on c.id=t.campaign_id
   where c.business_id=v_business.id;
  select count(*) filter(where i.feed_destination='general_live'),
         count(*) filter(where i.feed_destination='creator_feeds')
    into v_general_views,v_creator_views
    from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id
   where c.business_id=v_business.id and i.is_viewable=true;
  select count(*) filter(where x.feed_destination='general_live'),
         count(*) filter(where x.feed_destination='creator_feeds')
    into v_general_clicks,v_creator_clicks
    from public.ad_clicks x join public.ad_campaigns c on c.id=x.campaign_id
   where c.business_id=v_business.id;

  return jsonb_build_object(
    'has_business',true,'business',to_jsonb(v_business),'campaign_count',v_campaigns,
    'spend_kobo',v_spend_ngn,'spend_ngn_minor',v_spend_ngn,'spend_usd_cents',v_spend_usd,
    'impressions',v_impressions,'viewable_impressions',v_viewable_impressions,
    'billed_impressions',v_billed_impressions,'unbilled_viewable_impressions',v_unbilled_viewable,
    'legacy_unverified_impressions',greatest(0,v_impressions-v_viewable_impressions),
    'delivery_tokens_issued',v_general_tokens+v_creator_tokens,
    'clicks',v_clicks,'likes',v_likes,'comments',v_comments,'saves',v_saves,'shares',v_shares,
    'feed_performance',jsonb_build_object(
      'general_live',jsonb_build_object('tokens_issued',v_general_tokens,'viewable_impressions',v_general_views,'clicks',v_general_clicks),
      'creator_feeds',jsonb_build_object('tokens_issued',v_creator_tokens,'viewable_impressions',v_creator_views,'clicks',v_creator_clicks)
    )
  );
end;
$$;
revoke all on function public.frnxup_ads_business_summary() from public,anon;
grant execute on function public.frnxup_ads_business_summary() to authenticated;

-- Admin-only, feed-separated performance report.
create or replace function public.frnxup_ads_admin_phase4_performance()
returns jsonb
language plpgsql stable security definer
set search_path=public,pg_temp
as $$
declare
  v_rows jsonb;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'campaign_id',c.id,
    'campaign_name',c.campaign_name,
    'business_name',b.business_name,
    'status',c.status,
    'general_tokens',coalesce((select count(*) from public.ad_delivery_tokens t where t.campaign_id=c.id and t.feed_destination='general_live'),0),
    'creator_tokens',coalesce((select count(*) from public.ad_delivery_tokens t where t.campaign_id=c.id and t.feed_destination='creator_feeds'),0),
    'general_views',coalesce((select count(*) from public.ad_impressions i where i.campaign_id=c.id and i.feed_destination='general_live' and i.is_viewable=true),0),
    'creator_views',coalesce((select count(*) from public.ad_impressions i where i.campaign_id=c.id and i.feed_destination='creator_feeds' and i.is_viewable=true),0),
    'general_clicks',coalesce((select count(*) from public.ad_clicks x where x.campaign_id=c.id and x.feed_destination='general_live'),0),
    'creator_clicks',coalesce((select count(*) from public.ad_clicks x where x.campaign_id=c.id and x.feed_destination='creator_feeds'),0)
  ) order by c.created_at desc),'[]'::jsonb)
    into v_rows
    from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id;
  return jsonb_build_object('campaigns',v_rows);
end;
$$;
revoke all on function public.frnxup_ads_admin_phase4_performance() from public,anon;
grant execute on function public.frnxup_ads_admin_phase4_performance() to authenticated;

notify pgrst, 'reload schema';

commit;
