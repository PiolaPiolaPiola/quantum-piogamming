import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Runs SQL in a throwaway postgres:17 container through `docker exec psql`, so the suite
// needs Docker but no extra npm dependency. Every call is one transaction.
const CONTAINER = 'quantum-piogamming-db-test';
const IMAGE = 'postgres:17-alpine';
const DATABASE = 'app';
const READY_ATTEMPTS = 60;
const READY_DELAY_MS = 500;
const SAFE_ID = /^[a-z0-9-]+$/;

export type Caller = { role: 'anon' } | { role: 'authenticated'; userId?: string };

export interface SqlOutcome {
  output: string;
  errorCode?: string;
}

function docker(args: string[], input?: string) {
  return spawnSync('docker', args, { input, encoding: 'utf8' });
}

function psql(script: string): SqlOutcome {
  const run = docker(['exec', '-i', CONTAINER, 'psql', '-X', '-q', '-t', '-A', '-U', 'postgres', '-d', DATABASE], script);
  const errorCode = /ERROR:\s+([0-9A-Z]{5})/.exec(run.stderr)?.[1];
  if (run.status !== 0 && !errorCode) throw new Error(`psql failed: ${run.stderr}`);
  return errorCode ? { output: run.stdout, errorCode } : { output: run.stdout };
}

function callerPreamble(caller?: Caller): string {
  if (!caller) return '';
  const userId = caller.role === 'authenticated' ? caller.userId : undefined;
  if (userId !== undefined && !SAFE_ID.test(userId)) throw new Error(`unsafe test user id: ${userId}`);
  const claim = userId ? `set local "request.jwt.claim.sub" = '${userId}';\n` : '';
  return `${claim}set local role ${caller.role};\n`;
}

/** Runs statements as the caller. Without a caller it runs as the postgres superuser. */
export function execute(statements: string, caller?: Caller): SqlOutcome {
  return psql(
    [String.raw`\set ON_ERROR_STOP 1`, String.raw`\set VERBOSITY sqlstate`, 'begin;', `${callerPreamble(caller)}${statements};`, 'commit;', ''].join('\n'),
  );
}

/** Runs one row-returning statement (select, or DML with returning) and parses the rows. */
export function query<T>(statement: string, caller?: Caller): { rows: T[]; errorCode?: string } {
  const outcome = execute(`with t as (${statement}) select coalesce(json_agg(t), '[]'::json) from t`, caller);
  if (outcome.errorCode) return { rows: [], errorCode: outcome.errorCode };
  return { rows: JSON.parse(outcome.output.trim()) as T[] };
}

/** Creates a user in the stubbed auth."user" table and returns its id. */
export function createUser(): string {
  const id = `user-${randomUUID()}`;
  const outcome = execute(`insert into auth."user" (id) values ('${id}')`);
  if (outcome.errorCode) throw new Error(`could not create user: ${outcome.errorCode}`);
  return id;
}

export function asUser(userId: string): Caller {
  return { role: 'authenticated', userId };
}

export const ANON: Caller = { role: 'anon' };

function migrationsScript(): string {
  const stub = readFileSync(join('tests', 'db', 'support', 'auth-stub.sql'), 'utf8');
  const migrations = readdirSync('migrations')
    .filter((file) => file.endsWith('.sql'))
    .sort()
    .map((file) => readFileSync(join('migrations', file), 'utf8'));
  return [String.raw`\set ON_ERROR_STOP 1`, stub, ...migrations].join('\n');
}

async function waitUntilReady(): Promise<void> {
  for (let attempt = 0; attempt < READY_ATTEMPTS; attempt++) {
    // -h 127.0.0.1: the image's init server listens only on the socket, so TCP means fully started.
    if (docker(['exec', CONTAINER, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres']).status === 0) return;
    await new Promise((resolve) => setTimeout(resolve, READY_DELAY_MS));
  }
  throw new Error('PostgreSQL did not become ready');
}

export async function startDatabase(): Promise<void> {
  stopDatabase();
  const run = docker(['run', '-d', '--name', CONTAINER, '-e', 'POSTGRES_PASSWORD=postgres', '-e', `POSTGRES_DB=${DATABASE}`, IMAGE]);
  if (run.status !== 0) throw new Error(`docker run failed (is Docker running?): ${run.stderr}`);
  await waitUntilReady();
  const applied = psql(migrationsScript());
  if (applied.errorCode) throw new Error(`migrations failed with ${applied.errorCode}`);
}

export function stopDatabase(): void {
  docker(['rm', '-f', CONTAINER]);
}
