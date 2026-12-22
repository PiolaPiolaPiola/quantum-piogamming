---
name: quantum-content
description: Use when writing or changing quantum concepts, challenges, NPC dialogue, historical facts or Braket code in Quantum Piogamming. Keeps physics and history accurate and text consistent across languages.
---

# Quantum content

## Accuracy rules
- Every historical claim needs a date and a named source in the commit message or the act file comment.
- Do not present Enigma as quantum. Turing is the foundation of classical computing. The bridge to quantum is Deutsch (1985).
- Superposition is not "both values hidden until someone looks". Describe it as a state that gives probabilities, with interference when gates are applied in sequence.
- Entanglement is not "twins with a secret". Use it only in Act 4.
- A measured qubit gives one classical outcome. Describe measurement this way.
- Use only Amazon Braket for quantum execution (D-15).

## Challenge rules
- Each challenge checks an observable result: a state, a probability, or the output of a circuit.
- The browser simulator and Braket `LocalSimulator` must agree on the same circuit. Add a test that compares them for every challenge.
- A challenge has one concept, one success condition and one hint.

## Text rules
- Player text goes in `locales/es.json` and `locales/en.json` with the same key.
- The English text is a translation of the Spanish text, not a new idea. Both are reviewed by the owner.
- Use the glossary terms from `docs/conventions.md`.

## Before commit
- Each new concept has a node in the act file and an entry in `contracts.md` if it is new.
- The concept has a test that a `LearningEvent` for it is accepted.
