import { defineConfig } from 'vitest/config';

// RLS policy tests call the local Amplify Gen 3 Data API, so they need `aws amplifygen3 local run`.
export default defineConfig({
  test: {
    include: ['tests/policies/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
