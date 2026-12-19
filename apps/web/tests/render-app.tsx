import { createMemoryHistory } from '@tanstack/react-router';
import { render } from '@testing-library/react';
import { App } from '../src/app.tsx';
import { createQueryClient } from '../src/query/query-client.ts';
import { createAppRouter } from '../src/router.ts';
import './api.ts';
import './setup.ts';

/** The whole app at an address, as the browser opens it. */
export const renderApp = (path: string) => {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }));
  const { unmount } = render(<App router={router} queryClient={createQueryClient()} />);
  return { router, unmount };
};
