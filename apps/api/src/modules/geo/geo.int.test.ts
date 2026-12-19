import { randomUUID } from 'node:crypto';
import { createDb, type Db } from '@quadrativa/db';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createGeoRepository } from './geo.repository.ts';
import { createGeoService, type GeoService } from './geo.service.ts';

let db: Db;
let geo: GeoService;

beforeAll(() => {
  db = createDb(process.env.DATABASE_URL as string);
  geo = createGeoService(createGeoRepository(db));
});
afterAll(() => db.destroy());

test('FND-01.2 as cidades saem com a piloto primeiro e as demais em ordem alfabética', async () => {
  const cities = await geo.listCities();
  expect(cities.map(({ name }) => name)).toEqual([
    'São Mateus do Sul',
    'Antônio Olinto',
    'Fernandes Pinheiro',
    'Irati',
    'Mallet',
    'Paulo Frontin',
    'Rebouças',
    'Rio Azul',
    'São João do Triunfo',
    'União da Vitória',
  ]);
  expect(cities[0]).toEqual({ id: expect.any(String), name: 'São Mateus do Sul', state: 'PR', isPilot: true });
  expect(cities.filter(({ isPilot }) => isPilot)).toHaveLength(1);
});

test('FND-01.2 cidade com acento entra no lugar da letra', async () => {
  await db.insertInto('cities').values({ name: 'Água Doce', state: 'SC', ibge_code: 4200408 }).execute();
  try {
    const names = (await geo.listCities()).map(({ name }) => name);
    expect(names.slice(0, 3)).toEqual(['São Mateus do Sul', 'Água Doce', 'Antônio Olinto']);
  } finally {
    await db.deleteFrom('cities').where('ibge_code', '=', 4200408).execute();
  }
});

test('FND-03.5 uma cidade é encontrada pelo id, e uma inexistente gera city_not_found', async () => {
  const [pilot] = await geo.listCities();
  expect(await geo.getCity(pilot?.id as string)).toEqual(pilot);
  await expect(geo.getCity(randomUUID())).rejects.toMatchObject({ code: 'city_not_found' });
});
