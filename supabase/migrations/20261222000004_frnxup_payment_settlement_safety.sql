-- Forward-safe payment method correction and atomic provider settlement.
-- This migration also upgrades installations where Payment Hub migration 00001
-- was already applied before the provider method list was expanded.
begin;

alter table public.frnxup_payment_transactions
  drop constraint if exists frnxup_payment_transactions_payment_method_check;
alter table public.frnxup_payment_transactions
  add constraint frnxup_payment_transactions_payment_method_check
  check (payment_method in ('card','bank_transfer','opay','ussd','opay_wallet','opay_bank_transfer','opay_bank_account','opay_ussd','opay_checkout','palmpay_checkout','moniepoint'));

-- Confirm provider settlement, advertiser payment and campaign budget atomically.
-- Only the Edge Function service role may execute this RPC after provider-side verification.
create or replace function public.frnxup_payment_confirm_campaign(
  p_transaction_id uuid,
  p_provider_reference text,
  p_provider_status text default null
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_tx public.frnxup_payment_transactions%rowtype;
  v_payment public.ad_campaign_payments%rowtype;
  v_campaign public.ad_campaigns%rowtype;
  v_funded bigint;
  v_now timestamptz:=now();
begin
  select * into v_tx from public.frnxup_payment_transactions where id=p_transaction_id for update;
  if not found then raise exception 'Payment transaction not found'; end if;
  if v_tx.status='successful' then return jsonb_build_object('ok',true,'already_processed',true); end if;
  if v_tx.status not in ('pending','under_review') then raise exception 'Payment transaction is not eligible for settlement'; end if;
  if v_tx.product_type<>'ads_campaign' or v_tx.campaign_payment_id is null then raise exception 'Unsupported payment product'; end if;
  select * into v_payment from public.ad_campaign_payments where id=v_tx.campaign_payment_id for update;
  if not found then raise exception 'Linked advertiser payment not found'; end if;
  if v_payment.campaign_id is distinct from v_tx.campaign_id
     or v_payment.amount_kobo is distinct from v_tx.amount_minor
     or v_payment.currency_code is distinct from v_tx.currency_code then
    raise exception 'Advertiser payment does not match the verified provider transaction';
  end if;
  if v_payment.status not in ('submitted','under_review','confirmed') then raise exception 'Advertiser payment is not eligible for confirmation'; end if;
  select * into v_campaign from public.ad_campaigns where id=v_payment.campaign_id for update;
  if not found then raise exception 'Campaign not found'; end if;

  update public.frnxup_payment_transactions set status='successful',
    provider_reference=coalesce(nullif(p_provider_reference,''),provider_reference),
    provider_status=coalesce(nullif(p_provider_status,''),'success'),paid_at=v_now,updated_at=v_now,failure_reason=null
    where id=v_tx.id;
  update public.ad_campaign_payments set status='confirmed',reviewed_at=v_now,
    admin_note='Provider-verified payment ('||v_tx.provider||'); merchant reference '||v_tx.merchant_reference||'.'
    where id=v_payment.id;
  insert into public.ad_budget_ledger(business_id,campaign_id,payment_id,entry_type,amount_kobo,currency_code,description,created_by)
    values(v_payment.business_id,v_payment.campaign_id,v_payment.id,'funding',v_payment.amount_kobo,v_tx.currency_code,
      'Provider-verified campaign funding ('||v_tx.currency_code||')',null)
    on conflict (payment_id) where payment_id is not null and entry_type='funding' do nothing;
  select coalesce(sum(amount_kobo),0) into v_funded from public.ad_budget_ledger
    where campaign_id=v_campaign.id and entry_type='funding' and currency_code=v_campaign.currency_code;
  if v_funded>=v_campaign.total_budget_kobo and v_campaign.status='pending_payment' then
    update public.ad_campaigns set status='pending_review',updated_at=v_now where id=v_campaign.id;
  end if;
  return jsonb_build_object('ok',true,'already_processed',false,'currency_code',v_tx.currency_code,'funded_minor',v_funded);
end $$;
revoke all on function public.frnxup_payment_confirm_campaign(uuid,text,text) from public,anon,authenticated;
grant execute on function public.frnxup_payment_confirm_campaign(uuid,text,text) to service_role;


commit;
