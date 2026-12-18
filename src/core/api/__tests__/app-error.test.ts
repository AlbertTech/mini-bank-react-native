import { describe, expect, it } from '@jest/globals';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { AppError, toAppError } from '@/core/api/app-error';

const config = { headers: {} } as InternalAxiosRequestConfig;

const httpError = (status: number, data: unknown = {}) =>
  new AxiosError('fail', AxiosError.ERR_BAD_REQUEST, config, undefined, {
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
  });

describe('toAppError', () => {
  it('treats a missing response as a network error', () => {
    const error = new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
    expect(toAppError(error).kind).toBe('network');
  });

  it('maps 401 to unauthorized', () => {
    expect(toAppError(httpError(401)).kind).toBe('unauthorized');
  });

  it('keeps the server message for validation errors', () => {
    const result = toAppError(httpError(400, { message: 'Invalid credentials' }));
    expect(result.kind).toBe('validation');
    expect(result.message).toBe('Invalid credentials');
  });

  it('hides server details for 5xx', () => {
    const result = toAppError(httpError(503, { message: 'db pool exhausted' }));
    expect(result.kind).toBe('server');
    expect(result.message).not.toContain('db pool');
  });

  it('passes an AppError through unchanged', () => {
    const original = new AppError('validation', 'Bad input');
    expect(toAppError(original)).toBe(original);
  });
});
