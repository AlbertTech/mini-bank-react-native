import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { rethrowAsAppError } from '@/core/api/app-error';
import { bankClient } from '@/core/api/http-client';
import type { TransactionFilters, TransactionPage } from '@/features/transactions/types';

export const TRANSACTIONS_PAGE_SIZE = 20;

export const transactionsApi = {
  getPage: (
    filters: TransactionFilters,
    cursor: string | null,
    limit: number = TRANSACTIONS_PAGE_SIZE,
  ) =>
    bankClient
      .get<TransactionPage>('/transactions', {
        params: { ...filters, cursor: cursor ?? undefined, limit },
      })
      .then((response) => response.data, rethrowAsAppError),
};

/**
 * Cursor pagination: each page says where the next one starts. Unlike
 * offset pagination, rows don't shift or repeat when new transactions
 * arrive while the user is scrolling.
 */
export const transactionsQuery = (filters: TransactionFilters) =>
  infiniteQueryOptions({
    queryKey: ['transactions', 'list', filters],
    queryFn: ({ pageParam }) => transactionsApi.getPage(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

export const recentTransactionsQuery = queryOptions({
  queryKey: ['transactions', 'recent'],
  queryFn: () => transactionsApi.getPage({}, null, 5).then((page) => page.items),
});
