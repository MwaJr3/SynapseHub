import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('print theme keeps text and controls readable in light and dark app themes', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const transitions = Array.from(document.querySelectorAll('.dx-reveal')).flatMap((element) => element.getAnimations());
    await Promise.all(transitions.map((animation) => animation.finished.catch(() => undefined)));
  });

  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate((name) => {
      document.documentElement.classList.toggle('dark', name === 'dark');
    }, theme);
    await page.emulateMedia({ media: 'print' });

    const results = await new AxeBuilder({ page })
      .withRules(['color-contrast'])
      .analyze();
    const contrastViolations = results.violations
      .filter((violation) => violation.id === 'color-contrast')
      .map((violation) => ({
        theme,
        help: violation.help,
        elements: violation.nodes.map((node) => node.target),
      }));

    expect(contrastViolations, `print contrast failures in ${theme} theme`).toEqual([]);
  }
});
