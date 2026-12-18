import { isAxiosError } from 'axios';

export type AppErrorKind =
  | 'network'
  | 'unauthorized'
  | 'validation'
  | 'server'
  | 'unknown';

/**
 * The only error type screens ever see. Raw Axios errors are turned into
 * this at the API layer, so UI code never inspects HTTP details.
 */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status?: number;

  constructor(kind: AppErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.status = status;
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  if (isAxiosError(error)) {
    if (!error.response) {
      return new AppError(
        'network',
        'No internet connection. Please try again.',
      );
    }
    const { status, data } = error.response;
    const serverMessage =
      typeof (data as { message?: unknown } | undefined)?.message === 'string'
        ? (data as { message: string }).message
        : undefined;

    if (status === 401) {
      return new AppError(
        'unauthorized',
        'Your session has expired. Please log in again.',
        status,
      );
    }
    if (status === 400 || status === 422) {
      return new AppError(
        'validation',
        serverMessage ?? 'Please check your details and try again.',
        status,
      );
    }
    if (status >= 500) {
      return new AppError(
        'server',
        'The service is temporarily unavailable. Please try again later.',
        status,
      );
    }
    return new AppError('unknown', serverMessage ?? 'Something went wrong.', status);
  }

  return new AppError('unknown', 'Something went wrong.');
}

/** Use as the rejection handler of an API call: `.then(r => r.data, rethrowAsAppError)`. */
export function rethrowAsAppError(error: unknown): never {
  throw toAppError(error);
}
