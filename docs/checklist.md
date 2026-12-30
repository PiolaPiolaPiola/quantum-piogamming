# Checklist

Work top to bottom. Mark `[x]` with date and commit hash. `HUMAN` items are not for the AI.
Deadline for projects: 15 January 2027.

## Stage 0 · Foundations (stage/0-foundations)
- [x] S0.1 Repo with Vite, TypeScript, ESLint, Vitest. `npm run verify` runs typecheck, lint and tests. Done 2026-12-22, `22d29c9`.
- [x] S0.2 Amplify Gen 3 project: `amplify.jsonc`, Auth, migrations for `user_profiles`, `knowledge_nodes`, `learning_events`, `journal_entries` with RLS on every table. Each RLS policy has a test as `anon` and as `authenticated`. Local stack runs.
  - Done 2026-12-29 on the local Gen 3 stack (`aws amplifygen3 local run`): gateway, db and auth healthy, migrations applied, 26 of 26 policy tests passing. Evidence: `docs/proof/s0.3-local-status.txt`, `docs/proof/s0.3-test-policies.clean.txt`. The 2026-12-22 image pull blocker is resolved on the owner's machine. Not covered yet: browser sign-in from the dev server, which needs its origin in `trustedOrigins`.
- [x] S0.3 Install the Amplify skill in the AWS Agent Toolkit and use it for S0.2. Confirm the skill scaffolds Gen 3. Save proof in `docs/hackathon.md` (command output or screenshot path). Required by the hackathon. Done 2026-12-29, evidence in `68b822c`.
  - Owner-run item. Install proof: `docs/proof/aws-skill-installed.png` (`aws agent-toolkit add-skill --skill-name aws-amplify`, output `Installed aws-amplify (v3)`). Usage proof on the local Gen 3 stack: `docs/proof/s0.3-local-status.txt` (gateway, db and auth healthy) and `docs/proof/s0.3-test-policies.clean.txt` (26 of 26 policy tests passing). The skill's own generation of Gen 3 is not separately recorded; the project runs on Gen 3 `amplify.jsonc` with the CLI commands above.
- [x] S0.4 `domain/`: `KnowledgeNode` types, status thresholds in `progression.config.ts`. Unit tests. Done 2026-12-22, `7a4a0cd`.
- [x] S0.5 `record_learning_event` Postgres function with the rules in `contracts.md`, plus the matching Zod schema in the client. Tests: idempotency, unknown types rejected, RLS blocks other owners, and a contract test that the Zod rules and SQL constraints match (ADR-009).
  - Done 2026-12-29 on the local Gen 3 stack: `tests/policies/record-learning-event.policy.test.ts` passes (idempotency, unknown types rejected, other owners blocked), and the zod contract test and unit tests pass in `npm run verify`. Fixed a test that sent learning_events columns to knowledge_nodes (`c809f6f`). Evidence: `docs/proof/s0.3-test-policies.clean.txt`.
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

**Gate 0:** `npm run verify` passes. The Amplify local stack runs (`aws amplifygen3 local run`). Proof file exists.
  - ACCEPTED BY THE OWNER (2026-12-29). Evidence: `npm run verify` passes on `stage/0-foundations` (lint ignores the untracked `tools/` folder, commit `a2205b8`); the local Gen 3 stack runs (`docs/proof/s0.3-local-status.txt`); the policy tests pass 26 of 26 (`docs/proof/s0.3-test-policies.clean.txt`); the Agent Toolkit proof is in `docs/proof/aws-skill-installed.png`. The "Amplify local stack runs" criterion is met by the local Gen 3 stack; no cloud deploy was required at this gate. The earlier acceptance (2026-12-24, local Postgres tests) still stands.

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
- [ ] S1.6 Piola intro dialog runs once. The seen flag is stored in `UserProfile`. Left open 2026-12-30: the code is on `stage/1-walk-s16`, but the game has no sign-in screen yet, so `main.ts` uses `MemoryIntroSeenStore` (once per page load).
  - Migration `20261230000100_add_intro_seen_to_user_profiles.sql` adds `user_profiles.intro_seen` (boolean, default false). `UserProfileIntroStore` writes the flag to `user_profiles`; its policy test needs `aws amplifygen3 local run` and was not run in the agent session.
  - BLOCKED: needs the sign-in flow and the trusted origin of the dev server before the flag is saved for real.
