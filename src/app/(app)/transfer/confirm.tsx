import { useMutation, useQuery } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { accountsQuery } from '@/features/accounts/api/accounts-api';
import { payeesQuery, transferApi } from '@/features/transfer/api/transfer-api';
import { SummaryRow } from '@/features/transfer/components/summary-row';
import { useTransferStore } from '@/features/transfer/transfer-store';
import { formatMoney, maskAccountNumber } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { colors, spacing } from '@/shared/theme';

export default function ConfirmTransferScreen() {
  const draft = useTransferStore((state) => state.draft);
  const idempotencyKey = useTransferStore((state) => state.idempotencyKey);
  const setChallenge = useTransferStore((state) => state.setChallenge);
  const accounts = useQuery(accountsQuery);
  const payees = useQuery(payeesQuery);

  const requestOtp = useMutation({
    mutationFn: () => {
      if (!draft) throw new Error('No transfer to confirm');
      return transferApi.requestOtp(draft);
    },
    onSuccess: (challenge) => {
      // The key is created once per transfer and reused for every retry.
      setChallenge(challenge, idempotencyKey ?? Crypto.randomUUID());
      router.push('/transfer/otp');
    },
  });

  if (!draft) return <Redirect href="/transfer" />;

  const account = accounts.data?.find((a) => a.id === draft.fromAccountId);
  const payee = payees.data?.find((p) => p.id === draft.payeeId);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <AppText variant="caption">You're sending</AppText>
      <AppText variant="title" style={styles.amount}>
        {formatMoney(draft.amount)}
      </AppText>

      <Card>
        <SummaryRow
          label="From"
          value={account?.name ?? '—'}
          detail={account ? maskAccountNumber(account.accountNumber) : undefined}
        />
        <SummaryRow
          label="To"
          value={payee?.name ?? '—'}
          detail={payee ? `${payee.bankName} ${maskAccountNumber(payee.accountNumber)}` : undefined}
        />
        <SummaryRow label="Fee" value={formatMoney(0)} />
        {draft.note ? <SummaryRow label="Note" value={draft.note} /> : null}
      </Card>

      {requestOtp.error ? (
        <AppText color={colors.danger} accessibilityRole="alert">
          {requestOtp.error.message}
        </AppText>
      ) : null}

      <Button
        title="Send code to confirm"
        loading={requestOtp.isPending}
        onPress={() => requestOtp.mutate()}
      />
      <AppText variant="caption" style={styles.center}>
        We'll send a one-time code to your registered mobile number.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, gap: spacing.lg },
  amount: { fontSize: 34 },
  center: { textAlign: 'center' },
});
