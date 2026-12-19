import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';
import path from 'node:path';
import { expect, test, vi } from 'vitest';

// Starting a process takes seconds on a busy machine.
vi.setConfig({ testTimeout: 30_000 });

const freePort = async (): Promise<number> => {
  const server = net.createServer().listen(0, 'localhost');
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, 'close');
  return port;
};

test.each(['SIGTERM', 'SIGINT'] as const)('FND-03 o processo atende e encerra limpo com %s', async (signal) => {
  const port = await freePort();
  const server = spawn(process.execPath, [path.join(import.meta.dirname, 'server.ts')], {
    env: {
      DATABASE_URL: process.env.DATABASE_URL as string,
      API_PORT: String(port),
      CORS_ORIGINS: 'http://localhost:15273',
    },
    stdio: 'ignore',
  });
  try {
    const status = () =>
      fetch(`http://localhost:${port}/nao-existe`).then(
        (response) => response.status,
        () => 'fora do ar',
      );
    await expect.poll(status, { timeout: 20_000 }).toBe(404);

    server.kill(signal);
    const [code] = await once(server, 'exit');
    expect(code).toBe(0);
  } finally {
    server.kill('SIGKILL');
  }
});
