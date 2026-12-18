import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type LoginStage, useLogin } from '@/features/auth/hooks/use-login';
import { type LoginFormValues, loginSchema } from '@/features/auth/login-schema';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { colors, radius, spacing } from '@/shared/theme';

const stageLabel: Record<LoginStage, string> = {
  idle: 'Log in',
  authenticating: 'Signing in…',
  'loading-accounts': 'Loading your accounts…',
};

export default function LoginScreen() {
  const login = useLogin();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => login.mutate(values));

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <AppText variant="title" color={colors.primary}>
            Mini Bank
          </AppText>
          <AppText variant="caption">Log in to your account</AppText>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="username"
            render={({ field }) => (
              <TextField
                label="Username"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.username?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <TextField
                label="Password"
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                onSubmitEditing={() => void onSubmit()}
                error={errors.password?.message}
              />
            )}
          />

          {login.error ? (
            <AppText color={colors.danger} accessibilityRole="alert">
              {login.error.message}
            </AppText>
          ) : null}

          <Button
            title={stageLabel[login.stage]}
            loading={login.isPending}
            onPress={() => void onSubmit()}
          />
        </View>

        <View style={styles.hint}>
          <AppText variant="caption">
            Demo account: emilys / emilyspass
          </AppText>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.xl, justifyContent: 'center', gap: spacing.xl },
  header: { gap: spacing.xs },
  form: { gap: spacing.lg },
  hint: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
