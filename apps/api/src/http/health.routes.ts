import { setTimeout } from 'node:timers/promises';
import { type Db, pingDb } from '@quadrativa/db';
import type { FastifyPluginAsync } from 'fastify';
import { ApiError } from './errors.ts';

// Shorter than the connection timeout of the pool, and also covers a connection that stopped answering.
const PING_TIMEOUT_MS = 3_000;

const pingWithTimeout = (db: Db): Promise<void> =>
  Promise.race([
    pingDb(db),
    setTimeout(PING_TIMEOUT_MS, undefined, { ref: false }).then(() => {
      throw new Error(`O banco não respondeu em ${PING_TIMEOUT_MS} ms.`);
    }),
  ]);

export const healthRoutes =
  (db: Db): FastifyPluginAsync =>
  async (app) => {
    app.get('/health', async (request) => {
      try {
        await pingWithTimeout(db);
      } catch (error) {
        request.log.error({ err: error }, 'banco inacessível');
        throw new ApiError('service_unavailable');
      }
      return { data: { status: 'ok' } };
    });
  };
