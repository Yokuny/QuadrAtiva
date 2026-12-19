// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { z } from 'zod';
import { RequestError, request } from './request.ts';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const names = z.array(z.string());
const ask = (signal = new AbortController().signal) => request('/names', names, signal);
const errorOf = (promise: Promise<unknown>) =>
  promise.then(
    () => expect.unreachable('a consulta deveria falhar'),
    (error: unknown) => error,
  );

/** An API that never answers. Like the real fetch, it only ends when the signal aborts. */
const silence: typeof fetch = (_input, init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
  });

test('FND-02.1 a resposta certa devolve só os dados do contrato', async () => {
  fetchMock.mockResolvedValue(json({ data: ['Irati', 'Mallet'] }));

  expect(await ask()).toEqual(['Irati', 'Mallet']);
  expect(fetchMock.mock.calls[0]?.[0]).toBe('http://api.test/names');
});

test('FND-02.10 sem conexão vira erro', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

  expect(await errorOf(ask())).toBeInstanceOf(Error);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('FND-02.10 erro da API vira erro com o código do contrato', async () => {
  fetchMock.mockResolvedValue(json({ error: { code: 'city_not_found' } }, 404));

  const error = await errorOf(ask());

  expect(error).toBeInstanceOf(RequestError);
  expect(error).toMatchObject({ status: 404, code: 'city_not_found' });
});

test('FND-02.10 falha sem o corpo do contrato vira erro sem código', async () => {
  fetchMock.mockResolvedValue(new Response('<h1>Bad Gateway</h1>', { status: 502 }));

  const error = await errorOf(ask());

  expect(error).toBeInstanceOf(RequestError);
  expect(error).toMatchObject({ status: 502, code: undefined });
});

test.each([
  ['fora do contrato', json({ data: [1, 2] })],
  ['sem data', json(['Irati'])],
  ['que não é JSON', new Response('ok')],
])('FND-02.10 resposta %s vira erro', async (_case, response) => {
  fetchMock.mockResolvedValue(response);

  expect(await errorOf(ask())).toBeInstanceOf(Error);
});

test('FND-02.10 dez segundos sem resposta viram erro', async () => {
  fetchMock.mockImplementation(silence);
  const settled = vi.fn();
  const failure = errorOf(ask());
  failure.then(settled);

  await vi.advanceTimersByTimeAsync(9_999);
  expect(settled).not.toHaveBeenCalled();

  await vi.advanceTimersByTimeAsync(1);
  expect(await failure).toMatchObject({ name: 'TimeoutError' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('FND-02.10 o limite também vale para o corpo que não termina de chegar', async () => {
  fetchMock.mockImplementation(async (_input, init) => {
    const body = new ReadableStream({
      start: (controller) => init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason)),
    });
    return new Response(body);
  });
  const failure = errorOf(ask());

  await vi.advanceTimersByTimeAsync(10_000);

  expect(await failure).toMatchObject({ name: 'TimeoutError' });
});

test('FND-02.12 quem cancela a consulta cancela o fetch', async () => {
  fetchMock.mockImplementation(silence);
  const caller = new AbortController();
  const failure = errorOf(ask(caller.signal));

  caller.abort();

  expect(await failure).toMatchObject({ name: 'AbortError' });
  expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
});

test('FND-02.12 consulta já cancelada não espera resposta', async () => {
  fetchMock.mockImplementation(async (_input, init) => {
    init?.signal?.throwIfAborted();
    return json({ data: [] });
  });

  expect(await errorOf(ask(AbortSignal.abort()))).toMatchObject({ name: 'AbortError' });
});
