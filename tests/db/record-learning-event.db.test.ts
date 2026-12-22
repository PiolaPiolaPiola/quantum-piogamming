import { beforeAll, describe, expect, it } from 'vitest';
import { STATUS_THRESHOLDS } from '../../src/domain/progression.config';
import { ANON, asUser, createUser, execute, query, type Caller } from './support/database';

// S0.5 on real PostgreSQL 17. The caller comes from the stubbed auth.uid().
const PERMISSION_DENIED = '42501';
const INVALID_PARAMETER = '22023';
const CHECK_VIOLATION = '23514';

interface NodeRow {
  concept_id: string;
  era: number;
  evidence_count: number;
  status: string;
}

function event(key: string, overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return { idempotency_key: key, type: 'challenge_solved', concept_id: 'superposition', source_id: 'coin_hh', ...overrides };
}

function record(payload: unknown, caller: Caller) {
  const json = JSON.stringify(payload);
  return query<NodeRow>(
    `select concept_id, era, evidence_count, status from public.record_learning_event($p$${json}$p$::jsonb)`,
    caller,
  );
}

describe('record_learning_event', () => {
  let owner: string;
  let other: string;

  beforeAll(() => {
    owner = createUser();
    other = createUser();
  });

  it('is denied to anon and to a caller without a user id', () => {
    expect(record(event('anon-key-001'), ANON).errorCode).toBe(PERMISSION_DENIED);
    expect(record(event('nouser-key-1'), { role: 'authenticated' }).errorCode).toBe(PERMISSION_DENIED);
  });

  it('creates the node with the era from the concept catalog', () => {
    expect(record(event('idem-key-001'), asUser(owner)).rows).toEqual([
      { concept_id: 'superposition', era: 1, evidence_count: 1, status: 'seen' },
    ]);
  });

  it('is idempotent per owner and key', () => {
    expect(record(event('idem-key-001'), asUser(owner)).rows[0]?.evidence_count).toBe(1);
    expect(query('select id from public.learning_events', asUser(owner)).rows).toHaveLength(1);
  });

  it('raises the status at each threshold', () => {
    const statusAt = new Map<number, string>();
    for (let n = 2; n <= STATUS_THRESHOLDS.mastered; n++) {
      const node = record(event(`idem-key-00${n}`, { type: 'journal_saved' }), asUser(owner)).rows[0];
      statusAt.set(n, node?.status ?? '');
    }
    expect(statusAt.get(STATUS_THRESHOLDS.practiced - 1)).toBe('seen');
    expect(statusAt.get(STATUS_THRESHOLDS.practiced)).toBe('practiced');
    expect(statusAt.get(STATUS_THRESHOLDS.mastered)).toBe('mastered');
  });

  it.each([
    ['an unknown type', event('bad-type-001', { type: 'level_up' }), INVALID_PARAMETER],
    ['an unknown concept', event('bad-concept1', { concept_id: 'teleportation' }), INVALID_PARAMETER],
    ['an extra field', event('extra-field1', { owner_id: 'someone' }), INVALID_PARAMETER],
    ['a non-string field', event('non-string-1', { source_id: 7 }), INVALID_PARAMETER],
    ['a payload that is not an object', ['not', 'an', 'object'], INVALID_PARAMETER],
    ['a short idempotency key', event('short'), CHECK_VIOLATION],
    ['a long source_id', event('long-source1', { source_id: 'x'.padEnd(81, 'x') }), CHECK_VIOLATION],
  ])('rejects %s', (_label, payload, code) => {
    expect(record(payload, asUser(owner)).errorCode).toBe(code);
  });

  it('rejects a missing field', () => {
    const payload = event('missing-src1');
    delete payload['source_id'];
    expect(record(payload, asUser(owner)).errorCode).toBe(INVALID_PARAMETER);
  });

  it('keeps each owner on their own rows', () => {
    expect(record(event('idem-key-001'), asUser(other)).rows[0]).toMatchObject({ evidence_count: 1, status: 'seen' });
    expect(query('select evidence_count from public.knowledge_nodes', asUser(other)).rows).toEqual([{ evidence_count: 1 }]);
    expect(query('select evidence_count from public.knowledge_nodes', asUser(owner)).rows).toEqual([
      { evidence_count: STATUS_THRESHOLDS.mastered },
    ]);
    expect(query('select id from public.learning_events', asUser(other)).rows).toHaveLength(1);
  });

  it('hides the private lookup tables from clients', () => {
    expect(query('select * from private.concept_catalog', asUser(owner)).errorCode).toBe(PERMISSION_DENIED);
    const insert = `insert into private.progression_thresholds values ('seen', 0)`;
    expect(execute(insert, asUser(owner)).errorCode).toBe(PERMISSION_DENIED);
  });

  it('reads the same thresholds as progression.config.ts', () => {
    const sql = 'select status, min_evidence from private.progression_thresholds';
    const { rows } = query<{ status: string; min_evidence: number }>(sql);
    expect(Object.fromEntries(rows.map((r) => [r.status, r.min_evidence]))).toEqual(STATUS_THRESHOLDS);
  });
});
