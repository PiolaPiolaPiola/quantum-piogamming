---
name: docs-sync
description: Use when a feature, service, contract, cost, checklist status or decision changes in Quantum Piogamming. Keeps README and docs consistent in the same commit. Use before every commit that touches docs/, amplify/ or src/.
---

# Docs sync

The `docs/` folder is the source of truth. The README is the exposure document and must match it.

## Source to README map
| If this changes | Update in the same commit |
|---|---|
| A service, auth, data model or Lambda | `docs/architecture.md`, README "Architecture" and "AWS services" |
| A data model or event | `docs/contracts.md`, README "How learning works" if the player sees it |
| A stage or item finishes | `docs/checklist.md`, README "Status" table |
| A decision is approved or changed | `docs/decisions.md`, README if it affects scope |
| An AWS cost or free-tier limit | `docs/hackathon.md` cost section, README "Cost to run" |
| A command or env variable | README "How to run" |
| A hackathon proof or link | `docs/hackathon.md` |

## Rules
- Facts are written once in `docs/`. The README links to them or repeats them with the same wording.
- Counts (items done, stages passed) are copied from the checklist, never typed from memory.
- A commit that changes behavior without updating the README fails review.
- If a fact in the README is wrong, fix the source in `docs/` first, then the README.

## Before commit
Run `npm run docs:check` (added in S0.8). It fails when the README status table does not match the checklist.
