import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSessionStore } from '@/features/auth/session-store';
import { LockScreen } from '@/features/security/components/lock-screen';
import { PrivacyCover } from '@/features/security/components/privacy-cover';
import { useLockStore } from '@/features/security/lock-store';
import { useSessionGuard } from '@/features/security/use-session-guard';
import { TabIcon } from '@/shared/ui/tab-icon';
import { colors } from '@/shared/theme';

export default function AppLayout() {
  const status = useSessionStore((state) => state.status);
  const locked = useLockStore((state) => state.locked);
  const { markActivity, obscured } = useSessionGuard();

  useEffect(() => {
    // Release builds block screenshots and screen recording while signed in
    // (Android also blanks the app in the recent-apps view). Debug builds
    // allow them, so screens can be captured for docs and bug reports.
    if (__DEV__) return;
    const key = 'signed-in';
    ScreenCapture.preventScreenCaptureAsync(key).catch(() => {});
    return () => {
      ScreenCapture.allowScreenCaptureAsync(key).catch(() => {});
    };
  }, []);

  useEffect(() => {
    // iOS: blur the app switcher snapshot.
    ScreenCapture.enableAppSwitcherProtectionAsync().catch(() => {});
    return () => {
      ScreenCapture.disableAppSwitcherProtectionAsync().catch(() => {});
    };
  }, []);

  if (status !== 'signedIn') return <Redirect href="/login" />;

  return (
    <View style={styles.root} onTouchStart={markActivity}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <TabIcon glyph="⌂" color={color} />,
          }}
        />
        <Tabs.Screen
          name="transactions"
          options={{
            title: 'Activity',
            tabBarIcon: ({ color }) => <TabIcon glyph="≡" color={color} />,
          }}
        />
        <Tabs.Screen
          name="transfer"
          options={{
            title: 'Transfer',
            tabBarIcon: ({ color }) => <TabIcon glyph="⇄" color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => <TabIcon glyph="◉" color={color} />,
          }}
        />
      </Tabs>
      {locked ? <LockScreen /> : null}
      {obscured && !locked ? <PrivacyCover /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
