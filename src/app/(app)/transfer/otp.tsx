import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

import { AppError } from '@/core/api/app-error';
import { transferApi } from '@/features/transfer/api/transfer-api';
import { OTP_LENGTH } from '@/features/transfer/constants';
import { useTransferStore } from '@/features/transfer/transfer-store';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { colors, radius, spacing } from '@/shared/theme';

function secondsUntil(iso: string, now: number) {
  return Math.max(0, Math.round((new Date(iso).getTime() - now) / 1000));
}

export default function OtpScreen() {
  const draft = useTransferStore((state) => state.draft);
  const challenge = useTransferStore((state) => state.challenge);
  const idempotencyKey = useTransferStore((state) => state.idempotencyKey);
  const setChallenge = useTransferStore((state) => state.setChallenge);
  const setReceipt = useTransferStore((state) => state.setReceipt);
  const queryClient = useQueryClient();

  const [otp, setOtp] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const submit = useMutation({
    mutationFn: (code: string) => {
      if (!challenge || !idempotencyKey) throw new Error('No code requested');
      return transferApi.submit({ challengeId: challenge.challengeId, otp: code }, idempotencyKey);
    },
    // Safe only because of the idempotency key: a retry after a dropped
    // connection can never send the money twice.
    retry: (failureCount, error) =>
      error instanceof AppError && error.kind === 'network' && failureCount < 2,
    onSuccess: (receipt) => {
      setReceipt(receipt);
      void queryClient.invalidateQueries({ queryKey: ['accounts'] });
      void queryClient.invalidateQueries({ queryKey: ['transactions'] });
      router.replace('/transfer/receipt');
    },
    onError: () => setOtp(''),
  });

  const resend = useMutation({
    mutationFn: () => {
      if (!draft) throw new Error('No transfer');
      return transferApi.requestOtp(draft);
    },
    onSuccess: (newChallenge) => {
      if (idempotencyKey) setChallenge(newChallenge, idempotencyKey);
      submit.reset();
      setOtp('');
    },
  });

  if (!draft || !challenge || !idempotencyKey) return <Redirect href="/transfer" />;

  const secondsLeft = secondsUntil(challenge.expiresAt, now);
  const expired = secondsLeft === 0;

  function onChangeOtp(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setOtp(digits);
    if (digits.length === OTP_LENGTH && !submit.isPending && !expired) submit.mutate(digits);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <AppText variant="heading">Enter the 6-digit code</AppText>
      <AppText variant="caption">
        Sent to {challenge.maskedMobile}. For this demo, the code is 123456.
      </AppText>

      <TextInput
        value={otp}
        onChangeText={onChangeOtp}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={OTP_LENGTH}
        autoFocus
        editable={!submit.isPending && !expired}
        accessibilityLabel="One-time code"
        style={styles.otp}
      />

      <AppText variant="caption" color={expired ? colors.danger : colors.textMuted}>
        {expired
          ? 'This code has expired.'
          : `Code expires in ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`}
      </AppText>

      {submit.error ? (
        <AppText color={colors.danger} accessibilityRole="alert">
          {submit.error.message}
        </AppText>
      ) : null}

      <Button
        title="Confirm transfer"
        loading={submit.isPending}
        disabled={otp.length !== OTP_LENGTH || expired}
        onPress={() => submit.mutate(otp)}
      />
      <Button
        title="Send a new code"
        variant="secondary"
        loading={resend.isPending}
        onPress={() => resend.mutate()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, gap: spacing.lg },
  otp: {
    minHeight: 60,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    fontSize: 28,
    letterSpacing: 12,
    textAlign: 'center',
    color: colors.text,
  },
});
