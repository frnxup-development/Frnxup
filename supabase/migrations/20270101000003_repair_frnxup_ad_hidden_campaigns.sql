-- Repair for installations where the sponsored-feed migration was applied
-- before the sponsored-ad interaction tables existed.
-- Safe to run more than once.
begin;

create table if not exists public.ad_hidden_campaigns (
  campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create index if not exists ad_hidden_campaigns_user_created_idx
  on public.ad_hidden_campaigns(user_id, created_at desc);

alter table public.ad_hidden_campaigns enable row level security;

-- Recreate the deliverability guard used by the original interaction migration.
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

revoke all on function public.frnxup_ads_is_deliverable(uuid) from public, anon;
grant execute on function public.frnxup_ads_is_deliverable(uuid) to authenticated;

drop policy if exists ad_hidden_campaigns_insert_own on public.ad_hidden_campaigns;
create policy ad_hidden_campaigns_insert_own
  on public.ad_hidden_campaigns for insert to authenticated
  with check (
    user_id=auth.uid()
    and public.user_is_active(auth.uid())
    and public.frnxup_ads_is_deliverable(campaign_id)
  );

drop policy if exists ad_hidden_campaigns_delete_own on public.ad_hidden_campaigns;
create policy ad_hidden_campaigns_delete_own
  on public.ad_hidden_campaigns for delete to authenticated
  using (user_id=auth.uid());

grant insert, delete on public.ad_hidden_campaigns to authenticated;

commit;
