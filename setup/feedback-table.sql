-- Jolly Learners: feedback table
-- Paste this whole file into Supabase → SQL Editor → New query → Run.

create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  page_id     text        not null,
  name        text        not null default '',
  helpful     text        not null default '',
  message     text        not null,
  approved    boolean     not null default false,   -- tick this in the Table Editor to show a comment
  created_at  timestamptz not null default now(),
  constraint helpful_choice check (helpful in ('', 'yes', 'some', 'no')),
  constraint name_length    check (char_length(name) <= 60),
  constraint message_length check (char_length(message) between 1 and 1500),
  constraint page_length    check (char_length(page_id) between 1 and 80)
);

alter table public.feedback enable row level security;

-- Visitors can send feedback, but it always arrives unapproved.
drop policy if exists "Visitors can send feedback" on public.feedback;
create policy "Visitors can send feedback"
  on public.feedback for insert
  to anon
  with check (approved = false);

-- Visitors can only read feedback you have approved.
drop policy if exists "Visitors can read approved feedback" on public.feedback;
create policy "Visitors can read approved feedback"
  on public.feedback for select
  to anon
  using (approved = true);

grant insert (page_id, name, helpful, message) on public.feedback to anon;
grant select (page_id, name, helpful, message, created_at) on public.feedback to anon;
