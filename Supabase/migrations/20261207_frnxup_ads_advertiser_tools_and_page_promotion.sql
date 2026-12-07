-- FRNXUP ADS PHASE 2
-- Advertiser business closure, safe campaign controls, Page-post promotion,
-- owner-uploaded ad media, and delayed cleanup of unused Ads uploads.

create extension if not exists pgcrypto;

-- The shared private media bucket already permits the platform's common image/video
-- formats. Add QuickTime explicitly so MOV uploads accepted by the form are also
-- accepted by Supabase Storage. Preserve every existing allowed MIME type.
update storage.buckets
set allowed_mime_types = (
  select array_agg(distinct allowed.value)
  from unnest(coalesce(allowed_mime_types, array[]::text[]) || array['video/quicktime']) as allowed(value)
)
where id='frnxup-media';

-- A closed business is hidden from its owner's active Business Centre but retained
-- for payment, audit, and campaign history. A member may register a new business.
alter table public.ad_business_accounts
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by uuid references public.profiles(id),
  add column if not exists closure_reason text,
  add column if not exists financial_review_required boolean not null default false;

alter table public.ad_business_accounts
  drop constraint if exists ad_business_accounts_owner_user_id_key;
create unique index if not exists ad_business_accounts_one_open_per_owner_idx
  on public.ad_business_accounts(owner_user_id) where closed_at is null;
create index if not exists ad_business_accounts_closed_idx
  on public.ad_business_accounts(closed_at,created_at desc);

alter table public.ad_campaigns
  add column if not exists source_post_id uuid references public.posts(id) on delete set null;
create index if not exists ad_campaigns_source_post_idx
  on public.ad_campaigns(source_post_id) where source_post_id is not null;

alter table public.ad_creatives add column if not exists review_notes text;

-- Audit queue for Ads-only uploads. Files are retained for 30 days after they
-- are detached, then removed only if no post or creative still references them.
create table if not exists public.ad_media_cleanup_queue (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  requested_at timestamptz not null default now(),
  delete_after timestamptz not null default (now() + interval '30 days'),
  status text not null default 'pending' check (status in ('pending','processed','failed')),
  processed_at timestamptz,
  last_error text
);
create index if not exists ad_media_cleanup_due_idx
  on public.ad_media_cleanup_queue(status,delete_after);
alter table public.ad_media_cleanup_queue enable row level security;
drop policy if exists ad_media_cleanup_admin_select on public.ad_media_cleanup_queue;
create policy ad_media_cleanup_admin_select on public.ad_media_cleanup_queue
  for select to authenticated using (public.is_admin());
grant select on public.ad_media_cleanup_queue to authenticated;

create or replace function public.frnxup_ads_queue_detached_media()
returns trigger language plpgsql security definer set search_path=public
as $$
declare v_detached boolean:=false;
begin
  if old.media_path is not null and old.media_path ~ '^[0-9a-fA-F-]{36}/ads/' then
    if tg_op='DELETE' then
      v_detached:=true;
    else
      v_detached:=new.media_path is distinct from old.media_path;
    end if;
  end if;
  if v_detached then
    insert into public.ad_media_cleanup_queue(storage_path,delete_after,status,last_error)
    values(old.media_path,now() + interval '30 days','pending',null)
    on conflict(storage_path) do update
      set delete_after=greatest(public.ad_media_cleanup_queue.delete_after,excluded.delete_after),
          status='pending',last_error=null,processed_at=null;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists frnxup_ads_creative_media_cleanup on public.ad_creatives;
create trigger frnxup_ads_creative_media_cleanup
after update of media_path or delete on public.ad_creatives
for each row execute function public.frnxup_ads_queue_detached_media();

-- Reject forged Page-post promotions and cross-member media paths. Existing HTTPS
-- creative URLs remain supported for compatibility with campaigns already saved.
create or replace function public.frnxup_ads_validate_source_post()
returns trigger language plpgsql security definer set search_path=public
as $$
declare v_ok boolean;
begin
  if new.source_post_id is null or public.is_admin() then return new; end if;
  select exists(
    select 1 from public.posts p
    join public.frnxup_pages pg on pg.id=p.page_id
    where p.id=new.source_post_id
      and p.user_id=auth.uid()
      and p.status='published'
      and p.visibility='public'
      and pg.owner_user_id=auth.uid()
      and pg.status='active'
      and pg.visibility_mode='public'
  ) into v_ok;
  if not v_ok then raise exception 'Only your own published public Frnxup Page post can be promoted'; end if;
  return new;
