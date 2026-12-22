import { describe, expect, it } from 'vitest';
import { isConceptId } from '../../../src/domain/knowledge-node';

describe('isConceptId', () => {
  it.each(['superposition', 'hadamard-gate', 'qft2'])('accepts %s', (id) => {
    expect(isConceptId(id)).toBe(true);
  });

  it.each(['', 'ab', 'Superposition', '1qubit', 'has_underscore', `a${'b'.repeat(41)}`])('rejects "%s"', (id) => {
    expect(isConceptId(id)).toBe(false);
  });
});
