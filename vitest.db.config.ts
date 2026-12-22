import { defineConfig } from 'vitest/config';

// Database tests: migrations on postgres:17 in Docker with a stubbed auth.uid().
// They prove the SQL rules, not the real Amplify auth (see docs/checklist.md S0.2).
export default defineConfig({
  test: {
    include: ['tests/db/**/*.test.ts'],
    environment: 'node',
    globalSetup: ['tests/db/support/global-setup.ts'],
    testTimeout: 20_000,
    hookTimeout: 120_000,
  },
});
