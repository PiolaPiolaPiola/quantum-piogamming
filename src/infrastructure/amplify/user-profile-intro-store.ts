import { z } from 'zod';
import type { IntroSeenStore } from '../../application/piola-intro';

interface QueryResult {
  readonly data: unknown;
  readonly error: { readonly message: string } | null;
}

// The slice of the Amplify Gen 3 BackendClient this adapter calls, so tests can fake it.
export interface UserProfileClient {
  from(table: 'user_profiles'): {
    select(columns: 'intro_seen'): PromiseLike<QueryResult>;
    upsert(values: { intro_seen: true }, options: { onConflict: 'owner_id' }): PromiseLike<QueryResult>;
  };
}

// RLS returns only the caller's profile, so there is at most one row.
const introRowsSchema = z.array(z.object({ intro_seen: z.boolean() })).max(1);

// The client never sends owner_id: the database fills it from auth.uid() and the upsert
// matches on it, so the first write also creates the profile row.
export class UserProfileIntroStore implements IntroSeenStore {
  private readonly client: UserProfileClient;

  constructor(client: UserProfileClient) {
    this.client = client;
  }

  async hasSeenIntro(): Promise<boolean> {
    const { data, error } = await this.client.from('user_profiles').select('intro_seen');
    if (error) throw new Error(`Could not read the intro flag: ${error.message}`);
    return introRowsSchema.parse(data)[0]?.intro_seen ?? false;
  }

  async markIntroSeen(): Promise<void> {
    const { error } = await this.client
      .from('user_profiles')
      .upsert({ intro_seen: true }, { onConflict: 'owner_id' });
    if (error) throw new Error(`Could not save the intro flag: ${error.message}`);
  }
}
