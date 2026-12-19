import path from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { runCommand } from '../tests/commands.ts';
import { createThrowawayDatabase } from '../tests/databases.ts';
import { createDb, type Db, sql } from './client.ts';

const fixture = (name: string) => path.join(import.meta.dirname, '../tests/migrations', name);

let database: Awaited<ReturnType<typeof createThrowawayDatabase>>;
let db: Db;

beforeEach(async () => {
  database = await createThrowawayDatabase();
  db = createDb(database.url);
});

afterEach(async () => {
  await db.destroy();
  await database.drop();
});

const migrate = (folder: string) => runCommand('migrate.ts', { DATABASE_URL: database.url }, [fixture(folder)]);

// `xmin` changes whenever a row is written, even with the same values.
const snapshot = async () => ({
  notes: (await sql`SELECT xmin::text, * FROM notes`.execute(db)).rows,
  applied: (await sql<{ name: string }>`SELECT xmin::text, * FROM kysely_migration`.execute(db)).rows,
});

test('FND-04.2 migrar de novo não altera nada', async () => {
  const first = migrate('working');
  expect(first.status, first.stderr).toBe(0);
  expect(first.stdout).toContain('0001_notes');
  const before = await snapshot();
  expect(before.notes).toMatchObject([{ id: 1, body: 'primeira' }]);

  const second = migrate('working');
  expect(second.status, second.stderr).toBe(0);
  expect(second.stdout).toContain('Nenhuma migração pendente.');
  expect(await snapshot()).toEqual(before);
});

test('FND-04.3 migração com erro é desfeita e o comando falha', async () => {
  expect(migrate('working').status).toBe(0);
  const before = await snapshot();

  const failed = migrate('broken');
  expect(failed.status).toBe(1);
  expect(failed.stderr).toContain('0002_fails_midway');
  expect(failed.stderr).toContain('division by zero');

  expect(await snapshot()).toEqual(before);
  const { rows } = await sql`SELECT to_regclass('half_done') AS found`.execute(db);
  expect(rows).toEqual([{ found: null }]);
});

test('FND-04 sem DATABASE_URL o comando falha e cita a variável', () => {
  const result = runCommand('migrate.ts', {});
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('DATABASE_URL');
});
