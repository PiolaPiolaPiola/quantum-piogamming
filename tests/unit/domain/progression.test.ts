import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_NODE_STATUSES } from '../../../src/domain/knowledge-node';
import { STATUS_THRESHOLDS } from '../../../src/domain/progression.config';
import { statusForEvidence } from '../../../src/domain/progression';

describe('STATUS_THRESHOLDS', () => {
  it('increases strictly in status order', () => {
    const values = KNOWLEDGE_NODE_STATUSES.map((status) => STATUS_THRESHOLDS[status]);
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1] as number);
    }
  });
});

describe('statusForEvidence', () => {
  it('returns seen below the practiced threshold', () => {
    expect(statusForEvidence(0)).toBe('seen');
    expect(statusForEvidence(STATUS_THRESHOLDS.practiced - 1)).toBe('seen');
  });

  it('returns practiced from its threshold up to mastered', () => {
    expect(statusForEvidence(STATUS_THRESHOLDS.practiced)).toBe('practiced');
    expect(statusForEvidence(STATUS_THRESHOLDS.mastered - 1)).toBe('practiced');
  });

  it('returns mastered at and above its threshold', () => {
    expect(statusForEvidence(STATUS_THRESHOLDS.mastered)).toBe('mastered');
    expect(statusForEvidence(STATUS_THRESHOLDS.mastered + 10)).toBe('mastered');
  });

  it('accepts custom thresholds', () => {
    expect(statusForEvidence(2, { seen: 1, practiced: 2, mastered: 4 })).toBe('practiced');
  });

  it('rejects negative or fractional evidence', () => {
    expect(() => statusForEvidence(-1)).toThrow(RangeError);
    expect(() => statusForEvidence(1.5)).toThrow(RangeError);
  });
});
