import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod';
import type { Db } from '@quadrativa/db';
import fastify, { type FastifyInstance } from 'fastify';
import { answerMalformedHttp, registerErrorHandling, sendError } from './http/errors.ts';

export type AppOptions = { db: Db };

/** Mounts the API without opening a port. Whoever creates `db` destroys it. */
export const buildApp = (_options: AppOptions): FastifyInstance => {
  const app = fastify({
    // Longer than any URL Node accepts, so the route schema is what refuses a long id, and names the field.
    routerOptions: { maxParamLength: 16_384 },
    // A URL that cannot be decoded: Fastify skips the hooks and the error handler.
    frameworkErrors: (_error, _request, reply) => sendError(reply, 'invalid_request'),
    clientErrorHandler: answerMalformedHttp,
    // A request that arrives on an open connection during shutdown is answered as usual.
    return503OnClosing: false,
  });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandling(app);
  return app;
};
