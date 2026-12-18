import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { config } from '@/core/config';
import { profileQuery } from '@/features/auth/api/auth-api';
import { useSessionStore } from '@/features/auth/session-store';
import { pinStorage } from '@/features/security/pin-storage';
import { useSecurityStore } from '@/features/security/security-store';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { colors, spacing } from '@/shared/theme';

function SettingRow({
  title,
  detail,
  value,
  onValueChange,
  disabled,
}: {
  title: string;
  detail: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.setting}>
      <View style={styles.settingText}>
        <AppText variant="label">{title}</AppText>
        <AppText variant="caption">{detail}</AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ true: colors.primary }}
        accessibilityLabel={title}
      />
    </View>
  );
}

export default function ProfileScreen() {
  const { data: user } = useQuery(profileQuery);
  const signOut = useSessionStore((state) => state.signOut);
  const pinEnabled = useSecurityStore((state) => state.pinEnabled);
  const biometricsEnabled = useSecurityStore((state) => state.biometricsEnabled);
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);

  useEffect(() => {
    void Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]).then(([hasHardware, isEnrolled]) => setBiometricsAvailable(hasHardware && isEnrolled));
  }, []);

  async function onTogglePin(enabled: boolean) {
    if (enabled) {
      router.push('/set-pin');
      return;
    }
    await pinStorage.clear();
    const security = useSecurityStore.getState();
    security.setPinEnabled(false);
    security.setBiometricsEnabled(false);
  }

  async function onToggleBiometrics(enabled: boolean) {
    if (!enabled) {
      useSecurityStore.getState().setBiometricsEnabled(false);
      return;
    }
    // Confirm it's really the owner before turning it on.
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirm to turn on biometric unlock',
    });
    if (result.success) useSecurityStore.getState().setBiometricsEnabled(true);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.userCard}>
          {user?.image ? <Image source={user.image} style={styles.avatar} /> : null}
          <View style={styles.info}>
            <AppText variant="heading">
              {user ? `${user.firstName} ${user.lastName}` : ' '}
            </AppText>
            <AppText variant="caption">{user?.email}</AppText>
            <AppText variant="caption">@{user?.username}</AppText>
          </View>
        </Card>

        <Card>
          <AppText variant="heading">Security</AppText>
          <SettingRow
            title="App lock with PIN"
            detail="Ask for your PIN when you come back to the app."
            value={pinEnabled}
            onValueChange={(value) => void onTogglePin(value)}
          />
          <SettingRow
            title="Biometric unlock"
            detail={
              biometricsAvailable
                ? 'Use your fingerprint or face instead of the PIN.'
                : 'Set up a fingerprint or face on this device to use this.'
            }
            value={biometricsEnabled}
            onValueChange={(value) => void onToggleBiometrics(value)}
            disabled={!pinEnabled || !biometricsAvailable}
          />
          <AppText variant="caption" style={styles.note}>
            For your security, you're logged out after {config.sessionTimeoutMs / 60_000} minutes
            without activity, and screenshots are blocked.
          </AppText>
        </Card>

        <Button title="Log out" variant="secondary" onPress={() => void signOut()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.border },
  info: { gap: 2, flex: 1 },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  settingText: { flex: 1, gap: 2 },
  note: { paddingTop: spacing.md },
});
