import { describe, expect, it } from '@jest/globals';

import { isInactive, shouldLockOnResume } from '@/features/security/session-timers';

const MINUTE = 60_000;

describe('isInactive', () => {
  it('is false before the timeout', () => {
    expect(isInactive(0, 4 * MINUTE, 5 * MINUTE)).toBe(false);
  });

  it('is true at and after the timeout', () => {
    expect(isInactive(0, 5 * MINUTE, 5 * MINUTE)).toBe(true);
    expect(isInactive(0, 9 * MINUTE, 5 * MINUTE)).toBe(true);
  });
});

describe('shouldLockOnResume', () => {
  it('does not lock if the app never went to the background', () => {
    expect(shouldLockOnResume(null, 10 * MINUTE, 30_000)).toBe(false);
  });

  it('does not lock after a quick switch away', () => {
    expect(shouldLockOnResume(0, 10_000, 30_000)).toBe(false);
  });

  it('locks after the grace period', () => {
    expect(shouldLockOnResume(0, 30_000, 30_000)).toBe(true);
  });
});
