# Decisions

Each decision has a status. Changing an approved decision needs a new entry that supersedes it.

## Story and acts
- **D-01 · Act order (approved):** 1 Vienna and Copenhagen (1925–1935), 2 Bletchley Park (1936–1945, narrated interlude), 3 The quantum idea (1981–1996), 4 Cryogenic lab (2016–2026), then the final portal.
- **D-02 · Historical accuracy (approved):** Enigma was not a quantum computer. Turing is presented as the foundation of classical computing. The bridge to quantum is Deutsch (1985).
- **D-03 · Ada Lovelace (approved):** presented as a 19th-century figure, not a 1940s one.

## Mechanics
- **D-04 · Superposition challenge (approved):** a spinning coin. The player applies H twice and checks that the qubit returns to |0⟩. This shows interference, which a classical coin cannot do.
- **D-05 · Entangled twins (approved):** used only for entanglement, in Act 4. Twins suggest a hidden state, so they are not used for superposition.
- **D-06 · Schrödinger box (approved):** `isQuantumRandom: true`, 50/50 result, labeled in the UI.
- **D-07 · Acts are data (approved):** each act is a JSON file validated with Zod. Adding an act means adding a file, not code.

## Knowledge model
- **D-08 · Single writer (approved):** `record_learning_event` (Postgres function) is the only way to change node status. Journal entries use the same path.
- **D-09 · Explicit links only (approved):** nodes link only through explicit events. Similarity suggestions are out of MVP.
- **D-10 · Embeddings (approved as option A):** not in MVP. `embedding` and `sourceText` are reserved as optional fields. Consider in Stage 6 (ADR-006).
- **D-11 · Exporter in MVP (approved):** Markdown with wikilinks and YAML frontmatter. It is the main differentiator.

## Scope
- **D-12 · Music (approved):** one global focus track with mute and volume in MVP. Per-era tracks only if time allows. Licenses must be kept.
- **D-13 · Tutor analogies (approved):** fixed texts in MVP. Bedrock tutor is Stage 6.
- **D-14 · Custom commands (approved):** last, Stage 6.

## Technology
- **D-15 · Quantum SDK (approved by owner):** Amazon Braket only. Qiskit is not used in the MVP. The Python dependency is handled in ADR-004.
- **D-16 · Engine (proposed):** Phaser 3 with TypeScript and Vite (ADR-001).
- **D-17 · Hosting (proposed):** Amplify Hosting on the free tier (ADR-002).

## Language
- **D-18 · Code in English, player text in Spanish with English locale (approved):** see `docs/conventions.md`.
- **D-20 · i18n library: i18next (approved):** wrapped in a `t()` adapter (ADR-007).
- **D-21 · Amazon Ergo not used (approved):** it is not needed for a game backend. Not evaluated further.
- **D-22 · Amplify Gen 3 (approved):** the hackathon refers to "the new AWS Amplify". Gen 3 is the current generation, with PostgreSQL, RLS and a free Basic plan. Replaces Gen 2 in ADR-003. Verify with the `aws-amplify` skill in S0.3.
- **D-23 · Validation in two layers (approved):** Zod in the client for feedback, and database constraints plus the Postgres function as the authority (ADR-009).

- **D-24 · Owner ids are text (approved by agent, S0.2):** Amplify Gen 3 `auth.uid()` returns `text`, and comparing it with a `uuid` column fails. Every `owner_id` is `text not null default auth.uid()`.
- **D-25 · Backend files at the repo root (approved by agent, S0.2):** `amplify.jsonc` and `migrations/` sit at the root, where `aws amplifygen3 local` reads them. Replaces the `amplify/` folder in the layout.
- **D-26 · Dependencies added in Stage 0:** Vite, TypeScript, ESLint (`@eslint/js`, `typescript-eslint`) and Vitest (S0.1). The Amplify Gen 3 client SDK (`@aws-amplifygen3/backend-client-js`, `auth-js`, `postgrest-js`, `db-js`), installed by `aws amplifygen3 local init` (S0.2). `@types/node` for test and script tooling (S0.2). `zod` for client validation (S0.5, D-23). `i18next` behind the `t()` adapter (S0.6, D-20).

- **D-27 · record_learning_event is security definer (proposed by agent, S0.5; owner review pending):** ADR-003 asked for both "runs with the caller's permissions" and "direct writes to `knowledge_nodes` are denied"; with invoker rights the function could not write. It runs as `security definer` with `set search_path = ''`, scopes every statement to `auth.uid()`, rejects signed-out callers, and only `authenticated` may execute it. Owner can revert to invoker rights by granting table writes, at the cost of D-08.
- **D-28 · Concept catalog (proposed by agent, S0.5):** the initial 13 `concept_id` values in `docs/contracts.md` come from the README, D-04, D-05 and the act template. The owner reviews them before Stage 1.
- **D-29 · Dependencies added in Stage 1:** `phaser` 3.x for the boot scene and tile rendering (S1.1, D-16).
- **D-30 · Braket verification runs in an optional Lambda container (approved by owner, 2026-12-29; replaces the open question in ADR-004):** the browser simulator decides the Act 4 result, so the act stays playable if AWS is down. A Python Lambda in a container image, deployed as its own SAM stack (outside `amplify.jsonc`), runs the same circuit on Braket `LocalSimulator` as a second opinion. Input is JSON only: gates H, X, Z and CNOT, at most 3 qubits, 20 gates and 1000 shots. It does not access the database and does not need `amplifygen3:Connect`. Reserved concurrency of 2 limits the public URL. A zip package is ruled out because the SDK exceeds the 250 MB unzipped limit. Approved by owner, 2026-12-30: (a) Devin builds the browser simulator and the reference tests without AWS credentials, before Gate 3; this pulls the minimal statevector part of S2.1 forward; (b) the container image is built and tested on the owner's machine with Docker. Account: the owner's current AWS account, where the Amplify project already exists. Region: us-east-1 (N. Virginia), chosen by the owner on 2026-12-30. The first AWS deployment is not yet approved; it needs the owner's explicit go-ahead. Budget alert of $1 stays in place; the owner's credits cover the expected cost. Abandon and use the browser-only check if: no public URL by 8 January 2027; the container does not match the reference results by then; the Lambda is not working from the published app by 11 January 2027; latency exceeds the limits set in the draft; or an unapproved recurring cost appears. Draft with sources and the SAM sketch: scratchpad `ADR-004-draft.md`.

## Documentation
- **D-19 · README is derived, never separate (approved):** the README gathers facts from `docs/`. Any change to features, architecture, contracts or costs updates the README in the same commit. See the `docs-sync` skill.

## Open points
- Confirm the license of the focus music track.
- Validate the project's novelty against existing tools before the README claims it.
