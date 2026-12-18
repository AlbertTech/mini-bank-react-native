import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { setupInterceptors } from '@/core/api/setup-interceptors';
import { queryClient } from '@/core/query-client';
import { useSessionStore } from '@/features/auth/session-store';
import { preloadDashboard } from '@/features/dashboard/preload-dashboard';
import { usePreferencesStore } from '@/features/preferences/preferences-store';
import { useLockStore } from '@/features/security/lock-store';
import { useSecurityStore } from '@/features/security/security-store';
import { colors } from '@/shared/theme';

// Keep the native splash screen up until the app is ready to show data.
void SplashScreen.preventAutoHideAsync();
setupInterceptors();

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      try {
        await Promise.all([
          useSecurityStore.persist.rehydrate(),
          usePreferencesStore.persist.rehydrate(),
        ]);
        const hasSession = await useSessionStore.getState().restore();
        if (hasSession) {
          // A returning user with a PIN sees the lock screen first, while
          // the dashboard data loads behind it.
          if (useSecurityStore.getState().pinEnabled) useLockStore.getState().lock();
          await preloadDashboard(queryClient);
        }
      } finally {
        setReady(true);
        await SplashScreen.hideAsync();
      }
    }
    void bootstrap();
  }, []);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="set-pin"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Set up PIN',
            headerTintColor: colors.primary,
          }}
        />
      </Stack>
    </QueryClientProvider>
  );
}
