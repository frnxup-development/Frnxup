begin;

-- Frnxup Ads: keep ad delivery independent from CPM billing.
-- Ads are served when ads_enabled is true and the existing campaign,
-- budget, approval, targeting, and visibility checks pass.
-- CPM billing remains controlled exclusively by the impression-billing path.

create or replace function public.frnxup_ads_get_feed(
  p_limit integer default 2,
  p_destination text default 'general_live'::text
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
language plpgsql
security definer
set search_path to 'public', 'auth', 'pg_temp'
as $function$
declare
  v_user uuid := auth.uid();
  v_ad record;
  v_token uuid;
begin
  if v_user is null or p_destination not in ('general_live','creator_feeds') then
    return;
  end if;

  for v_ad in
    select
      c.id as campaign_id,
      cr.id as creative_id,
      b.business_name,
      p.avatar_path as business_avatar_path,
      (b.verification_status = 'verified') as business_verified,
      coalesce(nullif(cr.headline,''), nullif(left(post.body,100),''), c.campaign_name) as headline,
      coalesce(nullif(cr.body,''), post.body, '') as body,
      coalesce(nullif(cr.media_path,''), post.media_path) as media_path,
      case
        when nullif(cr.media_path,'') is null then coalesce(post.media_type, cr.media_type)
        else cr.media_type
      end as media_type,
      cr.call_to_action,
      coalesce(cr.destination_url, c.destination_url) as destination_url
    from public.ad_campaigns c
    join public.ad_business_accounts b
      on b.id = c.business_id
     and b.closed_at is null
    left join public.profiles p
      on p.id = b.owner_user_id
    join lateral (
      select x.*
      from public.ad_creatives x
      where x.campaign_id = c.id
        and x.review_status = 'approved'
      order by x.created_at desc
      limit 1
    ) cr on true
    left join public.posts post
      on post.id = c.source_post_id
    where p_destination = any(c.delivery_destinations)
      and c.status in ('approved','active')
      and b.verification_status = 'verified'
      and coalesce((
        select s.ads_enabled
        from public.ad_platform_settings s
        where s.id = true
      ), true)
      and (c.starts_at is null or c.starts_at <= now())
      and (c.ends_at is null or c.ends_at > now())
      and exists (
        select 1
        from public.ad_budget_ledger l
        where l.campaign_id = c.id
          and l.entry_type in ('funding','adjustment')
          and l.currency_code = coalesce(c.currency_code,'NGN')
        group by l.campaign_id
        having sum(
          case
            when l.entry_type = 'funding'
              or (l.entry_type = 'adjustment' and l.amount_kobo > 0)
            then l.amount_kobo
            else 0
          end
        ) >= c.total_budget_kobo
      )
      and public.frnxup_ads_campaign_has_budget(c.id)
      and (
        c.owner_user_id = v_user
        or public.is_admin()
        or not exists (
          select 1
          from public.ad_hidden_campaigns h
          where h.campaign_id = c.id
            and h.user_id = v_user
        )
      )
      and (
        c.owner_user_id = v_user
        or public.is_admin()
        or c.target_country is null
        or lower(c.target_country) in ('all','global')
        or not exists (
          select 1
          from public.profile_locations pl
          where pl.profile_id = v_user
            and pl.location_visibility = 'public'
            and pl.country is not null
        )
        or exists (
          select 1
          from public.profile_locations pl
          where pl.profile_id = v_user
            and pl.location_visibility = 'public'
            and lower(pl.country) = lower(c.target_country)
            and (c.target_state is null or lower(pl.state) = lower(c.target_state))
        )
      )
      and (
        c.owner_user_id = v_user
        or public.is_admin()
        or c.target_category is null
        or c.target_category = ''
        or not exists (
          select 1
          from public.profile_details pd
          where pd.profile_id = v_user
            and pd.details_visibility = 'public'
            and cardinality(pd.interests) > 0
        )
        or exists (
          select 1
          from public.profile_details pd
          where pd.profile_id = v_user
            and pd.details_visibility = 'public'
            and exists (
              select 1
              from unnest(pd.interests) interest
              where lower(interest) like '%' || lower(c.target_category) || '%'
            )
        )
      )
      and (
        c.owner_user_id = v_user
        or public.is_admin()
        or not exists (
          select 1
          from public.ad_impressions seen
          where seen.campaign_id = c.id
            and seen.viewer_user_id = v_user
            and seen.impression_day = current_date
            and seen.feed_destination = p_destination
        )
      )
    order by c.created_at desc
    limit greatest(1, least(coalesce(p_limit,2),10))
  loop
    insert into public.ad_delivery_tokens(
      campaign_id,
      creative_id,
      viewer_user_id,
      feed_destination
    )
    values (
      v_ad.campaign_id,
      v_ad.creative_id,
      v_user,
      p_destination
    )
    returning id into v_token;

    return query
    select
      v_ad.campaign_id,
      v_ad.creative_id,
      v_ad.business_name,
      v_ad.business_avatar_path,
      v_ad.business_verified,
      v_ad.headline,
      v_ad.body,
      v_ad.media_path,
      v_ad.media_type,
      v_ad.call_to_action,
      v_ad.destination_url,
      v_token;
  end loop;
end;
$function$;

commit;
