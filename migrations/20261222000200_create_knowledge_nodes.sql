-- Nodes are read-only for clients. Only record_learning_event writes them (D-08).
create type public.knowledge_node_status as enum ('seen', 'practiced', 'mastered');

create table public.knowledge_nodes (
  id             uuid primary key default gen_random_uuid(),
  owner_id       text not null default auth.uid()
                 references auth."user"(id) on delete cascade,
  concept_id     text not null check (concept_id ~ '^[a-z][a-z0-9-]{2,40}$'),
  era            smallint not null check (era between 1 and 4),
  status         public.knowledge_node_status not null default 'seen',
  evidence_count integer not null default 0 check (evidence_count >= 0),
  source_text    text check (char_length(source_text) <= 2000),
  links          uuid[] not null default '{}',
  updated_at     timestamptz not null default now(),
  unique (owner_id, concept_id)
);

alter table public.knowledge_nodes enable row level security;

create policy "knowledge_nodes_select_own" on public.knowledge_nodes for select
  to authenticated using ((select auth.uid()) = owner_id);

grant select on public.knowledge_nodes to authenticated;
