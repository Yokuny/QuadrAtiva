import { expect, test } from 'vitest';
import { recreateDatabase } from '../tests/databases.ts';
import { createDb, pingDb, sql } from './client.ts';

const url = process.env.DATABASE_URL as string;

const urlWith = (change: (url: URL) => void): string => {
  const copy = new URL(url);
  change(copy);
  return copy.href;
};

test('FND-04 os testes usam um banco separado do de desenvolvimento', async () => {
  await using db = createDb(url);
  const { rows } = await sql<{ name: string }>`SELECT current_database() AS name`.execute(db);
  expect(rows[0]?.name).toMatch(/_test$/);
});

test('FND-04 a limpeza recusa um banco que não é de teste', () => {
  const development = urlWith((copy) => {
    copy.pathname = '/quadrativa';
  });
  return expect(recreateDatabase(development)).rejects.toThrow('não é um banco de teste');
});

test('FND-04 pingDb passa com o banco no ar', async () => {
  await using db = createDb(url);
  await expect(pingDb(db)).resolves.toBeUndefined();
});

test('FND-04 pingDb falha com servidor ou banco errado', async () => {
  await using wrongServer = createDb(
    urlWith((copy) => {
      copy.port = '1';
    }),
  );
  await expect(pingDb(wrongServer)).rejects.toMatchObject({ code: 'ECONNREFUSED' });

  await using wrongDatabase = createDb(
    urlWith((copy) => {
      copy.pathname = '/nao_existe_test';
    }),
  );
  await expect(pingDb(wrongDatabase)).rejects.toMatchObject({ code: '3D000' });
});

test('FND-04 conexão derrubada pelo servidor não encerra o processo', async () => {
  await using db = createDb(url);
  await using other = createDb(url);
  const { rows } = await sql<{ pid: number }>`SELECT pg_backend_pid() AS pid`.execute(db);

  await sql`SELECT pg_terminate_backend(${rows[0]?.pid}, 1000)`.execute(other);

  // An unhandled pool error would fail the run here, before the new connection.
  await expect.poll(() => pingDb(db).then(() => 'ok', String)).toBe('ok');
});

test('FND-04 bigint chega como número, e fora do limite seguro é erro', async () => {
  await using db = createDb(url);
  const { rows } = await sql<{ cents: number }>`SELECT 14000::bigint AS cents`.execute(db);
  expect(rows).toEqual([{ cents: 14000 }]);
  await expect(sql`SELECT 9007199254740993::bigint AS cents`.execute(db)).rejects.toThrow('limite seguro');
});
