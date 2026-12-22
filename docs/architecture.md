# Architecture

Status: proposed. Confirm each ADR before implementing the related stage.

## ADR-001 · Game engine
Phaser 3 with TypeScript and Vite. Tilemaps from Tiled (JSON), built for top-down 2D pixel-art games in the browser.

## ADR-002 · Hosting and CI/CD
AWS Amplify Hosting, connected to the GitHub repository. Stays within the Amplify free tier.

## ADR-003 · Backend (Amplify Gen 2)
- **Auth:** Amazon Cognito via Amplify Auth. Profile stores `gender`, `interests[4]`, `currentEra`, `xp`, `unlockedNodes[]`, `badges[]`.
- **Data:** Amplify Data (AppSync + DynamoDB). Tables: `UserProfile`, `KnowledgeNode`, `LearningEvent`, `JournalEntry`. Every table uses `allow.owner()`.
- **Logic:** custom mutation `recordLearningEvent`, handled by a Lambda that validates input with Zod and updates `KnowledgeNode`. The Lambda is the only writer of node status.

## ADR-004 · Quantum SDK: Amazon Braket only (approved, D-15)
- **Client:** a small statevector simulator in `domain/quantum/` for 1–3 qubits (H, X, Z, CNOT). It checks challenges offline and instantly. Its results must match Braket `LocalSimulator` in tests.
- **Server (Act 4 and verification):** a Lambda that runs the Amazon Braket SDK with `LocalSimulator`. Braket managed simulators or QPUs need a new ADR and a feature flag, because they cost money.
- **Open point:** the Braket SDK is Python, and the game is TypeScript. Confirm the Amplify function runtime for Python, or use a custom CDK resource, before Stage 4.
- **Not used:** Qiskit. Braket is the only quantum SDK in the MVP.

## ADR-007 · Internationalization (approved, D-20)
- Spanish is the default locale, English is the second. Keys live in `src/locales/es.json` and `src/locales/en.json` and must have identical keys (S0.6).
- Library: `i18next`, wrapped in a small `t()` adapter in `infrastructure/i18n/`, so the library can be replaced in one file.
- Static text is translated once and reviewed by the owner. No runtime translation service in the MVP.
- Cost: negligible. The text is a few hundred short strings per language.

## ADR-008 · Documentation sync (approved, D-19)
- `docs/` is the source of truth. The README is derived and must match it in the same commit (`docs-sync` skill).
- `npm run docs:check` enforces the status table in CI and locally (S0.8).

## ADR-005 · Exporter
Client-side. Builds a ZIP-free Markdown tree in memory from the owner's data. No server call. Path names are sanitized before use.

## ADR-006 · Embeddings (deferred)
Not in MVP. `KnowledgeNode` reserves `embedding` and `sourceText` as optional fields. See `docs/decisions.md`.
If embeddings come in, they must be multilingual, because users may write notes in Spanish or English. Nodes are keyed by `conceptId`, which does not depend on language, so the graph works in both languages.

## Folder layout
```
amplify/            backend: auth, data schema, functions
src/
  domain/           pure logic: nodes, events, quantum, acts
  application/      use cases
  infrastructure/   Amplify client, adapters
  presentation/     Phaser scenes, UI components
  locales/          es.json, en.json
design/             tokens and asset naming
docs/               checklist, architecture, contracts, decisions, reports
tests/
```

## Cost notes (for the article)
Record the monthly cost estimate here. Update it when a service is added.
