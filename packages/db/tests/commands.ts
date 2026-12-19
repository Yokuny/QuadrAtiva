import { spawnSync } from 'node:child_process';
import path from 'node:path';

/** Runs a command of the package as `pnpm db:*` does, without the `.env`: only what `env` says applies. */
export const runCommand = (file: 'migrate.ts' | 'seed.ts', env: Record<string, string>, args: string[] = []) => {
  const { DATABASE_URL: _url, NODE_ENV: _environment, ...inherited } = process.env;
  return spawnSync('node', [path.join(import.meta.dirname, '../src', file), ...args], {
    encoding: 'utf8',
    env: { ...inherited, ...env },
  });
};
