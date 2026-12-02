-- Jolly Learners: make feedback fully private (run once).
-- Supabase → SQL Editor → New query → paste this → Run.
-- After this, visitors can still SEND feedback, but nobody except you
-- (in the Supabase dashboard) can read any of it.
drop policy if exists "Visitors can read approved feedback" on public.feedback;
revoke select on public.feedback from anon;
