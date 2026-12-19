import { randomUUID } from 'node:crypto';
import { type Court, courtSchema, errorBodySchema, successBodySchema } from '@quadrativa/contracts';
import type { Db } from '@quadrativa/db';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createTestApp } from '../../../tests/app.ts';
import { cityId, deleteCourts, insertCourts } from '../../../tests/courts.ts';

let app: FastifyInstance;
let db: Db;
let irati: string;

beforeEach(async () => {
  ({ app, db } = createTestApp());
  irati = await cityId(db, 'Irati');
});
afterEach(async () => {
  await deleteCourts(db);
  await app.close();
});

const getCourts = async (city: string, query = ''): Promise<Court[]> => {
  const response = await app.inject(`/cities/${city}/courts${query}`);
  expect(response.statusCode).toBe(200);
  return successBodySchema(courtSchema.strict().array()).parse(response.json()).data;
};
const namesOf = (courts: Court[]) => courts.map(({ name }) => name);

test('FND-03.2 quadras da cidade trazem só as publicadas', async () => {
  const id = randomUUID();
  await insertCourts(db, 'Irati', [
    { id, name: 'Publicada' },
    { name: 'Rascunho', status: 'draft' },
    { name: 'Escondida', status: 'hidden' },
  ]);
  await insertCourts(db, 'Mallet', [{ name: 'De outra cidade' }]);

  expect(await getCourts(irati)).toEqual([
    {
      id,
      name: 'Publicada',
      courtType: 'futsal',
      neighborhood: 'Centro',
      surface: 'Madeira',
      hourlyPriceCents: 9000,
    },
  ]);
  expect(await getCourts(await cityId(db, 'Rio Azul'))).toEqual([]);
});

test('FND-03.3 o tipo filtra as quadras', async () => {
  await insertCourts(db, 'Irati', [
    { name: 'A', court_type: 'futsal' },
    { name: 'B', court_type: 'society' },
    { name: 'C', court_type: 'futsal' },
    { name: 'D', court_type: 'futsal', status: 'draft' },
  ]);
  expect(namesOf(await getCourts(irati, '?type=futsal'))).toEqual(['A', 'C']);
  expect(namesOf(await getCourts(irati, '?type=society'))).toEqual(['B']);
  expect(namesOf(await getCourts(irati))).toEqual(['A', 'B', 'C']);
});

test('FND-03.4 o preço sai em centavos inteiros', async () => {
  await insertCourts(db, 'Irati', [{ hourly_price_cents: 14050 }]);
  const response = await app.inject(`/cities/${irati}/courts`);
  expect(response.json().data[0].hourlyPriceCents).toBe(14050);
});

test('FND-02.1 as quadras saem em ordem alfabética, com o acento no lugar da letra', async () => {
  await insertCourts(
    db,
    'Irati',
    ['Zé', 'Óculos', 'beira-rio', 'Arena', 'Ouro', 'Água Verde'].map((name) => ({ name })),
  );
  expect(namesOf(await getCourts(irati))).toEqual(['Água Verde', 'Arena', 'beira-rio', 'Óculos', 'Ouro', 'Zé']);
});

test('FND-03.5 cidade inexistente responde 404 city_not_found', async () => {
  const response = await app.inject(`/cities/${randomUUID()}/courts?type=futsal`);
  expect(response.statusCode).toBe(404);
  expect(errorBodySchema.parse(response.json())).toEqual({ error: { code: 'city_not_found' } });
});

test.each([
  ['/cities/123/courts', 'cityId'],
  [`/cities/${'a'.repeat(5_000)}/courts`, 'cityId'],
  ['/cities/<id>/courts?type=campo', 'type'],
  ['/cities/<id>/courts?type=', 'type'],
  ['/cities/<id>/courts?type=futsal&type=society', 'type'],
])('FND-03.6 id ou tipo inválido responde 400 invalid_request com o campo (%#)', async (url, field) => {
  const response = await app.inject(url.replace('<id>', irati));
  expect(response.statusCode).toBe(400);
  expect(errorBodySchema.parse(response.json())).toEqual({ error: { code: 'invalid_request', field } });
});

test('FND-08.4 quadra não publicada fica fora da lista e da contagem', async () => {
  await insertCourts(db, 'Irati', [{ name: 'Visível' }, { status: 'draft' }, { status: 'hidden' }]);
  const cities = (await app.inject('/cities')).json().data;
  expect(cities.find(({ id }: { id: string }) => id === irati).publishedCourtCount).toBe(1);
  expect(namesOf(await getCourts(irati))).toEqual(['Visível']);
});
