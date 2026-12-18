import { describe, expect, it } from '@jest/globals';
import { formatSignedMoney, greetingFor, maskAccountNumber } from '@/shared/format';

describe('maskAccountNumber', () => {
  it('shows only the last 4 digits', () => {
    expect(maskAccountNumber('001234567821')).toBe('•••• 7821');
  });

  it('ignores spaces and dashes', () => {
    expect(maskAccountNumber('0012-3456-7821')).toBe('•••• 7821');
  });

  it('leaves very short numbers as they are', () => {
    expect(maskAccountNumber('1234')).toBe('1234');
  });
});

describe('greetingFor', () => {
  it.each([
    [8, 'Good morning'],
    [14, 'Good afternoon'],
    [20, 'Good evening'],
  ])('at %i:00 says %s', (hour, expected) => {
    expect(greetingFor(new Date(2026, 0, 1, hour))).toBe(expected);
  });
});

describe('formatSignedMoney', () => {
  it('prefixes money in with + and money out with −', () => {
    expect(formatSignedMoney(1250, 'credit').startsWith('+')).toBe(true);
    expect(formatSignedMoney(500, 'debit').startsWith('−')).toBe(true);
    expect(formatSignedMoney(500, 'debit')).toContain('500.00');
  });
});
