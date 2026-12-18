import { queryOptions } from '@tanstack/react-query';

import { rethrowAsAppError } from '@/core/api/app-error';
import { authClient, publicAuthClient } from '@/core/api/http-client';
import { config } from '@/core/config';
import type { TokenPair } from '@/core/storage/token-storage';
import type { LoginInput, LoginResponse, User } from '@/features/auth/types';

export const authApi = {
  login: (input: LoginInput) =>
    publicAuthClient
      .post<LoginResponse>('/auth/login', {
        ...input,
        expiresInMins: config.accessTokenMinutes,
      })
      .then((response) => response.data, rethrowAsAppError),

  refresh: (refreshToken: string) =>
    publicAuthClient
      .post<TokenPair>('/auth/refresh', {
        refreshToken,
        expiresInMins: config.accessTokenMinutes,
      })
      .then(
        ({ data }) => ({ accessToken: data.accessToken, refreshToken: data.refreshToken }),
        rethrowAsAppError,
      ),

  me: () =>
    authClient
      .get<User>('/auth/me')
      .then((response) => response.data, rethrowAsAppError),
};

export const profileQuery = queryOptions({
  queryKey: ['profile'],
  queryFn: authApi.me,
});
