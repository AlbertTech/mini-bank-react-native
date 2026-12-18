import { queryOptions } from '@tanstack/react-query';

import { rethrowAsAppError } from '@/core/api/app-error';
import { bankClient } from '@/core/api/http-client';
import type {
  OtpChallenge,
  Payee,
  TransferDraft,
  TransferReceipt,
} from '@/features/transfer/types';

export const transferApi = {
  getPayees: () =>
    bankClient.get<Payee[]>('/payees').then((r) => r.data, rethrowAsAppError),

  requestOtp: (draft: TransferDraft) =>
    bankClient
      .post<OtpChallenge>('/transfers/otp', draft)
      .then((r) => r.data, rethrowAsAppError),

  /**
   * The Idempotency-Key header makes this safe to retry: if the first
   * attempt reached the server but the response was lost, the retry gets
   * the same receipt back instead of sending the money twice.
   */
  submit: (input: { challengeId: string; otp: string }, idempotencyKey: string) =>
    bankClient
      .post<TransferReceipt>('/transfers', input, {
        headers: { 'Idempotency-Key': idempotencyKey },
      })
      .then((r) => r.data, rethrowAsAppError),
};

export const payeesQuery = queryOptions({
  queryKey: ['payees'],
  queryFn: transferApi.getPayees,
});
