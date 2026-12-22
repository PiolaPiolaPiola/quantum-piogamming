-- record_learning_event is the only writer of knowledge_nodes and learning_events (D-08, D-27).
-- Its lookup tables live in the private schema, so the Data API does not serve them.
create schema if not exists private;

create table private.progression_thresholds (
  status       public.knowledge_node_status primary key,
  min_evidence integer not null unique check (min_evidence >= 0)
);
alter table private.progression_thresholds enable row level security;
-- Same values as src/domain/progression.config.ts (checked by tests/contracts).
insert into private.progression_thresholds (status, min_evidence) values
  ('seen', 1),
  ('practiced', 3),
  ('mastered', 5);

create table private.concept_catalog (
  concept_id text primary key check (concept_id ~ '^[a-z][a-z0-9-]{2,40}$'),
  era        smallint not null check (era between 1 and 4)
);
alter table private.concept_catalog enable row level security;
-- Same entries as src/domain/concept-catalog.ts (checked by tests/contracts).
insert into private.concept_catalog (concept_id, era) values
  ('superposition', 1),
  ('measurement', 1),
  ('hadamard', 1),
  ('interference', 1),
  ('classical-bit', 2),
  ('turing-machine', 2),
  ('deutsch-algorithm', 3),
  ('shor-algorithm', 3),
  ('grover-search', 3),
  ('qubit', 4),
  ('cnot', 4),
  ('entanglement', 4),
  ('decoherence', 4);

create function private.status_for_evidence(evidence integer)
returns public.knowledge_node_status
language sql stable set search_path = ''
as $$
  select coalesce(
    (select t.status from private.progression_thresholds t
      where t.min_evidence <= evidence order by t.min_evidence desc limit 1),
    'seen'::public.knowledge_node_status)
$$;

-- security definer because clients have no write grant on the two tables. Every read and
-- write below is scoped to auth.uid(), so a caller can only touch their own rows.
create function public.record_learning_event(payload jsonb)
returns public.knowledge_nodes
language plpgsql volatile security definer set search_path = ''
as $$
declare
  caller        text := auth.uid();
  allowed_keys  constant text[] := array['idempotency_key', 'type', 'concept_id', 'source_id'];
  field         text;
  event_type    public.learning_event_type;
  concept       text;
  concept_era   smallint;
  inserted_id   uuid;
  node          public.knowledge_nodes;
begin
  if caller is null then
    raise exception 'record_learning_event requires a signed-in user' using errcode = '42501';
  end if;

  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'payload must be a JSON object' using errcode = '22023';
  end if;

  for field in select jsonb_object_keys(payload) loop
    if not field = any (allowed_keys) then
      raise exception 'unknown field: %', field using errcode = '22023';
    end if;
  end loop;

  foreach field in array allowed_keys loop
    if jsonb_typeof(payload -> field) is distinct from 'string' then
      raise exception 'field % must be a string', field using errcode = '22023';
    end if;
  end loop;

  if not (payload ->> 'type') = any (enum_range(null::public.learning_event_type)::text[]) then
    raise exception 'unknown type: %', payload ->> 'type' using errcode = '22023';
  end if;
  event_type := (payload ->> 'type')::public.learning_event_type;

  concept := payload ->> 'concept_id';
  select c.era into concept_era from private.concept_catalog c where c.concept_id = concept;
  if not found then
    raise exception 'unknown concept_id: %', concept using errcode = '22023';
  end if;

  -- Length rules are enforced by the CHECK constraints on learning_events.
  insert into public.learning_events (owner_id, idempotency_key, type, concept_id, source_id)
  values (caller, payload ->> 'idempotency_key', event_type, concept, payload ->> 'source_id')
  on conflict (owner_id, idempotency_key) do nothing
  returning id into inserted_id;

  if inserted_id is null then
    select n.* into node
      from public.knowledge_nodes n
      join public.learning_events e
        on e.owner_id = n.owner_id and e.concept_id = n.concept_id
     where e.owner_id = caller and e.idempotency_key = payload ->> 'idempotency_key';
    return node;
  end if;

  insert into public.knowledge_nodes as n (owner_id, concept_id, era, evidence_count)
  values (caller, concept, concept_era, 1)
  on conflict (owner_id, concept_id)
  do update set evidence_count = n.evidence_count + 1, updated_at = now()
  returning n.* into node;

  update public.knowledge_nodes n
     set status = private.status_for_evidence(node.evidence_count)
   where n.id = node.id
  returning n.* into node;

  return node;
end;
$$;

revoke execute on function public.record_learning_event(jsonb) from public, anon;
grant execute on function public.record_learning_event(jsonb) to authenticated;
