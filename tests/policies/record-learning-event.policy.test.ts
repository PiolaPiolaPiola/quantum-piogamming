import { beforeAll, describe, expect, it } from 'vitest';
import { anonClient, signUpUser, type SignedInUser } from './support/local-backend';

interface NodeRow {
  concept_id: string;
  evidence_count: number;
  status: string;
}

function event(key: string, conceptId = 'superposition'): Record<string, string> {
  return { idempotency_key: key, type: 'challenge_solved', concept_id: conceptId, source_id: 'coin_hh' };
}

describe('record_learning_event', () => {
  let owner: SignedInUser;
  let other: SignedInUser;

  beforeAll(async () => {
    owner = await signUpUser();
    other = await signUpUser();
  });

  it('is denied to anon', async () => {
    const { error } = await anonClient().rpc('record_learning_event', { payload: event('anon-key-0001') });
    expect(error).not.toBeNull();
  });

  it('creates the node and counts the evidence once per idempotency key', async () => {
    const first = await owner.client.rpc('record_learning_event', { payload: event('idem-key-0001') });
    expect(first.error).toBeNull();
    expect(first.data as NodeRow).toMatchObject({ concept_id: 'superposition', evidence_count: 1, status: 'seen' });

    const repeat = await owner.client.rpc('record_learning_event', { payload: event('idem-key-0001') });
    expect((repeat.data as NodeRow).evidence_count).toBe(1);

    const { data } = await owner.client.from('learning_events').select('id');
    expect(data).toHaveLength(1);
  });

  it('raises the status when the evidence reaches a threshold', async () => {
    await owner.client.rpc('record_learning_event', { payload: event('idem-key-0002') });
    const { data } = await owner.client.rpc('record_learning_event', { payload: event('idem-key-0003') });
    expect(data as NodeRow).toMatchObject({ evidence_count: 3, status: 'practiced' });
  });

  it.each([
    ['an unknown type', { ...event('bad-type-0001'), type: 'level_up' }],
    ['an unknown concept', event('bad-concept-1', 'teleportation')],
    ['an extra field', { ...event('extra-field-1'), owner_id: 'someone' }],
    ['a short idempotency key', event('short')],
  ])('rejects %s', async (_label, payload) => {
    const { error } = await owner.client.rpc('record_learning_event', { payload });
    expect(error).not.toBeNull();
  });

  it('keeps each owner on their own rows', async () => {
    const { data } = await other.client.rpc('record_learning_event', { payload: event('idem-key-0001') });
    expect(data as NodeRow).toMatchObject({ evidence_count: 1, status: 'seen' });

    const otherNodes = await other.client.from('knowledge_nodes').select('concept_id, evidence_count');
    expect(otherNodes.data).toEqual([{ concept_id: 'superposition', evidence_count: 1 }]);
    const ownerNodes = await owner.client.from('knowledge_nodes').select('evidence_count');
    expect(ownerNodes.data).toEqual([{ evidence_count: 3 }]);
  });
});
