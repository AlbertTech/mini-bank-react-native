import type { TransactionPage } from '@/features/transactions/types';

/**
 * The mock encodes the cursor as a plain index. Real APIs make it opaque
 * (often an encoded id + timestamp); the app only passes it back.
 */
export function paginate<T>(
  items: readonly T[],
  cursor: string | null | undefined,
  limit: number,
): { items: T[]; nextCursor: TransactionPage['nextCursor'] } {
  const start = cursor ? Number(cursor) : 0;
  const end = start + limit;
  return {
    items: items.slice(start, end),
    nextCursor: end < items.length ? String(end) : null,
  };
}
