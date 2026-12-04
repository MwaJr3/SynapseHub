import { expect, test } from '@playwright/test';

test('text fields retain a visible keyboard focus indicator', async ({ page }) => {
  await page.goto('/new?sample=1');
  await page.getByRole('button', { name: 'Review transcript', exact: true }).click();
  await page.waitForURL('**/review/**');
  await page.getByLabel('Guide title', { exact: true }).fill('Focus indicator verification');
  await page.getByRole('button', { name: 'Create learning guide' }).click();
  await page.waitForURL('**/guide/**');
  await page.getByRole('button', { name: 'Save guide', exact: true }).click();

  const email = page.getByRole('dialog').getByLabel('Email address', { exact: true });
  await email.focus();

  const focusStyle = await email.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });

  expect(focusStyle.outlineStyle).not.toBe('none');
  expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThanOrEqual(2);
});
