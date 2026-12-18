import { create } from 'zustand';

import { queryClient } from '@/core/query-client';
import { tokenStorage } from '@/core/storage/token-storage';
import { useLockStore } from '@/features/security/lock-store';
import { useSecurityStore } from '@/features/security/security-store';
import { useTransferStore } from '@/features/transfer/transfer-store';

type SessionStatus = 'unknown' | 'signedOut' | 'signedIn';

export type SignOutReason = 'user' | 'expired' | 'timeout' | 'locked-out';

interface SessionState {
  status: SessionStatus;
  lastSignOutReason: SignOutReason | null;
  /** Reads stored tokens at app start. Returns true if a session exists. */
  restore: () => Promise<boolean>;
  signIn: () => void;
  /** Clears tokens, cached data and any transfer in progress. */
  signOut: (reason?: SignOutReason) => Promise<void>;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: 'unknown',
  lastSignOutReason: null,

  restore: async () => {
    const tokens = await tokenStorage.load();
    set({ status: tokens ? 'signedIn' : 'signedOut' });
    return tokens !== null;
  },

  signIn: () => {
    useSecurityStore.getState().setFailedAttempts(0);
    set({ status: 'signedIn', lastSignOutReason: null });
  },

  signOut: async (reason = 'user') => {
    await tokenStorage.clear();
    queryClient.clear();
    useTransferStore.getState().reset();
    useLockStore.getState().unlock();
    set({ status: 'signedOut', lastSignOutReason: reason });
  },
}));
