export type AccountType = 'savings' | 'checking' | 'time_deposit';

export interface Account {
  id: string;
  type: AccountType;
  name: string;
  accountNumber: string;
  currency: 'PHP';
  availableBalance: number;
}

export interface Card {
  id: string;
  brand: 'visa' | 'mastercard';
  name: string;
  last4: string;
  creditLimit: number;
  outstandingBalance: number;
  dueDate: string;
}

export interface Promo {
  id: string;
  title: string;
  description: string;
}
