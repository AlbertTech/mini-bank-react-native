import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Settings only. The PIN itself lives in secure storage (pin-storage.ts). */
interface SecurityState {
  pinEnabled: boolean;
  biometricsEnabled: boolean;
  failedAttempts: number;
  setPinEnabled: (enabled: boolean) => void;
  setBiometricsEnabled: (enabled: boolean) => void;
  setFailedAttempts: (count: number) => void;
}

export const useSecurityStore = create<SecurityState>()(
  persist(
    (set) => ({
      pinEnabled: false,
      biometricsEnabled: false,
      failedAttempts: 0,
      setPinEnabled: (pinEnabled) => set({ pinEnabled }),
      setBiometricsEnabled: (biometricsEnabled) => set({ biometricsEnabled }),
      setFailedAttempts: (failedAttempts) => set({ failedAttempts }),
    }),
    { name: 'mb.security', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
