import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

type Step = { name: string; command: string[]; group?: string };

const exits = (code: number) => ['node', '-e', `process.exit(${code})`];

// The gate runs as a process, because its exit code is what stops a commit and the CI.
const runGate = (steps: Step[]) =>
  spawnSync(
    'node',
    ['--input-type=module', '-e', `import { main } from './scripts/check.mjs'; await main(${JSON.stringify(steps)});`],
    { encoding: 'utf8' },
  );

test('FND-05.1 o gate com todas as etapas certas termina com código zero', () => {
  const gate = runGate([
    { name: 'primeira', command: exits(0) },
    { name: 'segunda', command: exits(0) },
  ]);

  expect(gate.status).toBe(0);
  expect(gate.stdout).toContain('✓ primeira');
  expect(gate.stdout).toContain('✓ segunda');
});

test('FND-05.1 o gate tem todas as etapas', () => {
  const read = spawnSync(
    'node',
    [
      '--input-type=module',
      '-e',
      `import { steps } from './scripts/check.mjs'; console.log(JSON.stringify(steps.map(({ command }) => command.join(' '))));`,
    ],
    { encoding: 'utf8' },
  );

  // A step taken out of the gate by mistake would leave it green.
  expect(JSON.parse(read.stdout).sort()).toEqual([
    'pnpm boundaries',
    'pnpm build',
    'pnpm db:codegen --verify',
    'pnpm docs:check',
    'pnpm lint',
    'pnpm test',
    'pnpm test:e2e',
    'pnpm typecheck',
  ]);
});

test('FND-05.2 uma etapa que falha derruba o gate', () => {
  const gate = runGate([
    { name: 'passa', command: exits(0) },
    { name: 'quebra', command: ['node', '-e', 'console.log("motivo da falha"); process.exit(3)'] },
  ]);

  expect(gate.status).toBe(3);
  expect(gate.stderr).toContain('✗ quebra');
  expect(gate.stderr).toContain('motivo da falha');
});

test('FND-05.2 um programa que não existe derruba o gate', () => {
  expect(runGate([{ name: 'inexistente', command: ['programa-que-nao-existe'] }]).status).toBe(1);
});

test('FND-05.2 depois da falha, a próxima etapa do grupo não começa', () => {
  const gate = runGate([
    { name: 'quebra', command: exits(1), group: 'banco' },
    { name: 'seguinte', command: exits(0), group: 'banco' },
  ]);

  expect(gate.status).toBe(1);
  expect(gate.stdout).not.toContain('seguinte');
});
