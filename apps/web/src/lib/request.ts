import { type ErrorCode, errorBodySchema, successBodySchema } from '@quadrativa/contracts';
import type { z } from 'zod';

const TIMEOUT_MS = 10_000;

/** The API answered with an error. `code` is missing when the body is not the one of the contract. */
export class RequestError extends Error {
  readonly status: number;
  readonly code: ErrorCode | undefined;

  constructor(status: number, code: ErrorCode | undefined) {
    super(`API error: ${status} ${code ?? 'sem código'}`);
    this.status = status;
    this.code = code;
  }
}

/**
 * The only fetch of the app. Returns the `data` of the response, already checked against the contract. Everything else
 * is an error: no connection, an error status, a body out of the contract and 10 seconds without the whole answer.
 */
export const request = async <T>(path: string, schema: z.ZodType<T>, signal: AbortSignal): Promise<T> => {
  // Joined by hand: AbortSignal.any does not exist in the iOS 16 web view.
  const controller = new AbortController();
  const cancel = () => controller.abort(signal.reason);
  if (signal.aborted) cancel();
  signal.addEventListener('abort', cancel);
  const timer = setTimeout(
    () => controller.abort(new DOMException('A API não respondeu a tempo', 'TimeoutError')),
    TIMEOUT_MS,
  );

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, { signal: controller.signal });
    if (!response.ok) {
      const body = errorBodySchema.safeParse(await response.json().catch(() => undefined));
      throw new RequestError(response.status, body.data?.error.code);
    }
    return successBodySchema(schema).parse(await response.json()).data;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
};
