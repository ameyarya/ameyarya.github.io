const { test, expect } = require('@playwright/test');
const { load } = require('./helpers');

test('build count follows the active filter', async ({ page }) => {
  await load(page);
  for (const filter of ['Hardware', 'Software', 'AI', 'All']) {
    await page.getByRole('button', { name: filter, exact: true }).click();
    const visible = await page.locator('.proj:visible').count();
    await expect(page.locator('#count')).toHaveText(String(visible));
  }
});

test('the featured rover opens even after filtering it out', async ({ page }) => {
  await load(page);
  await page.locator('[data-f="software"]').click();
  await expect(page.locator('#rover')).toBeHidden();
  await page.locator('#featured').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading')).toHaveText('Autonomous home rover');
  await expect(dialog.getByRole('link')).toHaveAttribute('href', 'https://github.com/ameyarya/autonomous-home-rover');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('[data-f="software"]')).toHaveAttribute('aria-pressed', 'true');
});

test('details match the selected build and never reuse stale links or images', async ({ page }) => {
  await load(page);
  const dialog = page.getByRole('dialog');
  for (const project of await page.locator('.proj').all()) {
    const title = await project.locator('h3').innerText();
    await project.getByRole('button').click();
    await expect(dialog.getByRole('heading')).toHaveText(title);
    await expect(dialog.locator('p')).not.toBeEmpty();
    await expect(dialog.locator('a')).toHaveCount(await project.locator('a').count());
    const illustrated = await project.locator('img').count() || title === 'Autonomous home rover';
    await expect(dialog.locator('img')).toHaveCount(illustrated ? 1 : 0);
    await dialog.getByRole('button', { name: 'Close details' }).click();
    await expect(dialog).toBeHidden();
  }
});
