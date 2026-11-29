import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/apps', '/projects', '/contact'];
const VIEWPORTS = [
  { name: 'small mobile', width: 320, height: 740 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

test.describe('responsive browser verification', () => {
  for (const viewport of VIEWPORTS) {
    for (const route of ROUTES) {
      test(`${viewport.name} ${viewport.width}px: ${route} has no horizontal overflow or axe violations`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route);
        await page.locator('h1').first().waitFor();
        await page.waitForLoadState('networkidle').catch(() => undefined);
        await expect.poll(
          () => page.locator('[data-reveal="visible"]').evaluateAll((elements) =>
            elements.every((element) => Number.parseFloat(getComputedStyle(element).opacity) >= 0.999),
          ),
          { timeout: 5_000 },
        ).toBe(true);

        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          content: document.documentElement.scrollWidth,
        }));
        expect(
          dimensions.content,
          `horizontal overflow at ${viewport.width}px: document is ${dimensions.content}px wide`,
        ).toBeLessThanOrEqual(dimensions.viewport + 1);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map((violation) => ({
            id: violation.id,
            targets: violation.nodes.slice(0, 5).map((node) => node.target.join(' ')),
          })),
        ).toEqual([]);
      });
    }
  }
});