end $$;
drop trigger if exists frnxup_ads_campaign_source_post_guard on public.ad_campaigns;
create trigger frnxup_ads_campaign_source_post_guard
before insert or update of source_post_id on public.ad_campaigns
for each row execute function public.frnxup_ads_validate_source_post();

create or replace function public.frnxup_ads_validate_creative_media()
returns trigger language plpgsql security definer set search_path=public
as $$
declare v_ok boolean;
begin
  if new.media_path is null or new.media_path='' or new.media_path ~* '^https://' or public.is_admin() then return new; end if;
  if split_part(new.media_path,'/',1)=auth.uid()::text
     and split_part(new.media_path,'/',2)='ads' then return new; end if;
  select exists(
    select 1 from public.posts p
    join public.frnxup_pages pg on pg.id=p.page_id
    where p.user_id=auth.uid() and p.status='published' and p.visibility='public'
      and pg.owner_user_id=auth.uid() and pg.status='active' and pg.visibility_mode='public'
      and (p.media_path=new.media_path or exists(
        select 1 from public.post_media pm where pm.post_id=p.id and pm.media_path=new.media_path
      ))
  ) into v_ok;
  if not v_ok then raise exception 'Creative media must be an Ads upload or media from your own public Page post'; end if;
  return new;
end $$;
drop trigger if exists frnxup_ads_creative_media_guard on public.ad_creatives;
create trigger frnxup_ads_creative_media_guard
before insert or update of media_path on public.ad_creatives
for each row execute function public.frnxup_ads_validate_creative_media();

-- Closed business records cannot be used to create, submit, edit or pay for
-- additional advertiser campaigns after the soft-close action.
drop policy if exists ad_business_update_owner_pending on public.ad_business_accounts;
create policy ad_business_update_owner_pending on public.ad_business_accounts
  for update to authenticated using (owner_user_id=auth.uid() and closed_at is null and verification_status in ('pending','rejected'))
  with check (owner_user_id=auth.uid() and closed_at is null and verification_status in ('pending','rejected'));

drop policy if exists ad_campaign_insert_owner_draft on public.ad_campaigns;
create policy ad_campaign_insert_owner_draft on public.ad_campaigns
  for insert to authenticated with check (
    owner_user_id=auth.uid() and status='draft' and exists(
      select 1 from public.ad_business_accounts b where b.id=business_id and b.owner_user_id=auth.uid()
        and b.closed_at is null and b.verification_status in ('pending','verified','rejected')
    )
  );
drop policy if exists ad_campaign_update_owner_draft on public.ad_campaigns;
create policy ad_campaign_update_owner_draft on public.ad_campaigns
  for update to authenticated using (
    owner_user_id=auth.uid() and status='draft' and exists(
      select 1 from public.ad_business_accounts b where b.id=business_id and b.owner_user_id=auth.uid() and b.closed_at is null
    )
  ) with check (
    owner_user_id=auth.uid() and status='draft' and exists(
      select 1 from public.ad_business_accounts b where b.id=business_id and b.owner_user_id=auth.uid() and b.closed_at is null
    )
  );
drop policy if exists ad_payment_insert_owner on public.ad_campaign_payments;
create policy ad_payment_insert_owner on public.ad_campaign_payments
  for insert to authenticated with check (
    payer_user_id=auth.uid() and status='submitted'
    and exists(
      select 1 from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id
      where c.id=campaign_id and c.owner_user_id=auth.uid() and b.owner_user_id=auth.uid()
        and b.closed_at is null and c.status='pending_payment' and amount_kobo>=c.total_budget_kobo
    )
  );

create or replace function public.frnxup_ads_submit_campaign(p_campaign_id uuid)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_campaign public.ad_campaigns%rowtype; v_funded_kobo bigint; v_next_status text;
begin
  select * into v_campaign from public.ad_campaigns where id=p_campaign_id and owner_user_id=auth.uid() for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status not in ('draft','rejected') then raise exception 'Campaign cannot be submitted from its current status'; end if;
  if not exists(select 1 from public.ad_business_accounts where id=v_campaign.business_id and owner_user_id=auth.uid()
    and verification_status='verified' and closed_at is null) then
    raise exception 'Your business must be verified and open before submitting a campaign';
  end if;
  if v_campaign.total_budget_kobo < (select minimum_campaign_kobo from public.ad_platform_settings where id=true) then
    raise exception 'Campaign budget is below the current Frnxup minimum';
  end if;
  if not exists(select 1 from public.ad_creatives where campaign_id=p_campaign_id) then
    raise exception 'Add at least one advertisement creative first';
  end if;
  select coalesce(sum(amount_kobo),0) into v_funded_kobo from public.ad_budget_ledger
    where campaign_id=p_campaign_id and entry_type='funding';
  v_next_status := case when v_funded_kobo >= v_campaign.total_budget_kobo then 'pending_review' else 'pending_payment' end;
  update public.ad_campaigns set status=v_next_status,updated_at=now() where id=p_campaign_id;
  return jsonb_build_object('ok',true,'status',v_next_status,'already_funded',v_next_status='pending_review');
