import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { ALLOWED_ORIGIN, createTestApp } from '../../tests/app.ts';

const ALLOW_ORIGIN = 'access-control-allow-origin';

let app: FastifyInstance;
beforeEach(() => {
  ({ app } = createTestApp());
});
afterEach(() => app.close());

const preflight = (origin: string) =>
  app.inject({
    method: 'OPTIONS',
    url: '/health',
    headers: { origin, 'access-control-request-method': 'GET' },
  });

test.each(['http://localhost:9999', 'http://localhost:15173.evil.com', 'https://localhost:15173', 'null'])(
  'FND-03.15 origem não configurada não é autorizada (%s)',
  async (origin) => {
    const response = await app.inject({ url: '/health', headers: { origin } });
    expect(response.headers).not.toHaveProperty(ALLOW_ORIGIN);
    expect((await preflight(origin)).headers).not.toHaveProperty(ALLOW_ORIGIN);
  },
);

test.each([ALLOWED_ORIGIN, 'https://app.example.com'])(
  'FND-03.15 origem configurada é autorizada (%s)',
  async (origin) => {
    const response = await app.inject({ url: '/health', headers: { origin } });
    expect(response.headers[ALLOW_ORIGIN]).toBe(origin);
    expect((await preflight(origin)).headers[ALLOW_ORIGIN]).toBe(origin);

    // Without it the app could not read the code of an error.
    const error = await app.inject({ url: '/nao-existe', headers: { origin } });
    expect(error.statusCode).toBe(404);
    expect(error.headers[ALLOW_ORIGIN]).toBe(origin);
  },
);
