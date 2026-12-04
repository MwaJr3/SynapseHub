import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('application boots, renders content, and has no uncaught browser exceptions', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response, 'the application should return a document response').toBeTruthy();
  expect(response!.status(), 'the application root should not be an HTTP error').toBeLessThan(400);
  await expect(page.locator('body')).toBeVisible();

  const bodyText = (await page.locator('body').innerText()).trim();
  expect(bodyText.length, 'the page should render meaningful visible content').toBeGreaterThan(5);
  expect((await page.title()).trim(), 'the page should expose a document title').not.toBe('');
  expect(pageErrors, 'the page should not throw uncaught JavaScript exceptions').toEqual([]);
});

test('application remains usable at mobile and desktop widths', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  for (const viewport of [{ width: 320, height: 740 }, { width: 768, height: 900 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(
      dimensions.content,
      `horizontal overflow at ${viewport.width}px: content ${dimensions.content}px, viewport ${dimensions.viewport}px`,
    ).toBeLessThanOrEqual(dimensions.viewport + 2);
  }
});

test('application has no critical WCAG A/AA violations on its initial route', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  const critical = results.violations.filter((violation) => violation.impact === 'critical' || violation.impact === 'serious');
  expect(
    critical.map(({ id, help, nodes }) => ({
      id,
      help,
      elements: nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});


test('shared motion foundation respects reduced-motion preferences', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const motion = await page.evaluate(() => {
    const nodes = Array.from(document.querySelectorAll('body, body *'));
    return nodes.flatMap((element) => {
      const style = getComputedStyle(element);
      const durations = [style.animationDuration, style.transitionDuration]
        .flatMap((value) => value.split(','))
        .map((value) => value.trim())
        .map((value) => value.endsWith('ms') ? Number.parseFloat(value) / 1000 : Number.parseFloat(value));
      const largest = Math.max(0, ...durations.filter(Number.isFinite));
      return largest > 0.00001 ? [{ element: element.tagName.toLowerCase(), className: (element as HTMLElement).className?.toString?.() ?? '', largest }] : [];
    });
  });
  expect(motion, 'non-essential motion should be suppressed when the user requests reduced motion').toEqual([]);
});

test('keyboard navigation exposes a visible focus indicator', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const firstControl = page
    .locator('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
    .filter({ visible: true })
    .first();
  // Wait for client-rendered applications to hydrate their first interactive
  // control before testing the browser's actual Tab sequence.
  await expect(firstControl).toBeVisible();
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    if (!element || element === document.body) return null;
    const style = getComputedStyle(element);
    return {
      tag: element.tagName.toLowerCase(),
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      boxShadow: style.boxShadow,
    };
  });
  expect(focus, 'the initial page should expose a keyboard-focusable control').not.toBeNull();
  expect(
    focus!.outlineStyle !== 'none' && Number.parseFloat(focus!.outlineWidth) > 0 ||
      focus!.boxShadow !== 'none',
    `focused ${focus!.tag} should have a visible focus treatment`,
  ).toBe(true);
});

test('scrollable regions are reachable using the keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const results = await new AxeBuilder({ page })
    .withRules(['scrollable-region-focusable'])
    .analyze();
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      help: violation.help,
      elements: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});

