import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { expect, test, vi } from 'vitest';
import { withFixture } from './fixture.ts';

vi.setConfig({ testTimeout: 30_000 });

const ROOT = path.join(import.meta.dirname, '../..');
const MODULES = 'apps/api/src/modules';

/** The command and the rules of the gate, over an example. Returns what it prints for each violation. */
const violationsOf = (files: Record<string, string>): string[] =>
  withFixture(files, (root) => {
    const { status, stdout, stderr } = spawnSync(
      path.join(ROOT, 'node_modules/.bin/depcruise'),
      ['apps', 'packages', 'scripts', 'tests', '--config', path.join(ROOT, '.dependency-cruiser.cjs')],
      { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } },
    );
    expect(stderr).toBe('');
    const violations = [...stdout.matchAll(/^ {2}error (.+)$/gm)].map(([, text]) => text as string).sort();
    expect(status !== 0, stdout).toBe(violations.length > 0);
    return violations;
  });

const value = 'export const value = 1;\n';

test('FND-05 o repositório respeita todas as fronteiras', () => {
  const { status, stdout, stderr } = spawnSync('pnpm', ['boundaries'], { cwd: ROOT, encoding: 'utf8' });
  expect(status, stdout + stderr).toBe(0);
});

test('FND-05.3 import interno de outro módulo é barrado com os dois arquivos', () => {
  const geo = {
    [`${MODULES}/geo/geo.repository.ts`]: value,
    [`${MODULES}/geo/geo.routes.ts`]: value,
    [`${MODULES}/geo/geo.service.ts`]: "import { value } from './geo.repository.ts';\nexport const geo = value;\n",
    [`${MODULES}/geo/geo.schema.ts`]: 'export type Geo = string;\n',
  };

  expect(
    violationsOf({
      ...geo,
      [`${MODULES}/courts/courts.service.ts`]:
        "import { value } from '../geo/geo.repository.ts';\nconsole.log(value);\n",
      [`${MODULES}/courts/courts.routes.ts`]:
        "import type { value } from '../geo/geo.routes.ts';\nexport type X = typeof value;\n",
    }),
  ).toEqual([
    `modulo-so-pela-porta: ${MODULES}/courts/courts.routes.ts → ${MODULES}/geo/geo.routes.ts`,
    `modulo-so-pela-porta: ${MODULES}/courts/courts.service.ts → ${MODULES}/geo/geo.repository.ts`,
  ]);

  expect(
    violationsOf({
      ...geo,
      [`${MODULES}/courts/courts.service.ts`]:
        "import { geo } from '../geo/geo.service.ts';\nimport type { Geo } from '../geo/geo.schema.ts';\nexport const x: Geo = String(geo);\n",
    }),
  ).toEqual([]);
});

test('FND-05.4 ciclo entre módulos é barrado', () => {
  const cycle = 'sem-ciclo-entre-modulos';
  const importing = (module: string, kind = 'service') => `import '../${module}/${module}.${kind}.ts';\n`;

  // Two modules, with no file repeated on the way: a cycle of modules, not of files.
  expect(
    violationsOf({
      [`${MODULES}/a/a.service.ts`]: importing('b'),
      [`${MODULES}/a/a.schema.ts`]: 'export type A = string;\n',
      [`${MODULES}/b/b.service.ts`]: "import type { A } from '../a/a.schema.ts';\nexport type B = A;\n",
    }),
  ).toEqual([
    expect.stringContaining(`${cycle}: ${MODULES}/a → `),
    expect.stringContaining(`${cycle}: ${MODULES}/b → `),
  ]);

  // Three modules.
  expect(
    violationsOf({
      [`${MODULES}/a/a.service.ts`]: importing('b'),
      [`${MODULES}/b/b.service.ts`]: importing('c'),
      [`${MODULES}/c/c.service.ts`]: importing('a'),
    }),
  ).toHaveLength(3);

  expect(
    violationsOf({
      [`${MODULES}/a/a.service.ts`]: `${importing('b')}${importing('c')}`,
      [`${MODULES}/b/b.service.ts`]: importing('c'),
      [`${MODULES}/c/c.service.ts`]: "import './inner/part.ts';\n",
      [`${MODULES}/c/inner/part.ts`]: "import type { C } from '../c.schema.ts';\nexport type D = C;\n",
      [`${MODULES}/c/c.schema.ts`]: 'export type C = string;\n',
    }),
  ).toEqual([]);
});

