import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SummaryRow } from '@/features/transfer/components/summary-row';
import { useTransferStore } from '@/features/transfer/transfer-store';
import { formatMoney, maskAccountNumber } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { colors, spacing } from '@/shared/theme';

export default function ReceiptScreen() {
  const receipt = useTransferStore((state) => state.receipt);
  const reset = useTransferStore((state) => state.reset);

  if (!receipt) return <Redirect href="/transfer" />;

  function done() {
    reset();
    router.dismissAll();
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.badge}>
        <AppText variant="title" color={colors.onPrimary}>
          ✓
        </AppText>
      </View>
      <AppText variant="heading" style={styles.center}>
        Transfer successful
      </AppText>
      <AppText variant="title" style={[styles.center, styles.amount]}>
        {formatMoney(receipt.amount)}
      </AppText>

      <Card>
        <SummaryRow label="Reference no." value={receipt.referenceNumber} />
        <SummaryRow
          label="Date"
          value={new Date(receipt.createdAt).toLocaleString('en-PH', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        />
        <SummaryRow
          label="From"
          value={receipt.fromAccountName}
          detail={maskAccountNumber(receipt.fromAccountNumber)}
        />
        <SummaryRow
          label="To"
          value={receipt.payeeName}
          detail={`${receipt.payeeBank} ${maskAccountNumber(receipt.payeeAccountNumber)}`}
        />
        <SummaryRow label="Fee" value={formatMoney(receipt.fee)} />
        {receipt.note ? <SummaryRow label="Note" value={receipt.note} /> : null}
      </Card>

      <Button title="Done" onPress={done} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, gap: spacing.lg },
  badge: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  amount: { fontSize: 32 },
});
