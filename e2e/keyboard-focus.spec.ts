import { expect, test } from '@playwright/test';

/**
 * Browser verification for keyboard focus management (complements the jsdom
 * suites, which cannot exercise real focus traversal):
 *
 *  - the mobile menu is a focus trap that restores focus on Escape,
 *  - route changes move focus to the main landmark,
 *  - reduced-motion removes the scroll progress bar and the spotlight glow,
 *  - the scroll progress bar tracks reading position under normal motion.
 */

test.describe('mobile menu focus management', () => {
  test('traps Tab inside the open menu and restores focus on Escape', async ({
    page,
  }) => {
    await page.goto('/');

    const toggle = page.locator('button[aria-controls="mobile-navigation"]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();

    const menu = page.locator('#mobile-navigation');
    const menuFocusables = menu.locator('a, button');
    await expect(menu).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Opening moves focus to the first menu link (Home).
    await expect(menu.locator('a').first()).toBeFocused();

    // Shift+Tab from the first menu link lands on the toggle, which sits
    // immediately before the menu in the DOM…
    await page.keyboard.press('Shift+Tab');
    await expect(toggle).toBeFocused();

    // …and Shift+Tab again must wrap to the last focusable inside the menu
    // instead of escaping into the page behind it.
    await page.keyboard.press('Shift+Tab');
    await expect(menuFocusables.last()).toBeFocused();

    // Tab from the last item wraps back to the toggle.
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();

    // Escape closes the menu and returns focus to the control that opened it.
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
  });
});

test.describe('route change focus', () => {
  test('moves focus to the main landmark after in-app navigation', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('#main')).not.toBeFocused();

    const legalNav = page.getByRole('navigation', { name: 'Legal' });
    await legalNav.getByRole('link', { name: 'Privacy policy' }).click();

    await expect(page).toHaveURL(/\/privacy$/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id))
      .toBe('main');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('hides the scroll progress bar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.motion-progress')).toBeHidden();
  });

  test('hides the spotlight card glow', async ({ page }) => {
    await page.goto('/privacy');
    const glow = page.locator('.spotlight-card__glow');
    await expect(glow).toHaveCount(1);
    await expect(glow).toBeHidden();
  });
});

test.describe('scroll progress', () => {
  test('tracks reading position as the page scrolls', async ({ page }) => {
    await page.goto('/');
    const progress = page.locator('.motion-progress');
    await expect(progress).toHaveCount(1);
    // At the top of the page the bar is scaled to zero (no width), so assert
    // the stylesheet contract directly: it is not display:none like it is
    // under reduced motion.
    expect(await progress.evaluate((el) => getComputedStyle(el).display)).not.toBe(
      'none',
    );

    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight }),
    );

    await expect
      .poll(() =>
        progress.evaluate((el) => {
          const matrix = getComputedStyle(el).transform;
          const match = matrix.match(/matrix\(([^,]+),/);
          return match ? Number.parseFloat(match[1] ?? '0') : 0;
        }),
      )
      .toBeGreaterThan(0.5);
  });
});
