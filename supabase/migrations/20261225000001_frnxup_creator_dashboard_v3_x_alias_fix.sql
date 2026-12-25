-- Frnxup Creator Monetization dashboard v3 JSON aggregate alias repair
-- Fixes SQLSTATE 42703 (column "x" does not exist) by qualifying the
-- JSON output column from each derived table. No balances or records are changed.
begin;

create or replace function public.frnxup_monetization_creator_dashboard_v3(p_page_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,auth,pg_temp as $$
declare
  v_data jsonb; v_user uuid:=auth.uid(); v_owner uuid;
  v_usd_balance bigint:=0; v_usd_paid bigint:=0; v_usd_reserved bigint:=0;
  v_history jsonb:='[]'::jsonb; v_content jsonb:='[]'::jsonb; v_content_summary jsonb:='{}'::jsonb; v_daily jsonb:='[]'::jsonb;
begin
  if v_user is null then raise exception 'Sign in to access creator monetization'; end if;
  select owner_user_id into v_owner from public.frnxup_pages where id=p_page_id;
  if not found or v_owner<>v_user then raise exception 'This Page is not owned by your signed-in account'; end if;
  v_data:=public.frnxup_monetization_creator_dashboard_v2(p_page_id);

  select coalesce(sum(amount_usd_cents),0) into v_usd_balance
    from public.frnxup_monetization_earnings_ledger where page_id=p_page_id and currency_code='USD';
  select coalesce(sum(amount_kobo),0) into v_usd_paid
    from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='USD' and status='paid';
  select coalesce(sum(amount_kobo),0) into v_usd_reserved
    from public.frnxup_monetization_payouts where page_id=p_page_id and currency_code='USD' and status in ('under_review','approved','processing','requires_action');

  select coalesce(jsonb_agg(q.x),'[]'::jsonb) into v_history from (
    select jsonb_build_object('id',l.id,'entry_type',l.entry_type,'amount_usd_cents',l.amount_usd_cents,
      'qualified_ad_impressions',l.qualified_ad_impressions,'currency_code','USD','description',l.description,'created_at',l.created_at,'period_id',l.period_id) x
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id and l.currency_code='USD'
    order by l.created_at desc limit 20
  ) q;

  select coalesce(jsonb_agg(q.x order by q.x->>'day'),'[]'::jsonb) into v_daily from (
    select jsonb_build_object('day',l.created_at::date,'amount_usd_cents',sum(l.amount_usd_cents)::bigint,
      'qualified_ad_impressions',sum(l.qualified_ad_impressions)::bigint) x
    from public.frnxup_monetization_earnings_ledger l
    where l.page_id=p_page_id and l.currency_code='USD' and l.entry_type='earning'
      and l.created_at>=now()-interval '30 days'
    group by l.created_at::date
  ) q;

  if exists(select 1 from public.frnxup_monetization_accounts a where a.page_id=p_page_id and a.status='approved') then
    select coalesce(jsonb_agg(q.x),'[]'::jsonb) into v_content from (
      select jsonb_build_object(
        'post_id',c.post_id,'status',c.status,'review_note',c.review_note,'created_at',c.created_at,
        'updated_at',c.updated_at,'post_created_at',p.created_at,'body_preview',left(coalesce(p.body,''),180),
        'content_type',coalesce(p.content_type,p.media_type,'text'),'media_type',coalesce(p.media_type,'text'),
        'qualified_watch_seconds',coalesce((
          select sum(t.seconds)::bigint from (
            select w.watch_seconds as seconds from public.frnxup_monetization_watch_sessions w where w.post_id=c.post_id and w.watch_seconds>0
            union all
            select cs.qualified_seconds as seconds from public.frnxup_monetization_content_sessions cs where cs.post_id=c.post_id and cs.qualified_seconds>0
          ) t
        ),0),
        'qualified_unique_viewers',coalesce((
          select count(distinct t.viewer_user_id) from (
            select w.viewer_user_id from public.frnxup_monetization_watch_sessions w where w.post_id=c.post_id and w.watch_seconds>0
            union
            select cs.viewer_user_id from public.frnxup_monetization_content_sessions cs where cs.post_id=c.post_id and cs.qualified_seconds>0
          ) t
        ),0),
        'qualified_ad_impressions',coalesce((select count(*) from public.ad_impressions ai
          where ai.monetized_page_id=c.page_id and ai.monetized_post_id=c.post_id and ai.feed_destination='creator_feeds'
            and ai.viewer_user_id is not null),0),
        'lifetime_earned_usd_cents',coalesce((select sum(ce.amount_usd_cents) from public.frnxup_monetization_content_earnings ce where ce.post_id=c.post_id),0),
        'can_appeal',c.status in ('limited','not_eligible','suspended') and c.updated_at>now()-interval '30 days'
      ) x
      from public.frnxup_monetization_content c
      join public.posts p on p.id=c.post_id
      where c.page_id=p_page_id
      order by c.updated_at desc limit 60
    ) q;
    select coalesce(jsonb_object_agg(status,total),'{}'::jsonb) into v_content_summary from (
      select status,count(*)::integer total from public.frnxup_monetization_content where page_id=p_page_id group by status
    ) q;
  end if;

  return v_data||jsonb_build_object(
    'earnings',jsonb_build_object('currency_code','USD','available_usd_cents',greatest(0,v_usd_balance-v_usd_paid-v_usd_reserved),
      'lifetime_usd_cents',v_usd_balance,'paid_usd_cents',v_usd_paid,'reserved_usd_cents',v_usd_reserved,
      'minimum_payout_usd_cents',coalesce((v_data->>'minimum_payout_usd_cents')::bigint,5000),'payouts_enabled',false),
    'earning_history',v_history,'daily_earnings',v_daily,'payouts','[]'::jsonb,'payouts_enabled',false,
    'payout_note','Creator revenue is recorded in USD. USD withdrawals will be enabled when Frnxup completes and verifies the USD disbursement rail.',
    'content',v_content,'content_summary',v_content_summary
  );
end $$;
revoke all on function public.frnxup_monetization_creator_dashboard_v3(uuid) from public,anon;
grant execute on function public.frnxup_monetization_creator_dashboard_v3(uuid) to authenticated;

commit;
