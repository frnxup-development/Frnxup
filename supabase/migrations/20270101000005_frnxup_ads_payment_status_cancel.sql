-- Reconcile advertiser campaign state from trusted payment records and provide a safe
-- cancellation path for unpaid checkouts. Provider-confirmed settlement always wins
-- over a local cancellation so a real charge is never lost; an unpaid cancellation returns the saved campaign to draft.
begin;

-- Rebuild advertiser-visible campaign funding from verified payment/ledger rows.
-- This also repairs payment rows confirmed by the administrator before the old
-- admin-review routine incorrectly moved a partially-funded campaign to review.
create or replace function public.frnxup_ads_sync_my_campaign_payment_statuses()
returns jsonb
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_campaign public.ad_campaigns%rowtype;
  v_locked_campaign public.ad_campaigns%rowtype;
  v_tx_id uuid;
  v_payment_id uuid;
  v_funded bigint;
  v_payment_rows integer:=0;
  v_campaign_rows integer:=0;
  v_rows integer:=0;
begin
  if v_user is null then raise exception 'Sign in to refresh campaign payment status'; end if;

  for v_campaign in
    select c.* from public.ad_campaigns c
    where c.owner_user_id=v_user
      and c.status in ('draft','pending_payment','pending_review','cancelled')
    order by c.id
  loop
    -- Keep the same transaction -> payment -> campaign lock order as settlement
    -- and cancellation to avoid racing a provider webhook.
    for v_tx_id in
      select t.id from public.frnxup_payment_transactions t
      where t.product_type='ads_campaign' and t.campaign_id=v_campaign.id and t.user_id=v_user
      order by t.id
    loop
      perform 1 from public.frnxup_payment_transactions t where t.id=v_tx_id for update;
    end loop;

    for v_payment_id in
      select p.id from public.ad_campaign_payments p
      where p.campaign_id=v_campaign.id
      order by p.id
    loop
      perform 1 from public.ad_campaign_payments p where p.id=v_payment_id for update;
    end loop;

    select * into v_locked_campaign from public.ad_campaigns c where c.id=v_campaign.id for update;
    if not found or v_locked_campaign.owner_user_id<>v_user then continue; end if;

    -- A transaction is trusted only after the provider webhook has verified it and
    -- marked it successful through the service-role settlement function.
    update public.ad_campaign_payments p
      set status='confirmed',
          reviewed_at=coalesce(p.reviewed_at,now()),
          admin_note=coalesce(nullif(p.admin_note,''),'Provider-verified payment reconciled from the payment transaction.')
    from public.frnxup_payment_transactions t
    where t.campaign_payment_id=p.id
      and t.product_type='ads_campaign'
      and t.campaign_id=v_campaign.id
      and t.user_id=v_user
      and t.status='successful'
      and t.amount_minor=p.amount_kobo
      and t.currency_code=p.currency_code
      and p.campaign_id=v_campaign.id
      and p.status in ('submitted','under_review','expired','failed');
    get diagnostics v_rows = row_count;
    v_payment_rows:=v_payment_rows+v_rows;

    -- Correct old admin-created funding entries that used the default NGN value,
    -- then materialize every confirmed payment exactly once.
    update public.ad_budget_ledger l
      set currency_code=p.currency_code,
          amount_kobo=p.amount_kobo
    from public.ad_campaign_payments p
    where l.payment_id=p.id
      and l.entry_type='funding'
      and p.campaign_id=v_campaign.id
      and p.status='confirmed';

    insert into public.ad_budget_ledger(
      business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by
    )
    select p.business_id,p.campaign_id,p.id,'funding',p.amount_kobo,p.currency_code,
      'Confirmed advertiser campaign funding ('||p.currency_code||')',p.reviewed_by
    from public.ad_campaign_payments p
    where p.campaign_id=v_campaign.id and p.status='confirmed'
    on conflict (payment_id) where payment_id is not null and entry_type='funding'
    do update set amount_kobo=excluded.amount_kobo,currency_code=excluded.currency_code;

    select coalesce(sum(l.amount_kobo),0) into v_funded
    from public.ad_budget_ledger l
    where l.campaign_id=v_locked_campaign.id
      and l.entry_type='funding'
      and l.currency_code=v_locked_campaign.currency_code;

    if v_funded>=v_locked_campaign.total_budget_kobo
       and v_locked_campaign.status in ('draft','pending_payment','cancelled') then
      update public.ad_campaigns set status='pending_review',updated_at=now()
      where id=v_campaign.id and status in ('draft','pending_payment','cancelled');
      get diagnostics v_rows = row_count;
      v_campaign_rows:=v_campaign_rows+v_rows;
    elsif v_funded<v_locked_campaign.total_budget_kobo
       and v_locked_campaign.status='pending_review' then
      update public.ad_campaigns set status='pending_payment',updated_at=now()
      where id=v_campaign.id and status='pending_review';
      get diagnostics v_rows = row_count;
      v_campaign_rows:=v_campaign_rows+v_rows;
    elsif v_funded>0 and v_locked_campaign.status in ('draft','cancelled') then
      -- A late verified partial charge reopens payment so the advertiser can
      -- complete the balance; it is not silently left attached to a cancelled ad.
      update public.ad_campaigns set status='pending_payment',updated_at=now()
      where id=v_campaign.id and status in ('draft','cancelled');
      get diagnostics v_rows = row_count;
      v_campaign_rows:=v_campaign_rows+v_rows;
    end if;
  end loop;

  return jsonb_build_object('ok',true,'reconciled_payment_rows',v_payment_rows,'campaigns_updated',v_campaign_rows);
