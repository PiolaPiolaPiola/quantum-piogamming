# Brief · Stage 0 · Foundations

Read first: `AGENTS.md`, then `CLAUDE.md`, `docs/conventions.md`, `docs/architecture.md`, `docs/contracts.md`, `docs/checklist.md`.

## Goal
Make the project build, test, and verify locally, with the Amplify Gen 3 backend defined in the repo. Nothing visual yet.

## Branch
Work only on `stage/0-foundations`. Never push to `main`. Never merge.

## Items (in order)
- S0.1 Vite, TypeScript, ESLint, Vitest. `npm run verify` runs typecheck, lint, tests.
- S0.2 Amplify Gen 3 project: `amplify.jsonc`, Auth, migrations for `user_profiles`, `knowledge_nodes`, `learning_events`, `journal_entries`, with RLS on every table and a policy test as `anon` and `authenticated`.
- S0.3 **Not for you.** The owner installs the Agent Toolkit skill and saves the proof. Skip it and list it as blocked in the report.
- S0.4 `src/domain/`: `KnowledgeNode` types and status thresholds in `progression.config.ts`, with unit tests.
- S0.5 `record_learning_event` Postgres function and the matching Zod schema, with tests for idempotency, unknown types rejected, RLS blocking other owners, and a contract test that the Zod rules and SQL constraints match.
- S0.6 i18n with `src/locales/es.json` and `src/locales/en.json`. A test fails if the keys differ.
- S0.7 Design tokens from `design/quantum-piogamming-tokens.json` into CSS variables.
- S0.8 `npm run docs:check`, added to `npm run verify`.
- S0.9 ESLint import rules that enforce the layers.
- S0.10 Confirm `AGENTS.md` is read. Report the rules back in 5 lines.

## Rules for this brief
- One commit per item, Conventional Commits in English, with the item ID at the end.
- Update `docs/checklist.md` with the date and commit hash when an item is done.
- Keep the README in sync (`docs-sync` skill). `npm run docs:check` must pass.
- No AWS credentials. Do not run deploys. Local Amplify stack only.
- No new dependencies beyond what an item names. Note any you add in `docs/decisions.md`.
- If an item is blocked, write the blocker under it in `docs/checklist.md` and continue with the next unblocked item.

## Done when
- `npm run verify` passes on a clean clone.
- Items S0.1, S0.2, S0.4 to S0.10 are checked. S0.3 is listed as waiting for the owner.
- `docs/reports/YYYY-MM-DD.md` lists the commits, blockers, and next item.

## Report format (10 lines max)
Items done, commit hashes, `npm run verify` result, blockers, and the first item of Stage 1.
