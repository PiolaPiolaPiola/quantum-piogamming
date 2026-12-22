---
name: item-workflow
description: Use when implementing one checklist item in Quantum Piogamming. Covers reading the item, implementing with clean-code rules, verifying, syncing docs, checking it off, committing and pushing. Triggers on any work from docs/checklist.md.
---

# Item workflow

1. Open `docs/checklist.md` and take the first unchecked item whose blockers are empty.
2. Read only the files the item names. Search with grep before opening anything large.
3. Search for existing code to reuse (`clean-code`). Extend it before creating new code.
4. Implement the smallest change that meets the acceptance criteria. Use the matching skill (`game-scene`, `amplify-backend`, `quantum-content`).
5. Add or update tests for domain and use-case logic.
6. Run `npm run verify`. If it fails, fix it. Do not commit failing code.
7. Sync docs (`docs-sync`): README, `docs/architecture.md`, `docs/contracts.md` or `docs/decisions.md`, whichever the change affects. Run `npm run docs:check`.
8. Mark the item `[x]` with today's date and the commit hash.
9. Commit: `type(scope): summary (ITEM-ID)`, in English. Types: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`.
10. Push to the stage branch. Never to `main`.
11. Go to the next item. At a stage gate, write `docs/reports/YYYY-MM-DD.md` and stop.

Reply in at most 10 lines: item done, commit hash, tests passed, docs synced, next item.
