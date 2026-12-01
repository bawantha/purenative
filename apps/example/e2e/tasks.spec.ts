import { expect, test } from '@playwright/test';

test('creates, validates, persists, completes and deletes a task', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your tasks', exact: true })).toBeVisible();
  await page.getByTestId('add-task').click();
  await page.getByTestId('save-task').click();
  await expect(page.getByRole('alert')).toHaveText('Enter a task title.');
  await page.getByTestId('task-title').fill('Ship a tested library');
  await page.getByTestId('task-notes').fill('A real form, with saved data and native navigation.');
  await page.getByTestId('save-task').click();
  await expect(page.getByRole('button', { name: 'Open Ship a tested library', exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Open Ship a tested library', exact: true }).click();
  await expect(page.getByTestId('task-detail-notes')).toHaveText('A real form, with saved data and native navigation.');
  await page.getByRole('switch', { name: 'Task complete', exact: true }).click();
  await expect(page.getByText('Completed', { exact: true })).toBeVisible();
  await page.getByTestId('delete-task').click();
  await expect(page.getByRole('dialog', { name: 'Delete this task?' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Ship a tested library', exact: true })).toBeVisible();
  await page.getByTestId('delete-task').click();
  await page.getByRole('button', { name: 'Confirm delete', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your tasks', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open Ship a tested library', exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Open Ship a tested library', exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('tasks.png'), fullPage: true });
});

test('persists appearance and uses the system-theme option', async ({ page }) => {
  await page.goto('/settings');
  await expect(page.getByTestId('theme-setting')).toHaveText('Appearance: system');
  await page.getByRole('switch', { name: 'Dark mode', exact: true }).click();
  await expect(page.getByTestId('theme-setting')).toHaveText('Appearance: dark');
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Dark mode', exact: true })).toBeChecked();
  await page.screenshot({ path: test.info().outputPath('dark-settings.png'), fullPage: true });
  await page.getByRole('button', { name: 'Use device theme', exact: true }).click();
  await expect(page.getByTestId('theme-setting')).toHaveText('Appearance: system');
});

test('offers explicit recovery without overwriting corrupted storage', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('purenative.tasks.v1', 'unreadable'));
  await page.goto('/');
  await expect(page.getByText('Your saved data needs attention', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.localStorage.getItem('purenative.tasks.v1'))).toBe('unreadable');
  await page.getByRole('button', { name: 'Reset local data', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  expect(await page.evaluate(() => window.localStorage.getItem('purenative.tasks.v1'))).toBe('unreadable');
  await page.getByRole('button', { name: 'Reset local data', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm reset', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your tasks', exact: true })).toBeVisible();
});

test('a directly opened form returns home and its dialog fits a short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/new');
  await page.getByTestId('task-title').fill('Landscape task');
  await page.getByTestId('save-task-header').click();
  await expect(page.getByRole('heading', { name: 'Your tasks', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open Landscape task', exact: true }).click();
  await page.getByTestId('delete-task').click();
  const dialog = page.getByRole('dialog', { name: 'Delete this task?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Confirm delete', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your tasks', exact: true })).toBeVisible();
});
