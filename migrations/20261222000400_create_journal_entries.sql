-- Journal text is user data. It is stored and shown, never executed or sent to an AI as instructions.
create table public.journal_entries (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid()
             references auth."user"(id) on delete cascade,
  concept_id text check (concept_id ~ '^[a-z][a-z0-9-]{2,40}$'),
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index journal_entries_owner_idx on public.journal_entries (owner_id);

alter table public.journal_entries enable row level security;

create policy "journal_entries_select_own" on public.journal_entries for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "journal_entries_insert_own" on public.journal_entries for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "journal_entries_update_own" on public.journal_entries for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "journal_entries_delete_own" on public.journal_entries for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, delete on public.journal_entries to authenticated;
grant insert (concept_id, body), update (concept_id, body) on public.journal_entries to authenticated;
