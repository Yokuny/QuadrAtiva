import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { runCommand } from '../tests/commands.ts';
import { createThrowawayDatabase } from '../tests/databases.ts';
import { createDb, type Db, sql } from './client.ts';
import { migrate } from './migrate.ts';

let database: Awaited<ReturnType<typeof createThrowawayDatabase>>;
let db: Db;

beforeAll(async () => {
  database = await createThrowawayDatabase();
  db = createDb(database.url);
  await migrate(db);
});

beforeEach(() => db.deleteFrom('courts').execute());

afterAll(async () => {
  await db.destroy();
  await database.drop();
});

const runSeed = (environment = 'development') =>
  runCommand('seed.ts', { DATABASE_URL: database.url, NODE_ENV: environment });

const listCourts = () =>
  db
    .selectFrom('courts')
    .innerJoin('cities', 'cities.id', 'courts.city_id')
    .select([
      'cities.name as city',
      'courts.name',
      'court_type',
      'neighborhood',
      'address',
      'surface',
      'hourly_price_cents',
      'opens_at',
      'closes_at',
      'amenities',
      'status',
      'whatsapp',
    ])
    .orderBy('hourly_price_cents')
    .execute();

test('FND-04.4 o seed cria 5, 2 e 1 quadras publicadas nas três cidades', async () => {
  const seeded = runSeed();
  expect(seeded.status, seeded.stderr).toBe(0);

  const perCity = await db
    .selectFrom('courts')
    .innerJoin('cities', 'cities.id', 'courts.city_id')
    .select(({ fn }) => ['cities.name', fn.countAll<number>().as('total')])
    .where('status', '=', 'published')
    .groupBy('cities.name')
    .orderBy('total', 'desc')
    .execute();
  expect(perCity).toEqual([
    { name: 'São Mateus do Sul', total: 5 },
    { name: 'Irati', total: 2 },
    { name: 'União da Vitória', total: 1 },
  ]);
});

test('FND-04.4 as quadras são as do protótipo, sem telefone', async () => {
  runSeed();
  const courts = await listCourts();

  expect(
    courts.map(({ city, name, court_type, surface, hourly_price_cents }) =>
      [city, name, court_type, surface, hourly_price_cents].join(' | '),
    ),
  ).toEqual([
    'São Mateus do Sul | Ginásio Municipal | futsal | Madeira | 9000',
    'Irati | Ginásio Vila São João | futsal | Madeira | 9500',
    'São Mateus do Sul | Quadra Coberta Beira-Rio | futsal | Taco sintético | 10000',
    'União da Vitória | Quadra do Porto | futsal | Piso vinílico | 11000',
    'São Mateus do Sul | Society do Zé | society | Grama sintética | 12000',
    'São Mateus do Sul | Society Vila Operária | society | Grama sintética | 13000',
    'São Mateus do Sul | Arena Iguaçu | society | Grama sintética | 14000',
    'Irati | Arena Irati Society | society | Grama sintética | 15000',
  ]);
  expect(courts.at(-2)).toEqual({
    city: 'São Mateus do Sul',
    name: 'Arena Iguaçu',
    court_type: 'society',
    neighborhood: 'Centro',
    address: 'Rua das Araucárias, 210',
    surface: 'Grama sintética',
    hourly_price_cents: 14000,
    opens_at: '16:00:00',
    closes_at: '24:00:00',
    amenities: ['Vestiário', 'Iluminação LED', 'Churrasqueira', 'Estacionamento'],
    status: 'published',
    whatsapp: null,
  });
  expect(courts.every(({ whatsapp }) => whatsapp === null)).toBe(true);
});

test('FND-04.4 cada quadra fica no centro da própria cidade', async () => {
  runSeed();
  // Longitude and latitude swapped would fall outside Paraná.
  const { rows } = await sql`
    SELECT DISTINCT cities.name, round(ST_X(location::geometry)::numeric, 1)::float AS longitude,
           round(ST_Y(location::geometry)::numeric, 1)::float AS latitude
    FROM courts JOIN cities ON cities.id = city_id ORDER BY cities.name
  `.execute(db);
  expect(rows).toEqual([
    { name: 'Irati', longitude: -50.6, latitude: -25.5 },
    { name: 'São Mateus do Sul', longitude: -50.4, latitude: -25.9 },
    { name: 'União da Vitória', longitude: -51.1, latitude: -26.2 },
  ]);
});

test('FND-04.5 seed duas vezes mantém 8 quadras', async () => {
  const ids = () => db.selectFrom('courts').select('id').orderBy('id').execute();
  expect(runSeed().status).toBe(0);
  const first = await ids();
  expect(first).toHaveLength(8);

  expect(runSeed().status).toBe(0);
  expect(await ids()).toEqual(first);
});

test('FND-04.6 seed em produção falha sem gravar', async () => {
  const refused = runSeed('production');
  expect(refused.status).toBe(1);
  expect(refused.stderr).toContain('produção');
  expect(await db.selectFrom('courts').select('id').execute()).toEqual([]);
});

test.each(['Production', 'prod', 'staging', ''])(
  'FND-04.6 fora de desenvolvimento e teste o seed também falha sem gravar (%j)',
  async (environment) => {
    expect(runSeed(environment).status).toBe(1);
    expect(await db.selectFrom('courts').select('id').execute()).toEqual([]);
  },
);

test('FND-04.6 o ambiente de teste aceita o seed', () => {
  expect(runSeed('test').status).toBe(0);
});
