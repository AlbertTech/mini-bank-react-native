export type TransactionDirection = 'credit' | 'debit';

export type TransactionCategory =
  | 'income'
  | 'bills'
  | 'transport'
  | 'food'
  | 'groceries'
  | 'transfer'
  | 'shopping'
  | 'cash'
  | 'entertainment'
  | 'interest';

export interface Transaction {
  id: string;
  accountId: string;
  postedAt: string;
  description: string;
  category: TransactionCategory;
  direction: TransactionDirection;
  /** Always positive; `direction` says whether money came in or went out. */
  amount: number;
  status: 'posted' | 'pending';
}

export interface TransactionFilters {
  accountId?: string;
  direction?: TransactionDirection;
  search?: string;
}

export interface TransactionPage {
  items: Transaction[];
  /** Opaque cursor for the next page; null on the last page. */
  nextCursor: string | null;
}
