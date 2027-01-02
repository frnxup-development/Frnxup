-- FRNXUP ADS PHASE 6.1: final budget-state synchronisation after
-- verified impressions. Feed delivery already calls the budget helper,
-- which synchronises state before allowing an ad into either feed.
-- This adds a post-impression reconciliation for both CPM billing modes.
BEGIN;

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
    perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);
  end if;

  if v_enabled and v_can_bill then
    v_balance:=v_balance-v_charge;
    v_spent:=v_spent+v_charge;
    v_billed_count:=v_billed_count+1;
    v_charge:=greatest(0,round(((v_billed_count+1)::numeric*v_rate::numeric)/1000)::bigint-v_spent);
    if v_balance<=0 or (v_campaign.total_budget_kobo-v_spent)<=0
      or v_balance<v_charge or (v_campaign.total_budget_kobo-v_spent)<v_charge then
      perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);
    end if;
  end if;

  -- Final budget-state reconciliation after every successful verified view.
  -- This runs with CPM billing enabled or disabled. When CPM is disabled it
  -- does not create a spend entry; it only synchronises actual funded balance
  -- and campaign status. Manual/admin pauses remain protected by the sync RPC.
  perform public.frnxup_ads_sync_campaign_budget_state(v_campaign.id);

  return true;
end;
$$;

REVOKE ALL ON FUNCTION public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.frnxup_ads_record_viewable_impression(uuid,integer,uuid,uuid)
  TO authenticated;

COMMIT;
