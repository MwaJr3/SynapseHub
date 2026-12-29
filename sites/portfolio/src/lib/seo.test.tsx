import { describe, expect, it } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { usePageMeta } from '@/lib/seo';

function PortfolioMetaFixture() {
  usePageMeta({ title: 'Portfolio test', description: 'Portfolio metadata', path: '/portfolio' });
  return null;
}

function CompanyMetaFixture() {
  usePageMeta({
    title: 'Company test',
    description: 'Company metadata',
    path: '/',
    image: '/brand/synapsehub-og.png',
    siteName: 'SynapseHub',
    icon: '/favicon.svg',
    touchIcon: '/brand/synapsehub-touch-icon.png',
  });
  return null;
}

describe('brand-aware page metadata', () => {
  it('defaults portfolio pages to the MWANGALA social image and favicon', async () => {
    render(<PortfolioMetaFixture />);

    await waitFor(() => {
      expect(document.head.querySelector('meta[property="og:image"]')).toHaveAttribute('content', '/brand/mwangala-og.png');
      expect(document.head.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/brand/mwangala-favicon.svg');
      expect(document.head.querySelector('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/brand/mwangala-touch-icon.png');
    });
  });

  it('allows the SynapseHub company page to use its own social and icon assets', async () => {
    render(<CompanyMetaFixture />);

    await waitFor(() => {
      expect(document.head.querySelector('meta[property="og:image"]')).toHaveAttribute('content', '/brand/synapsehub-og.png');
      expect(document.head.querySelector('meta[property="og:site_name"]')).toHaveAttribute('content', 'SynapseHub');
      expect(document.head.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
      expect(document.head.querySelector('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/brand/synapsehub-touch-icon.png');
    });
  });
});
