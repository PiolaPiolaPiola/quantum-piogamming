import { beforeAll, describe, expect, it } from 'vitest';
import { anonClient, PERMISSION_DENIED, signUpUser, type SignedInUser } from './support/local-backend';

describe('journal_entries RLS', () => {
  let owner: SignedInUser;
  let other: SignedInUser;
  let entryId: string;

  beforeAll(async () => {
    owner = await signUpUser();
    other = await signUpUser();
    const { data, error } = await owner.client
      .from('journal_entries')
      .insert({ body: 'First note', concept_id: 'superposition' })
      .select('id')
      .single();
    expect(error).toBeNull();
    entryId = (data as { id: string }).id;
  });

  it('denies anon reads and writes', async () => {
    const read = await anonClient().from('journal_entries').select('*');
    expect(read.error?.code).toBe(PERMISSION_DENIED);
    const write = await anonClient().from('journal_entries').insert({ body: 'x' });
    expect(write.error).not.toBeNull();
  });

  it('lets the owner read their entry', async () => {
    const { data } = await owner.client.from('journal_entries').select('id').eq('id', entryId);
    expect(data).toEqual([{ id: entryId }]);
  });

  it('hides the entry from another authenticated user', async () => {
    const { data } = await other.client.from('journal_entries').select('*').eq('id', entryId);
    expect(data).toEqual([]);
  });

  it('blocks another authenticated user from updating or deleting the entry', async () => {
    const updated = await other.client.from('journal_entries').update({ body: 'hijack' }).eq('id', entryId).select('*');
    expect(updated.data).toEqual([]);
    const deleted = await other.client.from('journal_entries').delete().eq('id', entryId).select('*');
    expect(deleted.data).toEqual([]);
    const { data } = await owner.client.from('journal_entries').select('body').eq('id', entryId);
    expect(data).toEqual([{ body: 'First note' }]);
  });

  it('lets the owner delete their entry', async () => {
    const { data } = await owner.client.from('journal_entries').delete().eq('id', entryId).select('id');
    expect(data).toEqual([{ id: entryId }]);
  });
});