end;
$$;
revoke all on function public.frnxup_ads_sync_my_campaign_payment_statuses() from public,anon;
grant execute on function public.frnxup_ads_sync_my_campaign_payment_statuses() to authenticated;

-- Advertisers may cancel only unpaid campaign payment flows. A provider checkout
-- URL is not guaranteed to be remotely voidable; late verified charges are handled
-- by the provider settlement function below and reopen the campaign as appropriate.
create or replace function public.frnxup_ads_cancel_campaign_payment(p_campaign_id uuid)
returns jsonb
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_user uuid:=auth.uid();
  v_campaign public.ad_campaigns%rowtype;
  v_tx record;
  v_payment record;
begin
  if v_user is null then raise exception 'Sign in to cancel a campaign payment'; end if;
  if not exists(
    select 1 from public.ad_campaigns c
    where c.id=p_campaign_id and c.owner_user_id=v_user
  ) then raise exception 'Campaign not found'; end if;

  -- Lock in the same order used by the payment webhook: transaction, payment, campaign.
  for v_tx in
    select t.id from public.frnxup_payment_transactions t
    where t.product_type='ads_campaign' and t.campaign_id=p_campaign_id
    order by t.id for update
  loop
    null;
  end loop;
  for v_payment in
    select p.id from public.ad_campaign_payments p
    where p.campaign_id=p_campaign_id
    order by p.id for update
  loop
    null;
  end loop;

  select * into v_campaign from public.ad_campaigns c
  where c.id=p_campaign_id and c.owner_user_id=v_user for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.status<>'pending_payment' then
    raise exception 'Only a campaign awaiting payment can be cancelled';
  end if;
  if exists(
    select 1 from public.ad_campaign_payments p
    where p.campaign_id=p_campaign_id
      and p.status in ('confirmed','refunded','under_review')
  ) or exists(
    select 1 from public.frnxup_payment_transactions t
    where t.product_type='ads_campaign' and t.campaign_id=p_campaign_id
      and t.status in ('successful','under_review')
  ) or exists(
    select 1 from public.ad_budget_ledger l
    where l.campaign_id=p_campaign_id and l.entry_type='funding'
  ) then
    raise exception 'This campaign has a confirmed, refunded, under-review or funded payment and cannot be cancelled here. Contact Frnxup support for a payment review.';
  end if;

  update public.ad_campaign_payments
    set status='expired',admin_note=coalesce(nullif(admin_note,''),'Advertiser cancelled the unpaid payment process.')
  where campaign_id=p_campaign_id and status='submitted';

  update public.frnxup_payment_transactions
    set status='expired',failure_reason='Advertiser cancelled the unpaid campaign payment process.',updated_at=now()
  where product_type='ads_campaign' and campaign_id=p_campaign_id and status='pending';

  update public.ad_campaigns set status='draft',updated_at=now()
  where id=p_campaign_id and owner_user_id=v_user;

  return jsonb_build_object('ok',true,'status','draft');
end;
$$;
revoke all on function public.frnxup_ads_cancel_campaign_payment(uuid) from public,anon;
grant execute on function public.frnxup_ads_cancel_campaign_payment(uuid) to authenticated;

