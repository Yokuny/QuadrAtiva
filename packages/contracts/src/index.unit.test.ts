import { expect, test } from 'vitest';
import { citySchema, courtSchema, courtTypeSchema, errorBodySchema, successBodySchema } from './index.ts';

const city = {
  id: '3f0c2f6e-6a53-4c0e-9d0f-0d4c8c0c7a11',
  name: 'São Mateus do Sul',
  state: 'PR',
  isPilot: true,
  publishedCourtCount: 5,
};

const court = {
  id: '8c1b9a52-40c5-4b7e-8f57-5a3f7f5c1d22',
  name: 'Arena Iguaçu',
  courtType: 'society',
  neighborhood: 'Centro',
  surface: 'Grama sintética',
  hourlyPriceCents: 14000,
};

test('FND-03.1 cidade tem id, nome, UF, piloto e contagem de quadras', () => {
  expect(citySchema.parse(city)).toEqual(city);
  for (const field of Object.keys(city)) {
    expect(citySchema.safeParse({ ...city, [field]: undefined }).success, field).toBe(false);
  }
});

test('FND-03.1 cidade aceita contagem zero e recusa negativa', () => {
  expect(citySchema.safeParse({ ...city, publishedCourtCount: 0 }).success).toBe(true);
  expect(citySchema.safeParse({ ...city, publishedCourtCount: -1 }).success).toBe(false);
});

test('FND-03.2 quadra tem os campos do cartão', () => {
  expect(courtSchema.parse(court)).toEqual(court);
  for (const field of Object.keys(court)) {
    expect(courtSchema.safeParse({ ...court, [field]: undefined }).success, field).toBe(false);
  }
});

test.each([140.5, 0, -100, '14000'])('FND-03.4 preço %s é recusado', (hourlyPriceCents) => {
  expect(courtSchema.safeParse({ ...court, hourlyPriceCents }).success).toBe(false);
});

test('FND-03.6 tipo de quadra é só futsal ou society', () => {
  expect(courtTypeSchema.options).toEqual(['futsal', 'society']);
  expect(courtTypeSchema.safeParse('campo').success).toBe(false);
});

test('FND-03.9 erro tem código conhecido e campo opcional', () => {
  for (const code of ['city_not_found', 'route_not_found', 'internal_error', 'service_unavailable']) {
    expect(errorBodySchema.parse({ error: { code } })).toEqual({ error: { code } });
  }
  const invalid = { error: { code: 'invalid_request', field: 'cityId' } };
  expect(errorBodySchema.parse(invalid)).toEqual(invalid);
});

test('FND-03.9 código desconhecido e detalhe interno são recusados', () => {
  expect(errorBodySchema.safeParse({ error: { code: 'court_exploded' } }).success).toBe(false);
  expect(errorBodySchema.safeParse({ error: { code: 'internal_error', message: 'SELECT 1' } }).success).toBe(false);
});

test('FND-03.1 sucesso vem dentro de data', () => {
  const schema = successBodySchema(citySchema.array());
  expect(schema.parse({ data: [city] })).toEqual({ data: [city] });
  expect(schema.safeParse([city]).success).toBe(false);
});
