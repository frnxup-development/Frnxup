begin;

-- Separate funded campaign delivery eligibility from optional CPM billing.
-- When CPM billing is disabled, funded campaigns may still deliver ads,
-- but no CPM charge is calculated or written by this function.
-- When CPM billing is enabled, retain the existing CPM and daily-budget checks.

create or replace function public.frnxup_ads_campaign_has_budget(p_campaign_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_campaign public.ad_campaigns%rowtype;
  v_enabled boolean;
  v_rate bigint;
  v_funded bigint;
  v_balance bigint;
  v_spent bigint;
  v_daily_spent bigint;
  v_billed_count bigint;
  v_next_charge bigint;
  v_day_start timestamptz;
begin
  select * into v_campaign
  from public.ad_campaigns
  where id = p_campaign_id;

  if not found then
    return false;
  end if;

  select ads_cpm_billing_enabled,
         case
           when coalesce(v_campaign.currency_code, 'NGN') = 'USD'
             then cpm_rate_usd_cents_per_1000
           else cpm_rate_ngn_kobo_per_1000
         end
    into v_enabled, v_rate
  from public.ad_platform_settings
  where id = true;

  v_rate := coalesce(v_campaign.cpm_rate_minor_per_1000, v_rate);

  select coalesce(sum(
    case
      when entry_type = 'funding' then amount_kobo
      when entry_type = 'adjustment' and amount_kobo > 0 then amount_kobo
      else 0
    end
  ), 0)
  into v_funded
  from public.ad_budget_ledger
  where campaign_id = p_campaign_id
    and entry_type in ('funding', 'adjustment')
    and currency_code = coalesce(v_campaign.currency_code, 'NGN');

  if v_funded < v_campaign.total_budget_kobo then
    return false;
  end if;

  select coalesce(sum(amount_kobo), 0)
  into v_balance
  from public.ad_budget_ledger
  where campaign_id = p_campaign_id
    and currency_code = coalesce(v_campaign.currency_code, 'NGN');

  select coalesce(sum(-amount_kobo), 0)
  into v_spent
  from public.ad_budget_ledger
  where campaign_id = p_campaign_id
    and entry_type = 'spend'
    and currency_code = coalesce(v_campaign.currency_code, 'NGN');

  if v_balance <= 0 or v_campaign.total_budget_kobo - v_spent <= 0 then
    return false;
  end if;

  -- Delivery-only mode: require funded, positive remaining balance, but do
  -- not require a CPM rate and do not calculate a prospective CPM charge.
  if not coalesce(v_enabled, false) then
    if coalesce(v_campaign.daily_budget_kobo, 0) > 0 then
      v_day_start := date_trunc('day', now() at time zone 'Africa/Lagos')
                     at time zone 'Africa/Lagos';
      select coalesce(sum(-amount_kobo), 0)
      into v_daily_spent
      from public.ad_budget_ledger
      where campaign_id = p_campaign_id
        and entry_type = 'spend'
        and currency_code = coalesce(v_campaign.currency_code, 'NGN')
        and created_at >= v_day_start
        and created_at < v_day_start + interval '1 day';

      if v_daily_spent >= v_campaign.daily_budget_kobo then
        return false;
      end if;
    end if;
    return true;
  end if;

  if coalesce(v_rate, 0) <= 0 then
    return false;
  end if;

  select count(*)
  into v_billed_count
  from public.ad_impressions
  where campaign_id = p_campaign_id
    and billing_status = 'billed';

  v_next_charge := greatest(
    0,
    round(((v_billed_count + 1)::numeric * v_rate::numeric) / 1000)::bigint - v_spent
  );

  if least(v_balance, v_campaign.total_budget_kobo - v_spent) < v_next_charge then
    return false;
  end if;

  if coalesce(v_campaign.daily_budget_kobo, 0) > 0 then
    v_day_start := date_trunc('day', now() at time zone 'Africa/Lagos')
                   at time zone 'Africa/Lagos';
    select coalesce(sum(-amount_kobo), 0)
    into v_daily_spent
    from public.ad_budget_ledger
    where campaign_id = p_campaign_id
      and entry_type = 'spend'
      and currency_code = coalesce(v_campaign.currency_code, 'NGN')
      and created_at >= v_day_start
      and created_at < v_day_start + interval '1 day';

    if v_daily_spent >= v_campaign.daily_budget_kobo
       or v_daily_spent + v_next_charge > v_campaign.daily_budget_kobo then
      return false;
    end if;
  end if;

  return true;
end;
$function$;

commit;
