import { afterEach, beforeEach, vi } from 'vitest';
import { CITIES } from './cities.ts';
import { COURTS } from './courts.ts';

type Answer = (url: URL) => Response | Promise<Response>;

export const ok = (data: unknown) => new Response(JSON.stringify({ data }), { status: 200 });
export const failure = (status: number, code: string) => new Response(JSON.stringify({ error: { code } }), { status });
export const never: Answer = () => new Promise(() => {});

/** What the API answers in the current test. Every test starts with the API working. */
export const api = {
  cities: (() => ok(CITIES)) as Answer,
  courts: (({ pathname, searchParams }) => {
    const type = searchParams.get('type');
    const courts = COURTS[pathname.split('/')[2] ?? ''] ?? [];
    return ok(courts.filter((court) => type === null || court.courtType === type));
  }) as Answer,
};

const working = { ...api };

beforeEach(() => {
  Object.assign(api, working);
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>((input, init) => {
      const { signal } = init ?? {};
      // Like the real one, it ends as soon as the signal aborts.
      const aborted = new Promise<never>((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason));
      });
      const url = new URL(String(input));
      const answer = url.pathname === '/cities' ? api.cities : api.courts;
      return Promise.race([answer(url), aborted]);
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  localStorage.clear();
});
