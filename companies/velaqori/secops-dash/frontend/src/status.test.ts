import { describe, expect, it } from 'vitest';
import { STATUS_META } from './status';

describe('status presentation', () => {
  it('only "clean" is styled as success', () => {
    for (const [status, meta] of Object.entries(STATUS_META)) {
      const green = meta.tone.includes('emerald');
      expect(green).toBe(status === 'clean');
    }
  });
  it('failed and partial explicitly say they are not clean', () => {
    expect(STATUS_META.failed.meaning).toMatch(/NOT a clean/);
    expect(STATUS_META.partial.meaning).toMatch(/not a clean/);
  });
});
