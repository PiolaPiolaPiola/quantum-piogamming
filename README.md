# Quantum Piogamming

A pixel-art web game where you learn quantum programming by walking through the history of quantum computing with Piola, a little chick guide. Every concept you learn lights up a node in your **Vault**, a neural map of your own knowledge that you can inspect and export as Markdown for Obsidian or Notion.

> **Status:** MVP in development for the AWS Amplify Hackathon.
> Items marked `[ROADMAP]` are planned and not built yet.

## Why it is different

- **Glass-box memory.** Every node lights up because of an explicit learning event you can trace: you solved this challenge, this node moves forward. No hidden similarity magic.
- **History as the storyline.** Four acts follow the real order of the discoveries: Vienna and Copenhagen (superposition and measurement), Bletchley Park (classical computing and Turing), the birth of the quantum idea (Feynman, Deutsch, Shor, Grover) and today's cryogenic labs (qubits, noise, AWS Braket).
- **Your knowledge leaves the game.** The exporter writes the Vault as a folder tree of Markdown files with wikilinks and YAML frontmatter.
- **Real code behind every concept.** The read-only Code Inspector shows the game code that implements each quantum rule.
- **Built to grow.** Acts are data files. Adding an era means adding a file, not rewriting the game.

## What the MVP includes

- Top-down movement through a town that is the hub of the story.
- Four acts, each with its guide scientists, a challenge and a side quest.
- The Schrödinger box side quest, with a labeled 50/50 outcome.
- The Vault with nodes that update through learning events and a synapse animation.
- A journal (bitácora) linked to the same nodes.
- Markdown exporter.
- Spanish text with an English locale.

## Roadmap

- `[NICE]` Focus music per era, with mute and volume.
- `[NICE]` Adaptive tutor with Amazon Bedrock. Personalized analogies based on the four interests chosen by the player.
- `[NICE]` Semantic search with multilingual embeddings in the Vault.
- `[NICE]` Custom commands in the `/comandos` console.
- `[ROADMAP]` Post-quantum cryptography era (for example Kyber and Dilithium).
- `[ROADMAP]` Notion and Obsidian sync through MCP.
- `[ROADMAP]` Community solutions chat.
- `[ROADMAP]` Concept trailer.

## Architecture

| Layer | Service | Use |
|---|---|---|
| Frontend | Phaser 3, TypeScript, Vite | Game, UI, Vault view |
| Hosting and CI/CD | AWS Amplify Hosting | Deploys from GitHub on the free tier |
| Backend | AWS Amplify Gen 3 | Managed PostgreSQL, sign-in, auto-generated Data API |
| Access control | PostgreSQL row-level security | Each player reads and writes only their own rows |
| Logic | Postgres function `record_learning_event` | Validates and updates nodes, with the same rules as the client |
| Quantum | Amazon Braket SDK | Verification of circuits in Act 4 with the local simulator |

Details and decisions are in [docs/architecture.md](docs/architecture.md) and [docs/decisions.md](docs/decisions.md).

## How learning works

1. You solve a challenge, finish a side quest, help an NPC or write a journal entry.
2. The game sends one `LearningEvent` to `recordLearningEvent`.
3. The backend checks the event, avoids double counting, and updates the node's evidence and status.
4. The Vault animates the change.

Event and node contracts are in [docs/contracts.md](docs/contracts.md).

## Security

- Owner-only access on every data table.
- No secrets in the frontend.
- Lambda roles with least privilege.
- Input validated with Zod. No `eval()` and no dynamic code execution.
- The exporter sanitizes file names and blocks path traversal and `javascript:` links.
- Learning text stored by the user is treated as data, never as instructions to an AI.

## Cost to run

Pending. Measured from Stage 3 and recorded in [docs/hackathon.md](docs/hackathon.md).

## How to run

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev      # Vite dev server on http://localhost:5173
npm run verify   # typecheck, lint, unit and contract tests, docs:check
npm run docs:check  # README status table matches docs/checklist.md
npm run build    # production build in dist/
```

Local backend (Amplify Gen 3, no AWS account needed). Requires Docker and the AWS CLI v2:

```bash
aws amplifygen3 local run   # Postgres, auth and Data API; applies migrations/
npm run test:policies       # RLS tests as anon and authenticated
aws amplifygen3 local stop
```

Database tests without Amplify (requires Docker): migrations and RLS on `postgres:17` with a stubbed `auth.uid()`. They do not prove the real Amplify auth.

```bash
npm run test:db
```

Braket reference fixtures (Python 3.13; Braket `LocalSimulator` runs locally, no AWS account or credentials):

```bash
python -m venv .venv
.venv/Scripts/python -m pip install -r scripts/braket-reference/requirements.txt   # .venv/bin/python on macOS and Linux
.venv/Scripts/python scripts/braket-reference/generate.py   # writes tests/fixtures/braket-reference.json
```

Braket verify Lambda, local only (no deployment). From the repo root:

```bash
.venv/Scripts/python -m pip install -r functions/braket-verify/requirements-dev.txt
.venv/Scripts/python -m pytest functions/braket-verify   # handler vs fixtures, in-process
docker build -t braket-verify:local functions/braket-verify
docker run --rm -p 9000:8080 braket-verify:local         # Lambda runtime interface emulator
BRAKET_VERIFY_URL=http://localhost:9000/2015-03-31/functions/function/invocations   .venv/Scripts/python -m pytest functions/braket-verify # same tests against the container
```

## Status

| Stage | Name | State |
|---|---|---|
| 0 | Foundations | Done |
| 1 | Walk | In progress |
| 2 | First challenge | In progress |
| 3 | Vault and export | Not started |
| 4 | Acts 2 to 4 | Not started |
| 5 | Polish and submission | Not started |

Full checklist: [docs/checklist.md](docs/checklist.md).

## Hackathon

Amplify Your Ideas, submission deadline 15 January 2027. Category: `#social-good`. Built on the new AWS Amplify (Gen 3). Requirements and proofs: [docs/hackathon.md](docs/hackathon.md).

## License

Released under the [MIT License](LICENSE).
