# Conventions

One vocabulary for people, AI agents and code. Use these names exactly.

## Glossary (ubiquitous language)
| Term (code and docs) | Player-facing (Spanish) | Meaning |
|---|---|---|
| `Act` | Acto | One historical era in the story, with scenes, NPCs and challenges |
| `Scene` | Escena | One Phaser screen inside an act or the hub |
| `Challenge` | Reto | Task that asks the player to apply a concept |
| `SideQuest` | Misión secundaria | Optional object or chest with a concept |
| `KnowledgeNode` | Nodo | A concept in the Vault, with status and evidence |
| `LearningEvent` | Evento de aprendizaje | A recorded action that can change a node |
| `Vault` | Vault / Bóveda de recuerdos | Graph view of the owner's nodes |
| `JournalEntry` | Bitácora | Personal notes linked to nodes |
| `Piola` | Piola | The guide chick |
| `Qubit`, `Gate`, `Circuit` | Qubit, puerta, circuito | Quantum terms, kept in English in code |

Do not invent synonyms in code (for example `Lesson` for `Act`). If a new concept appears, add it here first.

## Naming
- Files: `kebab-case.ts`. Classes, types and components: `PascalCase`. Functions and variables: `camelCase`. Constants: `UPPER_SNAKE_CASE`.
- Booleans start with `is`, `has` or `can`.
- Event and use-case names are verbs: `recordLearningEvent`, `exportVault`.
- i18n keys: `act1.coin.prompt`, `common.button.continue`. Lowercase, dot-separated.
- Test files: `<name>.test.ts` next to the code, or in `tests/` for integration tests.

## Code rules
- TypeScript `strict` mode. No `any`. Use `unknown` and narrow it.
- Comments are in English and explain *why*.
- No magic numbers. Thresholds and timings live in config files.
- Every external input passes a Zod schema before use.

## Git
- Branches: `stage/<n>-<name>`. Never push to `main`. Never merge without the owner.
- Commits: Conventional Commits in English, with the checklist ID at the end: `feat(vault): render KnowledgeNode list (S3.1)`.
- One checklist item per commit.

## Language split
- Code, comments, commits, docs, README, article: **English**.
- Player text: **Spanish** by default, with **English** as a second locale. Both come from `locales/`.