-- Payment webhooks call this service-role-only function only after provider-side
-- signature / status verification. Permit verified late success from an expired
-- local checkout so a real charge is reconciled even after advertiser cancellation.
create or replace function public.frnxup_payment_confirm_campaign(
  p_transaction_id uuid,
  p_provider_reference text,
  p_provider_status text default null
)
returns jsonb
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_tx public.frnxup_payment_transactions%rowtype;
  v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint;
  v_now timestamptz:=now();
  v_was_cancelled boolean:=false;
begin
  select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id for update;
  if not found then raise exception 'Payment transaction not found'; end if;
  if v_tx.status='successful' then
    return jsonb_build_object('ok',true,'already_processed',true,'status','successful');
  end if;
  if v_tx.status not in ('pending','under_review','expired','failed') then
    raise exception 'Payment transaction is not eligible for settlement';
  end if;
  if v_tx.product_type<>'ads_campaign' or v_tx.campaign_payment_id is null then
    raise exception 'Unsupported payment product';
  end if;

  select * into v_payment from public.ad_campaign_payments
  where id=v_tx.campaign_payment_id for update;
  if not found then raise exception 'Linked advertiser payment not found'; end if;
  if v_payment.campaign_id is distinct from v_tx.campaign_id
     or v_payment.amount_kobo is distinct from v_tx.amount_minor
     or v_payment.currency_code is distinct from v_tx.currency_code
     or v_payment.payer_user_id is distinct from v_tx.user_id then
    raise exception 'Advertiser payment does not match the verified provider transaction';
  end if;
  if v_payment.status not in ('submitted','under_review','confirmed','expired','failed') then
    raise exception 'Advertiser payment is not eligible for confirmation';
  end if;

  select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
  if not found then raise exception 'Campaign not found'; end if;
  if v_campaign.owner_user_id is distinct from v_tx.user_id
     or v_campaign.currency_code is distinct from v_tx.currency_code then
    raise exception 'Verified payment does not belong to this campaign owner or currency';
  end if;
  v_was_cancelled:=v_campaign.status in ('cancelled','draft');

  update public.frnxup_payment_transactions set status='successful',
    provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_status=coalesce(nullif(p_provider_status,''),'success'),
    paid_at=v_now,updated_at=v_now,failure_reason=null
  where id=v_tx.id;

  update public.ad_campaign_payments set status='confirmed',reviewed_at=coalesce(reviewed_at,v_now),
    admin_note='Provider-verified payment ('||v_tx.provider||'); merchant reference '||v_tx.merchant_reference||'.'
  where id=v_payment.id;

  insert into public.ad_budget_ledger(
    business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by
  ) values(
    v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,v_tx.currency_code,
    'Provider-verified campaign funding ('||v_tx.currency_code||')',null
  )
  on conflict (payment_id) where payment_id is not null and entry_type='funding'
  do update set amount_kobo=excluded.amount_kobo,currency_code=excluded.currency_code;

  select coalesce(sum(amount_kobo),0) into v_funded
  from public.ad_budget_ledger
  where campaign_id=v_campaign.id and entry_type='funding' and currency_code=v_campaign.currency_code;

  if v_campaign.status in ('draft','pending_payment','cancelled') then
    update public.ad_campaigns
      set status=case when v_funded>=v_campaign.total_budget_kobo then 'pending_review' else 'pending_payment' end,
          updated_at=v_now
    where id=v_campaign.id and status in ('draft','pending_payment','cancelled');
  elsif v_campaign.status='pending_review' and v_funded<v_campaign.total_budget_kobo then
    update public.ad_campaigns set status='pending_payment',updated_at=v_now where id=v_campaign.id;
  end if;

  return jsonb_build_object(
    'ok',true,'already_processed',false,'currency_code',v_tx.currency_code,
    'funded_minor',v_funded,'campaign_reopened',v_was_cancelled
  );
