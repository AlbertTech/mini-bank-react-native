import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { profileQuery } from '@/features/auth/api/auth-api';
import { useSessionStore } from '@/features/auth/session-store';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { colors, spacing } from '@/shared/theme';

export default function ProfileScreen() {
  const { data: user } = useQuery(profileQuery);
  const signOut = useSessionStore((state) => state.signOut);

  return (
    <SafeAreaView style={styles.safe}>
      <Card style={styles.card}>
        {user?.image ? <Image source={user.image} style={styles.avatar} /> : null}
        <View style={styles.info}>
          <AppText variant="heading">
            {user ? `${user.firstName} ${user.lastName}` : ' '}
          </AppText>
          <AppText variant="caption">{user?.email}</AppText>
          <AppText variant="caption">@{user?.username}</AppText>
        </View>
      </Card>
      <Button title="Log out" variant="secondary" onPress={() => void signOut()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, padding: spacing.xl, gap: spacing.lg },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.border },
  info: { gap: 2, flex: 1 },
});
