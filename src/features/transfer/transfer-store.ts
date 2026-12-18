import { create } from 'zustand';

import type { OtpChallenge, TransferDraft, TransferReceipt } from '@/features/transfer/types';

/**
 * Holds one transfer across the form, review, OTP and receipt screens.
 * Kept in memory only: a half-finished money transfer is never saved to disk.
 */
interface TransferState {
  draft: TransferDraft | null;
  /** One key per transfer, reused for every retry of that same transfer. */
  idempotencyKey: string | null;
  challenge: OtpChallenge | null;
  receipt: TransferReceipt | null;
  setDraft: (draft: TransferDraft) => void;
  setChallenge: (challenge: OtpChallenge, idempotencyKey: string) => void;
  setReceipt: (receipt: TransferReceipt) => void;
  reset: () => void;
}

const empty = { draft: null, idempotencyKey: null, challenge: null, receipt: null };

export const useTransferStore = create<TransferState>()((set) => ({
  ...empty,
  setDraft: (draft) => set({ ...empty, draft }),
  setChallenge: (challenge, idempotencyKey) => set({ challenge, idempotencyKey }),
  setReceipt: (receipt) => set({ receipt, challenge: null }),
  reset: () => set(empty),
}));
