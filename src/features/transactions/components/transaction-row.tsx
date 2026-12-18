import { StyleSheet, View } from 'react-native';

import type { Transaction } from '@/features/transactions/types';
import { formatSignedMoney, formatTime, HIDDEN_AMOUNT } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { colors, radius, spacing } from '@/shared/theme';

const categoryLabel: Record<Transaction['category'], string> = {
  income: 'Income',
  bills: 'Bills',
  transport: 'Transport',
  food: 'Food',
  groceries: 'Groceries',
  transfer: 'Transfer',
  shopping: 'Shopping',
  cash: 'Cash',
  entertainment: 'Entertainment',
  interest: 'Interest',
};

interface TransactionRowProps {
  transaction: Transaction;
  /** Full-width list row (true) or a row inside a card (false). */
  inset?: boolean;
  hideAmount?: boolean;
}

export function TransactionRow({ transaction, inset = true, hideAmount = false }: TransactionRowProps) {
  const isCredit = transaction.direction === 'credit';

  return (
    <View style={[styles.row, inset && styles.inset]}>
      <View style={styles.info}>
        <AppText variant="label" numberOfLines={1}>
          {transaction.description}
        </AppText>
        <View style={styles.meta}>
          <AppText variant="caption">
            {categoryLabel[transaction.category]} · {formatTime(new Date(transaction.postedAt))}
          </AppText>
          {transaction.status === 'pending' ? (
            <View style={styles.pending}>
              <AppText variant="caption" color={colors.warning}>
                Pending
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
      <AppText variant="label" color={isCredit ? colors.success : colors.text}>
        {hideAmount ? HIDDEN_AMOUNT : formatSignedMoney(transaction.amount, transaction.direction)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  inset: { paddingHorizontal: spacing.xl, backgroundColor: colors.surface },
  info: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pending: {
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.warningSurface,
  },
});