end;
$$;
revoke all on function public.frnxup_payment_confirm_campaign(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_campaign(uuid,text,text) to service_role;

-- Keep the existing admin review responsibilities and campaign distribution
-- safeguards, but only move a campaign to review when confirmed funding covers
-- its full budget. Also write the currency to every manual funding ledger entry.
create or replace function public.frnxup_ads_admin_review(
  p_entity text,p_id uuid,p_action text,p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_status text;
  v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint;
begin
  if not public.is_admin() then raise exception 'Administrator permission required'; end if;

  if p_entity='business' then
    v_status:=case p_action when 'approve' then 'verified' when 'reject' then 'rejected' when 'suspend' then 'suspended' else null end;
    if v_status is null then raise exception 'Invalid business action'; end if;
    update public.ad_business_accounts
      set verification_status=v_status,verification_notes=p_note,updated_at=now()
      where id=p_id and closed_at is null;

  elsif p_entity='campaign' then
    if p_action='approve' then
      raise exception 'Use the campaign distribution approval controls to select a feed and campaign dates';
    end if;
    v_status:=case p_action when 'activate' then 'active' when 'pause' then 'paused' when 'reject' then 'rejected' when 'complete' then 'completed' else null end;
    if v_status is null then raise exception 'Invalid campaign action'; end if;
    if p_action='activate' and not exists(
      select 1 from public.ad_campaigns c
      join public.ad_business_accounts b on b.id=c.business_id
      where c.id=p_id and c.status in ('approved','paused')
        and cardinality(c.delivery_destinations)>0
        and b.closed_at is null and b.verification_status='verified'
    ) then raise exception 'Campaign must be destination-approved and belong to an open verified business'; end if;
    if p_action in ('activate','complete') and not exists(
      select 1 from public.ad_campaigns c
      where c.id=p_id
        and exists(select 1 from public.ad_creatives cr where cr.campaign_id=c.id and cr.review_status='approved')
        and exists(select 1 from public.ad_budget_ledger l where l.campaign_id=c.id
          and l.entry_type='funding' and l.currency_code=c.currency_code
          group by l.campaign_id having sum(l.amount_kobo)>=c.total_budget_kobo)
    ) then raise exception 'Campaign needs an approved creative and fully confirmed funding'; end if;
    update public.ad_campaigns set status=v_status,admin_notes=p_note,updated_at=now() where id=p_id;

  elsif p_entity='creative' then
    v_status:=case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid creative action'; end if;
    update public.ad_creatives set review_status=v_status,review_notes=p_note where id=p_id;

  elsif p_entity='payment' then
    v_status:=case p_action when 'confirm' then 'confirmed' when 'reject' then 'rejected' else null end;
    if v_status is null then raise exception 'Invalid payment action'; end if;
    select * into v_payment from public.ad_campaign_payments where id=p_id for update;
    if not found then raise exception 'Advertiser payment not found'; end if;
    if v_payment.status not in ('submitted','under_review') then
      raise exception 'Only submitted or under-review payments can be confirmed or rejected';
    end if;
    update public.ad_campaign_payments
      set status=v_status,reviewed_by=auth.uid(),reviewed_at=now(),admin_note=p_note
      where id=p_id;

    if p_action='confirm' then
      insert into public.ad_budget_ledger(
        business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by
      ) values(
        v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,
        v_payment.currency_code,'Confirmed advertiser campaign funding ('||v_payment.currency_code||')',auth.uid()
      )
      on conflict (payment_id) where payment_id is not null and entry_type='funding'
      do update set amount_kobo=excluded.amount_kobo,currency_code=excluded.currency_code;

      select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
      if not found then raise exception 'Campaign not found'; end if;
      select coalesce(sum(amount_kobo),0) into v_funded
      from public.ad_budget_ledger
      where campaign_id=v_campaign.id and entry_type='funding' and currency_code=v_campaign.currency_code;

      if v_funded>=v_campaign.total_budget_kobo then
        update public.ad_campaigns set status='pending_review',updated_at=now()
        where id=v_campaign.id and status in ('draft','pending_payment','pending_review','cancelled');
      elsif v_campaign.status in ('draft','pending_payment','pending_review') then
        update public.ad_campaigns set status='pending_payment',updated_at=now()
        where id=v_campaign.id;
      end if;
    end if;

  else
    raise exception 'Unsupported entity';
  end if;

  insert into public.ad_admin_logs(admin_user_id,action,entity_type,entity_id,details)
  values(auth.uid(),p_action,p_entity,p_id,jsonb_build_object('note',p_note));
  return jsonb_build_object('ok',true,'status',v_status);
end;
$$;
revoke all on function public.frnxup_ads_admin_review(text,uuid,text,text) from public,anon;
grant execute on function public.frnxup_ads_admin_review(text,uuid,text,text) to authenticated;

commit;
