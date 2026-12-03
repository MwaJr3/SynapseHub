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

  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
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

  const critical = results.violations.filter((violation) => violation.impact === 'critical');
  expect(
    critical.map(({ id, help, nodes }) => ({
      id,
      help,
      elements: nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});
