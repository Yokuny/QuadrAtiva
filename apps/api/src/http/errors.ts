import type { Socket } from 'node:net';
import { hasZodFastifySchemaValidationErrors } from '@fastify/type-provider-zod';
import type { ErrorBody, ErrorCode } from '@quadrativa/contracts';
import type { FastifyInstance, FastifyReply } from 'fastify';

const STATUS: Record<ErrorCode, number> = {
  invalid_request: 400,
  city_not_found: 404,
  route_not_found: 404,
  internal_error: 500,
  service_unavailable: 503,
};

/** An expected failure. Services and routes throw it; the status comes from the code. */
export class ApiError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code);
    this.code = code;
  }
}

const errorBody = (code: ErrorCode, field?: string): ErrorBody => ({ error: { code, field } });

export const sendError = (reply: FastifyReply, code: ErrorCode, field?: string): FastifyReply =>
  reply.code(STATUS[code]).send(errorBody(code, field));

/** Malformed HTTP: Fastify never sees a request, so the answer is written straight to the socket. */
export const answerMalformedHttp = (_error: Error, socket: Socket): void => {
  if (!socket.writable) return;
  const body = JSON.stringify(errorBody('invalid_request'));
  socket.end(
    `HTTP/1.1 400 Bad Request\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: ${body.length}\r\nConnection: close\r\n\r\n${body}`,
  );
};

// What Fastify itself refuses before the handler, such as a body that is not JSON.
const isClientError = (error: unknown): boolean => {
  const status = (error as { statusCode?: unknown }).statusCode;
  return typeof status === 'number' && status >= 400 && status < 500;
};

export const registerErrorHandling = (app: FastifyInstance): void => {
  // Not in the not-found handler, which runs after the body is read: a bad body would answer 400. Nor in onRequest,
  // which would leave the CORS headers out.
  app.addHook('preParsing', async (request) => {
    if (request.is404) throw new ApiError('route_not_found');
    if (request.raw.httpVersion === '1.1' && request.headers.host === undefined) throw new ApiError('invalid_request');
  });

  // Node would answer 417 with no body to an unknown `Expect`. HTTP allows ignoring it, so the request goes on.
  app.server.on('checkExpectation', (request, response) => app.server.emit('request', request, response));

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApiError) return sendError(reply, error.code);
    if (hasZodFastifySchemaValidationErrors(error)) {
      // "/cityId" for the field, "/" for the whole object.
      const field = error.validation[0]?.instancePath.split('/')[1];
      return sendError(reply, 'invalid_request', field || undefined);
    }
    if (isClientError(error)) return sendError(reply, 'invalid_request');
    request.log.error({ err: error }, 'erro inesperado');
    return sendError(reply, 'internal_error');
  });
};
