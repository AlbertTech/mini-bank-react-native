import { StyleSheet, View } from 'react-native';

import type { Account } from '@/features/accounts/types';
import { formatMoney, HIDDEN_AMOUNT, maskAccountNumber } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { colors, spacing } from '@/shared/theme';

export function AccountRow({ account, hidden }: { account: Account; hidden: boolean }) {
  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <AppText variant="label">{account.name}</AppText>
        <AppText variant="caption">{maskAccountNumber(account.accountNumber)}</AppText>
      </View>
      <AppText variant="label">
        {hidden ? HIDDEN_AMOUNT : formatMoney(account.availableBalance)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  info: { gap: 2 },
});
