import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { AppError } from '@/core/api/app-error';
import { tokenStorage } from '@/core/storage/token-storage';
import { authApi } from '@/features/auth/api/auth-api';
import { useSessionStore } from '@/features/auth/session-store';
import type { LoginInput } from '@/features/auth/types';
import { preloadDashboard } from '@/features/dashboard/preload-dashboard';

export type LoginStage = 'idle' | 'authenticating' | 'loading-accounts';

/**
 * Login is two steps: authenticate, then preload the dashboard data in
 * parallel. The dashboard only opens once the critical data is ready.
 */
export function useLogin() {
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<LoginStage>('idle');

  const mutation = useMutation({
    mutationFn: async (input: LoginInput) => {
      setStage('authenticating');
      const { accessToken, refreshToken } = await authApi.login(input);
      await tokenStorage.save({ accessToken, refreshToken });

      setStage('loading-accounts');
      const preload = await preloadDashboard(queryClient);
      if (preload.criticalFailed) {
        await tokenStorage.clear();
        throw new AppError(
          'server',
          "We couldn't load your accounts. Please try again.",
        );
      }
      return preload;
    },
    onSuccess: () => useSessionStore.getState().signIn(),
    onSettled: () => setStage('idle'),
  });

  return { ...mutation, stage };
}
