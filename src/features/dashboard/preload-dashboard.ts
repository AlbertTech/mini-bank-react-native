import type { QueryClient } from '@tanstack/react-query';

import { accountsQuery, cardsQuery, promosQuery } from '@/features/accounts/api/accounts-api';
import { profileQuery } from '@/features/auth/api/auth-api';
import { runPreload } from '@/features/dashboard/run-preload';

/**
 * Fetches everything the dashboard shows and puts it in the query cache,
 * so the dashboard renders instantly from cache when it opens.
 */
export function preloadDashboard(queryClient: QueryClient) {
  return runPreload({
    profile: () => queryClient.fetchQuery(profileQuery),
    accounts: () => queryClient.fetchQuery(accountsQuery),
    cards: () => queryClient.fetchQuery(cardsQuery),
    promos: () => queryClient.fetchQuery(promosQuery),
  });
}
