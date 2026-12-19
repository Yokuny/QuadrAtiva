import { createMemoryHistory } from '@tanstack/react-router';
import { cleanup, render } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { App } from '../src/app.tsx';
import { createAppRouter } from '../src/router.ts';

// The router scrolls to the top on every navigation, and jsdom has no scroll.
vi.stubGlobal('scrollTo', () => {});

// Vitest runs without globals, so Testing Library cannot register this by itself.
afterEach(cleanup);

/** The whole app at an address, as the browser opens it. */
export const renderApp = (path: string) => {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }));
  render(<App router={router} />);
  return { router };
};
