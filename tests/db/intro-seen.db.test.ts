import { beforeAll, describe, expect, it } from 'vitest';
import { ANON, asUser, createUser, execute, query } from './support/database';

// S1.6 intro flag on user_profiles, with the same stubbed auth as rls.db.test.ts.
const PERMISSION_DENIED = '42501';
const MARK_SEEN = `insert into public.user_profiles (intro_seen) values (true)
  on conflict (owner_id) do update set intro_seen = excluded.intro_seen returning intro_seen`;

describe('user_profiles.intro_seen', () => {
  let owner: string;
  let other: string;

  beforeAll(() => {
    owner = createUser();
    other = createUser();
    expect(execute(`insert into public.user_profiles (gender) values ('female')`, asUser(owner)).errorCode).toBeUndefined();
  });

  it('defaults to false on a new profile', () => {
    expect(query('select intro_seen from public.user_profiles', asUser(owner)).rows).toEqual([{ intro_seen: false }]);
  });

  it('lets the owner mark the intro as seen on an existing profile', () => {
    expect(query(MARK_SEEN, asUser(owner)).rows).toEqual([{ intro_seen: true }]);
    expect(query('select intro_seen from public.user_profiles', asUser(owner)).rows).toEqual([{ intro_seen: true }]);
  });

  it('creates the profile when the first write is the intro flag', () => {
    const newcomer = createUser();
    expect(query(MARK_SEEN, asUser(newcomer)).rows).toEqual([{ intro_seen: true }]);
    expect(query('select owner_id from public.user_profiles', asUser(newcomer)).rows).toEqual([{ owner_id: newcomer }]);
  });

  it('blocks another user from changing the flag', () => {
    const update = `update public.user_profiles set intro_seen = false where owner_id = '${owner}' returning intro_seen`;
    expect(query(update, asUser(other)).rows).toEqual([]);
    expect(query('select intro_seen from public.user_profiles', asUser(owner)).rows).toEqual([{ intro_seen: true }]);
  });

  it('denies anon reads and writes of the flag', () => {
    expect(query('select intro_seen from public.user_profiles', ANON).errorCode).toBe(PERMISSION_DENIED);
    expect(execute('update public.user_profiles set intro_seen = true', ANON).errorCode).toBe(PERMISSION_DENIED);
  });

  it('rejects a non-boolean value', () => {
    expect(execute(`update public.user_profiles set intro_seen = null`, asUser(owner)).errorCode).toBe('23502');
  });
});
