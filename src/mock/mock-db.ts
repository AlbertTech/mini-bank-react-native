import type { Account, Card, Promo } from '@/features/accounts/types';
import type { Transaction } from '@/features/transactions/types';
import type { Payee } from '@/features/transfer/types';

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

export const mockPayees: Payee[] = [
  { id: 'payee-01', name: 'Juan Dela Cruz', bankName: 'BDO', accountNumber: '004560012345' },
  { id: 'payee-02', name: 'Maria Santos', bankName: 'BPI', accountNumber: '3189004567' },
  { id: 'payee-03', name: 'Lipa Water District', bankName: 'Landbank', accountNumber: '1234567890' },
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

type Template = Pick<Transaction, 'description' | 'category' | 'direction' | 'accountId'> & {
  min: number;
  max: number;
};

const templates: Template[] = [
  { description: 'Payroll credit', category: 'income', direction: 'credit', accountId: 'acc-chk-01', min: 28_000, max: 32_000 },
  { description: 'Meralco electric bill', category: 'bills', direction: 'debit', accountId: 'acc-chk-01', min: 2_100, max: 4_800 },
  { description: 'Maynilad water bill', category: 'bills', direction: 'debit', accountId: 'acc-chk-01', min: 450, max: 1_100 },
  { description: 'Globe Postpaid', category: 'bills', direction: 'debit', accountId: 'acc-chk-01', min: 999, max: 1_799 },
  { description: 'Grab ride', category: 'transport', direction: 'debit', accountId: 'acc-sav-01', min: 120, max: 480 },
  { description: 'Jollibee', category: 'food', direction: 'debit', accountId: 'acc-sav-01', min: 150, max: 650 },
  { description: 'SM Supermarket', category: 'groceries', direction: 'debit', accountId: 'acc-sav-01', min: 800, max: 4_500 },
  { description: 'Transfer to J. Dela Cruz', category: 'transfer', direction: 'debit', accountId: 'acc-sav-01', min: 500, max: 5_000 },
  { description: 'Transfer from M. Santos', category: 'transfer', direction: 'credit', accountId: 'acc-sav-01', min: 500, max: 8_000 },
  { description: 'Shopee', category: 'shopping', direction: 'debit', accountId: 'acc-sav-01', min: 250, max: 3_200 },
  { description: 'ATM withdrawal', category: 'cash', direction: 'debit', accountId: 'acc-sav-01', min: 1_000, max: 5_000 },
  { description: 'Netflix', category: 'entertainment', direction: 'debit', accountId: 'acc-chk-01', min: 549, max: 549 },
  { description: 'Interest earned', category: 'interest', direction: 'credit', accountId: 'acc-td-01', min: 180, max: 420 },
];

/** Small seeded generator, so the mock data is the same on every run. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

function generateTransactions(count: number): Transaction[] {
  const random = seededRandom(42);
  const now = Date.now();
  return Array.from({ length: count }, (_, index): Transaction => {
    const template = templates[Math.floor(random() * templates.length)];
    // About one transaction every 14 hours, newest first.
    const minutesAgo = index * 14 * 60 + Math.floor(random() * 600);
    const amount =
      Math.round((template.min + random() * (template.max - template.min)) * 100) / 100;
    return {
      id: `txn-${String(index + 1).padStart(4, '0')}`,
      accountId: template.accountId,
      postedAt: new Date(now - minutesAgo * 60_000).toISOString(),
      description: template.description,
      category: template.category,
      direction: template.direction,
      amount,
      status: index < 2 ? 'pending' : 'posted',
    };
  });
}

export const mockTransactions: Transaction[] = generateTransactions(140);
