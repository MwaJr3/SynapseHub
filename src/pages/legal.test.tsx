import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { renderWithProviders } from '@/test/render-app';

/**
 * The four policy pages plus the footer entries that reach them, the
 * unsubscribe path and the real local-data deletion control. Complements the
 * axe and structural suites, which also cover these routes.
 */

const policies: Array<{ path: string; heading: RegExp }> = [
  { path: '/privacy', heading: /privacy policy/i },
  { path: '/terms', heading: /terms of service/i },
  { path: '/refund', heading: /refund policy/i },
  { path: '/cookies', heading: /cookie policy/i },
];

describe.each(policies)('$path', ({ path, heading }) => {
  it('renders its policy with a working table of contents', async () => {
    const { container } = renderWithProviders(<App />, path);
    await screen.findByRole('heading', { level: 1, name: heading });

    const toc = screen.getByRole('navigation', { name: /on this page/i });
    const anchors = within(toc).getAllByRole('link');
    expect(anchors.length).toBeGreaterThan(1);
    for (const anchor of anchors) {
      const href = anchor.getAttribute('href') ?? '';
      expect(href.startsWith('#')).toBe(true);
      expect(container.querySelector(href), `missing target ${href}`).not.toBeNull();
    }

    // Every section heading is an h2 under the page's single h1.
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThanOrEqual(3);
  });

  it('states when it was last updated and cross-links its siblings', async () => {
    renderWithProviders(<App />, path);
    await screen.findByRole('heading', { level: 1, name: heading });
    expect(screen.getAllByText(/last updated/i).length).toBeGreaterThan(0);

    const related = screen.getByRole('navigation', { name: /read next/i });
    const links = within(related).getAllByRole('link');
    expect(links).toHaveLength(3);
    const hrefs = links.map((link) => link.getAttribute('href'));
    expect(hrefs).not.toContain(path);
    for (const policy of policies) {
      if (policy.path !== path) expect(hrefs).toContain(policy.path);
    }
  });
});

describe('footer legal navigation', () => {
  it('links every policy and the data-choices entry point', async () => {
    renderWithProviders(<App />, '/');
    await screen.findByRole('heading', { level: 1 });
    const nav = screen.getByRole('navigation', { name: 'Legal' });
    for (const name of [
      /privacy policy/i,
      /terms of service/i,
      /refund policy/i,
      /cookie policy/i,
      /unsubscribe/i,
    ]) {
      expect(within(nav).getByRole('link', { name })).toHaveAttribute('href');
    }
  });
});

