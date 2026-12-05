-- EDU-AFRIKA AI generation performance support.
-- Run once in the Supabase SQL Editor before deploying the updated Edge Function.
-- This index supports fast, global fingerprint lookups for the small set of
-- candidate questions produced by each AI request.

create index if not exists edu_questions_duplicate_hash_global_lookup_idx
  on public.edu_questions (duplicate_hash)
  where duplicate_hash is not null;

-- edu_question_deliveries.question_fingerprint is already protected by the
-- unique index edu_question_delivery_fingerprint_once_idx, and the AI claims
-- table uses question_fingerprint as its primary key. No duplicate indexes
-- are created for those columns.
