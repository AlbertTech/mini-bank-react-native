import { attachAuthInterceptor } from '@/core/api/auth-interceptor';
import { authClient, bankClient } from '@/core/api/http-client';
import { tokenStorage } from '@/core/storage/token-storage';
import { authApi } from '@/features/auth/api/auth-api';
import { useSessionStore } from '@/features/auth/session-store';

let installed = false;

export function setupInterceptors(): void {
  if (installed) return;
  installed = true;

  const deps = {
    getAccessToken: tokenStorage.getAccessToken,
    refreshAccessToken: async () => {
      const current = await tokenStorage.load();
      if (!current) throw new Error('No refresh token');
      const fresh = await authApi.refresh(current.refreshToken);
      await tokenStorage.save(fresh);
      return fresh.accessToken;
    },
    onSessionExpired: () => {
      void useSessionStore.getState().signOut('expired');
    },
  };

  attachAuthInterceptor(authClient, deps);
  attachAuthInterceptor(bankClient, deps);
}
