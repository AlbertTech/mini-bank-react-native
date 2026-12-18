export function isValidPinFormat(pin: string, length: number): boolean {
  return new RegExp(`^\\d{${length}}$`).test(pin);
}

/** Rejects PINs like 111111, 123456 and 654321. */
export function isWeakPin(pin: string): boolean {
  if (/^(\d)\1+$/.test(pin)) return true;
  const digits = pin.split('').map(Number);
  const steps = digits.slice(1).map((digit, i) => digit - digits[i]);
  return steps.every((step) => step === 1) || steps.every((step) => step === -1);
}

export function registerFailedAttempt(failedAttempts: number, maxAttempts: number) {
  const next = failedAttempts + 1;
  return {
    failedAttempts: next,
    attemptsLeft: Math.max(maxAttempts - next, 0),
    lockedOut: next >= maxAttempts,
  };
}
