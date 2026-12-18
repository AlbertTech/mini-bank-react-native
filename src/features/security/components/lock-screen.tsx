import { useQuery } from '@tanstack/react-query';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { config } from '@/core/config';
import { profileQuery } from '@/features/auth/api/auth-api';
import { useSessionStore } from '@/features/auth/session-store';
import { PinInput } from '@/features/security/components/pin-input';
import { useLockStore } from '@/features/security/lock-store';
import { registerFailedAttempt } from '@/features/security/pin-rules';
import { pinStorage } from '@/features/security/pin-storage';
import { useSecurityStore } from '@/features/security/security-store';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { colors, spacing } from '@/shared/theme';

export function LockScreen() {
  const { data: user } = useQuery(profileQuery);
  const biometricsEnabled = useSecurityStore((state) => state.biometricsEnabled);
  const unlock = useLockStore((state) => state.unlock);
  const signOut = useSessionStore((state) => state.signOut);

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);

  function onUnlocked() {
    useSecurityStore.getState().setFailedAttempts(0);
    unlock();
  }

  async function unlockWithBiometrics() {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock Mini Bank',
      cancelLabel: 'Use PIN',
      disableDeviceFallback: true,
    });
    if (result.success) onUnlocked();
  }

  useEffect(() => {
    if (biometricsEnabled) void unlockWithBiometrics();
    // Offer biometrics once, when the lock screen appears.
  }, []);

  async function onChangePin(digits: string) {
    setPin(digits);
    setError(undefined);
    if (digits.length < config.pinLength) return;

    setChecking(true);
    const valid = await pinStorage.verify(digits);
    setChecking(false);
    if (valid) {
      onUnlocked();
      return;
    }

    const attempt = registerFailedAttempt(
      useSecurityStore.getState().failedAttempts,
      config.maxPinAttempts,
    );
    useSecurityStore.getState().setFailedAttempts(attempt.failedAttempts);
    setPin('');
    if (attempt.lockedOut) {
      await signOut('locked-out');
      return;
    }
    setError(
      `Incorrect PIN. ${attempt.attemptsLeft} attempt${attempt.attemptsLeft === 1 ? '' : 's'} left.`,
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <AppText variant="title">
          {user ? `Welcome back, ${user.firstName}` : 'Welcome back'}
        </AppText>
        <AppText variant="caption">Enter your 6-digit PIN to continue.</AppText>

        <PinInput
          value={pin}
          onChange={(digits) => void onChangePin(digits)}
          editable={!checking}
          accessibilityLabel="PIN"
        />
        {error ? (
          <AppText color={colors.danger} accessibilityRole="alert">
            {error}
          </AppText>
        ) : null}

        {biometricsEnabled ? (
          <Button
            title="Use fingerprint or face"
            variant="secondary"
            onPress={() => void unlockWithBiometrics()}
          />
        ) : null}
        <Button title="Log out" variant="secondary" onPress={() => void signOut()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { ...StyleSheet.absoluteFill, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg },
});
