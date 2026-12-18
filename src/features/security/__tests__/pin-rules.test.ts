import { describe, expect, it } from '@jest/globals';

import { isValidPinFormat, isWeakPin, registerFailedAttempt } from '@/features/security/pin-rules';

describe('isValidPinFormat', () => {
  it('accepts exactly 6 digits', () => {
    expect(isValidPinFormat('482915', 6)).toBe(true);
    expect(isValidPinFormat('48291', 6)).toBe(false);
    expect(isValidPinFormat('48291a', 6)).toBe(false);
  });
});

describe('isWeakPin', () => {
  it.each(['111111', '000000', '123456', '654321', '345678'])('flags %s as weak', (pin) => {
    expect(isWeakPin(pin)).toBe(true);
  });

  it.each(['482915', '102938', '112233'])('accepts %s', (pin) => {
    expect(isWeakPin(pin)).toBe(false);
  });
});

describe('registerFailedAttempt', () => {
  it('counts down the attempts left', () => {
    expect(registerFailedAttempt(0, 5)).toEqual({
      failedAttempts: 1,
      attemptsLeft: 4,
      lockedOut: false,
    });
  });

  it('locks out on the last attempt', () => {
    expect(registerFailedAttempt(4, 5)).toEqual({
      failedAttempts: 5,
      attemptsLeft: 0,
      lockedOut: true,
    });
  });
});
