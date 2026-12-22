---
name: clean-code
description: Use when writing or reviewing any code in Quantum Piogamming. Applies SOLID, DRY, naming and layer rules, and checks for duplicated logic before creating new code.
---

# Clean code

## Before writing anything
1. Search for an existing function, component or type with grep. Reuse it or extend it.
2. Check `docs/conventions.md` for the names to use.
3. Put the code in the layer that owns it: domain, application, infrastructure or presentation.

## DRY
- Same logic twice means extract it on the second occurrence.
- Same thresholds or timings in two places means move them to a config file.
- Same i18n text in two places means one key.

## SOLID, applied here
- **Single responsibility:** a scene wires components. A component renders. A use case changes state. Nothing does two of these.
- **Open/closed:** new acts and challenges are new data files, not edits to shared code.
- **Liskov:** any adapter that implements a port (for example the node repository) behaves the same way for the caller.
- **Interface segregation:** ports are small. A use case gets only the methods it calls.
- **Dependency inversion:** use cases depend on a repository interface. The Amplify adapter implements it in `infrastructure/`.

## Readability
- Functions stay short. If one needs a comment to explain its steps, split it.
- Early returns over nested `if` blocks.
- No dead code, no commented-out code.
- Names say what a thing is, not how it is built.

## Before commit
- `npm run verify` passes.
- No duplicate logic added. No `any`. No magic numbers.
- Every new external input has a Zod schema.
