-- Run this read-only prerequisite check before the Phase 9 migration.
select
  to_regclass('public.frnxup_creator_membership_subscriptions') as phase8_subscriptions_table,
  to_regprocedure('public.frnxup_memberships_member_has_access(uuid)') as phase8_access_function,
  to_regclass('public.frnxup_monetization_earnings_ledger') as creator_usd_ledger;
-- All three columns should be non-NULL. If any is NULL, complete Phase 8 first.
