import { createMemoryHistory } from '@tanstack/react-router';
import { render } from '@testing-library/react';
import { App } from '../src/app.tsx';
import { createAppRouter } from '../src/router.ts';
import './setup.ts';

/** The whole app at an address, as the browser opens it. */
export const renderApp = (path: string) => {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }));
  render(<App router={router} />);
  return { router };
};