end $$;
revoke all on function public.frnxup_ads_submit_campaign(uuid) from public,anon;
grant execute on function public.frnxup_ads_submit_campaign(uuid) to authenticated;

-- Soft-close an advertiser profile. Active delivery is stopped immediately;
-- payment records, ledger entries, campaigns and creatives remain auditable.
create or replace function public.frnxup_ads_close_business(p_reason text default null)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_business public.ad_business_accounts%rowtype; v_financial_review boolean;
begin
  if auth.uid() is null then raise exception 'Sign in to close your business profile'; end if;
  select * into v_business from public.ad_business_accounts
    where owner_user_id=auth.uid() and closed_at is null for update;
  if not found then raise exception 'No active advertiser business was found'; end if;

  select exists(
    select 1 from public.ad_budget_ledger l where l.business_id=v_business.id and l.entry_type='funding'
  ) or exists(
    select 1 from public.ad_campaign_payments p where p.business_id=v_business.id and p.status in ('submitted','under_review','confirmed')
  ) into v_financial_review;

  update public.ad_campaigns
    set status=case
      when status in ('draft','pending_payment','rejected') then 'cancelled'
      when status in ('pending_review','approved','active') then 'paused'
      else status end,
      updated_at=now()
    where business_id=v_business.id and status not in ('completed','cancelled','paused');

  update public.ad_business_accounts
    set closed_at=now(),closed_by=auth.uid(),closure_reason=nullif(left(coalesce(p_reason,''),500),''),
        financial_review_required=v_financial_review,updated_at=now()
    where id=v_business.id;

  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'close','business',v_business.id,
    jsonb_build_object('financial_review_required',v_financial_review,'reason',left(coalesce(p_reason,''),500)));

  return jsonb_build_object('ok',true,'closed',true,'financial_review_required',v_financial_review,
    'message',case when v_financial_review then 'Business closed. Frnxup retained the financial history for administrator review.'
                   else 'Business closed. Historical records were retained.' end);
end $$;
revoke all on function public.frnxup_ads_close_business(text) from public,anon;
grant execute on function public.frnxup_ads_close_business(text) to authenticated;

-- Frnxup administrators cannot approve or reactivate a campaign belonging
-- to a business that has been closed by its owner.
create or replace function public.frnxup_ads_admin_review(p_entity text,p_id uuid,p_action text,p_note text default null)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_status text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if p_entity='business' then
    v_status := case p_action when 'approve' then 'verified' when 'reject' then 'rejected' when 'suspend' then 'suspended' else null end;
    if v_status is null then raise exception 'Invalid business action'; end if;
    update public.ad_business_accounts set verification_status=v_status,verification_notes=p_note,updated_at=now()
      where id=p_id and closed_at is null;
  elsif p_entity='campaign' then
    v_status := case p_action when 'approve' then 'approved' when 'activate' then 'active' when 'pause' then 'paused' when 'reject' then 'rejected' when 'complete' then 'completed' else null end;
    if v_status is null then raise exception 'Invalid campaign action'; end if;
    if p_action in ('approve','activate') and not exists(
      select 1 from public.ad_campaigns c join public.ad_business_accounts b on b.id=c.business_id
      where c.id=p_id and b.closed_at is null
    ) then raise exception 'A closed advertiser business cannot be approved or activated'; end if;
    if p_action in ('approve','activate') and not exists(
      select 1 from public.ad_campaigns c
      where c.id=p_id
        and exists(select 1 from public.ad_creatives cr where cr.campaign_id=c.id and cr.review_status='approved')
        and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
          group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
    ) then raise exception 'Campaign needs an approved creative and fully confirmed funding before activation'; end if;
    update public.ad_campaigns set status=v_status,admin_notes=p_note,updated_at=now() where id=p_id;
  elsif p_entity='creative' then
    v_status := case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid creative action'; end if;
    update public.ad_creatives set review_status=v_status,review_notes=p_note where id=p_id;
  elsif p_entity='payment' then
    v_status := case p_action when 'confirm' then 'confirmed' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid payment action'; end if;
    update public.ad_campaign_payments set status=v_status,reviewed_by=auth.uid(),reviewed_at=now(),admin_note=p_note where id=p_id;
    if p_action='confirm' then
      insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,description,created_by)
      select business_id,campaign_id,id,'funding',amount_kobo,'Confirmed advertiser campaign funding',auth.uid()
        from public.ad_campaign_payments where id=p_id on conflict do nothing;
      update public.ad_campaigns set status='pending_review',updated_at=now()
        where id=(select campaign_id from public.ad_campaign_payments where id=p_id) and status in ('draft','pending_payment');
    end if;
  else raise exception 'Unsupported entity'; end if;
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),p_action,p_entity,p_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end $$;
revoke all on function public.frnxup_ads_admin_review(text,uuid,text,text) from public,anon;
grant execute on function public.frnxup_ads_admin_review(text,uuid,text,text) to authenticated;

