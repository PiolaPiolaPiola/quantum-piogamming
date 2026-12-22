import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createClient, type BackendClient } from '@aws-amplifygen3/backend-client-js';

// The local stack always uses this publishable key (Amplify Gen 3 docs, "Local auth and emails").
const LOCAL_PUBLISHABLE_KEY = 'hpk_v1.local';
const LOCAL_STATE_FILE = 'amplify.local.json';
const TEST_PASSWORD = `Pw-${randomUUID()}`;

export const PERMISSION_DENIED = '42501';

function readBackendUrl(): string {
  const fromEnv = process.env['AMPLIFY_BACKEND_URL'];
  if (fromEnv) return fromEnv;
  try {
    const state = JSON.parse(readFileSync(LOCAL_STATE_FILE, 'utf8')) as { local?: { endpoint?: string } };
    if (state.local?.endpoint) return state.local.endpoint;
  } catch {
    // Falls through to the error below with a clear next step.
  }
  throw new Error('Local backend not found. Start it with `aws amplifygen3 local run`.');
}

function newClient(): BackendClient {
  return createClient(readBackendUrl(), LOCAL_PUBLISHABLE_KEY, {
    auth: { authMode: 'token', sessionStore: 'memory', crossTabSync: false },
  });
}

export function anonClient(): BackendClient {
  return newClient();
}

export interface SignedInUser {
  client: BackendClient;
  id: string;
}

export async function signUpUser(): Promise<SignedInUser> {
  const client = newClient();
  const email = `policy-${randomUUID()}@example.com`;
  const { data, error } = await client.auth.signUp.email({ email, password: TEST_PASSWORD, name: 'Policy Test' });
  if (error || !data.user) throw new Error(`Sign-up failed: ${error?.message ?? 'no user'}`);
  return { client, id: data.user.id };
}
