import type { ConceptId, Era } from './knowledge-node';

// Concepts a LearningEvent may reference. The migration seeds private.concept_catalog
// with the same entries, and a contract test keeps both lists equal.
export const CONCEPT_CATALOG: Readonly<Record<ConceptId, Era>> = {
  superposition: 1,
  measurement: 1,
  hadamard: 1,
  interference: 1,
  'classical-bit': 2,
  'turing-machine': 2,
  'deutsch-algorithm': 3,
  'shor-algorithm': 3,
  'grover-search': 3,
  qubit: 4,
  cnot: 4,
  entanglement: 4,
  decoherence: 4,
};

export function isKnownConcept(conceptId: string): boolean {
  return Object.hasOwn(CONCEPT_CATALOG, conceptId);
}
