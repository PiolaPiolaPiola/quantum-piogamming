import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const MIGRATIONS_DIR = 'migrations';

export function readMigrationsSql(): string {
  return readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort()
    .map((file) => readFileSync(join(MIGRATIONS_DIR, file), 'utf8'))
    .join('\n');
}

export function enumValues(sql: string, typeName: string): string[] {
  const match = new RegExp(String.raw`create type public\.${typeName} as enum \(([^)]*)\)`).exec(sql);
  if (!match?.[1]) throw new Error(`enum ${typeName} not found`);
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1] as string);
}

export function allMatches(sql: string, pattern: RegExp): string[][] {
  return [...sql.matchAll(pattern)].map((m) => m.slice(1));
}

export function seededPairs(sql: string, table: string): [string, number][] {
  const match = new RegExp(String.raw`insert into ${table.replace('.', String.raw`\.`)} \([^)]*\) values([^;]*);`).exec(sql);
  if (!match?.[1]) throw new Error(`seed for ${table} not found`);
  return [...match[1].matchAll(/\('([^']+)',\s*(\d+)\)/g)].map((m) => [m[1] as string, Number(m[2])]);
}
