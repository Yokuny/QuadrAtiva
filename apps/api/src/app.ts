import cors from '@fastify/cors';
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod';
import type { Db } from '@quadrativa/db';
import fastify, { type FastifyInstance } from 'fastify';
import { answerMalformedHttp, registerErrorHandling, sendError } from './http/errors.ts';
import { healthRoutes } from './http/health.routes.ts';
import { type LogStream, logWithoutHooks, registerRequestLog, requestLogOptions } from './http/request-log.ts';

export type AppOptions = {
  db: Db;
  corsOrigins: string[];
  /** Standard output by default. */
  logStream?: LogStream;
};

/** Mounts the API without opening a port. Whoever creates `db` destroys it. */
export const buildApp = ({ db, corsOrigins, logStream }: AppOptions): FastifyInstance => {
  const app = fastify({
    ...requestLogOptions(logStream),
    // Longer than any URL Node accepts, so the route schema is what refuses a long id, and names the field.
    routerOptions: { maxParamLength: 16_384 },
    // A URL that cannot be decoded: Fastify skips the hooks and the error handler.
    frameworkErrors: (_error, request, reply) => {
      logWithoutHooks(request, reply);
      sendError(reply, 'invalid_request');
    },
    clientErrorHandler: answerMalformedHttp,
    // A request that arrives on an open connection during shutdown is answered as usual.
    return503OnClosing: false,
  });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  // First of all, so that every answer has the id.
  registerRequestLog(app);
  registerErrorHandling(app);
  // Not strict: the strict one answers an incomplete preflight in plain text, outside the error contract.
  app.register(cors, { origin: corsOrigins, strictPreflight: false });
  app.register(healthRoutes(db));
  return app;
};
