import { QueryClient } from '@tanstack/react-query';

import { AppError } from '@/core/api/app-error';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // Retrying can't fix an expired session or bad input.
      retry: (failureCount, error) => {
        if (
          error instanceof AppError &&
          (error.kind === 'unauthorized' || error.kind === 'validation')
        ) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});
