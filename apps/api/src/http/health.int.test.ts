import { once } from 'node:events';
import net, { type AddressInfo, type Socket } from 'node:net';
import { afterEach, expect, test } from 'vitest';
import { createTestApp, deadDatabaseUrl } from '../../tests/app.ts';

const cleanups: (() => unknown)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const startApp = (databaseUrl?: string) => {
  const { app } = createTestApp(databaseUrl);
  cleanups.push(() => app.close());
  return app;
};

test('FND-03.10 health responde 200 com o banco no ar', async () => {
  const response = await startApp().inject('/health');
  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ data: { status: 'ok' } });
});

test('FND-03.11 health responde 503 sem o banco', async () => {
  const response = await startApp(deadDatabaseUrl()).inject('/health');
  expect(response.statusCode).toBe(503);
  expect(response.body).toBe('{"error":{"code":"service_unavailable"}}');
});

test('FND-03.11 health responde 503 antes de 5 segundos com um banco que não responde', {
  timeout: 15_000,
}, async () => {
  const sockets: Socket[] = [];
  const silent = net.createServer((socket) => sockets.push(socket)).listen(0, '127.0.0.1');
  await once(silent, 'listening');
  const app = startApp(deadDatabaseUrl((silent.address() as AddressInfo).port));
  cleanups.push(() => {
    for (const socket of sockets) socket.destroy();
    silent.close();
  });

  const startedAt = performance.now();
  const response = await app.inject('/health');
  expect(performance.now() - startedAt).toBeLessThan(4_500);
  expect(response.statusCode).toBe(503);
});
