import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { withFixture } from './fixture.ts';

const ROOT = path.join(import.meta.dirname, '../..');
const MODULES = 'apps/api/src/modules';

/** Table → module, from the table of owners in docs/architecture/data-model.md §2. */
const readOwners = (): Map<string, string> => {
  const model = readFileSync(path.join(ROOT, 'docs/architecture/data-model.md'), 'utf8');
  const section = model.split(/^## /m).find((text) => text.startsWith('2. ')) ?? '';
  return new Map(
    [...section.matchAll(/^\| `(\w+)` \| (.+) \|$/gm)].flatMap(([, module, tables]) =>
      [...(tables as string).matchAll(/`(\w+)`/g)].map(([, table]) => [table as string, module as string] as const),
    ),
  );
};
const owners = readOwners();

/**
 * Repositories that name a table of another module. A table counts right after a quote, as in `selectFrom('cities')`
 * and `'cities.id'`, or after the SQL word that introduces it.
 */
const findForeignTables = (root: string): string[] => {
  const tables = [...owners.keys()].join('|');
  const reference = new RegExp(
    `(?:['"\`]|\\b(?:from|join|into|update|using|table)\\s+(?:public\\.)?"?)(${tables})\\b`,
    'gi',
  );
  return globSync(`${MODULES}/*/**/*.repository.ts`, { cwd: root })
    .sort()
    .flatMap((file) => {
      const module = path.relative(MODULES, file).split(path.sep)[0];
      const found = new Set(
        [...readFileSync(path.join(root, file), 'utf8').matchAll(reference)].map(([, table]) => table?.toLowerCase()),
      );
      return [...found]
        .filter((table) => owners.get(table as string) !== module)
        .map((table) => `${file}: ${table} (${owners.get(table as string)})`);
    });
};

test('FND-05 cada repository só toca as tabelas do próprio módulo', () => {
  expect(globSync(`${MODULES}/*/*.repository.ts`, { cwd: ROOT })).not.toHaveLength(0);
  expect(findForeignTables(ROOT)).toEqual([]);
});

test('FND-05 toda tabela do banco tem um módulo dono', () => {
  expect(owners.get('cities')).toBe('geo');
  expect(owners.get('courts')).toBe('courts');

  const generated = readFileSync(path.join(ROOT, 'packages/db/src/generated.ts'), 'utf8');
  const database = generated.split('export interface DB {')[1] ?? '';
  const tables = [...database.matchAll(/^ {2}(\w+):/gm)].map(([, table]) => table as string);
  expect(tables).toContain('courts');
  expect(tables.filter((table) => !owners.has(table))).toEqual([]);
});

test('FND-05 repository que toca tabela de outro módulo é barrado', () => {
  const violations = withFixture(
    {
      [`${MODULES}/courts/a.repository.ts`]:
        "db.selectFrom('courts').innerJoin('cities as c', 'c.id', 'courts.city_id');\n",
      [`${MODULES}/courts/b.repository.ts`]: 'sql`SELECT * FROM courts JOIN cities ON true`;\n',
      [`${MODULES}/geo/c.repository.ts`]: 'db.selectFrom("cities").where("courts.id", "=", id);\n',
      [`${MODULES}/geo/d.repository.ts`]: 'sql`UPDATE public.courts SET name = name`;\n',
      [`${MODULES}/geo/ok.repository.ts`]:
        "import { x } from '../courts/courts.service.ts';\n// as cities não contam courts\ndb.selectFrom('cities').select('courts_total');\n",
    },
    findForeignTables,
  );
  expect(violations).toEqual([
    `${MODULES}/courts/a.repository.ts: cities (geo)`,
    `${MODULES}/courts/b.repository.ts: cities (geo)`,
    `${MODULES}/geo/c.repository.ts: courts (courts)`,
    `${MODULES}/geo/d.repository.ts: courts (courts)`,
  ]);
});
