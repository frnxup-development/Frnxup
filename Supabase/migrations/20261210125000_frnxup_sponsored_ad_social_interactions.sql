-- Frnxup sponsored ads: independent Like / Comment / Save / Share interactions.
-- Also adds Hide / Report controls and advertiser engagement totals.
begin;

create table if not exists public.ad_reactions (
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(campaign_id,user_id)
);
create index if not exists ad_reactions_campaign_idx on public.ad_reactions(campaign_id,created_at desc);

create table if not exists public.ad_saves (
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(campaign_id,user_id)
);
create index if not exists ad_saves_campaign_idx on public.ad_saves(campaign_id,created_at desc);

create table if not exists public.ad_share_events (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists ad_share_events_campaign_idx on public.ad_share_events(campaign_id,created_at desc);

create table if not exists public.ad_hidden_campaigns (
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(campaign_id,user_id)
);

create table if not exists public.ad_reports (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check(char_length(reason) between 3 and 1000),
  status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
  admin_notes text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ad_reports_status_created_idx on public.ad_reports(status,created_at desc);

alter table public.ad_reactions enable row level security;
alter table public.ad_saves enable row level security;
alter table public.ad_share_events enable row level security;
alter table public.ad_hidden_campaigns enable row level security;
alter table public.ad_reports enable row level security;

-- A campaign must be approved, funded, scheduled, attached to an open verified
-- business and have an approved creative before it can receive interactions.
create or replace function public.frnxup_ads_is_deliverable(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path=public,pg_temp
as $$
  select exists(
    select 1
    from public.ad_campaigns c
    join public.ad_business_accounts b on b.id=c.business_id
      and b.closed_at is null and b.verification_status='verified'
    where c.id=p_campaign_id
      and c.status in ('approved','active')
      and cardinality(coalesce(c.delivery_destinations,array[]::text[]))>0
      and (c.starts_at is null or c.starts_at<=now())
      and (c.ends_at is null or c.ends_at>now())
      and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
      and exists(select 1 from public.ad_creatives cr where cr.campaign_id=c.id and cr.review_status='approved')
      and exists(
        select 1 from public.ad_budget_ledger l
        where l.campaign_id=c.id and l.entry_type='funding'
        group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo
      )
  );
$$;
revoke all on function public.frnxup_ads_is_deliverable(uuid) from public,anon;
grant execute on function public.frnxup_ads_is_deliverable(uuid) to authenticated;

-- No direct SELECT access is needed: count/state is provided through a narrowly
-- scoped SECURITY DEFINER RPC, while users can mutate only their own rows.
drop policy if exists ad_reactions_insert_own on public.ad_reactions;
create policy ad_reactions_insert_own on public.ad_reactions for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and public.frnxup_ads_is_deliverable(campaign_id));
drop policy if exists ad_reactions_delete_own on public.ad_reactions;
create policy ad_reactions_delete_own on public.ad_reactions for delete to authenticated using(user_id=auth.uid());

drop policy if exists ad_saves_insert_own on public.ad_saves;
create policy ad_saves_insert_own on public.ad_saves for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and public.frnxup_ads_is_deliverable(campaign_id));
drop policy if exists ad_saves_delete_own on public.ad_saves;
create policy ad_saves_delete_own on public.ad_saves for delete to authenticated using(user_id=auth.uid());

drop policy if exists ad_share_events_insert_own on public.ad_share_events;
create policy ad_share_events_insert_own on public.ad_share_events for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and public.frnxup_ads_is_deliverable(campaign_id));

drop policy if exists ad_hidden_campaigns_insert_own on public.ad_hidden_campaigns;
create policy ad_hidden_campaigns_insert_own on public.ad_hidden_campaigns for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and public.frnxup_ads_is_deliverable(campaign_id));
drop policy if exists ad_hidden_campaigns_delete_own on public.ad_hidden_campaigns;
create policy ad_hidden_campaigns_delete_own on public.ad_hidden_campaigns for delete to authenticated using(user_id=auth.uid());

