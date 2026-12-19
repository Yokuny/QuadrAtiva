import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/**
 * Writes the files in a temporary folder laid out as the repository, and removes it afterwards. Outside the repository,
 * so an example that breaks a rule never reaches the type check, the lint or the real scan.
 */
export const withFixture = <T>(files: Record<string, string>, run: (root: string) => T): T => {
  const root = mkdtempSync(path.join(realpathSync(tmpdir()), 'quadrativa-boundaries-'));
  try {
    for (const folder of ['apps', 'packages', 'scripts', 'tests']) mkdirSync(path.join(root, folder));
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), content);
    }
    return run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};
