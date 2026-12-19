import { QueryClient } from '@tanstack/react-query';

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // A failure shows at once, and only the person asks again.
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        // By default a query without connection waits in silence, and the screen would load forever.
        networkMode: 'always',
      },
    },
  });
