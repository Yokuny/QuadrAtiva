import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['packages/**/*.unit.test.ts', 'apps/**/*.unit.test.{ts,tsx}', 'scripts/**/*.unit.test.ts'],
        },
      },
      {
        test: { name: 'structural', include: ['tests/structural/*.structural.test.ts'] },
      },
      {
        test: {
          name: 'integration',
          include: ['packages/db/**/*.int.test.ts', 'apps/api/**/*.int.test.ts'],
          globalSetup: ['packages/db/tests/global-setup.ts'],
          // Many of them start a process, which takes seconds on a busy machine.
          testTimeout: 30_000,
          // Files share one test database, so they run one at a time, after the projects that need no database.
          fileParallelism: false,
          sequence: { groupOrder: 1 },
        },
      },
    ],
  },
});
