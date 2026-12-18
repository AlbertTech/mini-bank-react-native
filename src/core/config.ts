export const config = {
  /** Real auth API (DummyJSON): login, refresh and profile. */
  authBaseUrl: 'https://dummyjson.com',
  /** Bank endpoints are served by the in-app mock adapter (src/mock). */
  bankBaseUrl: 'https://api.minibank.mock',
  /** Short-lived access tokens, so the refresh flow actually runs in a demo. */
  accessTokenMinutes: 2,
  requestTimeoutMs: 15_000,
} as const;
