-- Frnxup sponsored feed presentation: expose the advertiser owner's public
-- profile avatar and verified-account flag to authenticated feed viewers.
-- All existing delivery, targeting, funding, hide-ad and daily frequency rules
-- from the current feed selector are retained.

drop function if exists public.frnxup_ads_get_feed(integer,text);

create function public.frnxup_ads_get_feed(
  p_limit integer default 10,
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
  destination_url text
)
language sql
stable
security definer
set search_path=public,pg_temp
as $$
  select
    c.id,
    cr.id,
    b.business_name,
    p.avatar_path,
    (b.verification_status='verified'),
    coalesce(nullif(cr.headline,''),nullif(left(post.body,100),''),c.campaign_name),
    coalesce(nullif(cr.body,''),post.body,''),
    coalesce(nullif(cr.media_path,''),post.media_path),
    case when nullif(cr.media_path,'') is null then coalesce(post.media_type,cr.media_type) else cr.media_type end,
    cr.call_to_action,
    coalesce(cr.destination_url,c.destination_url)
  from public.ad_campaigns c
  join public.ad_business_accounts b
    on b.id=c.business_id and b.closed_at is null
  left join public.profiles p on p.id=b.owner_user_id
  join lateral (
    select x.*
    from public.ad_creatives x
    where x.campaign_id=c.id and x.review_status='approved'
    order by x.created_at desc
    limit 1
  ) cr on true
  left join public.posts post on post.id=c.source_post_id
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
      group by l.campaign_id
      having sum(l.amount_kobo)>=c.total_budget_kobo
    )
    and (
      c.owner_user_id=auth.uid()
      or public.is_admin()
      or not exists(
        select 1 from public.ad_hidden_campaigns h
        where h.campaign_id=c.id and h.user_id=auth.uid()
      )
    )
    and (
      c.owner_user_id=auth.uid() or public.is_admin()
      or c.target_country is null
      or lower(c.target_country) in ('all','global')
      or not exists(
        select 1 from public.profile_locations pl
        where pl.profile_id=auth.uid()
          and pl.location_visibility='public'
          and pl.country is not null
      )
      or exists(
        select 1 from public.profile_locations pl
        where pl.profile_id=auth.uid()
          and pl.location_visibility='public'
          and lower(pl.country)=lower(c.target_country)
          and (c.target_state is null or lower(pl.state)=lower(c.target_state))
      )
    )
    and (
      c.owner_user_id=auth.uid() or public.is_admin()
      or c.target_category is null or c.target_category=''
      or not exists(
        select 1 from public.profile_details pd
        where pd.profile_id=auth.uid()
          and pd.details_visibility='public'
          and cardinality(pd.interests)>0
      )
      or exists(
        select 1 from public.profile_details pd
        where pd.profile_id=auth.uid()
          and pd.details_visibility='public'
          and exists(
            select 1 from unnest(pd.interests) interest
            where lower(interest) like '%'||lower(c.target_category)||'%'
          )
      )
    )
    and (
      c.owner_user_id=auth.uid() or public.is_admin()
      or not exists(
        select 1 from public.ad_impressions seen
        where seen.campaign_id=c.id
          and seen.viewer_user_id=auth.uid()
          and seen.impression_day=current_date
          and seen.feed_destination=p_destination
      )
    )
  order by c.created_at desc
  limit greatest(1,least(coalesce(p_limit,2),10));
$$;

revoke all on function public.frnxup_ads_get_feed(integer,text) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer,text) to authenticated;

comment on function public.frnxup_ads_get_feed(integer,text) is
  'Returns approved, funded and targeted sponsored posts for the requested Frnxup feed, including advertiser owner avatar and verification metadata.';
