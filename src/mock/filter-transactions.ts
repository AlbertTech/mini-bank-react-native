import type { Transaction, TransactionFilters } from '@/features/transactions/types';

export function filterTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const search = filters.search?.trim().toLowerCase();
  return transactions.filter(
    (t) =>
      (!filters.accountId || t.accountId === filters.accountId) &&
      (!filters.direction || t.direction === filters.direction) &&
      (!search ||
        t.description.toLowerCase().includes(search) ||
        t.category.includes(search)),
  );
}
