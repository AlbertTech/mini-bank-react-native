import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { colors, spacing } from '@/shared/theme';

export function DayHeader({ label }: { label: string }) {
  return (
    <View style={styles.header}>
      <AppText variant="caption" style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    backgroundColor: colors.background,
  },
  text: { fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
});
