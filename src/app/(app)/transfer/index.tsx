import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { accountsQuery } from '@/features/accounts/api/accounts-api';
import { payeesQuery } from '@/features/transfer/api/transfer-api';
import { type TransferFormValues, transferSchema } from '@/features/transfer/transfer-schema';
import { useTransferStore } from '@/features/transfer/transfer-store';
import { formatMoney, maskAccountNumber } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Chip } from '@/shared/ui/chip';
import { ErrorState } from '@/shared/ui/error-state';
import { TextField } from '@/shared/ui/text-field';
import { colors, spacing } from '@/shared/theme';

export default function TransferFormScreen() {
  const accounts = useQuery(accountsQuery);
  const payees = useQuery(payeesQuery);
  const setDraft = useTransferStore((state) => state.setDraft);

  // Time deposits can't be sent from.
  const sourceAccounts = accounts.data?.filter((a) => a.type !== 'time_deposit') ?? [];

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: { fromAccountId: '', payeeId: '', amount: '', note: '' },
  });

  const fromAccountId = useWatch({ control, name: 'fromAccountId' });
  const selectedAccount = sourceAccounts.find((a) => a.id === fromAccountId);

  const onSubmit = handleSubmit((values) => {
    const amount = Number(values.amount);
    const account = sourceAccounts.find((a) => a.id === values.fromAccountId);
    if (account && amount > account.availableBalance) {
      setError('amount', { message: 'Amount is more than your available balance' });
      return;
    }
    setDraft({
      fromAccountId: values.fromAccountId,
      payeeId: values.payeeId,
      amount,
      note: values.note || undefined,
    });
    router.push('/transfer/confirm');
  });

  if (accounts.isError || payees.isError) {
    return (
      <SafeAreaView style={[styles.safe, styles.padded]}>
        <ErrorState
          message="We couldn't load your accounts and recipients."
          onRetry={() => {
            void accounts.refetch();
            void payees.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppText variant="title">Transfer</AppText>

        <View style={styles.section}>
          <AppText variant="label">From</AppText>
          <Controller
            control={control}
            name="fromAccountId"
            render={({ field }) => (
              <View style={styles.chips}>
                {sourceAccounts.map((account) => (
                  <Chip
                    key={account.id}
                    label={`${account.name} ${maskAccountNumber(account.accountNumber)}`}
                    selected={field.value === account.id}
                    onPress={() => field.onChange(account.id)}
                  />
                ))}
              </View>
            )}
          />
          {selectedAccount ? (
            <AppText variant="caption">
              Available: {formatMoney(selectedAccount.availableBalance)}
            </AppText>
          ) : null}
          {errors.fromAccountId ? (
            <AppText variant="caption" color={colors.danger}>
              {errors.fromAccountId.message}
            </AppText>
          ) : null}
        </View>

        <View style={styles.section}>
          <AppText variant="label">To</AppText>
          <Controller
            control={control}
            name="payeeId"
            render={({ field }) => (
              <View style={styles.chips}>
                {payees.data?.map((payee) => (
                  <Chip
                    key={payee.id}
                    label={`${payee.name} · ${payee.bankName}`}
                    selected={field.value === payee.id}
                    onPress={() => field.onChange(payee.id)}
                  />
                ))}
              </View>
            )}
          />
          {errors.payeeId ? (
            <AppText variant="caption" color={colors.danger}>
              {errors.payeeId.message}
            </AppText>
          ) : null}
        </View>

        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <TextField
              label="Amount (₱)"
              keyboardType="decimal-pad"
              placeholder="0.00"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.amount?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="note"
          render={({ field }) => (
            <TextField
              label="Note (optional)"
              placeholder="e.g. Rent for January"
              maxLength={60}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.note?.message}
            />
          )}
        />

        <Button title="Continue" onPress={() => void onSubmit()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.xl, padding: spacing.xl, paddingBottom: spacing.xxl },
  padded: { padding: spacing.xl },
  section: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
