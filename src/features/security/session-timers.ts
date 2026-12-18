export function isInactive(lastActivityAt: number, now: number, timeoutMs: number): boolean {
  return now - lastActivityAt >= timeoutMs;
}

export function shouldLockOnResume(
  backgroundedAt: number | null,
  now: number,
  graceMs: number,
): boolean {
  return backgroundedAt !== null && now - backgroundedAt >= graceMs;
}
