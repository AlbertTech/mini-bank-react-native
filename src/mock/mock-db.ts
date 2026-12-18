import type { Account, Card, Promo } from '@/features/accounts/types';

export const mockAccounts: Account[] = [
  {
    id: 'acc-sav-01',
    type: 'savings',
    name: 'Everyday Savings',
    accountNumber: '001234567821',
    currency: 'PHP',
    availableBalance: 125_430.55,
  },
  {
    id: 'acc-chk-01',
    type: 'checking',
    name: 'Payroll Checking',
    accountNumber: '009876544410',
    currency: 'PHP',
    availableBalance: 18_200,
  },
  {
    id: 'acc-td-01',
    type: 'time_deposit',
    name: 'Time Deposit (1 yr)',
    accountNumber: '005551237703',
    currency: 'PHP',
    availableBalance: 250_000,
  },
];

export const mockCards: Card[] = [
  {
    id: 'card-01',
    brand: 'visa',
    name: 'Platinum Visa',
    last4: '4821',
    creditLimit: 150_000,
    outstandingBalance: 23_415.8,
    dueDate: '2027-01-05',
  },
];

export const mockPromos: Promo[] = [
  {
    id: 'promo-01',
    title: '0% installment',
    description: 'Split purchases over ₱5,000 into 12 months at 0% interest.',
  },
  {
    id: 'promo-02',
    title: 'Bills payment cashback',
    description: 'Get ₱50 back when you pay 3 bills this month.',
  },
];
