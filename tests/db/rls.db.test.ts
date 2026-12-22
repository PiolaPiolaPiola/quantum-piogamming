import { beforeAll, describe, expect, it } from 'vitest';
import { ANON, asUser, createUser, execute, query } from './support/database';

// S0.2 policies on real PostgreSQL 17. Roles anon/authenticated and auth.uid() are stubs.
const PERMISSION_DENIED = '42501';

describe('RLS is enabled', () => {
  it('on every table in public and private', () => {
    const { rows } = query<{ table: string; rls: boolean }>(
      `select c.relname as table, c.relrowsecurity as rls from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname in ('public', 'private') and c.relkind = 'r'`,
    );
    expect(rows.length).toBeGreaterThanOrEqual(6);
    expect(rows.filter((r) => !r.rls)).toEqual([]);
  });
});

describe('user_profiles', () => {
  let owner: string;
  let other: string;

  beforeAll(() => {
    owner = createUser();
    other = createUser();
    expect(execute(`insert into public.user_profiles (gender) values ('female')`, asUser(owner)).errorCode).toBeUndefined();
  });

  it('denies anon reads and inserts', () => {
    expect(query('select * from public.user_profiles', ANON).errorCode).toBe(PERMISSION_DENIED);
    expect(execute(`insert into public.user_profiles (gender) values ('male')`, ANON).errorCode).toBe(PERMISSION_DENIED);
  });

  it('lets the owner read only their own profile', () => {
    expect(query('select owner_id from public.user_profiles', asUser(owner)).rows).toEqual([{ owner_id: owner }]);
  });

  it('hides the profile from another user', () => {
    expect(query(`select * from public.user_profiles where owner_id = '${owner}'`, asUser(other)).rows).toEqual([]);
  });

  it('lets the owner update and blocks another user', () => {
    expect(query('update public.user_profiles set xp = 10 returning xp', asUser(owner)).rows).toEqual([{ xp: 10 }]);
    expect(query(`update public.user_profiles set xp = 99 where owner_id = '${owner}' returning xp`, asUser(other)).rows).toEqual([]);
  });

  it('rejects a client-supplied owner_id and deletes', () => {
    expect(execute(`insert into public.user_profiles (owner_id) values ('${owner}')`, asUser(other)).errorCode).toBe(PERMISSION_DENIED);
    expect(execute('delete from public.user_profiles', asUser(owner)).errorCode).toBe(PERMISSION_DENIED);
  });

  it('rejects a profile for a signed-out authenticated caller', () => {
    expect(execute(`insert into public.user_profiles (gender) values ('male')`, { role: 'authenticated' }).errorCode).toBeDefined();
  });
});

describe('journal_entries', () => {
  let owner: string;
  let other: string;
  let entryId: string;

  beforeAll(() => {
    owner = createUser();
    other = createUser();
    const { rows } = query<{ id: string }>(
      `insert into public.journal_entries (body, concept_id) values ('First note', 'superposition') returning id`,
      asUser(owner),
    );
    entryId = rows[0]?.id ?? '';
  });

  it('denies anon reads and writes', () => {
    expect(query('select * from public.journal_entries', ANON).errorCode).toBe(PERMISSION_DENIED);
    expect(execute(`insert into public.journal_entries (body) values ('x')`, ANON).errorCode).toBe(PERMISSION_DENIED);
  });

  it('lets the owner read the entry and hides it from another user', () => {
    expect(query(`select id from public.journal_entries where id = '${entryId}'`, asUser(owner)).rows).toEqual([{ id: entryId }]);
    expect(query(`select id from public.journal_entries where id = '${entryId}'`, asUser(other)).rows).toEqual([]);
  });

  it('blocks another user from updating or deleting the entry', () => {
    expect(query(`update public.journal_entries set body = 'hijack' where id = '${entryId}' returning id`, asUser(other)).rows).toEqual([]);
    expect(query(`delete from public.journal_entries where id = '${entryId}' returning id`, asUser(other)).rows).toEqual([]);
    expect(query(`select body from public.journal_entries where id = '${entryId}'`, asUser(owner)).rows).toEqual([{ body: 'First note' }]);
  });

  it('rejects a client-supplied owner_id', () => {
    expect(execute(`insert into public.journal_entries (owner_id, body) values ('${owner}', 'x')`, asUser(other)).errorCode).toBe(PERMISSION_DENIED);
  });

  it('lets the owner update and delete the entry', () => {
    expect(query(`update public.journal_entries set body = 'Edited' where id = '${entryId}' returning body`, asUser(owner)).rows).toEqual([{ body: 'Edited' }]);
    expect(query(`delete from public.journal_entries where id = '${entryId}' returning id`, asUser(owner)).rows).toEqual([{ id: entryId }]);
  });
});

describe.each([
  ['knowledge_nodes', `(owner_id, concept_id, era) values ('%s', 'superposition', 1)`],
  ['learning_events', `(owner_id, idempotency_key, type, concept_id, source_id) values ('%s', 'seed-key-001', 'npc_help', 'superposition', 'seed')`],
])('%s (read-only for clients)', (table, values) => {
  let owner: string;
  let other: string;

  beforeAll(() => {
    owner = createUser();
    other = createUser();
    for (const id of [owner, other]) {
      expect(execute(`insert into public.${table} ${values.replace('%s', id)}`).errorCode).toBeUndefined();
    }
  });

  it('denies anon reads', () => {
    expect(query(`select * from public.${table}`, ANON).errorCode).toBe(PERMISSION_DENIED);
  });

  it('shows each user only their own rows', () => {
    expect(query(`select owner_id from public.${table} where owner_id in ('${owner}', '${other}')`, asUser(owner)).rows).toEqual([
      { owner_id: owner },
    ]);
  });

  it('denies direct insert, update and delete as authenticated', () => {
    const caller = asUser(owner);
    expect(execute(`insert into public.${table} ${values.replace('%s', owner)}`, caller).errorCode).toBe(PERMISSION_DENIED);
    expect(execute(`update public.${table} set concept_id = 'measurement'`, caller).errorCode).toBe(PERMISSION_DENIED);
    expect(execute(`delete from public.${table}`, caller).errorCode).toBe(PERMISSION_DENIED);
  });
});
