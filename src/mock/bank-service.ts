import type { Account } from '@/features/accounts/types';
import type { Transaction } from '@/features/transactions/types';
import { TRANSFER_LIMIT } from '@/features/transfer/constants';
import type {
  OtpChallenge,
  Payee,
  TransferDraft,
  TransferReceipt,
} from '@/features/transfer/types';
import { mockAccounts, mockPayees, mockTransactions } from '@/mock/mock-db';

/** The OTP every demo transfer accepts. */
export const DEMO_OTP = '123456';
const OTP_TTL_MS = 3 * 60_000;
const OTP_ATTEMPTS = 3;

export class MockApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface Challenge {
  id: string;
  draft: TransferDraft;
  expiresAt: number;
  attemptsLeft: number;
}

export interface BankState {
  accounts: Account[];
  transactions: Transaction[];
  payees: Payee[];
  challenges: Map<string, Challenge>;
  receiptsByKey: Map<string, TransferReceipt>;
}

/** Fresh copies, so transfers change balances without touching the seed data. */
export function createBankState(): BankState {
  return {
    accounts: mockAccounts.map((account) => ({ ...account })),
    transactions: [...mockTransactions],
    payees: [...mockPayees],
    challenges: new Map(),
    receiptsByKey: new Map(),
  };
}

let sequence = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++sequence}`;
const round2 = (value: number) => Math.round(value * 100) / 100;

function validateDraft(state: BankState, draft: TransferDraft) {
  if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
    throw new MockApiError(422, 'Enter an amount greater than ₱0.');
  }
  if (draft.amount > TRANSFER_LIMIT) {
    throw new MockApiError(422, 'The maximum per transfer is ₱50,000.');
  }
  const account = state.accounts.find((a) => a.id === draft.fromAccountId);
  if (!account) throw new MockApiError(404, 'Account not found.');
  if (account.type === 'time_deposit') {
    throw new MockApiError(422, 'Transfers from a time deposit are not allowed.');
  }
  const payee = state.payees.find((p) => p.id === draft.payeeId);
  if (!payee) throw new MockApiError(404, 'Recipient not found.');
  if (draft.amount > account.availableBalance) {
    throw new MockApiError(422, 'Insufficient funds.');
  }
  return { account, payee };
}

export function createTransferChallenge(
  state: BankState,
  draft: TransferDraft,
  now: number = Date.now(),
): OtpChallenge {
  validateDraft(state, draft);
  const challenge: Challenge = {
    id: nextId('otp'),
    draft,
    expiresAt: now + OTP_TTL_MS,
    attemptsLeft: OTP_ATTEMPTS,
  };
  state.challenges.set(challenge.id, challenge);
  return {
    challengeId: challenge.id,
    maskedMobile: '+63 9•• ••• 4321',
    expiresAt: new Date(challenge.expiresAt).toISOString(),
  };
}

export function submitTransfer(
  state: BankState,
  request: { challengeId: string; otp: string },
  idempotencyKey: string | undefined,
  now: number = Date.now(),
): TransferReceipt {
  if (!idempotencyKey) throw new MockApiError(400, 'Missing Idempotency-Key header.');

  // Same transfer sent again (a retry after a lost response): return the
  // original result instead of moving the money a second time.
  const previous = state.receiptsByKey.get(idempotencyKey);
  if (previous) return previous;

  const challenge = state.challenges.get(request.challengeId);
  if (!challenge || challenge.expiresAt <= now) {
    state.challenges.delete(request.challengeId);
    throw new MockApiError(410, 'Your code has expired. Please request a new one.');
  }

  if (request.otp !== DEMO_OTP) {
    challenge.attemptsLeft -= 1;
    if (challenge.attemptsLeft <= 0) {
      state.challenges.delete(challenge.id);
      throw new MockApiError(410, 'Too many incorrect codes. Please request a new one.');
    }
    const left = challenge.attemptsLeft;
    throw new MockApiError(400, `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left.`);
  }

  // Funds can change between the OTP request and now, so check again.
  const { account, payee } = validateDraft(state, challenge.draft);
  const { amount, note } = challenge.draft;
  account.availableBalance = round2(account.availableBalance - amount);

  const referenceNumber = `MB${String(now).slice(-8)}${String(++sequence).padStart(4, '0')}`;
  const receipt: TransferReceipt = {
    referenceNumber,
    amount,
    fee: 0,
    fromAccountName: account.name,
    fromAccountNumber: account.accountNumber,
    payeeName: payee.name,
    payeeBank: payee.bankName,
    payeeAccountNumber: payee.accountNumber,
    note,
    createdAt: new Date(now).toISOString(),
  };

  state.transactions.unshift({
    id: `txn-${referenceNumber}`,
    accountId: account.id,
    postedAt: receipt.createdAt,
    description: `Transfer to ${payee.name}`,
    category: 'transfer',
    direction: 'debit',
    amount,
    status: 'posted',
  });
  state.challenges.delete(challenge.id);
  state.receiptsByKey.set(idempotencyKey, receipt);
  return receipt;
}
