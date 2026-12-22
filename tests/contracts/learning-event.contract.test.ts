import { describe, expect, it } from 'vitest';
import { CONCEPT_CATALOG } from '../../src/domain/concept-catalog';
import { CONCEPT_ID_PATTERN, ERAS, KNOWLEDGE_NODE_STATUSES, SOURCE_TEXT_MAX_LENGTH } from '../../src/domain/knowledge-node';
import { IDEMPOTENCY_KEY_LENGTH, LEARNING_EVENT_TYPES, SOURCE_ID_LENGTH } from '../../src/domain/learning-event';
import { STATUS_THRESHOLDS } from '../../src/domain/progression.config';
import { allMatches, enumValues, readMigrationsSql, seededPairs } from './support/migrations-sql';

// ADR-009: the Zod layer and the SQL layer must hold the same rules.
const sql = readMigrationsSql();
const firstEra = ERAS[0];
const lastEra = ERAS[ERAS.length - 1];

describe('learning event contract: Zod rules match SQL constraints', () => {
  it('has the same event types', () => {
    expect(enumValues(sql, 'learning_event_type')).toEqual([...LEARNING_EVENT_TYPES]);
  });

  it('has the same node statuses', () => {
    expect(enumValues(sql, 'knowledge_node_status')).toEqual([...KNOWLEDGE_NODE_STATUSES]);
  });

  it('uses the same concept_id pattern everywhere', () => {
    const patterns = new Set(allMatches(sql, /concept_id ~ '([^']+)'/g).map(([p]) => p));
    expect([...patterns]).toEqual([CONCEPT_ID_PATTERN.source]);
  });

  it('uses the same era range everywhere', () => {
    const ranges = new Set(allMatches(sql, /era between (\d+) and (\d+)/g).map((r) => r.join('-')));
    expect([...ranges]).toEqual([`${firstEra}-${lastEra}`]);
  });

  it('has the same idempotency_key and source_id lengths', () => {
    expect(allMatches(sql, /char_length\(idempotency_key\) between (\d+) and (\d+)/g)).toEqual([
      [String(IDEMPOTENCY_KEY_LENGTH.min), String(IDEMPOTENCY_KEY_LENGTH.max)],
    ]);
    expect(allMatches(sql, /char_length\(source_id\) between (\d+) and (\d+)/g)).toEqual([
      [String(SOURCE_ID_LENGTH.min), String(SOURCE_ID_LENGTH.max)],
    ]);
  });

  it('has the same source_text limit', () => {
    expect(allMatches(sql, /char_length\(source_text\) <= (\d+)/g)).toEqual([[String(SOURCE_TEXT_MAX_LENGTH)]]);
  });

  it('seeds the same progression thresholds', () => {
    expect(Object.fromEntries(seededPairs(sql, 'private.progression_thresholds'))).toEqual(STATUS_THRESHOLDS);
  });

  it('seeds the same concept catalog', () => {
    expect(Object.fromEntries(seededPairs(sql, 'private.concept_catalog'))).toEqual(CONCEPT_CATALOG);
  });
});
