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


test('guest can furnish, drag, save, and restore My Home', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/');
  await page.getByRole('button', { name: /Enter the village/ }).click();
  await expect(page.locator('.hud-title')).toBeVisible({ timeout: 15_000 });

  await page.getByRole('button', { name: /My Home/ }).click();
  await expect(page.locator('.interior-hud')).toContainText('MY HOME');
  await page.getByRole('button', { name: /Armchair/ }).click();

  const canvas = page.locator('canvas');
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  const zoom = Math.min(bounds!.width / 1350, bounds!.height / 800, 1);
  const from = {
    x: bounds!.x + bounds!.width / 2 + (680 - 1100) * zoom,
    y: bounds!.y + bounds!.height / 2 + (514 - 580) * zoom,
  };
  const to = {
    x: bounds!.x + bounds!.width / 2 + (970 - 1100) * zoom,
    y: bounds!.y + bounds!.height / 2 + (514 - 580) * zoom,
  };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();

  await page.getByRole('button', { name: 'Save room' }).click();
  await expect.poll(() => page.evaluate(() => {
    const raw = localStorage.getItem('christmas-evermore:guest:home:v1');
    return raw ? JSON.parse(raw).items[0]?.x : null;
  })).toBe(4);

  await page.reload();
  await page.getByRole('button', { name: /Enter the village/ }).click();
  await expect(page.locator('.hud-title')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /My Home/ }).click();
  await expect(page.locator('.interior-hud')).toContainText('MY HOME');
  await expect.poll(() => page.evaluate(() => {
    const raw = localStorage.getItem('christmas-evermore:guest:home:v1');
    return raw ? JSON.parse(raw).items[0]?.x : null;
  })).toBe(4);
  await page.screenshot({ path: 'test-results/evermore-personal-home.png', fullPage: true });
});
