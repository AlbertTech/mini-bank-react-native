import { describe, expect, it, jest } from '@jest/globals';
import axios, { AxiosError, type AxiosAdapter } from 'axios';

import { attachAuthInterceptor } from '@/core/api/auth-interceptor';

/** A fake server that only accepts `validToken.current`. */
function createServer(validToken: { current: string }) {
  const seenTokens: string[] = [];
  const adapter: AxiosAdapter = async (config) => {
    const header = String(config.headers.Authorization ?? '');
    seenTokens.push(header);
    if (header !== `Bearer ${validToken.current}`) {
      throw new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, undefined, {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      });
    }
    return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
  };
  return { client: axios.create({ adapter }), seenTokens };
}

const tick = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('attachAuthInterceptor', () => {
  it('sends the stored access token', async () => {
    const { client, seenTokens } = createServer({ current: 'abc' });
    attachAuthInterceptor(client, {
      getAccessToken: async () => 'abc',
      refreshAccessToken: jest.fn<() => Promise<string>>(),
      onSessionExpired: jest.fn(),
    });

    await client.get('/accounts');

    expect(seenTokens).toEqual(['Bearer abc']);
  });

  it('refreshes once for concurrent 401s, then retries every request', async () => {
    const valid = { current: 'new-token' };
    let stored = 'expired-token';
    const { client } = createServer(valid);
    const refreshAccessToken = jest.fn(async () => {
      await tick(20);
      stored = 'new-token';
      return stored;
    });
    attachAuthInterceptor(client, {
      getAccessToken: async () => stored,
      refreshAccessToken,
      onSessionExpired: jest.fn(),
    });

    const responses = await Promise.all([
      client.get('/accounts'),
      client.get('/cards'),
      client.get('/promos'),
    ]);

    expect(responses.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
  });

  it('ends the session when the refresh fails', async () => {
    const { client } = createServer({ current: 'never-matches' });
    const onSessionExpired = jest.fn();
    attachAuthInterceptor(client, {
      getAccessToken: async () => 'expired-token',
      refreshAccessToken: jest
        .fn<() => Promise<string>>()
        .mockRejectedValue(new Error('refresh expired')),
      onSessionExpired,
    });

    await expect(client.get('/accounts')).rejects.toThrow('refresh expired');
    expect(onSessionExpired).toHaveBeenCalled();
  });

  it('retries only once, so a rejected new token cannot loop', async () => {
    const { client, seenTokens } = createServer({ current: 'never-matches' });
    const refreshAccessToken = jest.fn(async () => 'also-rejected');
    attachAuthInterceptor(client, {
      getAccessToken: async () => 'expired-token',
      refreshAccessToken,
      onSessionExpired: jest.fn(),
    });

    await expect(client.get('/accounts')).rejects.toBeInstanceOf(AxiosError);
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(seenTokens).toHaveLength(2);
  });
});