test('FND-05.5 pacote que importa app é barrado', () => {
  const rule = 'pacote-nao-importa-app';
  expect(
    violationsOf({
      'apps/api/src/app.ts': value,
      'packages/contracts/src/index.ts': "import { value } from '../../../apps/api/src/app.ts';\nconsole.log(value);\n",
      'packages/db/src/index.ts': "import type { App } from '@quadrativa/api';\nexport type X = App;\n",
    }),
  ).toEqual([
    `${rule}: packages/contracts/src/index.ts → apps/api/src/app.ts`,
    `${rule}: packages/db/src/index.ts → @quadrativa/api`,
  ]);

  expect(
    violationsOf({
      'apps/api/src/app.ts': "import { value } from '../../../packages/contracts/src/index.ts';\nconsole.log(value);\n",
      'packages/contracts/src/index.ts': value,
    }),
  ).toEqual([]);
});

test('FND-05.6 web que importa o banco é barrado', () => {
  const rule = 'web-sem-banco';
  const db = { 'packages/db/src/index.ts': value };
  expect(
    violationsOf({
      ...db,
      'apps/web/src/main.tsx': "import { value } from '../../../packages/db/src/index.ts';\nconsole.log(value);\n",
      'apps/web/src/types.ts': "import type { Db } from '@quadrativa/db';\nexport type X = Db;\n",
    }),
  ).toEqual([
    `${rule}: apps/web/src/main.tsx → packages/db/src/index.ts`,
    `${rule}: apps/web/src/types.ts → @quadrativa/db`,
  ]);

  expect(
    violationsOf({
      ...db,
      'apps/web/src/main.tsx': "import { z } from '@quadrativa/contracts';\nconsole.log(z);\n",
      'apps/api/src/server.ts': "import { value } from '@quadrativa/db';\nconsole.log(value);\n",
    }),
  ).toEqual([]);
});

test('FND-05.7 kysely ou pg fora de packages/db é barrado', () => {
  const rule = 'driver-so-no-pacote-de-banco';
  const installed = 'node_modules/.pnpm/kysely@1.0.0/node_modules/kysely';
  expect(
    violationsOf({
      [`${installed}/index.js`]: value,
      'apps/api/src/app.ts': `import { value } from '../../../${installed}/index.js';\nconsole.log(value);\n`,
      'apps/api/src/server.ts': "import pg from 'pg';\nconsole.log(pg);\n",
      'packages/contracts/src/index.ts': "import type { Kysely } from 'kysely';\nexport type X = Kysely<unknown>;\n",
      'scripts/report.ts': "const { Migrator } = await import('kysely/migration');\nconsole.log(Migrator);\n",
    }),
  ).toEqual([
    `${rule}: apps/api/src/app.ts → ${installed}/index.js`,
    `${rule}: apps/api/src/server.ts → pg`,
    `${rule}: packages/contracts/src/index.ts → kysely`,
    `${rule}: scripts/report.ts → kysely/migration`,
  ]);

  expect(
    violationsOf({
      'packages/db/src/client.ts': "import { Kysely } from 'kysely';\nimport pg from 'pg';\nconsole.log(Kysely, pg);\n",
      'apps/api/src/app.ts': "import pgn from 'pgn-parser';\nconsole.log(pgn);\n",
    }),
  ).toEqual([]);
});

// What makes the table owners of table-ownership.structural.test.ts hold: no query is written outside a repository.
test('FND-05 dentro de um módulo, só o repository importa o banco', () => {
  const rule = 'banco-so-no-repository';
  expect(
    violationsOf({
      'packages/db/src/index.ts': value,
      [`${MODULES}/geo/geo.routes.ts`]:
        "import { value } from '../../../../../packages/db/src/index.ts';\nconsole.log(value);\n",
      [`${MODULES}/geo/geo.service.ts`]: "import type { Db } from '@quadrativa/db';\nexport type X = Db;\n",
      [`${MODULES}/geo/geo.repository.ts`]: "import type { Db } from '@quadrativa/db';\nexport type X = Db;\n",
    }),
  ).toEqual([
    `${rule}: ${MODULES}/geo/geo.routes.ts → packages/db/src/index.ts`,
    `${rule}: ${MODULES}/geo/geo.service.ts → @quadrativa/db`,
  ]);
});
