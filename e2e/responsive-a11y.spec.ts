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

        if (viewport.width < 1600) {
          await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
        }

        const dimensions = await page.evaluate(() => {
          const viewportWidth = document.documentElement.clientWidth;
          const overflowingElements = Array.from(document.querySelectorAll('body *'))
            .map((element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              return {
                tag: element.tagName.toLowerCase(),
                id: element.id,
                className: typeof element.className === 'string' ? element.className.slice(0, 100) : '',
                left: Math.round(rect.left),
                right: Math.round(rect.right),
                width: Math.round(rect.width),
                position: style.position,
              };
            })
            .filter((element) => element.right > viewportWidth + 1 || element.left < -1)
            .sort((a, b) => b.right - a.right)
            .slice(0, 8);
          return {
            viewport: viewportWidth,
            content: document.documentElement.scrollWidth,
            overflowingElements,
          };
        });
        expect(
          dimensions.content,
          `horizontal overflow at ${viewport.width}px: document is ${dimensions.content}px wide; elements: ${JSON.stringify(dimensions.overflowingElements)}`,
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

  test('mobile navigation opens with focus inside and Escape restores focus to the toggle', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const toggle = page.locator('button[aria-controls="mobile-navigation"]');
    const menu = page.getByRole('navigation', { name: 'Mobile' });
    const firstLink = menu.getByRole('link', { name: 'Home' });

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(firstLink).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('mobile navigation closes after selecting a destination', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Projects', exact: true }).click();

    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden();
  });

});
