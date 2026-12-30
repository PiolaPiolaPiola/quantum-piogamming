# Checklist

Work top to bottom. Mark `[x]` with date and commit hash. `HUMAN` items are not for the AI.
Deadline for projects: 15 January 2027.

## Stage 0 · Foundations (stage/0-foundations)
- [x] S0.1 Repo with Vite, TypeScript, ESLint, Vitest. `npm run verify` runs typecheck, lint and tests. Done 2026-12-22, `22d29c9`.
- [ ] S0.2 Amplify Gen 3 project: `amplify.jsonc`, Auth, migrations for `user_profiles`, `knowledge_nodes`, `learning_events`, `journal_entries` with RLS on every table. Each RLS policy has a test as `anon` and as `authenticated`. Local stack runs.
  - BLOCKED (2026-12-22): `aws amplifygen3 local run` cannot pull the local backend image from `public.ecr.aws/k2e6k2x7/local` (HTTP 429, then "Data limit exceeded" for anonymous pulls from this network). Authenticated pulls need AWS credentials, which this run must not use. Migrations, `amplify.jsonc` and the policy tests are committed; `npm run test:db` applies every migration to `postgres:17` in Docker and runs the RLS tests in `tests/db/rls.db.test.ts` as `anon` and `authenticated` (passing). Those tests use a stub of the Amplify auth objects (`tests/db/support/auth-stub.sql`: the `anon` and `authenticated` roles, `auth."user"`, and `auth.uid()` read from `request.jwt.claim.sub`). Not yet tested against real Amplify auth: sign-up and sessions, the JWT-to-role switch in the gateway, the real `auth.uid()` and `auth."user"`, the Data API under `/rest`, and `tests/policies/`. Pending: run `aws amplifygen3 local run` and `npm run test:policies` on a machine that can pull the image. Work committed in `09be28c` and `1ba2835`.
- [x] S0.3 Install the Amplify skill in the AWS Agent Toolkit and use it for S0.2. Confirm the skill scaffolds Gen 3. Save proof in `docs/hackathon.md` (command output or screenshot path). Required by the hackathon. Done 2026-12-29, evidence in `68b822c`.
  - Owner-run item. Install proof: `docs/proof/aws-skill-installed.png` (`aws agent-toolkit add-skill --skill-name aws-amplify`, output `Installed aws-amplify (v3)`). Usage proof on the local Gen 3 stack: `docs/proof/s0.3-local-status.txt` (gateway, db and auth healthy) and `docs/proof/s0.3-test-policies.clean.txt` (26 of 26 policy tests passing). The skill's own generation of Gen 3 is not separately recorded; the project runs on Gen 3 `amplify.jsonc` with the CLI commands above.
- [x] S0.4 `domain/`: `KnowledgeNode` types, status thresholds in `progression.config.ts`. Unit tests. Done 2026-12-22, `7a4a0cd`.
- [ ] S0.5 `record_learning_event` Postgres function with the rules in `contracts.md`, plus the matching Zod schema in the client. Tests: idempotency, unknown types rejected, RLS blocks other owners, and a contract test that the Zod rules and SQL constraints match (ADR-009).
  - BLOCKED (2026-12-22): same image pull blocker as S0.2. Zod schema, unit tests and the contract test pass in `npm run verify`. The Data API tests (`tests/policies/record-learning-event.policy.test.ts`: idempotency, unknown types, other owners) are written but not run on the Amplify stack; `tests/db/record-learning-event.db.test.ts` runs those cases and more on `postgres:17` in Docker with the stubbed `auth.uid()` (`npm run test:db`, passing). The `/rest/rpc` call with a real session is not tested yet. Work committed in `e39a9aa` and `a1921ba`.
- [x] S0.6 i18n setup with `locales/es.json` and `locales/en.json`. A test fails if the two files have different keys. Done 2026-12-22, `0f64973`.
- [x] S0.7 Design tokens loaded from `design/quantum-piogamming-tokens.json` into CSS variables. Done 2026-12-22, `ad6353f`.
- [x] S0.8 `npm run docs:check` script: fails if the README status table does not match `docs/checklist.md`. Add it to `npm run verify`. Done 2026-12-22, `6793cc2`.
- [x] S0.9 ESLint import rules that enforce the layers (domain imports nothing from application, infrastructure or presentation). Done 2026-12-22, `fed3286`.
- [x] S0.10 Copy `AGENTS.md`, `CLAUDE.md`, `docs/` and `.claude/skills/` into the repo. Confirm the Devin session reads `AGENTS.md` and reports the rules back in 5 lines. Done 2026-12-22.
  - Files present in the repo. Rules read from `AGENTS.md` and reported back:
    1. `AGENTS.md` points to `CLAUDE.md` (read first, follow exactly) and then `docs/conventions.md`.
    2. `docs/checklist.md` is the only task list: top to bottom, one item and one Conventional Commit per item, push only to the stage branch, never `main`, never merge.
    3. Clean layers (domain, application, infrastructure, presentation), SOLID and DRY, Zod on every input, no `eval()`, no secrets in the frontend.
    4. English for code and docs; player text in Spanish with an English locale through i18n keys; colors and asset names only from design tokens; Amazon Braket is the only quantum SDK.
    5. `npm run verify` and `npm run docs:check` pass before each commit, README stays in sync, blockers go under the item, and each run stops at the stage gate with a report.

