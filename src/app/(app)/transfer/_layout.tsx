import { Stack } from 'expo-router';

import { colors } from '@/shared/theme';

export default function TransferLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primary,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="confirm" options={{ title: 'Review transfer' }} />
      <Stack.Screen name="otp" options={{ title: 'Verify' }} />
      <Stack.Screen
        name="receipt"
        options={{ title: 'Receipt', headerBackVisible: false, gestureEnabled: false }}
      />
    </Stack>
  );
}
