import { describe, expect, it } from '@jest/globals';

import { transferSchema } from '@/features/transfer/transfer-schema';

const valid = { fromAccountId: 'acc-1', payeeId: 'payee-1', amount: '1500.50', note: '' };

const amountError = (amount: string) => {
  const result = transferSchema.safeParse({ ...valid, amount });
  return result.success ? undefined : result.error.issues[0]?.message;
};

describe('transferSchema', () => {
  it('accepts a valid transfer', () => {
    expect(transferSchema.safeParse(valid).success).toBe(true);
  });

  it('requires an account and a recipient', () => {
    const result = transferSchema.safeParse({ ...valid, fromAccountId: '', payeeId: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((i) => i.path[0])).toEqual(['fromAccountId', 'payeeId']);
    }
  });

  it.each(['abc', '12.345', '-5', '1,000', ''])('rejects the amount "%s"', (amount) => {
    expect(amountError(amount)).toBeDefined();
  });

  it('rejects zero', () => {
    expect(amountError('0')).toBe('Amount must be more than ₱0');
  });

  it('enforces the per-transfer limit', () => {
    expect(amountError('50000')).toBeUndefined();
    expect(amountError('50000.01')).toBe('The maximum per transfer is ₱50,000');
  });

  it('limits the note length', () => {
    const result = transferSchema.safeParse({ ...valid, note: 'x'.repeat(61) });
    expect(result.success).toBe(false);
  });
});
