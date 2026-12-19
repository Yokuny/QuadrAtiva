import { citySchema, successBodySchema } from '@quadrativa/contracts';
import type { Db } from '@quadrativa/db';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createTestApp, deadDatabaseUrl } from '../../../tests/app.ts';
import { cityId, deleteCourts, insertCourts } from '../../../tests/courts.ts';

let app: FastifyInstance;
let db: Db;

beforeEach(() => {
  ({ app, db } = createTestApp());
});
afterEach(async () => {
  await deleteCourts(db);
  await app.close();
});

const getCities = async () => {
  const response = await app.inject('/cities');
  expect(response.statusCode).toBe(200);
  return successBodySchema(citySchema.strict().array()).parse(response.json()).data;
};

test('FND-03.1 GET /cities responde 200 com id, nome, UF e contagem', async () => {
  await insertCourts(db, 'São Mateus do Sul', [{}, {}, {}]);
  await insertCourts(db, 'Irati', [{ court_type: 'society' }]);

  const cities = await getCities();
  expect(cities.map(({ name, publishedCourtCount }) => [name, publishedCourtCount])).toEqual([
    ['São Mateus do Sul', 3],
    ['Antônio Olinto', 0],
    ['Fernandes Pinheiro', 0],
    ['Irati', 1],
    ['Mallet', 0],
    ['Paulo Frontin', 0],
    ['Rebouças', 0],
    ['Rio Azul', 0],
    ['São João do Triunfo', 0],
    ['União da Vitória', 0],
  ]);
  expect(cities[3]).toEqual({
    id: await cityId(db, 'Irati'),
    name: 'Irati',
    state: 'PR',
    isPilot: false,
    publishedCourtCount: 1,
  });
  expect(cities[0]?.isPilot).toBe(true);
});

test('FND-08.4 quadra não publicada fica fora da contagem da cidade', async () => {
  await insertCourts(db, 'Irati', [{ status: 'draft' }, { status: 'hidden' }, { status: 'published' }]);
  await insertCourts(db, 'Mallet', [{ status: 'draft' }]);

  const counts = new Map((await getCities()).map(({ name, publishedCourtCount }) => [name, publishedCourtCount]));
  expect(counts.get('Irati')).toBe(1);
  expect(counts.get('Mallet')).toBe(0);
});

test('FND-03.8 GET /cities sem o banco responde 500 sem detalhe da conexão', async () => {
  const { app: withoutDatabase } = createTestApp(deadDatabaseUrl());
  const response = await withoutDatabase.inject('/cities');
  expect(response.statusCode).toBe(500);
  expect(response.body).toBe('{"error":{"code":"internal_error"}}');
  await withoutDatabase.close();
});
