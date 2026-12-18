import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const PIN_KEY = 'mb.pin';

const hash = (pin: string, salt: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

/**
 * Stores a salted hash of the PIN in secure storage, never the PIN itself.
 * A production app would verify the PIN on the server (or with a
 * hardware-backed key), since a 6-digit PIN is easy to brute-force offline.
 */
export const pinStorage = {
  async set(pin: string): Promise<void> {
    const salt = Crypto.randomUUID();
    await SecureStore.setItemAsync(PIN_KEY, `${salt}:${await hash(pin, salt)}`);
  },

  async verify(pin: string): Promise<boolean> {
    const stored = await SecureStore.getItemAsync(PIN_KEY);
    if (!stored) return false;
    const [salt, expected] = stored.split(':');
    return (await hash(pin, salt)) === expected;
  },

  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(PIN_KEY);
  },
};
