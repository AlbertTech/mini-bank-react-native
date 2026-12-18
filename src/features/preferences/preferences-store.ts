import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PreferencesState {
  hideBalances: boolean;
  toggleHideBalances: () => void;
}

/** Non-sensitive UI choices, kept across app restarts. */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      hideBalances: false,
      toggleHideBalances: () => set((state) => ({ hideBalances: !state.hideBalances })),
    }),
    { name: 'mb.preferences', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
