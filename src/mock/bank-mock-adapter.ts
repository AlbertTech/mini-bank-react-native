import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import type { TransactionDirection } from '@/features/transactions/types';
import type { TransferDraft } from '@/features/transfer/types';
import {
  createBankState,
  createTransferChallenge,
  MockApiError,
  submitTransfer,
} from '@/mock/bank-service';
import { filterTransactions } from '@/mock/filter-transactions';
import { mockCards, mockPromos } from '@/mock/mock-db';
import { paginate } from '@/mock/paginate';

/** Promos fail sometimes, to show the dashboard opening without them. */
const PROMO_FAILURE_RATE = 0.25;

const bank = createBankState();

const randomLatency = () => 400 + Math.random() * 700;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function respond<T>(
  requestConfig: InternalAxiosRequestConfig,
  status: number,
  data: T,
): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: String(status),
    headers: {},
    config: requestConfig,
  };
}

function fail(
  requestConfig: InternalAxiosRequestConfig,
  status: number,
  message: string,
): never {
  throw new AxiosError(
    message,
    status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
    requestConfig,
    undefined,
    respond(requestConfig, status, { message }),
  );
}

/** Reads the `exp` claim of the JWT. A real server would verify the signature. */
function isTokenExpired(authorization: unknown): boolean {
  if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) {
    return true;
  }
  try {
    const payload = authorization.slice(7).split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const { exp } = JSON.parse(atob(padded)) as { exp?: number };
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

const asString = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

function body<T>(requestConfig: InternalAxiosRequestConfig): T {
  const raw: unknown = requestConfig.data;
  return (typeof raw === 'string' ? JSON.parse(raw) : (raw ?? {})) as T;
}

type Handler = (requestConfig: InternalAxiosRequestConfig) => AxiosResponse;

function transactionsHandler(requestConfig: InternalAxiosRequestConfig) {
  const params = (requestConfig.params ?? {}) as Record<string, unknown>;
  const filtered = filterTransactions(bank.transactions, {
    accountId: asString(params.accountId),
    direction: asString(params.direction) as TransactionDirection | undefined,
    search: asString(params.search),
  });
  const limit = Number(params.limit) || 20;
  return respond(requestConfig, 200, paginate(filtered, asString(params.cursor), limit));
}

const routes: Record<string, Handler> = {
  'GET /accounts': (c) => respond(c, 200, bank.accounts),
  'GET /cards': (c) => respond(c, 200, mockCards),
  'GET /payees': (c) => respond(c, 200, bank.payees),
  'GET /transactions': transactionsHandler,
  'GET /promos': (c) =>
    Math.random() < PROMO_FAILURE_RATE
      ? fail(c, 503, 'Promos service unavailable')
      : respond(c, 200, mockPromos),
  'POST /transfers/otp': (c) =>
    respond(c, 200, createTransferChallenge(bank, body<TransferDraft>(c))),
  'POST /transfers': (c) =>
    respond(
      c,
      201,
      submitTransfer(
        bank,
        body<{ challengeId: string; otp: string }>(c),
        asString(c.headers.get('Idempotency-Key')),
      ),
    ),
};

export const bankMockAdapter: AxiosAdapter = async (requestConfig) => {
  await wait(randomLatency());

  if (isTokenExpired(requestConfig.headers.Authorization)) {
    fail(requestConfig, 401, 'Access token expired');
  }

  const path = (requestConfig.url ?? '').split('?')[0];
  const handler = routes[`${(requestConfig.method ?? 'get').toUpperCase()} ${path}`];
  if (!handler) fail(requestConfig, 404, `No mock route for ${path}`);

  try {
    return handler(requestConfig);
  } catch (error) {
    if (error instanceof MockApiError) fail(requestConfig, error.status, error.message);
    throw error;
  }
};
