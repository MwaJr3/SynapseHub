import { beforeEach, describe, expect, it } from 'vitest';
import { clearOwnedLocalData, isOwnedLocalKey } from '@/lib/localData';

/**
 * The privacy policy's reset may only touch keys this site created. These
 * tests pin the owned-key inventory: every family the app writes is removed,
 * and anything else on the origin survives.
 */

const OWNED = [
  'mwangala.theme',
  'mwangala.local-app.kanban.v1',
  'mwangala.markdown.notes',
  'mwangala.products.catalog',
  'synapsehub.workspace.v1',
  'synapsehub.workspace.v1.user-123',
  'synapsehub.personal-operating-system.v1',
  'synapsehub.personal-operating-system.v1.corrupt.1700000000000',
];

const FOREIGN = [
  'unrelated-tool.flag',
  'mwangala', // prefix of an owned key, but not an owned key
  'mwangala.theme.dark', // exact key, not a prefix family
  'some.localhost.experiment',
];

describe('isOwnedLocalKey', () => {
  it('recognises every key family the site writes', () => {
    for (const key of OWNED) expect(isOwnedLocalKey(key), key).toBe(true);
  });

  it('refuses keys the site does not own', () => {
    for (const key of FOREIGN) expect(isOwnedLocalKey(key), key).toBe(false);
  });
});

describe('clearOwnedLocalData', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('removes owned keys and preserves unrelated ones on the same origin', () => {
    for (const key of [...OWNED, ...FOREIGN]) {
      window.localStorage.setItem(key, 'value');
    }

    const { removed, preserved } = clearOwnedLocalData();

    expect(removed.sort()).toEqual([...OWNED].sort());
    expect(preserved.sort()).toEqual([...FOREIGN].sort());
    for (const key of OWNED) {
      expect(window.localStorage.getItem(key)).toBeNull();
    }
    for (const key of FOREIGN) {
      expect(window.localStorage.getItem(key)).toBe('value');
    }
  });

  it('reports honestly when there was nothing to clear', () => {
    window.localStorage.setItem('foreign.only', 'x');
    const { removed, preserved } = clearOwnedLocalData();
    expect(removed).toEqual([]);
    expect(preserved).toEqual(['foreign.only']);
    expect(window.localStorage.getItem('foreign.only')).toBe('x');
  });
});
