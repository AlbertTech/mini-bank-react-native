import axios from 'axios';

import { config } from '@/core/config';
import { bankMockAdapter } from '@/mock/bank-mock-adapter';

/** Login and refresh only. No auth interceptor, so refresh can never loop. */
export const publicAuthClient = axios.create({
  baseURL: config.authBaseUrl,
  timeout: config.requestTimeoutMs,
});

/** Authenticated calls to the auth API (profile). */
export const authClient = axios.create({
  baseURL: config.authBaseUrl,
  timeout: config.requestTimeoutMs,
});

/**
 * Bank endpoints. The adapter is the only thing that knows it's a mock:
 * pointing baseURL at a real backend and removing the adapter is the
 * whole switch.
 */
export const bankClient = axios.create({
  baseURL: config.bankBaseUrl,
  timeout: config.requestTimeoutMs,
  adapter: bankMockAdapter,
});
