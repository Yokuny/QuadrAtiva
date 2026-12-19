import { afterAll, beforeAll, expect, test } from 'vitest';
import { createDb, type Db, sql } from '../src/client.ts';
import { runCommand } from './commands.ts';
import { createThrowawayDatabase } from './databases.ts';

let database: Awaited<ReturnType<typeof createThrowawayDatabase>>;
let db: Db;

beforeAll(async () => {
  database = await createThrowawayDatabase();
  const migrated = runCommand('migrate.ts', { DATABASE_URL: database.url });
  expect(migrated.status, migrated.stderr).toBe(0);
  db = createDb(database.url);
});

afterAll(async () => {
  await db.destroy();
  await database.drop();
});

const insertCourt = ({ cents = 14000, opens = '16:00', closes = '24:00' } = {}) =>
  sql<{ status: string; hourly_price_cents: number; closes_at: string }>`
    INSERT INTO courts (city_id, name, court_type, surface, address, neighborhood, location,
                        hourly_price_cents, opens_at, closes_at)
    SELECT id, 'Quadra', 'futsal', 'Madeira', 'Rua A, 1', 'Centro', ST_MakePoint(-50.38, -25.87)::geography,
           ${cents}, ${opens}, ${closes}
    FROM cities WHERE is_pilot
    RETURNING status, hourly_price_cents, closes_at
  `.execute(db);

const countCourts = async () => {
  const { rows } = await sql<{ total: number }>`SELECT count(*) AS total FROM courts`.execute(db);
  return rows[0]?.total;
};

test('FND-04.1 banco vazio migrado tem cities, courts, PostGIS e 10 cidades', async () => {
  const { rows } = await sql`
    SELECT to_regclass('cities')::text AS cities, to_regclass('courts')::text AS courts,
           (SELECT count(*) FROM pg_extension WHERE extname = 'postgis') AS postgis,
           (SELECT count(*) FROM cities) AS total
  `.execute(db);
  expect(rows).toEqual([{ cities: 'cities', courts: 'courts', postgis: 1, total: 10 }]);
});

test('FND-04.7 preço menor ou igual a zero é recusado', async () => {
  const before = await countCourts();
  for (const cents of [0, -1]) {
    await expect(insertCourt({ cents })).rejects.toMatchObject({
      code: '23514',
      constraint: 'courts_hourly_price_cents_check',
    });
  }
  expect(await countCourts()).toBe(before);
});

test('FND-04.8 fechamento menor ou igual à abertura é recusado', async () => {
  const before = await countCourts();
  for (const closes of ['16:00', '15:59']) {
    await expect(insertCourt({ opens: '16:00', closes })).rejects.toMatchObject({
      code: '23514',
      constraint: 'courts_opening_hours_check',
    });
  }
  expect(await countCourts()).toBe(before);
});

test('FND-04 quadra válida é gravada como rascunho, com preço em número e fechamento à meia-noite', async () => {
  const { rows } = await insertCourt({ cents: 1, opens: '16:00', closes: '24:00' });
  expect(rows).toEqual([{ status: 'draft', hourly_price_cents: 1, closes_at: '24:00:00' }]);
});
