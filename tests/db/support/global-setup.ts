import { startDatabase, stopDatabase } from './database';

export async function setup(): Promise<void> {
  await startDatabase();
}

export function teardown(): void {
  stopDatabase();
}