drop policy if exists ad_reports_insert_own on public.ad_reports;
create policy ad_reports_insert_own on public.ad_reports for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and public.frnxup_ads_is_deliverable(campaign_id));
drop policy if exists ad_reports_admin_select on public.ad_reports;
create policy ad_reports_admin_select on public.ad_reports for select to authenticated using(public.is_admin());
drop policy if exists ad_reports_admin_update on public.ad_reports;
create policy ad_reports_admin_update on public.ad_reports for update to authenticated using(public.is_admin()) with check(public.is_admin());

grant insert,delete on public.ad_reactions,public.ad_saves,public.ad_hidden_campaigns to authenticated;
grant insert on public.ad_share_events,public.ad_reports to authenticated;
grant select,update on public.ad_reports to authenticated;

-- Add the ad campaign as a first-class context to Frnxup's existing threaded
-- multimedia comments. Ad comments are keyed by campaign_id, not source_post_id.
alter table public.post_comments drop constraint if exists post_comments_context_type_check;
alter table public.post_comments add constraint post_comments_context_type_check
  check(context_type in ('post','reel','room','group','media','room_media','ad'));
alter table public.post_comments drop constraint if exists post_comments_context_target_check;
alter table public.post_comments add constraint post_comments_context_target_check check(
  (context_type in ('post','reel') and post_id=context_id)
  or (context_type in ('room','group','media','room_media','ad') and post_id is null)
);

create or replace function public.frnxup_can_access_comment_context(
  p_context_type text,p_context_id uuid,p_for_write boolean default false
) returns boolean
language plpgsql stable security definer
set search_path=public,pg_temp
as $$
begin
  if p_context_type not in ('post','reel','room','group','media','room_media','ad') or p_context_id is null then return false; end if;
  if p_for_write and (auth.uid() is null or not public.user_is_active(auth.uid()) or not public.site_setting_enabled('comments_enabled',true)) then return false; end if;
  if p_context_type in ('post','reel') then
    return exists(select 1 from public.posts p where p.id=p_context_id and p.status='published'
      and coalesce(p.comments_enabled,true)=true
      and (p.user_id=auth.uid() or p.visibility='public' or (p.visibility='friends' and public.are_friends(auth.uid(),p.user_id)))
      and not exists(select 1 from public.user_blocks b where (b.blocker_id=auth.uid() and b.blocked_id=p.user_id) or (b.blocker_id=p.user_id and b.blocked_id=auth.uid())));
  elsif p_context_type='media' then
    return public.frnxup_can_access_post_media(p_context_id,false);
  elsif p_context_type='room_media' then
    return public.frnxup_can_access_room_message_media(p_context_id,false);
  elsif p_context_type='room' then
    return auth.uid() is not null and exists(select 1 from public.room_messages rm join public.rooms r on r.id=rm.room_id and r.status='active' join public.room_members m on m.room_id=rm.room_id and m.user_id=auth.uid() and m.status='active' where rm.id=p_context_id and rm.status='published');
  elsif p_context_type='group' then
    return auth.uid() is not null and exists(select 1 from public.frnxup_group_comment_members gm where gm.group_id=p_context_id and gm.user_id=auth.uid() and gm.status='active');
  elsif p_context_type='ad' then
    return public.frnxup_ads_is_deliverable(p_context_id);
  end if;
  return false;
end;
$$;
revoke all on function public.frnxup_can_access_comment_context(text,uuid,boolean) from public,anon;
grant execute on function public.frnxup_can_access_comment_context(text,uuid,boolean) to anon,authenticated,service_role;

-- Reapply policies so ad discussions use the same protected comment/reaction
-- rules as other Frnxup discussion contexts.
drop policy if exists comments_read on public.post_comments;
create policy comments_read on public.post_comments for select to anon,authenticated
using(status in ('published','deleted') and public.frnxup_can_access_comment_context(context_type,context_id,false));
drop policy if exists comments_insert on public.post_comments;
create policy comments_insert on public.post_comments for insert to authenticated
with check(user_id=auth.uid() and public.frnxup_can_access_comment_context(context_type,context_id,true)
  and (context_type in ('room','group','room_media','ad') or public.site_setting_enabled('posting_enabled',true)));
