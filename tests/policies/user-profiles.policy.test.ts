import { beforeAll, describe, expect, it } from 'vitest';
import { UserProfileIntroStore } from '../../src/infrastructure/amplify/user-profile-intro-store';
import { anonClient, PERMISSION_DENIED, signUpUser, type SignedInUser } from './support/local-backend';

describe('user_profiles RLS', () => {
  let owner: SignedInUser;
  let other: SignedInUser;

  beforeAll(async () => {
    owner = await signUpUser();
    other = await signUpUser();
    const { error } = await owner.client.from('user_profiles').insert({ gender: 'female' });
    expect(error).toBeNull();
  });

  it('denies anon reads', async () => {
    const { error } = await anonClient().from('user_profiles').select('*');
    expect(error?.code).toBe(PERMISSION_DENIED);
  });

  it('denies anon inserts', async () => {
    const { error } = await anonClient().from('user_profiles').insert({ gender: 'male' });
    expect(error).not.toBeNull();
  });

  it('lets the owner read only their own profile', async () => {
    const { data, error } = await owner.client.from('user_profiles').select('owner_id');
    expect(error).toBeNull();
    expect(data).toEqual([{ owner_id: owner.id }]);
  });

  it('hides the profile from another authenticated user', async () => {
    const { data } = await other.client.from('user_profiles').select('*').eq('owner_id', owner.id);
    expect(data).toEqual([]);
  });

  it('lets the owner update their profile', async () => {
    const { data, error } = await owner.client.from('user_profiles').update({ xp: 10 }).eq('owner_id', owner.id).select('xp');
    expect(error).toBeNull();
    expect(data).toEqual([{ xp: 10 }]);
  });

  it('blocks another authenticated user from updating the profile', async () => {
    const { data } = await other.client.from('user_profiles').update({ xp: 99 }).eq('owner_id', owner.id).select('*');
    expect(data).toEqual([]);
  });

  it('rejects a client-supplied owner_id', async () => {
    const { error } = await other.client.from('user_profiles').insert({ owner_id: owner.id, gender: 'male' });
    expect(error).not.toBeNull();
  });

  it('stores the intro flag for the owner only (S1.6)', async () => {
    const ownerStore = new UserProfileIntroStore(owner.client);
    expect(await ownerStore.hasSeenIntro()).toBe(false);
    await ownerStore.markIntroSeen();
    expect(await ownerStore.hasSeenIntro()).toBe(true);
    const { data } = await other.client.from('user_profiles').update({ intro_seen: false }).eq('owner_id', owner.id).select('*');
    expect(data).toEqual([]);
  });
});
