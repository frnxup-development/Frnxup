-- Frnxup sponsored ads: make currently approved Creator Feed campaigns
-- eligible for the normal General Live feed as well. Does not change payment,
-- creative approval, campaign status, budget, targeting, or flight dates.
begin;

update public.ad_campaigns c
set delivery_destinations = array_append(coalesce(c.delivery_destinations, array[]::text[]), 'general_live'),
    updated_at = now()
where c.status in ('approved', 'active')
  and 'creator_feeds' = any(coalesce(c.delivery_destinations, array[]::text[]))
  and not ('general_live' = any(coalesce(c.delivery_destinations, array[]::text[])));

comment on column public.ad_campaigns.delivery_destinations is
  'Approved feed destinations. New admin approvals default to both General Live and Creator Feeds unless an administrator deliberately chooses a narrower placement.';

commit;
