import { describe, expect, it } from '@jest/globals';

import { paginate } from '@/mock/paginate';

const items = Array.from({ length: 45 }, (_, i) => i);

describe('paginate', () => {
  it('returns the first page and a cursor to the next one', () => {
    const page = paginate(items, null, 20);
    expect(page.items).toHaveLength(20);
    expect(page.items[0]).toBe(0);
    expect(page.nextCursor).toBe('20');
  });

  it('continues from the cursor', () => {
    const page = paginate(items, '20', 20);
    expect(page.items[0]).toBe(20);
    expect(page.nextCursor).toBe('40');
  });

  it('returns a null cursor on the last page', () => {
    const page = paginate(items, '40', 20);
    expect(page.items).toHaveLength(5);
    expect(page.nextCursor).toBeNull();
  });
});
