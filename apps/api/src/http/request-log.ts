import { randomUUID } from 'node:crypto';
import {
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
  type FastifyServerOptions,
  LogController,
} from 'fastify';

export type LogStream = { write(line: string): void };

/** Ids are always ours: one sent by the client could repeat or carry anything into the log. */
export const requestLogOptions = (stream: LogStream = process.stdout) =>
  ({
    logger: { stream },
    // Fastify's own two lines per request carry the raw URL.
    logController: new LogController({ disableRequestLogging: true, requestIdLogLabel: 'requestId' }),
    requestIdHeader: false,
    genReqId: () => randomUUID(),
  }) satisfies FastifyServerOptions;

const returnRequestId = (request: FastifyRequest, reply: FastifyReply): void => {
  reply.header('x-request-id', request.id);
};

// The route is the pattern, never the URL: a query can hold personal data. It is null when no route matched.
const logRequest = (request: FastifyRequest, reply: FastifyReply): void => {
  request.log.info({
    method: request.method,
    route: request.routeOptions.url ?? null,
    status: reply.statusCode,
    durationMs: Math.round(reply.elapsedTime * 10) / 10,
  });
};

export const registerRequestLog = (app: FastifyInstance): void => {
  app.addHook('onRequest', async (request, reply) => returnRequestId(request, reply));
  app.addHook('onResponse', async (request, reply) => logRequest(request, reply));
};

/** For the requests Fastify answers without running the hooks. Call it before the answer. */
export const logWithoutHooks = (request: FastifyRequest, reply: FastifyReply): void => {
  returnRequestId(request, reply);
  reply.raw.once('finish', () => logRequest(request, reply));
};
