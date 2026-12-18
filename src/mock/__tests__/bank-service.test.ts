import { beforeEach, describe, expect, it } from '@jest/globals';

import {
  type BankState,
  createBankState,
  createTransferChallenge,
  DEMO_OTP,
  MockApiError,
  submitTransfer,
} from '@/mock/bank-service';

const NOW = 1_800_000_000_000;
const draft = { fromAccountId: 'acc-sav-01', payeeId: 'payee-01', amount: 1_000 };

const statusOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    if (error instanceof MockApiError) return error.status;
    throw error;
  }
  return 200;
};

const balance = (state: BankState, id: string) =>
  state.accounts.find((a) => a.id === id)?.availableBalance;

describe('mock bank transfers', () => {
  let state: BankState;

  beforeEach(() => {
    state = createBankState();
  });

  it('rejects amounts over the available balance', () => {
    // Payroll Checking has ₱18,200.
    expect(
      statusOf(() =>
        createTransferChallenge(state, { ...draft, fromAccountId: 'acc-chk-01', amount: 20_000 }, NOW),
      ),
    ).toBe(422);
  });

  it('rejects amounts over the per-transfer limit', () => {
    expect(statusOf(() => createTransferChallenge(state, { ...draft, amount: 60_000 }, NOW))).toBe(422);
  });

  it('does not allow sending from a time deposit', () => {
    expect(
      statusOf(() => createTransferChallenge(state, { ...draft, fromAccountId: 'acc-td-01' }, NOW)),
    ).toBe(422);
  });

  it('debits the account and records the transaction on the right code', () => {
    const before = balance(state, 'acc-sav-01') ?? 0;
    const { challengeId } = createTransferChallenge(state, draft, NOW);

    const receipt = submitTransfer(state, { challengeId, otp: DEMO_OTP }, 'key-1', NOW);

    expect(receipt.amount).toBe(1_000);
    expect(balance(state, 'acc-sav-01')).toBeCloseTo(before - 1_000, 2);
    expect(state.transactions[0]?.description).toBe(`Transfer to ${receipt.payeeName}`);
  });

  it('returns the same receipt for a repeated idempotency key and debits only once', () => {
    const before = balance(state, 'acc-sav-01') ?? 0;
    const { challengeId } = createTransferChallenge(state, draft, NOW);

    const first = submitTransfer(state, { challengeId, otp: DEMO_OTP }, 'key-1', NOW);
    const retry = submitTransfer(state, { challengeId, otp: DEMO_OTP }, 'key-1', NOW + 5_000);

    expect(retry).toBe(first);
    expect(balance(state, 'acc-sav-01')).toBeCloseTo(before - 1_000, 2);
  });

  it('allows 3 attempts at the code, then expires it', () => {
    const { challengeId } = createTransferChallenge(state, draft, NOW);
    const attempt = (key: string) =>
      statusOf(() => submitTransfer(state, { challengeId, otp: '000000' }, key, NOW));

    expect(attempt('a')).toBe(400);
    expect(attempt('b')).toBe(400);
    expect(attempt('c')).toBe(410);
    expect(
      statusOf(() => submitTransfer(state, { challengeId, otp: DEMO_OTP }, 'd', NOW)),
    ).toBe(410);
  });

  it('rejects an expired code', () => {
    const { challengeId } = createTransferChallenge(state, draft, NOW);
    const later = NOW + 4 * 60_000;
    expect(
      statusOf(() => submitTransfer(state, { challengeId, otp: DEMO_OTP }, 'key-1', later)),
    ).toBe(410);
  });

  it('requires an idempotency key', () => {
    const { challengeId } = createTransferChallenge(state, draft, NOW);
    expect(
      statusOf(() => submitTransfer(state, { challengeId, otp: DEMO_OTP }, undefined, NOW)),
    ).toBe(400);
  });
});
