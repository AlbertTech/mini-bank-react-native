import * as SecureStore from 'expo-secure-store';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

const ACCESS_KEY = 'mb.accessToken';
const REFRESH_KEY = 'mb.refreshToken';

/**
 * Tokens live in the Keychain (iOS) / Keystore (Android) via SecureStore,
 * never in AsyncStorage. A memory copy avoids a native read per request.
 */
let memory: TokenPair | null = null;

export const tokenStorage = {
  async load(): Promise<TokenPair | null> {
    if (memory) return memory;
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_KEY),
      SecureStore.getItemAsync(REFRESH_KEY),
    ]);
    memory = accessToken && refreshToken ? { accessToken, refreshToken } : null;
    return memory;
  },

  async save(tokens: TokenPair): Promise<void> {
    memory = tokens;
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken),
    ]);
  },

  async clear(): Promise<void> {
    memory = null;
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_KEY),
      SecureStore.deleteItemAsync(REFRESH_KEY),
    ]);
  },

  getAccessToken: async (): Promise<string | null> =>
    (await tokenStorage.load())?.accessToken ?? null,
};
