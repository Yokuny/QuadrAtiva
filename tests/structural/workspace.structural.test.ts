import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

const pnpm = (script: string) => spawnSync('pnpm', [script], { encoding: 'utf8' });

test('FND-05.10 a raiz oferece docs:sync, docs:check e docs:context', () => {
  const check = pnpm('docs:check');
  expect(check.status, check.stdout + check.stderr).toBe(0);
  expect(check.stdout).toContain('[sync-docs] ok');

  // The index was just proven up to date, so this rewrites nothing.
  const sync = pnpm('docs:sync');
  expect(sync.status, sync.stdout + sync.stderr).toBe(0);
  expect(sync.stdout).toContain('[sync-docs]');

  const context = pnpm('docs:context');
  expect(context.status).toBe(0);
  expect(context.stdout).toContain('[docs]');
});