drop policy if exists comments_update on public.post_comments;
create policy comments_update on public.post_comments for update to authenticated
using(user_id=auth.uid() and status='published' and public.user_is_active(auth.uid()))
with check(user_id=auth.uid() and status in ('published','deleted') and public.frnxup_can_access_comment_context(context_type,context_id,true));
drop policy if exists comment_reactions_read on public.comment_reactions;
create policy comment_reactions_read on public.comment_reactions for select to authenticated
using(exists(select 1 from public.post_comments c where c.id=comment_id and c.status in ('published','deleted') and public.frnxup_can_access_comment_context(c.context_type,c.context_id,false)));
drop policy if exists comment_reactions_insert on public.comment_reactions;
create policy comment_reactions_insert on public.comment_reactions for insert to authenticated
with check(user_id=auth.uid() and public.user_is_active(auth.uid()) and exists(select 1 from public.post_comments c where c.id=comment_id and c.status='published' and public.frnxup_can_access_comment_context(c.context_type,c.context_id,true)));
drop policy if exists comment_reactions_update on public.comment_reactions;
create policy comment_reactions_update on public.comment_reactions for update to authenticated
using(user_id=auth.uid()) with check(user_id=auth.uid() and exists(select 1 from public.post_comments c where c.id=comment_id and c.status='published' and public.frnxup_can_access_comment_context(c.context_type,c.context_id,true)));

-- Counts are per sponsored campaign, never mixed with the organic post that
-- may have been selected as the campaign's source creative.
drop function if exists public.frnxup_ads_action_counts(uuid[],text);
create function public.frnxup_ads_action_counts(p_campaign_ids uuid[],p_destination text)
returns table(campaign_id uuid,likes_count bigint,comments_count bigint,saves_count bigint,shares_count bigint,user_liked boolean,user_saved boolean,user_hidden boolean)
language sql stable security definer set search_path=public,pg_temp as $$
  select c.id,
    (select count(*) from public.ad_reactions r where r.campaign_id=c.id),
    (select count(*) from public.post_comments pc where pc.context_type='ad' and pc.context_id=c.id and pc.status='published'),
    (select count(*) from public.ad_saves s where s.campaign_id=c.id),
    (select count(*) from public.ad_share_events sh where sh.campaign_id=c.id),
    exists(select 1 from public.ad_reactions r where r.campaign_id=c.id and r.user_id=auth.uid()),
    exists(select 1 from public.ad_saves s where s.campaign_id=c.id and s.user_id=auth.uid()),
    exists(select 1 from public.ad_hidden_campaigns h where h.campaign_id=c.id and h.user_id=auth.uid())
  from public.ad_campaigns c
  where auth.uid() is not null and c.id=any(coalesce(p_campaign_ids,array[]::uuid[]))
    and p_destination in ('general_live','creator_feeds')
    and p_destination=any(c.delivery_destinations)
    and public.frnxup_ads_is_deliverable(c.id);
$$;
revoke all on function public.frnxup_ads_action_counts(uuid[],text) from public,anon;
grant execute on function public.frnxup_ads_action_counts(uuid[],text) to authenticated;