test('FrontPage guest workspace and article reader scroll regions are keyboard reachable', async ({ page }) => {
  test.skip(process.env.APP_NAME !== 'FrontPage', 'FrontPage route-level scroll audit runs only in the FrontPage matrix job');

  let guestStarted = false;
  const user = {
    id: 9001,
    email: null,
    display_name: 'A11y guest',
    is_guest: true,
    onboarded: true,
    expires_at: null,
    previous_visit_at: null,
  };
  const prefs = {
    layout: 'comfortable',
    category_layouts: {},
    split_reader: true,
    refresh_minutes: 0,
    theme: 'system',
    reader: { font_size: 18, line_height: 1.7, serif: false, width: 'medium' },
    digest_window: '24h',
  };
  const categories = Array.from({ length: 18 }, (_, index) => ({
    id: index + 1,
    name: `Demo category ${index + 1}`,
    position: index,
    unread: 1,
    feed_count: 1,
  }));
  const feeds = categories.map((category, index) => ({
    id: category.id,
    url: `https://feed-${index + 1}.example.test/rss`,
    site_url: null,
    title: `Demo feed ${index + 1}`,
    original_title: null,
    custom_title: null,
    description: null,
    icon_url: null,
    format: 'rss',
    category_id: category.id,
    status: 'active',
    error: null,
    error_kind: null,
    failure_count: 0,
    next_retry_at: null,
    last_fetched_at: null,
    last_success_at: null,
    latest_item_at: '2026-12-04T08:00:00Z',
    unread: 1,
    total: 1,
  }));
  const library = {
    categories,
    uncategorized: { unread: 0, feed_count: 0 },
    feeds,
    totals: { unread: 1, items: 1, saved: 0, feeds: feeds.length },
    health: { active: feeds.length, stale: 0, error: 0 },
    last_updated: '2026-12-04T08:00:00Z',
  };
  const item = {
    id: 1,
    feed_id: 1,
    feed_title: feeds[0].title,
    feed_icon: null,
    category_id: 1,
    title: 'A long sample article for scroll accessibility review',
    url: 'https://example.test/articles/scroll-review',
    author: 'SynapseHub test fixture',
    summary: 'A deterministic article used to verify FrontPage keyboard access to nested scroll regions.',
    image_url: null,
    published_at: '2026-12-04T08:00:00Z',
    date_missing: false,
    has_full_content: true,
    is_read: false,
    is_bookmarked: false,
    bookmarked_at: null,
    content_html: Array.from({ length: 16 }, (_, index) =>
      `<h2>Section ${index + 1}</h2><p>Scrollable article text ${index + 1}. Keyboard users need to be able to move focus into this reading region and scroll it without losing their place.</p><blockquote>Long-form quoted content remains part of the semantic reading order.</blockquote><pre><code>const section = ${index + 1};\n// ${'A'.repeat(180)}\nconsole.log(section);</code></pre><table><tbody><tr><th>Item</th><td>${index + 1}</td><td>${'Wide data cell '.repeat(30)}</td></tr></tbody></table>`,
    ).join(''),
  };

  // The app's HTTP boundary is stubbed so this test can run in the frontend-only
  // matrix. It still exercises the real React router, shell, sidebar, list,
  // reader, keyboard focus, and rendered overflow behaviour in Chromium.
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') {
      if (!guestStarted) return route.fulfill({ status: 401, json: { detail: 'Not signed in' } });
      return route.fulfill({ json: { user, prefs } });
    }
    if (url.pathname === '/api/auth/guest' && route.request().method() === 'POST') {
      guestStarted = true;
      return route.fulfill({ json: { user } });
    }
    if (url.pathname === '/api/library') return route.fulfill({ json: library });
    if (url.pathname === '/api/items/1') return route.fulfill({ json: item });
    if (url.pathname === '/api/items') return route.fulfill({ json: { items: [item], next_cursor: null, total: 1 } });
    if (url.pathname === '/api/items/new-count') return route.fulfill({ json: { count: 1 } });
    return route.fulfill({ json: {} });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Try as guest', exact: true }).click();
  await expect(page).toHaveURL(/\/app$/);
  const primaryNav = page.getByRole('navigation', { name: 'Primary' });
  await expect(primaryNav).toBeVisible();
  const sidebarScroll = page.locator('.sidebar-scroll');
  await expect(sidebarScroll).toHaveAttribute('tabindex', '0');
  const sidebarMetrics = await sidebarScroll.evaluate((element) => ({
    client: element.clientHeight,
    scroll: element.scrollHeight,
  }));
  expect(sidebarMetrics.scroll).toBeGreaterThan(sidebarMetrics.client);
  await sidebarScroll.focus();
  await expect(sidebarScroll).toBeFocused();
  await page.keyboard.press('PageDown');
  await expect.poll(() => sidebarScroll.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

  const firstArticle = page.locator('.item[data-item-id="1"]');
  await expect(firstArticle).toBeVisible();
  await firstArticle.click();

  const reader = page.locator('.reader-scroll');
  await expect(reader).toBeVisible();
  await expect(reader).toHaveAttribute('tabindex', '0');
  await expect(reader).toHaveAttribute('aria-label', 'Article content');
  await reader.focus();
  await expect.poll(() => reader.evaluate((element) => element === document.activeElement)).toBe(true);

  const scrollMetrics = await reader.evaluate((element) => ({
    viewport: element.clientHeight,
    content: element.scrollHeight,
  }));
  expect(scrollMetrics.content).toBeGreaterThan(scrollMetrics.viewport);
  const before = await reader.evaluate((element) => element.scrollTop);
  await page.keyboard.press('PageDown');
  await expect.poll(() => reader.evaluate((element) => element.scrollTop)).toBeGreaterThan(before);

  const code = page.getByLabel('Scrollable code block', { exact: true }).first();
  await expect(code).toHaveAttribute('tabindex', '0');
  const codeBefore = await code.evaluate((element) => element.scrollLeft);
  await code.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(codeBefore);

  const articleTable = page.getByLabel('Scrollable article table', { exact: true }).first();
  await expect(articleTable).toHaveAttribute('tabindex', '0');
  const tableBefore = await articleTable.evaluate((element) => element.scrollLeft);
  await articleTable.focus();
  await page.keyboard.press('End');
  await expect.poll(() => articleTable.evaluate((element) => element.scrollLeft)).toBeGreaterThan(tableBefore);

  const paletteLauncher = page.getByRole('button', { name: 'Open command palette' });
  await paletteLauncher.click();
  const paletteDialog = page.getByRole('dialog', { name: 'Command palette' });
  await expect(paletteDialog).toBeVisible();
  const paletteInput = paletteDialog.getByRole('combobox', { name: 'Type a command, category or feed' });
  await expect(paletteInput).toBeFocused();
  await paletteInput.fill('category');
  const paletteList = paletteDialog.getByRole('listbox', { name: 'Commands' });
  await expect(paletteList.getByRole('option')).toHaveCount(19);
  for (let index = 0; index < 18; index += 1) await page.keyboard.press('ArrowDown');
  await expect.poll(() => paletteList.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(paletteDialog).toBeHidden();
  await expect(paletteLauncher).toBeFocused();

  const results = await new AxeBuilder({ page })
    .withRules(['scrollable-region-focusable'])
    .analyze();
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      help: violation.help,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});

test('Company Platform OpenJarvis composed headings and contact form are accessible', async ({ page }) => {
  test.skip(process.env.APP_NAME !== 'Company Platform', 'Company Platform route audit runs in its own matrix job');

  await page.goto('/openjarvis', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const outline = await page.locator('h1,h2,h3,h4,h5,h6').evaluateAll((nodes) =>
    nodes.map((node) => ({
      level: Number(node.tagName.slice(1)),
      text: (node.textContent || '').trim().slice(0, 100),
    })),
  );
  expect(outline.length).toBeGreaterThan(5);
  expect(outline[0]?.level).toBe(1);
  for (let index = 1; index < outline.length; index += 1) {
    const previous = outline[index - 1]!.level;
    const current = outline[index]!.level;
    expect(
      current - previous,
      `heading outline skips from h${previous} to h${current}: ${JSON.stringify(outline)}`,
    ).toBeLessThanOrEqual(1);
  }

  await page.goto('/contact', { waitUntil: 'domcontentloaded' });
  const form = page.getByRole('form', { name: 'Contact form' });
  await expect(form).toBeVisible();
  for (const label of ['Which company are you contacting?', 'Your name', 'Your email', 'Subject', 'Message']) {
    await expect(form.getByLabel(label, { exact: true })).toBeVisible();
  }
  await expect(form.getByLabel('Your email', { exact: true })).toHaveAttribute('type', 'email');
  await expect(form.getByLabel('Your name', { exact: true })).toHaveAttribute('required', '');
  await expect(form.getByLabel('Message', { exact: true })).toHaveAttribute('minlength', '10');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});

test('ChessScope board supports roving keyboard focus and promotion dialog focus return', async ({ page }) => {
  test.skip(process.env.APP_NAME !== 'ChessScope', 'ChessScope board audit runs in its own matrix job');

  await page.route('**/api/auth/me', (route) => route.fulfill({
    json: { id: 901, email: 'a11y-fixture@example.test', display_name: 'A11y Fixture' },
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const board = page.getByRole('grid', { name: 'Chess board' });
  await expect(board).toBeVisible();
  await expect(board.getByRole('gridcell')).toHaveCount(64);
  await expect(board.locator('[role="gridcell"][tabindex="0"]')).toHaveCount(1);

  const e2 = board.locator('[data-square="e2"]');
  await e2.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(board.locator('[data-square="d2"]')).toBeFocused();

  const fen = page.getByLabel('Load a FEN or PGN');
  await fen.fill('7k/P7/8/8/8/8/8/7K w - - 0 1');
  await page.getByRole('button', { name: 'Load', exact: true }).click();

  const source = board.locator('[data-square="a7"]');
  await source.click();
  await board.locator('[data-square="a8"]').click();

  const dialog = page.getByRole('dialog', { name: 'Choose promotion piece' });
  await expect(dialog).toBeVisible();
  const choices = dialog.getByRole('button');
  await expect(choices).toHaveCount(5);
  await expect(choices.first()).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(choices.last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(source).toBeFocused();

  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(
    axe.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});
