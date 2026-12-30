import { describe, expect, it } from 'vitest';
import { UserProfileIntroStore, type UserProfileClient } from '../../../src/infrastructure/amplify/user-profile-intro-store';

interface Calls {
  table?: string;
  columns?: string;
  upsert?: unknown[];
}

function fakeClient(data: unknown, error: { message: string } | null = null): { client: UserProfileClient; calls: Calls } {
  const calls: Calls = {};
  const client: UserProfileClient = {
    from: (table) => {
      calls.table = table;
      return {
        select: (columns) => {
          calls.columns = columns;
          return Promise.resolve({ data, error });
        },
        upsert: (values, options) => {
          calls.upsert = [values, options];
          return Promise.resolve({ data: null, error });
        },
      };
    },
  };
  return { client, calls };
}

describe('UserProfileIntroStore', () => {
  it('reads intro_seen from the caller profile', async () => {
    const { client, calls } = fakeClient([{ intro_seen: true }]);
    expect(await new UserProfileIntroStore(client).hasSeenIntro()).toBe(true);
    expect(calls).toMatchObject({ table: 'user_profiles', columns: 'intro_seen' });
  });

  it('treats a missing profile as not seen', async () => {
    expect(await new UserProfileIntroStore(fakeClient([]).client).hasSeenIntro()).toBe(false);
  });

  it('rejects a malformed row', async () => {
    await expect(new UserProfileIntroStore(fakeClient([{ intro_seen: 'yes' }]).client).hasSeenIntro()).rejects.toThrow();
  });

  it('upserts the flag without sending owner_id', async () => {
    const { client, calls } = fakeClient(null);
    await new UserProfileIntroStore(client).markIntroSeen();
    expect(calls.upsert).toEqual([{ intro_seen: true }, { onConflict: 'owner_id' }]);
  });

  it('surfaces backend errors', async () => {
    const { client } = fakeClient(null, { message: 'permission denied' });
    await expect(new UserProfileIntroStore(client).hasSeenIntro()).rejects.toThrow('permission denied');
    await expect(new UserProfileIntroStore(client).markIntroSeen()).rejects.toThrow('permission denied');
  });
});
