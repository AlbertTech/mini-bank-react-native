import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/shared/ui/app-text';
import { colors, spacing } from '@/shared/theme';

export default function ActivityScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <AppText variant="title">Activity</AppText>
      <AppText variant="caption">Coming soon.</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, padding: spacing.xl, gap: spacing.sm },
});
