import { expect, test } from '@playwright/test';

test('text fields retain a visible keyboard focus indicator', async ({ page }) => {
  await page.goto('/login');
  const email = page.getByRole('textbox', { name: 'Email address' });
  await email.focus();

  const focusStyle = await email.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });

  expect(focusStyle.outlineStyle).not.toBe('none');
  expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThanOrEqual(2);
});
