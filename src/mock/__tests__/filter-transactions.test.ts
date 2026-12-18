import { describe, expect, it } from '@jest/globals';

import type { Transaction } from '@/features/transactions/types';
import { filterTransactions } from '@/mock/filter-transactions';

const base: Omit<Transaction, 'id' | 'accountId' | 'description' | 'category' | 'direction'> = {
  postedAt: '2026-12-01T10:00:00.000Z',
  amount: 100,
  status: 'posted',
};

const transactions: Transaction[] = [
  { ...base, id: '1', accountId: 'sav', description: 'Meralco electric bill', category: 'bills', direction: 'debit' },
  { ...base, id: '2', accountId: 'chk', description: 'Payroll credit', category: 'income', direction: 'credit' },
  { ...base, id: '3', accountId: 'sav', description: 'Grab ride', category: 'transport', direction: 'debit' },
];

const ids = (list: Transaction[]) => list.map((t) => t.id);

describe('filterTransactions', () => {
  it('returns everything with no filters', () => {
    expect(ids(filterTransactions(transactions, {}))).toEqual(['1', '2', '3']);
  });

  it('filters by account', () => {
    expect(ids(filterTransactions(transactions, { accountId: 'sav' }))).toEqual(['1', '3']);
  });

  it('filters by direction', () => {
    expect(ids(filterTransactions(transactions, { direction: 'credit' }))).toEqual(['2']);
  });

  it('searches description and category, ignoring case', () => {
    expect(ids(filterTransactions(transactions, { search: 'MERALCO' }))).toEqual(['1']);
    expect(ids(filterTransactions(transactions, { search: 'transport' }))).toEqual(['3']);
  });

  it('combines filters', () => {
    expect(ids(filterTransactions(transactions, { accountId: 'sav', search: 'grab' }))).toEqual(['3']);
  });
});
