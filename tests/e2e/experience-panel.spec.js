import { expect, test } from '@playwright/test';

const trigger = (page) => page.getByRole('button', { name: 'Open work experience details' });
const tray = (page) => page.getByRole('dialog', { name: 'Experience', exact: true });

test('experience panel shows the completed W Soft Labs dates and opens detailed work history', async ({ page }) => {
  await page.goto('/');

  const experiencePanel = page.locator('.experience-panel');
  await expect(trigger(page)).toBeVisible();
  await expect(trigger(page)).toBeEnabled();
  await expect(experiencePanel.getByText('Oct 2024 — Dec 2026', { exact: true })).toBeVisible();
  await expect(experiencePanel.getByText('Oct 2024 — Present', { exact: true })).toHaveCount(0);

  await trigger(page).click();
  await expect(tray(page)).toBeVisible();
  const wSoftLabs = tray(page).locator('.experience-detail').filter({ hasText: 'W Soft Labs' });
  await expect(wSoftLabs.getByRole('heading', { name: 'W Soft Labs' })).toBeVisible();
  await expect(wSoftLabs.getByText('October 2024 — December 2026', { exact: true })).toBeVisible();
  await expect(wSoftLabs.getByText('October 2024 — Present', { exact: true })).toHaveCount(0);
  await expect(wSoftLabs.getByText('Develop and release a native Android app with Kotlin and Jetpack Compose.')).toBeVisible();
  await expect(wSoftLabs.getByText('Bitbucket Pipelines', { exact: true })).toBeVisible();

  await expect(page.locator('.site-frame')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(tray(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
  await expect(page.locator('.site-frame')).not.toHaveAttribute('inert');
});

test('experience panel closes from its close button on mobile', async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/'); await trigger(page).scrollIntoViewIfNeeded(); await trigger(page).click(); await expect(tray(page)).toBeVisible(); await expect(tray(page).getByRole('button', { name: 'Close work experience details' })).toBeInViewport(); await tray(page).getByRole('button', { name: 'Close work experience details' }).click(); await expect(tray(page)).toBeHidden(); });
