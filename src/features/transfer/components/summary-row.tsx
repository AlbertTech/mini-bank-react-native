import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { spacing } from '@/shared/theme';

export function SummaryRow({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption">{label}</AppText>
      <View style={styles.value}>
        <AppText variant="label" style={styles.right}>
          {value}
        </AppText>
        {detail ? (
          <AppText variant="caption" style={styles.right}>
            {detail}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  value: { flexShrink: 1 },
  right: { textAlign: 'right' },
});
