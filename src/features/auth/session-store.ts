import { create } from 'zustand';

import { queryClient } from '@/core/query-client';
import { tokenStorage } from '@/core/storage/token-storage';

type SessionStatus = 'unknown' | 'signedOut' | 'signedIn';

interface SessionState {
  status: SessionStatus;
  /** Reads stored tokens at app start. Returns true if a session exists. */
  restore: () => Promise<boolean>;
  signIn: () => void;
  /** Clears tokens and every cached response, so no data outlives the session. */
  signOut: () => Promise<void>;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: 'unknown',

  restore: async () => {
    const tokens = await tokenStorage.load();
    set({ status: tokens ? 'signedIn' : 'signedOut' });
    return tokens !== null;
  },

  signIn: () => set({ status: 'signedIn' }),

  signOut: async () => {
    await tokenStorage.clear();
    queryClient.clear();
    set({ status: 'signedOut' });
  },
}));