-- Persist Hide Ad across sessions and feed reloads while retaining an advertiser's
-- own preview. This replaces only the feed selector; delivery destinations remain.
create or replace function public.frnxup_ads_get_feed(p_limit integer default 10,p_destination text default 'general_live')
returns table(campaign_id uuid,creative_id uuid,business_name text,headline text,body text,media_path text,media_type text,call_to_action text,destination_url text)
language sql stable security definer set search_path=public,pg_temp as $$
  select c.id,cr.id,b.business_name,
    coalesce(nullif(cr.headline,''),nullif(left(p.body,100),''),c.campaign_name),
    coalesce(nullif(cr.body,''),p.body,''),
    coalesce(nullif(cr.media_path,''),p.media_path),
    case when nullif(cr.media_path,'') is null then coalesce(p.media_type,cr.media_type) else cr.media_type end,
    cr.call_to_action,coalesce(cr.destination_url,c.destination_url)
  from public.ad_campaigns c
  join public.ad_business_accounts b on b.id=c.business_id and b.closed_at is null
  join lateral(select x.* from public.ad_creatives x where x.campaign_id=c.id and x.review_status='approved' order by x.created_at desc limit 1) cr on true
  left join public.posts p on p.id=c.source_post_id
  where auth.uid() is not null
    and p_destination in ('general_live','creator_feeds')
    and p_destination=any(c.delivery_destinations)
    and c.status in ('approved','active') and b.verification_status='verified'
    and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
    and (c.starts_at is null or c.starts_at<=now()) and (c.ends_at is null or c.ends_at>now())
    and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding' group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
    and (c.owner_user_id=auth.uid() or public.is_admin() or not exists(select 1 from public.ad_hidden_campaigns h where h.campaign_id=c.id and h.user_id=auth.uid()))
    and (c.owner_user_id=auth.uid() or public.is_admin()
      or c.target_country is null or lower(c.target_country) in ('all','global')
      or not exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public' and pl.country is not null)
      or exists(select 1 from public.profile_locations pl where pl.profile_id=auth.uid() and pl.location_visibility='public' and lower(pl.country)=lower(c.target_country) and (c.target_state is null or lower(pl.state)=lower(c.target_state))))
    and (c.owner_user_id=auth.uid() or public.is_admin()
      or c.target_category is null or c.target_category=''
      or not exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public' and cardinality(pd.interests)>0)
      or exists(select 1 from public.profile_details pd where pd.profile_id=auth.uid() and pd.details_visibility='public' and exists(select 1 from unnest(pd.interests) interest where lower(interest) like '%'||lower(c.target_category)||'%')))
    and (c.owner_user_id=auth.uid() or public.is_admin() or not exists(select 1 from public.ad_impressions seen where seen.campaign_id=c.id and seen.viewer_user_id=auth.uid() and seen.impression_day=current_date and seen.feed_destination=p_destination))
  order by c.created_at desc
  limit greatest(1,least(coalesce(p_limit,10),10));
$$;
revoke all on function public.frnxup_ads_get_feed(integer,text) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer,text) to authenticated;

-- Extend the advertiser's existing summary so the Business Centre can report
-- real sponsored-post engagement as well as paid impressions and clicks.
create or replace function public.frnxup_ads_business_summary()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare
  v_business public.ad_business_accounts%rowtype;
  v_campaigns integer; v_spend bigint; v_impressions bigint; v_clicks bigint;
  v_likes bigint; v_comments bigint; v_saves bigint; v_shares bigint;
begin
  select * into v_business from public.ad_business_accounts where owner_user_id=auth.uid();
  if not found then return jsonb_build_object('has_business',false); end if;
  select count(*) into v_campaigns from public.ad_campaigns where business_id=v_business.id;
  select coalesce(sum(case when entry_type='spend' then -amount_kobo else 0 end),0) into v_spend from public.ad_budget_ledger where business_id=v_business.id;
  select count(*) into v_impressions from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_clicks from public.ad_clicks i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_likes from public.ad_reactions r join public.ad_campaigns c on c.id=r.campaign_id where c.business_id=v_business.id;
  select count(*) into v_comments from public.post_comments pc join public.ad_campaigns c on c.id=pc.context_id where c.business_id=v_business.id and pc.context_type='ad' and pc.status='published';
  select count(*) into v_saves from public.ad_saves s join public.ad_campaigns c on c.id=s.campaign_id where c.business_id=v_business.id;
  select count(*) into v_shares from public.ad_share_events sh join public.ad_campaigns c on c.id=sh.campaign_id where c.business_id=v_business.id;
  return jsonb_build_object('has_business',true,'business',to_jsonb(v_business),'campaign_count',v_campaigns,
    'spend_kobo',v_spend,'impressions',v_impressions,'clicks',v_clicks,
    'likes',v_likes,'comments',v_comments,'saves',v_saves,'shares',v_shares);
end;
$$;
revoke all on function public.frnxup_ads_business_summary() from public,anon;
grant execute on function public.frnxup_ads_business_summary() to authenticated;

commit;
