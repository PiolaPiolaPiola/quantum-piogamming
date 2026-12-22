import { describe, expect, it } from 'vitest';
import { learningEventPayloadSchema } from '../../../src/application/learning-event.schema';

const valid = {
  idempotency_key: 'coin-hh-0001',
  type: 'challenge_solved',
  concept_id: 'superposition',
  source_id: 'coin_hh',
};

describe('learningEventPayloadSchema', () => {
  it('accepts a valid payload', () => {
    expect(learningEventPayloadSchema.parse(valid)).toEqual(valid);
  });

  it('rejects an unknown type', () => {
    expect(learningEventPayloadSchema.safeParse({ ...valid, type: 'level_up' }).success).toBe(false);
  });

  it('rejects a field outside the schema', () => {
    expect(learningEventPayloadSchema.safeParse({ ...valid, owner_id: 'someone' }).success).toBe(false);
  });

  it('rejects a concept_id with a bad format or outside the catalog', () => {
    expect(learningEventPayloadSchema.safeParse({ ...valid, concept_id: 'Bad_Id' }).success).toBe(false);
    expect(learningEventPayloadSchema.safeParse({ ...valid, concept_id: 'teleportation' }).success).toBe(false);
  });

  it.each([
    ['idempotency_key', 'short'],
    ['idempotency_key', 'k'.repeat(81)],
    ['source_id', ''],
    ['source_id', 's'.repeat(81)],
  ])('rejects %s out of bounds (case %#)', (field, value) => {
    expect(learningEventPayloadSchema.safeParse({ ...valid, [field]: value }).success).toBe(false);
  });

  it('rejects a missing field', () => {
    const missing: Partial<typeof valid> = { ...valid };
    delete missing.source_id;
    expect(learningEventPayloadSchema.safeParse(missing).success).toBe(false);
  });
});
