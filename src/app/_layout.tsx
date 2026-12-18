import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { setupInterceptors } from '@/core/api/setup-interceptors';
import { queryClient } from '@/core/query-client';
import { useSessionStore } from '@/features/auth/session-store';
import { preloadDashboard } from '@/features/dashboard/preload-dashboard';

// Keep the native splash screen up until the app is ready to show data.
void SplashScreen.preventAutoHideAsync();
setupInterceptors();

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      try {
        const hasSession = await useSessionStore.getState().restore();
        // A returning user lands on a dashboard that is already loaded.
        if (hasSession) await preloadDashboard(queryClient);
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
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
