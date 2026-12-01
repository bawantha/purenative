import { expect, test } from '@playwright/test';

test('counter works in an actual Expo web bundle', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/counter');
  await expect(page.getByRole('heading', { name: 'PureNative' })).toBeVisible();
  const count = page.getByTestId('count');
  const decrease = page.getByRole('button', { name: 'Decrease', exact: true });
  const increase = page.getByRole('button', { name: 'Increase', exact: true });
  const reset = page.getByRole('button', { name: 'Reset', exact: true });
  await expect(count).toHaveText('0');
  await expect(decrease).toBeDisabled();
  await expect(reset).toBeDisabled();
  await increase.click();
  await increase.click();
  await expect(count).toHaveText('2');
  await decrease.click();
  await expect(count).toHaveText('1');
  await reset.click();
  await expect(count).toHaveText('0');
  await expect(decrease).toBeDisabled();
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('counter.png'), fullPage: true });
});
