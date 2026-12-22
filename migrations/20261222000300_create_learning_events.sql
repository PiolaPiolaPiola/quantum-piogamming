-- Events are append-only and read-only for clients. Only record_learning_event inserts them.
create type public.learning_event_type as enum (
  'challenge_solved', 'side_quest_completed', 'npc_help', 'journal_saved', 'example_created'
);

create table public.learning_events (
  id              uuid primary key default gen_random_uuid(),
  owner_id        text not null default auth.uid()
                  references auth."user"(id) on delete cascade,
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 80),
  type            public.learning_event_type not null,
  concept_id      text not null check (concept_id ~ '^[a-z][a-z0-9-]{2,40}$'),
  source_id       text not null check (char_length(source_id) between 1 and 80),
  created_at      timestamptz not null default now(),
  unique (owner_id, idempotency_key)
);

create index learning_events_owner_concept_idx on public.learning_events (owner_id, concept_id);

alter table public.learning_events enable row level security;

create policy "learning_events_select_own" on public.learning_events for select
  to authenticated using ((select auth.uid()) = owner_id);

grant select on public.learning_events to authenticated;
