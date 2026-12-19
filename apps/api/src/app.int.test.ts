import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';
import type { ZodTypeProvider } from '@fastify/type-provider-zod';
import { errorBodySchema } from '@quadrativa/contracts';
import { sql } from '@quadrativa/db';
import type { FastifyInstance, InjectOptions } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { z } from 'zod';
import { createTestApp } from '../tests/app.ts';

let app: FastifyInstance;

beforeEach(() => {
  const created = createTestApp();
  app = created.app;
  const routes = app.withTypeProvider<ZodTypeProvider>();
  routes.get('/test/throw', () => {
    throw new Error('senha do cofre');
  });
  routes.get('/test/sql', () => sql`SELECT segredo FROM tabela_secreta`.execute(created.db));
  routes.get('/test/bad-response', { schema: { response: { 200: z.object({ data: z.number() }) } } }, () => {
    return { data: 'valor secreto' as unknown as number };
  });
  routes.get('/test/items/:itemId', { schema: { params: z.object({ itemId: z.uuid() }) } }, () => ({ data: 'ok' }));
  routes.post('/test/items', () => ({ data: 'ok' }));
});
afterEach(() => app.close());

const badJson = { headers: { 'content-type': 'application/json' }, payload: '{"a":' };

test('FND-03.7 rota inexistente responde 404 route_not_found', async () => {
  const requests: InjectOptions[] = [
    { url: '/nao-existe' },
    { url: '/' },
    { method: 'DELETE', url: '/test/throw' },
    { method: 'POST', url: '/nao-existe', ...badJson },
  ];
  for (const request of requests) {
    const response = await app.inject(request);
    expect(response.statusCode, request.url as string).toBe(404);
    expect(response.json()).toEqual({ error: { code: 'route_not_found' } });
  }
});

test.each(['/test/throw', '/test/sql', '/test/bad-response'])(
  'FND-03.8 erro inesperado responde 500 internal_error sem detalhe interno (%s)',
  async (url) => {
    const response = await app.inject(url);
    expect(response.statusCode).toBe(500);
    // The exact body: nothing of the message, of the SQL or of the stack fits in it.
    expect(response.body).toBe('{"error":{"code":"internal_error"}}');
    expect(JSON.stringify(response.headers)).not.toMatch(/secret|senha|segredo/);
  },
);

const longId = 'a'.repeat(5_000);

test.each<[InjectOptions, number, object]>([
  [{ url: '/nao-existe' }, 404, { code: 'route_not_found' }],
  [{ url: '/test/throw' }, 500, { code: 'internal_error' }],
  [{ url: '/test/items/123' }, 400, { code: 'invalid_request', field: 'itemId' }],
  [{ url: `/test/items/${longId}` }, 400, { code: 'invalid_request', field: 'itemId' }],
  [{ url: '/test/items/%zz' }, 400, { code: 'invalid_request' }],
  [{ method: 'POST', url: '/test/items', ...badJson }, 400, { code: 'invalid_request' }],
])('FND-03.9 todo erro segue o formato do contrato (%#)', async (request, status, error) => {
  const response = await app.inject(request);
  expect(response.statusCode).toBe(status);
  expect(response.headers['content-type']).toBe('application/json; charset=utf-8');
  expect(errorBodySchema.parse(response.json())).toEqual({ error });
});

test('FND-03.9 HTTP malformado também segue o formato do contrato', async () => {
  await app.listen({ port: 0, host: '127.0.0.1' });
  const socket = net.connect((app.server.address() as AddressInfo).port, '127.0.0.1');
  let answer = '';
  socket.on('data', (chunk) => {
    answer += chunk;
  });
  socket.write('isto não é HTTP\r\n\r\n');
  await once(socket, 'close');

  const [head, body] = answer.split('\r\n\r\n') as [string, string];
  expect(head).toMatch(/^HTTP\/1\.1 400 /);
  expect(errorBodySchema.parse(JSON.parse(body))).toEqual({ error: { code: 'invalid_request' } });
});

test.each<[string, string, number, object]>([
  ['sem Host', 'GET /test/items/123 HTTP/1.1\r\nConnection: close\r\n\r\n', 400, { code: 'invalid_request' }],
  [
    'com Expect desconhecido',
    'GET /nao-existe HTTP/1.1\r\nHost: localhost\r\nExpect: foo\r\nConnection: close\r\n\r\n',
    404,
    { code: 'route_not_found' },
  ],
])('FND-03.9 o que o Node recusaria sozinho também segue o formato (%s)', async (_name, request, status, error) => {
  await app.listen({ port: 0, host: '127.0.0.1' });
  const socket = net.connect((app.server.address() as AddressInfo).port, '127.0.0.1');
  let answer = '';
  socket.on('data', (chunk) => {
    answer += chunk;
  });
  socket.write(request);
  await once(socket, 'close');

  const [head, body] = answer.split('\r\n\r\n') as [string, string];
  expect(head).toContain(`HTTP/1.1 ${status} `);
  expect(head).toMatch(/x-request-id: \S+/i);
  expect(errorBodySchema.parse(JSON.parse(body))).toEqual({ error });
});
