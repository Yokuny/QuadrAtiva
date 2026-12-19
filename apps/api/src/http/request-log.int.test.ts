import { errorBodySchema } from '@quadrativa/contracts';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createTestApp } from '../../tests/app.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let app: FastifyInstance;
let lines: string[];

beforeEach(() => {
  ({ app, lines } = createTestApp());
  app.get('/test/items/:itemId', () => ({ data: 'ok' }));
  app.get('/test/throw', () => {
    throw new Error('conexão perdida');
  });
});
afterEach(() => app.close());

test.each([
  ['/test/items/42?busca=segredo', 200, '/test/items/:itemId'],
  ['/nao-existe?busca=segredo', 404, null],
  ['/test/items/%zz?busca=segredo', 400, null],
])('FND-03.12 cada requisição gera uma linha JSON com os cinco campos (%s)', async (url, status, route) => {
  const response = await app.inject({ url, headers: { authorization: 'segredo' } });
  expect(response.statusCode).toBe(status);

  await expect.poll(() => lines).toHaveLength(1);
  const line = lines[0] as string;
  expect(JSON.parse(line)).toMatchObject({
    requestId: expect.stringMatching(UUID),
    method: 'GET',
    route,
    status,
    durationMs: expect.any(Number),
  });
  expect(line).toMatch(/^[^\n]+\n$/);
  expect(line).not.toContain('segredo');
});

test('FND-03.12 a duração é a da requisição, em milissegundos', async () => {
  app.get('/test/slow', async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
    return { data: 'ok' };
  });
  await app.inject('/test/slow');
  await expect.poll(() => lines).toHaveLength(1);
  const { durationMs } = JSON.parse(lines[0] as string);
  expect(durationMs).toBeGreaterThanOrEqual(55);
  expect(durationMs).toBeLessThan(2_000);
});

test.each(['/test/items/42', '/nao-existe', '/test/items/%zz', '/test/throw'])(
  'FND-03.13 o id da requisição volta no cabeçalho (%s)',
  async (url) => {
    const first = await app.inject({ url, headers: { 'x-request-id': 'escolhido-pelo-cliente' } });
    const second = await app.inject(url);
    expect(first.headers['x-request-id']).toMatch(UUID);
    expect(second.headers['x-request-id']).not.toBe(first.headers['x-request-id']);

    const ids = () => lines.map((line) => JSON.parse(line)).filter((line) => 'status' in line);
    await expect
      .poll(ids)
      .toMatchObject([{ requestId: first.headers['x-request-id'] }, { requestId: second.headers['x-request-id'] }]);
  },
);

test('FND-03.8 o detalhe do erro inesperado vai só para o log, com o id da requisição', async () => {
  const response = await app.inject('/test/throw');
  expect(errorBodySchema.parse(response.json())).toEqual({ error: { code: 'internal_error' } });
  const detail = lines.map((line) => JSON.parse(line)).find((line) => 'err' in line);
  expect(detail).toMatchObject({
    requestId: response.headers['x-request-id'],
    err: { message: 'conexão perdida', stack: expect.stringContaining('request-log.int.test') },
  });
});
