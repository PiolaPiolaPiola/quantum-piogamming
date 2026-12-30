import { beforeAll, describe, expect, it } from 'vitest';
import { anonClient, PERMISSION_DENIED, signUpUser, type SignedInUser } from './support/local-backend';

// knowledge_nodes and learning_events are written only by record_learning_event (D-08).
// Each table has its own columns: a row that is valid for one table fails with PGRST204
// (unknown column) before the permission check runs, so each insert must match its table.
const VALID_ROWS: Record<'knowledge_nodes' | 'learning_events', Record<string, string | number>> = {
  knowledge_nodes: { concept_id: 'superposition', era: 1 },
  learning_events: {
    concept_id: 'superposition',
    type: 'npc_help',
    idempotency_key: 'direct-0001',
    source_id: 'x',
  },
};

describe.each(['knowledge_nodes', 'learning_events'] as const)('%s RLS', (table) => {
  let user: SignedInUser;

  beforeAll(async () => {
    user = await signUpUser();
  });

  it('denies anon reads', async () => {
    const { error } = await anonClient().from(table).select('*');
    expect(error?.code).toBe(PERMISSION_DENIED);
  });

  it('lets an authenticated user read only an empty own list', async () => {
    const { data, error } = await user.client.from(table).select('*');
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it('denies direct inserts as authenticated', async () => {
    const { error } = await user.client.from(table).insert(VALID_ROWS[table]);
    expect(error?.code).toBe(PERMISSION_DENIED);
  });
});
