export type DashboardResource = 'profile' | 'accounts' | 'cards' | 'promos';

/** Without these the dashboard is useless, so they block it from opening. */
export const CRITICAL_RESOURCES: ReadonlySet<DashboardResource> = new Set([
  'profile',
  'accounts',
]);

export interface PreloadResult {
  failed: DashboardResource[];
  criticalFailed: boolean;
  durationMs: number;
}

/**
 * Starts every loader at the same time and waits for all of them.
 *
 * This is concurrency, not multithreading: JavaScript stays on one thread,
 * and the requests wait on the network together instead of one after
 * another, so the total time is the slowest request, not the sum.
 *
 * allSettled (not all) never fails fast: an optional failure, like promos,
 * is recorded but doesn't stop the critical data from loading.
 */
export async function runPreload(
  loaders: Record<DashboardResource, () => Promise<unknown>>,
  now: () => number = Date.now,
): Promise<PreloadResult> {
  const startedAt = now();
  const names = Object.keys(loaders) as DashboardResource[];

  const results = await Promise.allSettled(names.map((name) => loaders[name]()));

  const failed = names.filter((_, index) => results[index].status === 'rejected');
  return {
    failed,
    criticalFailed: failed.some((name) => CRITICAL_RESOURCES.has(name)),
    durationMs: now() - startedAt,
  };
}
