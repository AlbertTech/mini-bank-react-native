import { describe, expect, it } from '@jest/globals';
import { runPreload } from '@/features/dashboard/run-preload';

const after = (ms: number, fail = false) => () =>
  new Promise((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error('failed')) : resolve('ok')), ms),
  );

describe('runPreload', () => {
  it('reports no failures when everything loads', async () => {
    const result = await runPreload({
      profile: after(10),
      accounts: after(10),
      cards: after(10),
      promos: after(10),
    });
    expect(result.failed).toEqual([]);
    expect(result.criticalFailed).toBe(false);
  });

  it('lets the dashboard open when only an optional resource fails', async () => {
    const result = await runPreload({
      profile: after(10),
      accounts: after(10),
      cards: after(10),
      promos: after(10, true),
    });
    expect(result.failed).toEqual(['promos']);
    expect(result.criticalFailed).toBe(false);
  });

  it('blocks the dashboard when a critical resource fails', async () => {
    const result = await runPreload({
      profile: after(10),
      accounts: after(10, true),
      cards: after(10),
      promos: after(10),
    });
    expect(result.criticalFailed).toBe(true);
  });

  it('runs requests concurrently: total time is the slowest, not the sum', async () => {
    const result = await runPreload({
      profile: after(100),
      accounts: after(100),
      cards: after(100),
      promos: after(100),
    });
    // Sequential would take about 400 ms.
    expect(result.durationMs).toBeLessThan(250);
  });
});