-- Admin-only acknowledgement after a closed advertiser's balances, refunds and
-- disputed payment claims have actually been reconciled outside this database.
create or replace function public.frnxup_ads_resolve_business_financial_review(p_business_id uuid,p_note text)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_name text;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  if nullif(trim(coalesce(p_note,'')),'') is null then raise exception 'Enter a reconciliation note before resolving this review'; end if;
  update public.ad_business_accounts set financial_review_required=false,updated_at=now()
    where id=p_business_id and closed_at is not null returning business_name into v_name;
  if not found then raise exception 'Closed business record not found'; end if;
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
    values(auth.uid(),'resolve_financial_review','business',p_business_id,jsonb_build_object('business_name',v_name,'note',left(p_note,1000)));
  return jsonb_build_object('ok',true,'financial_review_required',false);
end $$;
revoke all on function public.frnxup_ads_resolve_business_financial_review(uuid,text) from public,anon;
grant execute on function public.frnxup_ads_resolve_business_financial_review(uuid,text) to authenticated;

-- Advertisers may pause funded/reviewed campaigns, but cannot reactivate them or
-- bypass the Frnxup review and funding workflow.
create or replace function public.frnxup_ads_advertiser_control(p_campaign_id uuid,p_action text)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_campaign public.ad_campaigns%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in to manage this campaign'; end if;
  if p_action <> 'pause' then raise exception 'Only campaign pausing is available to advertisers'; end if;
  select c.* into v_campaign from public.ad_campaigns c
    join public.ad_business_accounts b on b.id=c.business_id
    where c.id=p_campaign_id and c.owner_user_id=auth.uid() and b.owner_user_id=auth.uid() and b.closed_at is null
    for update of c;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status not in ('active','approved','pending_review') then
    raise exception 'Only active or reviewed campaigns can be paused';
  end if;
  update public.ad_campaigns set status='paused',updated_at=now() where id=p_campaign_id;
  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),'advertiser_pause','campaign',p_campaign_id,'{}'::jsonb);
  return jsonb_build_object('ok',true,'status','paused');
end $$;
revoke all on function public.frnxup_ads_advertiser_control(uuid,text) from public,anon;
grant execute on function public.frnxup_ads_advertiser_control(uuid,text) to authenticated;

-- Keep closed businesses out of live sponsored delivery.
create or replace function public.frnxup_ads_get_feed(p_limit integer default 2)
returns table(campaign_id uuid, creative_id uuid, business_name text, headline text, body text, media_path text, media_type text, call_to_action text, destination_url text)
language sql stable security definer set search_path=public
as $$
  select c.id,cr.id,b.business_name,cr.headline,cr.body,cr.media_path,cr.media_type,cr.call_to_action,
         coalesce(cr.destination_url,c.destination_url)
  from public.ad_campaigns c
  join public.ad_business_accounts b on b.id=c.business_id and b.closed_at is null
  join public.ad_creatives cr on cr.campaign_id=c.id and cr.review_status='approved'
  where c.status='active' and b.verification_status='verified'
    and coalesce((select s.ads_enabled from public.ad_platform_settings s where s.id=true),true)
    and (c.starts_at is null or c.starts_at<=now()) and (c.ends_at is null or c.ends_at>now())
    and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
      group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
    and not exists(select 1 from public.ad_impressions seen where seen.campaign_id=c.id
      and seen.viewer_user_id=auth.uid() and seen.impression_day=current_date)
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
revoke all on function public.frnxup_ads_get_feed(integer) from public,anon;
grant execute on function public.frnxup_ads_get_feed(integer) to authenticated;

