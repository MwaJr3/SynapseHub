import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const applications = [
  { name: 'portfolio', url: 'http://localhost:4173/' },
  { name: 'Vocal Separator', url: 'http://localhost:4174/' },
];

for (const application of applications) {
  test(`${application.name} scrollable regions are keyboard reachable`, async ({ page }) => {
    await page.goto(application.url, { waitUntil: 'domcontentloaded' });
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
}
