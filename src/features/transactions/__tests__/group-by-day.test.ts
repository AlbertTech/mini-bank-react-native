import { describe, expect, it } from '@jest/globals';

import { dayLabel, toListItems } from '@/features/transactions/group-by-day';
import type { Transaction } from '@/features/transactions/types';

const now = new Date(2026, 11, 18, 15, 0);

const txn = (id: string, date: Date): Transaction => ({
  id,
  accountId: 'sav',
  postedAt: date.toISOString(),
  description: 'Test',
  category: 'food',
  direction: 'debit',
  amount: 100,
  status: 'posted',
});

describe('dayLabel', () => {
  it('says Today and Yesterday', () => {
    expect(dayLabel(new Date(2026, 11, 18, 8, 0), now)).toBe('Today');
    expect(dayLabel(new Date(2026, 11, 17, 23, 59), now)).toBe('Yesterday');
  });

  it('shows the date for older days, with the year only if it differs', () => {
    expect(dayLabel(new Date(2026, 11, 10), now)).toMatch(/Dec/);
    expect(dayLabel(new Date(2025, 11, 10), now)).toMatch(/2025/);
  });
});

describe('toListItems', () => {
  it('adds one header per day before that day\'s rows', () => {
    const items = toListItems(
      [
        txn('a', new Date(2026, 11, 18, 12)),
        txn('b', new Date(2026, 11, 18, 9)),
        txn('c', new Date(2026, 11, 17, 20)),
      ],
      now,
    );

    expect(items.map((i) => (i.type === 'header' ? i.label : i.key))).toEqual([
      'Today',
      'a',
      'b',
      'Yesterday',
      'c',
    ]);
  });

  it('returns nothing for no transactions', () => {
    expect(toListItems([], now)).toEqual([]);
  });
});
