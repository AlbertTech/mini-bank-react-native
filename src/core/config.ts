export const config = {
  /** Real auth API (DummyJSON): login, refresh and profile. */
  authBaseUrl: 'https://dummyjson.com',
  /** Bank endpoints are served by the in-app mock adapter (src/mock). */
  bankBaseUrl: 'https://api.minibank.mock',
  /** Short-lived access tokens, so the refresh flow actually runs in a demo. */
  accessTokenMinutes: 2,
  requestTimeoutMs: 15_000,
  /** Log out after this long without any touch. */
  sessionTimeoutMs: 5 * 60_000,
  /** Ask for the PIN again if the app was in the background this long. */
  lockGraceMs: 30_000,
  pinLength: 6,
  maxPinAttempts: 5,
} as const;
