-- Repair for databases where the advertising creative review migration was skipped.
-- Safe to run more than once; existing creative records are preserved.
BEGIN;

ALTER TABLE public.ad_creatives
  ADD COLUMN IF NOT EXISTS review_notes text;

COMMENT ON COLUMN public.ad_creatives.review_notes IS
  'Optional administrator feedback explaining the review decision for this advertisement creative.';

-- Refresh PostgREST's schema cache so the Advertising and Admin pages can see the column.
NOTIFY pgrst, 'reload schema';

COMMIT;