- [ ] S1.7 Atlas v4 in the hub: the tile atlas schema accepts `blocking_cells` and no longer requires `collides`; `hub_tiles_autumn` and v3/v4 atlases all load. The hub map places `lamp_iron_lit` (1 × 3), `shop_brick_awning` (2 × 2) and `roof_timber_topdown` (2 × 2) from `hub_tiles_v4.json`, blocking only their `blocking_cells`. Done 2026-12-30, commit 78537d9.
  - Open 2026-12-30 (owner review): the lamp and the shopfront show in the browser at 1280×720; the roof was not seen on screen. Positions were chosen by the agent: roof (16, 10), shop (10, 16), lamp (28, 16). Change them in one place if the owner wants other spots.
- [ ] S1.8 Hub layout v2 from `docs/briefs/hub-layout-v2.md`: `public/maps/hub.json` built by `npm run maps:build` from atlas v4 only (48 × 32 tiles, ground, walls and objects layers), rendered in the browser at 1280×720, Piola's collisions match the atlas `blocking_cells`. Full-map capture in `docs/proof/s1.8-hub-full-map.png`, next to the reference `docs/proof/s1.8-reference-hub-bg-autumn-town.jpeg`. Done 2026-12-30, commit b873fad.
  - Open for owner review: the coordinates are the brief's first estimate. Agent changes: the arch moved from (36, 13) to (36, 15) and the portal from (37, 14) to (37, 16), because the wall at rows 16-17 closed the passage; the barrel moved from (27, 19) to (28, 19), off the timber house. Gaps the brief left open were filled as listed in `docs/reports/2026-12-30-s18.md`.
- [ ] S1.9 Sprites and placeholders on layout v2: Piola is the `piola_chick_idle` sprite (1 × 1, feet at (24, 22)) and the Schrödinger box is `box_schrodinger_idle` (1 × 1 at (32, 21)), both from `hub_tiles_v5`; the boot scene names one texture frame per atlas tile. The portal stays a 1 × 2 placeholder block filling the arch passage at (37, 11)-(37, 12). With `hub_tiles_v6`, the back and right walls use `wall_stone_seamless` (2 × 2, repeated on the map grid), `bench_wood` stands at (14, 13) and `planter_autumn` at (17, 13). Tests check that every placeholder cell is open ground Piola can reach. Captures: `docs/proof/s1.9-sprites-full-map.png`, `docs/proof/s1.9-sprites-1280x720.png`, `docs/proof/s1.9-sprites-375.png`, `docs/proof/s1.9-portal-arch-passage.png`, `docs/proof/s1.9-v6-full-map.png`, `docs/proof/s1.9-v6-bench-planter.png`, `docs/proof/s1.9-v6-wall.png`, `docs/proof/s1.9-v6-375.png`. Done 2026-12-30, commit 0621104; sprites, seamless wall, bench and planter added the same day.
  - Open for owner review. Of the props the brief left for S1.9, the bench, the planter and three chimney_brick (3, 2), (11, 2) and (24, 2) are in; the tree near the gate still waits for its tile. On 2026-12-31 the facades were cut to three floors to match the reference: caps at rows 4-5, two mid modules, ground floor at rows 10-11 with street-level windows; sidewalk rows 12-13, street 14-27, wall rows 6-11, arch at (36, 10). See docs/reports/2026-12-31-visual.md.

**Gate 1:** the player can walk the hub and finish the intro dialog.

## Stage 2 · First challenge (stage/2-first-challenge)
- [x] S2.1 `domain/quantum/`: statevector simulator for 1–3 qubits with H, X, Z, CNOT. Tests for H·H = I. Done 2026-12-30, `83abc26` on `stage/4-acts`, pulled forward for S4.5 (D-30).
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
  - Pre-Gate 3 parts 1 to 5 done 2026-12-30 on `stage/4-acts` (D-30), `83abc26` to `945f6c1`: statevector core, Zod contract, Braket reference fixtures, agreement test, verify handler and container (local tests only). Still open: the Bell state challenge in the Cryo lab, and the AWS deployment, which needs the owner's go-ahead.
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
