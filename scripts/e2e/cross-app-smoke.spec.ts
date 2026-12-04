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
