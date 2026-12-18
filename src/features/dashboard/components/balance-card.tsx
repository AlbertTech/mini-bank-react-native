import { Pressable, StyleSheet, View } from 'react-native';

import { formatMoney, HIDDEN_AMOUNT } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { colors, radius, spacing } from '@/shared/theme';

interface BalanceCardProps {
  total: number;
  hidden: boolean;
  onToggleHidden: () => void;
}

export function BalanceCard({ total, hidden, onToggleHidden }: BalanceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <AppText variant="caption" color={colors.onPrimaryMuted}>
          Total available balance
        </AppText>
        <Pressable
          onPress={onToggleHidden}
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Show balances' : 'Hide balances'}
          hitSlop={12}>
          <AppText variant="label" color={colors.onPrimary}>
            {hidden ? 'Show' : 'Hide'}
          </AppText>
        </Pressable>
      </View>
      <AppText variant="title" color={colors.onPrimary} style={styles.amount}>
        {hidden ? HIDDEN_AMOUNT : formatMoney(total)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  amount: { fontSize: 30 },
});
