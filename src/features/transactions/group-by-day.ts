import type { Transaction } from '@/features/transactions/types';

export type TransactionListItem =
  | { type: 'header'; key: string; label: string }
  | { type: 'row'; key: string; transaction: Transaction };

function calendarDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dayLabel(date: Date, now: Date = new Date()): string {
  const daysAgo = Math.round((calendarDay(now) - calendarDay(date)) / 86_400_000);
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

/** Newest-first transactions -> one header per day, then that day's rows. */
export function toListItems(
  transactions: readonly Transaction[],
  now: Date = new Date(),
): TransactionListItem[] {
  const items: TransactionListItem[] = [];
  let currentLabel: string | null = null;

  for (const transaction of transactions) {
    const label = dayLabel(new Date(transaction.postedAt), now);
    if (label !== currentLabel) {
      items.push({ type: 'header', key: `header-${label}`, label });
      currentLabel = label;
    }
    items.push({ type: 'row', key: transaction.id, transaction });
  }
  return items;
}
