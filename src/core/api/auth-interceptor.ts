import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

export interface AuthInterceptorDeps {
  getAccessToken: () => Promise<string | null>;
  /** Gets and stores a new access token, and returns it. */
  refreshAccessToken: () => Promise<string>;
  /** Called when the refresh itself fails: the user must log in again. */
  onSessionExpired: () => void;
}

/**
 * Adds the bearer token to every request and handles expired tokens:
 *
 * 1. A request gets 401.
 * 2. One refresh call starts. Any other request that gets 401 meanwhile
 *    waits on that same refresh instead of starting its own.
 * 3. Every waiting request is retried once with the new token.
 * 4. If the refresh fails, the session ends.
 */
export function attachAuthInterceptor(
  client: AxiosInstance,
  deps: AuthInterceptorDeps,
): void {
  let refreshInFlight: Promise<string> | null = null;

  client.interceptors.request.use(async (requestConfig) => {
    const token = await deps.getAccessToken();
    if (token) requestConfig.headers.set('Authorization', `Bearer ${token}`);
    return requestConfig;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as RetriableConfig | undefined;
      const isExpired = error.response?.status === 401;

      // Retry only once, so a token that is still rejected can't loop.
      if (!isExpired || !original || original._retried) throw error;
      original._retried = true;

      try {
        refreshInFlight ??= deps.refreshAccessToken().finally(() => {
          refreshInFlight = null;
        });
        const token = await refreshInFlight;
        original.headers.set('Authorization', `Bearer ${token}`);
        return client.request(original);
      } catch (refreshError) {
        deps.onSessionExpired();
        throw refreshError;
      }
    },
  );
}
