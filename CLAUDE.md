# Quantum Piogamming — Working Rules

Read this file first. Keep changes small. Follow the checklist.

## Source of truth
- `docs/checklist.md`: the only task list. Work top to bottom, one item at a time.
- `docs/architecture.md`: services, folders and decisions. Changing them requires an entry in `docs/decisions.md`.
- `docs/contracts.md`: data models, the learning event and the act template. Frontend and backend must match it.
- `docs/conventions.md`: glossary and naming. Use its terms exactly, in code and docs.
- `design/quantum-piogamming-tokens.json`: colors and asset naming. Never hardcode colors or asset names.
- Quantum SDK: **Amazon Braket only** (D-15).

## Docs sync (D-19)
- `docs/` is the source of truth. `README.md` is the exposure document and must match it.
- A change to behavior, architecture, contracts, costs or status updates the README in the same commit. Use the `docs-sync` skill.

## Language
- Code, identifiers, comments, commit messages, README and docs: **English**.
- Player-facing text: **Spanish by default**, with an English locale, through i18n keys in `locales/es.json` and `locales/en.json`. Never hardcode player text in components or scenes.
- Comments explain *why*, not *what*.

## Skills (use when they apply)
- `item-workflow`: every checklist item.
- `clean-code`: every code change. SOLID, DRY, reuse.
- `game-scene`: Phaser scenes, components, sprites.
- `amplify-backend`: anything under `amplify/`.
- `quantum-content`: concepts, challenges, dialogue, Braket.
- `docs-sync`: any change to docs, features or costs.

## Architecture
- Clean layers: `domain/` (pure TypeScript, no framework imports) → `application/` (use cases such as `recordLearningEvent`) → `infrastructure/` (Amplify client, Lambda handlers, AWS SDK) → `presentation/` (Phaser scenes and UI components).
- Scenes never contain game or learning logic. They call use cases.
- Reuse before creating. Search for an existing component (DialogBox, HUD, VaultGraph, CodeInspector, Button, Modal) before writing a new one.
- No `eval()` and no `new Function()`. Validate every external input with Zod.
- No secrets in the frontend. Lambda roles use least privilege.

## Per-item workflow
1. Read the item and its acceptance criteria in `docs/checklist.md`. Open only the files the item names.
2. Implement the smallest change that meets the criteria.
3. Add or update unit tests for domain and use-case logic.
4. Run `npm run verify` (typecheck + lint + tests). It must pass.
5. Update the README and docs for any behavior change (`docs-sync`). Check off the item in `docs/checklist.md` with the date and commit hash.
6. Commit with Conventional Commits in English, one checklist item per commit (example: `feat(vault): render KnowledgeNode list (S3.1)`).
7. Push to the current stage branch `stage/<n>-<name>`. Never push to `main`. Never merge.
8. If blocked, write the blocker under the item in `docs/checklist.md`, then continue with the next unblocked item. Do not change architecture to work around a blocker.

## Token efficiency
- Do not re-read a file you already read in this session unless it changed.
- Search for symbols with grep before opening whole files.
- Keep replies under 10 lines. Report results, not file contents.
- Do not add dependencies unless the checklist item or an ADR asks for them.
- Stop when no unblocked item remains.

## Overnight runs
- One stage per run. Stop at the stage gate after `npm run verify` passes and the stage report is written.
- Write `docs/reports/YYYY-MM-DD.md` at the end of every run: items done, commits, blockers, next item.
- AWS costs: use the local simulator. Do not call Braket managed simulators or QPUs, and do not call Bedrock, unless a feature flag is on and the item says so.
- Do not start a stage whose gate is not passed. Do not skip a blocked item by changing its acceptance criteria.
- No destructive actions: no data deletion, no force push, no account changes. Development runs the backend only on the local stack (`aws amplifygen3 local run`). Cloud deploys wait for the owner's go-ahead.

## Definition of done
- `npm run verify` passes.
- No console errors in the scene the item touches.
- Works at 1280×720 and at 375 px width for text panels.
- README and docs match the code (`docs-sync`). `npm run docs:check` passes.
- Hackathon proof items (Agent Toolkit skill, live URL, costs) stay current in `docs/hackathon.md`.
- The code follows `clean-code`: no duplicated logic, SOLID layers, English comments.
