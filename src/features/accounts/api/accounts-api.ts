import { queryOptions } from '@tanstack/react-query';

import { rethrowAsAppError } from '@/core/api/app-error';
import { bankClient } from '@/core/api/http-client';
import type { Account, Card, Promo } from '@/features/accounts/types';

export const accountsApi = {
  getAccounts: () =>
    bankClient.get<Account[]>('/accounts').then((r) => r.data, rethrowAsAppError),
  getCards: () =>
    bankClient.get<Card[]>('/cards').then((r) => r.data, rethrowAsAppError),
  getPromos: () =>
    bankClient.get<Promo[]>('/promos').then((r) => r.data, rethrowAsAppError),
};

export const accountsQuery = queryOptions({
  queryKey: ['accounts'],
  queryFn: accountsApi.getAccounts,
});

export const cardsQuery = queryOptions({
  queryKey: ['cards'],
  queryFn: accountsApi.getCards,
});

export const promosQuery = queryOptions({
  queryKey: ['promos'],
  queryFn: accountsApi.getPromos,
  retry: false,
});
