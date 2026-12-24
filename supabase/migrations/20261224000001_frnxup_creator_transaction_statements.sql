-- FRNXUP CREATOR MONETIZATION — PHASE 5: TRANSACTION HISTORY & STATEMENTS
-- Read-only creator access to the existing USD earnings ledger.
-- No balances, payout states or ledger entries are created or modified here.

begin;

create or replace function public.frnxup_monetization_creator_transactions(
  p_page_id uuid,
  p_from date default null,
  p_to date default null,
  p_entry_type text default 'all',
  p_search text default null,
  p_limit integer default 25,
  p_offset integer default 0,
  p_snapshot_at timestamptz default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path=public,auth,pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_limit integer := greatest(1,least(coalesce(p_limit,25),1000));
  v_offset integer := greatest(0,coalesce(p_offset,0));
  v_search text := lower(trim(coalesce(p_search,'')));
  v_rows jsonb := '[]'::jsonb;
  v_total bigint := 0;
  v_credits bigint := 0;
  v_adjustments bigint := 0;
  v_reversals bigint := 0;
  v_net bigint := 0;
  v_snapshot_at timestamptz := coalesce(p_snapshot_at,statement_timestamp());
  v_entry_type text := coalesce(p_entry_type,'all');
begin
  if v_user is null then
    raise exception 'Sign in to view creator transactions';
  end if;
  if p_page_id is null then
    raise exception 'Select a Frnxup Page to view its transactions';
  end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner is distinct from v_user then
    raise exception 'This Page is not owned by your signed-in account';
  end if;
  if p_from is not null and p_to is not null and p_to < p_from then
    raise exception 'The end date cannot be earlier than the start date';
  end if;
  if v_entry_type not in ('all','earning','adjustment','reversal') then
    raise exception 'Invalid transaction type filter';
  end if;

  with filtered as (
    select l.id, l.entry_type, l.amount_usd_cents, l.currency_code,
      l.description, l.qualified_ad_impressions, l.created_at, l.period_id
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id
      and l.owner_user_id=v_user
      and l.currency_code='USD'
      and l.amount_usd_cents is not null
      and l.created_at <= v_snapshot_at
      and (p_from is null or l.created_at >= p_from::timestamptz)
      and (p_to is null or l.created_at < (p_to + 1)::timestamptz)
      and (v_entry_type='all' or l.entry_type=v_entry_type)
      and (v_search='' or
        lower(l.description) like '%'||v_search||'%' or
        lower(l.id::text) like '%'||replace(v_search,'frx-','')||'%' or
        lower('frx-'||replace(l.id::text,'-','')) like '%'||v_search||'%')
  )
  select count(*),
    coalesce(sum(case when entry_type='earning' then amount_usd_cents else 0 end),0),
    coalesce(sum(case when entry_type='adjustment' then amount_usd_cents else 0 end),0),
    coalesce(sum(case when entry_type='reversal' then amount_usd_cents else 0 end),0),
    coalesce(sum(amount_usd_cents),0)
  into v_total,v_credits,v_adjustments,v_reversals,v_net
  from filtered;

  with filtered as (
    select l.id, l.entry_type, l.amount_usd_cents, l.description,
      l.qualified_ad_impressions, l.created_at, l.period_id
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id
      and l.owner_user_id=v_user
      and l.currency_code='USD'
      and l.amount_usd_cents is not null
      and l.created_at <= v_snapshot_at
      and (p_from is null or l.created_at >= p_from::timestamptz)
      and (p_to is null or l.created_at < (p_to + 1)::timestamptz)
      and (v_entry_type='all' or l.entry_type=v_entry_type)
      and (v_search='' or
        lower(l.description) like '%'||v_search||'%' or
        lower(l.id::text) like '%'||replace(v_search,'frx-','')||'%' or
        lower('frx-'||replace(l.id::text,'-','')) like '%'||v_search||'%')
    order by l.created_at desc, l.id desc
    limit v_limit offset v_offset
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',id,
    'reference','FRX-'||upper(replace(id::text,'-','')),
    'entry_type',entry_type,
    'amount_usd_cents',amount_usd_cents,
    'currency_code','USD',
    'description',description,
    'qualified_ad_impressions',qualified_ad_impressions,
    'created_at',created_at,
    'period_id',period_id,
    'status','recorded'
  ) order by created_at desc, id desc),'[]'::jsonb)
  into v_rows from filtered;

  return jsonb_build_object(
    'ok',true,
    'page_id',p_page_id,
    'currency_code','USD',
    'rows',v_rows,
    'total_count',v_total,
    'limit',v_limit,
    'offset',v_offset,
    'snapshot_at',v_snapshot_at,
    'summary',jsonb_build_object(
      'credits_usd_cents',v_credits,
      'adjustments_usd_cents',v_adjustments,
      'reversals_usd_cents',v_reversals,
      'net_usd_cents',v_net
    )
  );
end;
$$;

revoke all on function public.frnxup_monetization_creator_transactions(uuid,date,date,text,text,integer,integer,timestamptz) from public,anon;
grant execute on function public.frnxup_monetization_creator_transactions(uuid,date,date,text,text,integer,integer,timestamptz) to authenticated;

comment on function public.frnxup_monetization_creator_transactions(uuid,date,date,text,text,integer,integer,timestamptz) is
  'Phase 5 read-only creator transaction history. Returns only the authenticated Page owner’s USD creator ledger rows; never permits direct ledger access or writes.';

commit;
