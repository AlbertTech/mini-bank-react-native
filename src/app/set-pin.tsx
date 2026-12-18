import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { config } from '@/core/config';
import { useSessionStore } from '@/features/auth/session-store';
import { PinInput } from '@/features/security/components/pin-input';
import { isWeakPin } from '@/features/security/pin-rules';
import { pinStorage } from '@/features/security/pin-storage';
import { useSecurityStore } from '@/features/security/security-store';
import { AppText } from '@/shared/ui/app-text';
import { colors, spacing } from '@/shared/theme';

export default function SetPinScreen() {
  const status = useSessionStore((state) => state.status);
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  if (status !== 'signedIn') return <Redirect href="/login" />;

  async function onChange(digits: string) {
    setPin(digits);
    setError(undefined);
    if (digits.length < config.pinLength) return;

    if (step === 'enter') {
      if (isWeakPin(digits)) {
        setError('That PIN is too easy to guess. Avoid repeated or sequential digits.');
        setPin('');
        return;
      }
      setFirstPin(digits);
      setPin('');
      setStep('confirm');
      return;
    }

    if (digits !== firstPin) {
      setError("The PINs don't match. Please start again.");
      setFirstPin('');
      setPin('');
      setStep('enter');
      return;
    }

    setSaving(true);
    await pinStorage.set(digits);
    const security = useSecurityStore.getState();
    security.setPinEnabled(true);
    security.setFailedAttempts(0);
    setSaving(false);
    router.back();
  }

  return (
    <View style={styles.screen}>
      <AppText variant="heading">
        {step === 'enter' ? 'Choose a 6-digit PIN' : 'Enter the same PIN again'}
      </AppText>
      <AppText variant="caption">
        You'll use it to unlock the app when you come back to it.
      </AppText>
      <PinInput
        key={step}
        value={pin}
        onChange={(digits) => void onChange(digits)}
        editable={!saving}
        accessibilityLabel={step === 'enter' ? 'New PIN' : 'Confirm PIN'}
      />
      {error ? (
        <AppText color={colors.danger} accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, gap: spacing.lg, backgroundColor: colors.background },
});