describe('unsubscribe', () => {
  it('is honest about there being nothing to unsubscribe from when no channel exists', async () => {
    renderWithProviders(<App />, '/privacy');
    await screen.findByRole('heading', { level: 1, name: /privacy policy/i });
    // No VITE_CONTACT_EMAIL in tests: the page must not invent a recipient.
    expect(screen.getByText(/nothing to unsubscribe from/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /unsubscribe by email/i }),
    ).toBeNull();
  });

  it('offers a real unsubscribe link once a contact address is configured', async () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', 'person@example.com');
    vi.resetModules();
    try {
      const [{ default: PrivacyPage }, { render }, { MemoryRouter }, { ThemeProvider }] =
        await Promise.all([
          import('@/pages/PrivacyPolicyPage'),
          import('@testing-library/react'),
          import('react-router-dom'),
          import('@/providers/ThemeProvider'),
        ]);
      render(
        <ThemeProvider>
          <MemoryRouter initialEntries={['/privacy']}>
            <PrivacyPage />
          </MemoryRouter>
        </ThemeProvider>,
      );
      const link = await screen.findByRole('link', { name: /unsubscribe by email/i });
      expect(link).toHaveAttribute(
        'href',
        expect.stringContaining('mailto:person@example.com'),
      );
      expect(link.getAttribute('href')).toContain('subject=Unsubscribe');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

describe('data deletion', () => {
  it('clears local storage only after confirmation and announces the result', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('mwangala.theme', 'dark');
    window.localStorage.setItem('mwangala.local-app.demo.v1', '[]');

    renderWithProviders(<App />, '/privacy');
    await screen.findByRole('heading', { level: 1, name: /privacy policy/i });

    await user.click(
      screen.getByRole('button', { name: /clear local data on this device/i }),
    );
    // First step must not delete anything yet.
    expect(window.localStorage.getItem('mwangala.theme')).toBe('dark');

    await user.click(
      screen.getByRole('button', { name: /yes, clear everything now/i }),
    );
    expect(window.localStorage.getItem('mwangala.theme')).toBeNull();
    expect(window.localStorage.getItem('mwangala.local-app.demo.v1')).toBeNull();
    expect(await screen.findByText(/cleared 2 local items/i)).toBeInTheDocument();
  });

  it('a cancelled confirmation deletes nothing', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('mwangala.theme', 'dark');

    renderWithProviders(<App />, '/privacy');
    await screen.findByRole('heading', { level: 1, name: /privacy policy/i });

    await user.click(
      screen.getByRole('button', { name: /clear local data on this device/i }),
    );
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));

    expect(window.localStorage.getItem('mwangala.theme')).toBe('dark');
    expect(await screen.findByText(/clear cancelled/i)).toBeInTheDocument();
  });

  it('links to the deletion choices from the cookie policy', async () => {
    renderWithProviders(<App />, '/cookies');
    await screen.findByRole('heading', { level: 1, name: /cookie policy/i });
    expect(
      screen.getByRole('link', { name: /clear local data/i }),
    ).toHaveAttribute('href', '/privacy#your-choices');
  });

  it('never claims there is nothing to delete while a workspace sign-in is possible', async () => {
    // Supabase configured but no contact address: accounts CAN exist, so the
    // old "no stored account or message data" fallback would be false.
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-key');
    vi.resetModules();
    try {
      const [{ default: PrivacyPage }, { render }, { MemoryRouter }, { ThemeProvider }] =
        await Promise.all([
          import('@/pages/PrivacyPolicyPage'),
          import('@testing-library/react'),
          import('react-router-dom'),
          import('@/providers/ThemeProvider'),
        ]);
      render(
        <ThemeProvider>
          <MemoryRouter initialEntries={['/privacy']}>
            <PrivacyPage />
          </MemoryRouter>
        </ThemeProvider>,
      );
      await screen.findByRole('heading', { level: 1, name: /privacy policy/i });
      expect(
        screen.queryByText(/no account or message data is held outside/i),
      ).toBeNull();
      expect(
        screen.getByText(/deletion requests cannot be received from this page/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/workspace sign-in may still be active/i)).toBeInTheDocument();
      // Configured builds disclose the session tokens in browser storage…
      expect(
        screen.getByText(/session \(sign-in tokens\)/i),
      ).toBeInTheDocument();
      // …including every recipient: the auth provider AND the workspace API
      // (SynapseClient sends Authorization: Bearer on cloud operations).
      expect(
        screen.getByText(/workspace API as a bearer token/i),
      ).toBeInTheDocument();
      // …and must never promise deletion of records that do not exist.
      expect(
        screen.queryByText(/messages you sent are deleted with it/i),
      ).toBeNull();
      expectDataFlowDisclosures();
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

/**
 * Disclosures that must hold in EVERY build (configured or not): they
 * describe what the product does, not what this build has enabled.
 * Covers the four follow-up audit findings: the local-vs-workspace split,
 * the scoped no-training statement, Supabase as storage/search processor,
 * and the evidence metadata sent to inference providers.
 */
function expectDataFlowDisclosures() {
  // 1. Local prototype data is separated from the pushable workspace cache.
  expect(screen.getByText(/never leave your browser/i)).toBeInTheDocument();
  expect(screen.getByText(/local cache/i)).toBeInTheDocument();
  // 2. The no-training statement is scoped to systems under the operator's
  //    control; external inference providers keep their own terms.
  expect(
    screen.getByText(/do not control how an\s+external\s+provider processes its inputs/i),
  ).toBeInTheDocument();
  expect(screen.queryByText(/used to train AI models/i)).toBeNull();
  // 3. Supabase is named as sign-in, workspace storage and the
  //    evidence-search processor.
  expect(
    screen.getByText(/authentication and database hosting/i),
  ).toBeInTheDocument();
  expect(
    screen.getByText(/database function\s+on Supabase/i),
  ).toBeInTheDocument();
  // 4. The evidence payload sent to inference includes document metadata:
  //    title, page, document ID, the row's own chunk ID, and rank.
  expect(screen.getByText(/PDF.s filename/i)).toBeInTheDocument();
  expect(screen.getByText(/page number/i)).toBeInTheDocument();
  expect(screen.getByText(/document.s internal ID/i)).toBeInTheDocument();
  expect(screen.getByText(/evidence\s+\(chunk\) ID/i)).toBeInTheDocument();
  expect(screen.getByText(/search rank/i)).toBeInTheDocument();
  // 5. The workspace API receives and extracts the PDF before storage.
  expect(
    screen.getByText(/extracts its text for search/i),
  ).toBeInTheDocument();
  // 6. Both inference paths are named and distinguished: the
  //    operator-configured Ollama endpoint and Ollama Cloud.
  expect(
    screen.getAllByText(/Ollama Cloud/i).length,
  ).toBeGreaterThanOrEqual(2);
  expect(
    screen.getByText(/endpoint configured by the site\s+operator/i),
  ).toBeInTheDocument();
  // 7. The Push/Upload sentence is scoped to snapshots and PDFs, with the
  //    research-question transmission identified separately; the old broad
  //    wording must be gone.
  expect(
    screen.getByText(/snapshots and PDFs leave your browser only when you use Push or Upload/i),
  ).toBeInTheDocument();
  expect(
    screen.queryByText(/local content leaves your browser only when you use Push or Upload/i),
  ).toBeNull();
}

describe('policy wording matches the actual data flows', () => {
  it('unconfigured builds claim no remote session, workspace or message records', async () => {
    renderWithProviders(<App />, '/privacy');
    await screen.findByRole('heading', { level: 1, name: /privacy policy/i });

    // No workspace configured → no session tokens exist to disclose.
    expect(screen.queryByText(/session \(sign-in tokens\)/i)).toBeNull();
    // The deletion promise must describe the real operations only.
    expect(
      screen.queryByText(/messages you sent are deleted with it/i),
    ).toBeNull();
    expect(
      screen.getByText(/there is no self-serve delete button/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/never left your browser in the first place/i),
    ).toBeInTheDocument();
    expectDataFlowDisclosures();
    // The /api/ask flow (question + source IDs → evidence retrieval) and the
    // consent-gated inference step must be disclosed, and the old blanket
    // "no AI processing" claim must be gone.
    expect(
      screen.getByText(/research question you ask in the workspace/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/consent-gated Generate cited answer step/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/runs no AI processing/i)).toBeNull();
  });

  it('cookie policy separates prototype storage from workspace sign-in state', async () => {
    renderWithProviders(<App />, '/cookies');
    await screen.findByRole('heading', { level: 1, name: /cookie policy/i });

    // Unconfigured: no sign-in session exists, so no exception paragraph.
    expect(screen.queryByText(/session tokens/i)).toBeNull();
    expect(
      screen.getByText(/Prototype saves and preferences\s+never leave your device/i),
    ).toBeInTheDocument();
  });

  it('cookie policy discloses the session-token exception once workspace sign-in is configured', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-key');
    vi.resetModules();
    try {
      const [{ default: CookiePage }, { render }, { MemoryRouter }] =
        await Promise.all([
          import('@/pages/CookiePolicyPage'),
          import('@testing-library/react'),
          import('react-router-dom'),
        ]);
      render(
        <MemoryRouter initialEntries={['/cookies']}>
          <CookiePage />
        </MemoryRouter>,
      );
      await screen.findByRole('heading', { level: 1, name: /cookie policy/i });
      expect(screen.getByText(/session tokens/i)).toBeInTheDocument();
      expect(
        screen.getByText(/only when you explicitly Push or\s+Upload it/i),
      ).toBeInTheDocument();
      // Both token recipients and the /api/ask question flow are disclosed
      // here too, not only in the privacy policy.
      expect(
        screen.getByText(/authenticate your requests to\s+the workspace API/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/research questions you ask in the workspace/i),
      ).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

describe('third-party request disclosure', () => {
  it('names every public API a prototype query reaches', async () => {
    renderWithProviders(<App />, '/privacy');
    await screen.findByRole('heading', { level: 1, name: /privacy policy/i });

    await screen.findByRole('heading', {
      level: 2,
      name: /search queries that leave your browser/i,
    });
    for (const service of [
      'GitHub public API',
      'Dictionary API',
      'TheMealDB',
      'Open Library',
      'Frankfurter',
    ]) {
      expect(screen.getByText(new RegExp(service))).toBeInTheDocument();
    }
    expect(
      screen.getByText(/do not pass through a server of this site/i),
    ).toBeInTheDocument();
  });
});

describe('clear local data ownership', () => {
  it('leaves unrelated same-origin keys untouched and says so', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('mwangala.theme', 'dark');
    window.localStorage.setItem('some.other-tool.preference', 'keep-me');

    renderWithProviders(<App />, '/privacy');
    await screen.findByRole('heading', { level: 1, name: /privacy policy/i });

    await user.click(
      screen.getByRole('button', { name: /clear local data on this device/i }),
    );
    await user.click(
      screen.getByRole('button', { name: /yes, clear everything now/i }),
    );

    expect(window.localStorage.getItem('mwangala.theme')).toBeNull();
    expect(window.localStorage.getItem('some.other-tool.preference')).toBe(
      'keep-me',
    );
    expect(await screen.findByText(/cleared 1 local item/i)).toBeInTheDocument();
    expect(
      screen.getByText(/1 unrelated item was left untouched/i),
    ).toBeInTheDocument();
  });
});