**Gate 0:** `npm run verify` passes. Amplify sandbox deploys. Proof file exists.
  - ACCEPTED BY THE OWNER (2026-12-24) with the local Postgres tests (`npm run test:db`) as the evidence for the RLS and function rules. The Amplify items above (S0.2, S0.3, S0.5 notes) stay open and are not closed by this acceptance.

## Stage 1 · Walk (stage/1-walk)
- [ ] S1.0 Assets for the walk stage: player and NPC sprites on `stage/1-assets` (`design/sprites/`), and the hub tileset `design/tiles/hub_tiles_autumn.png` with its atlas, on `design/tileset-brief`. Waiting for the owner to merge both.
- [x] S1.1 Phaser boot scene that loads a 32 px placeholder tileset. Done 2026-12-24, `8c6f979`.
  - Uses `public/assets/tiles/hub_tiles_autumn.png` and `hub_tiles_autumn.json` from the tileset branch. Brief: `docs/briefs/stage-1-devin.md`.
- [x] S1.2 Hub map in Tiled JSON with collision layer. Done 2026-12-24, `8a69c35`.
  - Spec v1 (2026-12-24) in `docs/briefs/stage-1-devin.md`. `public/maps/hub.json` is generated by `npm run maps:build`. Rows 30 and 31 use `wall_brick`, because `fence_low` is passable in the atlas.
- [x] S1.3 Player movement with arrow keys in four directions. Done 2026-12-24, `4bae384`.
  - Speed is `PLAYER_SPEED_PX_PER_S` in `src/domain/gameplay.config.ts`. Piola is a placeholder block (32 × 48, `piolaYellow`) until the player sprite is wired. The box and the portal are not atlas tiles, so they do not collide.
- [x] S1.4 Interactable objects show a `!` bubble when the player is near. Done 2026-12-24, `46136f0`.
  - Range is `INTERACTION_RANGE_TILES` (2) from the object centre. The box and the portal are placeholder blocks until their sprites are wired.
- [x] S1.5 `DialogBox` component: typewriter effect, text from i18n keys, Piola portrait. Done 2026-12-24, `fd02ee0`.
  - Portrait pending asset: a `piolaYellow` placeholder block stands in for the Piola portrait. Space opens the line of the box or the portal when its `!` bubble shows, skips the typing, then closes the box.
- [ ] S1.6 Piola intro dialog runs once. The seen flag is stored in `UserProfile`.
  - BLOCKED: needs the Amplify backend for `UserProfile` (no AWS credentials in agent runs).

**Gate 1:** the player can walk the hub and finish the intro dialog.

## Stage 2 · First challenge (stage/2-first-challenge)
- [ ] S2.1 `domain/quantum/`: statevector simulator for 1–3 qubits with H, X, Z, CNOT. Tests for H·H = I.
- [ ] S2.2 Schrödinger box side quest. `isQuantumRandom: true` produces a 50/50 result and labels it in the UI.
- [ ] S2.3 Coin challenge (Act 1): apply H twice and check the qubit returns to |0⟩.
- [ ] S2.4 Challenge success calls `recordLearningEvent` and updates the node.

**Gate 2:** a player finishes the coin challenge and the superposition node changes.

## Stage 3 · Vault and export (stage/3-vault-export)
- [ ] S3.1 `VaultPanel` reads the owner's `KnowledgeNode` list.
- [ ] S3.2 `VaultGraph` view. Synapse animation (1–1.5 s) when a node changes.
- [ ] S3.3 `CodeInspector` (read-only) shows the code that implements a concept.
- [ ] S3.4 `JournalEntry` (bitácora). Saving calls `recordLearningEvent` with `journal_saved`.
- [ ] S3.5 Markdown exporter in `application/export/`: folders, wikilinks, YAML frontmatter. Tests that path traversal (`../`) and `javascript:` links are blocked.
- [ ] S3.6 Deploy to Amplify Hosting. Record the live URL in `docs/hackathon.md`.

**Gate 3:** the live URL works. The export opens in Obsidian.

## Stage 4 · Acts 2–4 by template (stage/4-acts)
- [ ] S4.1 Act template loader with Zod validation.
- [ ] S4.2 Act 1 Vienna rebuilt from the template. It is the reference for the rest.
- [ ] S4.3 Act 2 Bletchley: narrated, with one optional classical logic challenge.
- [ ] S4.4 Act 3 Quantum idea: circuit builder with H, X, CNOT. Grover challenge with 4 items and one iteration.
- [ ] S4.5 Act 4 Cryo lab: Bell state challenge. Verification Lambda with Braket `LocalSimulator`. Blocked until ADR-004 Python runtime is confirmed. Add a test that the browser simulator and `LocalSimulator` agree.
- [ ] S4.6 Final portal, Coming Soon.

**Gate 4:** all four acts are playable from the act files.

## Stage 5 · Polish and submission (stage/5-polish)
- [ ] S5.1 One focus music track with mute and volume. Confirm the license is kept.
- [ ] S5.2 Check layouts at 1280×720 and 375 px.
- [ ] S5.3 README in English: how to run, architecture, AWS services, cost estimate. Passes `docs:check`.
- [ ] S5.4 Article in English, 500+ words. Covers the problem, the "aha" moment, what was learned, and what the app costs to run.
- [ ] S5.5 HUMAN: record the demo video, under 3 minutes.
- [ ] S5.6 HUMAN: choose the category tag and submit before 15 January 2027.

## Stage 6 · Nice to have (only if all gates pass)
- [ ] S6.1 Tutor with Bedrock, behind a feature flag, with cached analogies.
- [ ] S6.2 Custom commands in `/comandos`.
- [ ] S6.3 Semantic search (ADR-006).