-- Signed URLs for Ads media are available to viewers only while an approved,
-- funded campaign is actually running; administrators can inspect all creatives.
create or replace function public.frnxup_ads_media_is_deliverable(p_storage_path text)
returns boolean language sql stable security definer set search_path=public
as $$
  select public.is_admin() or exists(
    select 1 from public.ad_creatives cr
    join public.ad_campaigns c on c.id=cr.campaign_id
    join public.ad_business_accounts b on b.id=c.business_id
    where cr.media_path=p_storage_path and cr.review_status='approved'
      and c.status='active' and b.verification_status='verified' and b.closed_at is null
      and (c.starts_at is null or c.starts_at<=now()) and (c.ends_at is null or c.ends_at>now())
      and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id and l.entry_type='funding'
        group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
  );
$$;
revoke all on function public.frnxup_ads_media_is_deliverable(text) from public;
grant execute on function public.frnxup_ads_media_is_deliverable(text) to anon,authenticated;

drop policy if exists frnxup_ads_media_select_active on storage.objects;
create policy frnxup_ads_media_select_active on storage.objects
for select to anon,authenticated using (
  bucket_id='frnxup-media' and public.frnxup_ads_media_is_deliverable(name)
);
drop policy if exists frnxup_ads_media_delete_own on storage.objects;
create policy frnxup_ads_media_delete_own on storage.objects
for delete to authenticated using (
  bucket_id='frnxup-media' and split_part(name,'/',1)=auth.uid()::text and split_part(name,'/',2)='ads'
);

-- Summary reports only the advertiser's current, open business. Previous closed
-- business financial records remain available to Frnxup administrators.
create or replace function public.frnxup_ads_business_summary()
returns jsonb language plpgsql stable security definer set search_path=public
as $$
declare v_business public.ad_business_accounts%rowtype; v_campaigns integer; v_spend bigint; v_impressions bigint; v_clicks bigint;
begin
  select * into v_business from public.ad_business_accounts where owner_user_id=auth.uid() and closed_at is null;
  if not found then return jsonb_build_object('has_business',false); end if;
  select count(*) into v_campaigns from public.ad_campaigns where business_id=v_business.id;
  select coalesce(sum(case when entry_type='spend' then -amount_kobo else 0 end),0)
    into v_spend from public.ad_budget_ledger where business_id=v_business.id;
  select count(*) into v_impressions from public.ad_impressions i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  select count(*) into v_clicks from public.ad_clicks i join public.ad_campaigns c on c.id=i.campaign_id where c.business_id=v_business.id;
  return jsonb_build_object('has_business',true,'business',to_jsonb(v_business),'campaign_count',v_campaigns,
    'spend_kobo',v_spend,'impressions',v_impressions,'clicks',v_clicks);
end $$;
revoke all on function public.frnxup_ads_business_summary() from public,anon;
grant execute on function public.frnxup_ads_business_summary() to authenticated;

create or replace function public.frnxup_ads_admin_summary()
returns jsonb language plpgsql stable security definer set search_path=public
as $$
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;
  return jsonb_build_object(
    'businesses',(select count(*) from public.ad_business_accounts where closed_at is null),
    'closed_businesses',(select count(*) from public.ad_business_accounts where closed_at is not null),
    'businesses_needing_financial_review',(select count(*) from public.ad_business_accounts where closed_at is not null and financial_review_required),
    'pending_businesses',(select count(*) from public.ad_business_accounts where closed_at is null and verification_status='pending'),
    'campaigns',(select count(*) from public.ad_campaigns),
    'pending_campaigns',(select count(*) from public.ad_campaigns where status in ('pending_review','pending_payment')),
    'payments_pending',(select count(*) from public.ad_campaign_payments where status in ('submitted','under_review')),
    'confirmed_funding_kobo',(select coalesce(sum(amount_kobo),0) from public.ad_budget_ledger where entry_type='funding'),
    'impressions',(select count(*) from public.ad_impressions),'clicks',(select count(*) from public.ad_clicks),
    'media_cleanup_pending',(select count(*) from public.ad_media_cleanup_queue where status='pending')
  );
end $$;
revoke all on function public.frnxup_ads_admin_summary() from public,anon;
grant execute on function public.frnxup_ads_admin_summary() to authenticated;

-- The original ad_business_accounts table grant deliberately excludes DELETE.
-- The new close/pause RPCs are the only advertiser routes for those actions.
grant usage on schema public to authenticated;
grant select,insert,update on public.ad_business_accounts to authenticated;
grant select,insert,update,delete on public.ad_campaigns to authenticated;
grant select,insert,update on public.ad_creatives to authenticated;
grant select,insert on public.ad_campaign_payments to authenticated;
