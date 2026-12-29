import { describe, expect, it } from 'vitest';
import { configuredLinks, profile } from './profile';

describe('profile links', () => {
  it('publishes the owner-provided GitHub and LinkedIn profiles', () => {
    expect(configuredLinks()).toEqual([
      {
        kind: 'github',
        label: 'GitHub',
        url: 'https://github.com/MwaJr3',
      },
      {
        kind: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/mwangala-mwangala2-306178271/',
      },
    ]);
  });

  it('only exposes secure profile URLs', () => {
    expect(configuredLinks().every(({ url }) => url.startsWith('https://'))).toBe(true);
  });

  it('does not leave placeholder profile links configured', () => {
    expect(profile.links.every(({ url }) => url.trim().length > 0)).toBe(true);
  });
});
