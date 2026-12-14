import { expect, test } from '@playwright/test';

test('guest can enter Evermore, change weather, and keep local gifts and settings', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('evermore-e2e-started')) {
      localStorage.clear();
      sessionStorage.setItem('evermore-e2e-started', '1');
    }
  });

  await page.goto('/');
  await expect(page.locator('.intro-copy h1')).toContainText('Somewhere, winter');
  await page.getByRole('button', { name: /Enter the village/ }).click();
  await expect(page.locator('.hud-title')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('canvas')).toBeVisible();
  await page.screenshot({ path: 'test-results/evermore-village.png', fullPage: true });

  await page.getByRole('button', { name: 'Change snowfall intensity' }).click();
  await expect(page.locator('.weather-button')).toContainText('Winter storm');

  await page.getByRole('button', { name: /Footprints/ }).click();
  await expect(page.locator('.personal-panel h2')).toHaveText('Footprints');
  await page.getByRole('button', { name: 'Close footprints' }).click();

  await page.getByRole('button', { name: /Gifts/ }).click();
  await page.getByRole('button', { name: 'Wrap a little gift' }).click();
  await expect(page.locator('.personal-panel')).toContainText('A little star');
  await page.screenshot({ path: 'test-results/evermore-gift-shelf.png', fullPage: true });
  await page.getByRole('button', { name: 'Open gift' }).click();
  await expect(page.locator('.personal-panel')).toContainText('Already opened');

  await page.reload();
  await page.getByRole('button', { name: /Enter the village/ }).click();
  await expect(page.locator('.hud-title')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.weather-button')).toContainText('Winter storm');
  await page.getByRole('button', { name: /Gifts/ }).click();
  await expect(page.locator('.personal-panel')).toContainText('Already opened');
  await page.screenshot({ path: 'test-results/evermore-restored-guest.png', fullPage: true });
  expect(pageErrors).toEqual([]);
});
