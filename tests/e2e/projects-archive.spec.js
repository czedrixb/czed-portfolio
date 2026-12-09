import { expect, test } from '@playwright/test';

test('project archive shows complete stacks, new W Labs work, and sanitized galleries', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects');

  await expect(page.getByRole('heading', { name: 'All projects.' })).toBeVisible();
  const allFilter = page.getByRole('button', { name: /^All 18$/ });
  await expect(allFilter).toBeVisible();
  await expect(allFilter).toBeEnabled({ timeout: 30_000 });
  await expect(page.getByRole('button', { name: /^Personal 5$/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Websites 10$/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Web Apps 8$/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Mobile 2$/ })).toBeVisible();

  const cards = page.locator('.archive-card');
  await expect(cards).toHaveCount(6);
  await expect(cards.getByText('Personal project', { exact: true })).toHaveCount(5);
  await page.getByRole('button', { name: /^Personal 5$/ }).click();
  await expect(cards.locator('h2')).toHaveText(['Sentrix', 'Forkcast', 'Arawan', 'Tindahan', 'My Notes']);
  await allFilter.click();
  await page.getByRole('button', { name: 'Go to project page 2' }).click();
  await expect(page.locator('.filter-status')).toContainText('Showing 7');
  await expect(cards.locator('h2')).toHaveText([
    'Human Green Plus',
    'UNDULIX',
    'YumTrack',
    'Scalp Care Platform',
    'MyBizHub',
    'AZIZ Projects Managed to Perform',
  ]);
  await expect(cards.getByText('Worked with W Labs', { exact: true })).toHaveCount(4);
  const undulix = cards.filter({ hasText: 'UNDULIX' });
  await expect(undulix.getByText('Frontend website only', { exact: true })).toBeVisible();
  await expect(undulix.locator('.archive-tech li')).toHaveText([
    'Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Supabase', 'PostgreSQL', 'Mailgun',
  ]);
  const yumTrack = cards.filter({ hasText: 'YumTrack' });
  await expect(yumTrack.locator('.archive-tech li')).toHaveCount(14);
  await yumTrack.getByRole('button', { name: 'Open YumTrack project details' }).click();
  const yumTrackDialog = page.getByRole('dialog', { name: 'YumTrack', exact: true });
  await expect(yumTrackDialog.locator('.thumbnails button')).toHaveCount(4);
  for (const n of [1, 2, 3, 4]) {
    await yumTrackDialog.getByRole('button', { name: `Show screenshot ${n}`, exact: true }).click();
    await expect(yumTrackDialog.locator('.gallery-stage img')).toHaveClass(/decoded/);
    expect(await yumTrackDialog.locator('.gallery-stage img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  }
  await page.screenshot({ path: testInfo.outputPath('yumtrack-modal-after.png') });
  await page.keyboard.press('Escape');
  await expect(yumTrackDialog).toBeHidden();
  await expect(page.getByRole('link', { name: 'Visit MyBizHub live site' })).toHaveAttribute('href', 'https://mybizhubph.com/');

  await page.getByRole('button', { name: 'Go to project page 3' }).click();
  await expect(page.locator('.filter-status')).toContainText('Showing 13');
  await expect(cards.locator('h2')).toHaveText([
    'Allbee Foods',
    'Muhlach Bakery',
    'Photopro Trading Corp.',
    'Azure Property Solutions Inc.',
    'Anisabel Suites',
    'Hospital Operations Platform',
  ]);
  await expect(cards.getByText('Worked with R Web Solutions', { exact: true })).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'Visit Muhlach Bakery live site' })).toHaveAttribute('href', 'https://muhlach.com.ph/');
  await expect(cards.filter({ hasText: 'Muhlach Bakery' })).toContainText('PayMongo payment processing, and Lalamove delivery integration');
  await expect(cards.filter({ hasText: 'Muhlach Bakery' }).locator('.archive-tech li')).toHaveText(['Laravel', 'Bootstrap', 'PayMongo', 'Lalamove']);
  await expect(page.getByRole('link', { name: 'Visit Photopro Trading Corp. live site' })).toHaveAttribute('href', 'https://photoprotradingcorp.com/');
  await expect(cards.filter({ hasText: 'Photopro Trading Corp.' })).toContainText('PayMongo payment processing, and Transportify delivery integration');
  await expect(page.getByRole('link', { name: 'Visit Azure Property Solutions Inc. live site' })).toHaveAttribute('href', 'https://azurepropertysolutionsinc.com/');
  await expect(page.getByRole('link', { name: 'Visit Anisabel Suites live site' })).toHaveAttribute('href', 'https://www.anisabelsuites.com/');
  await page.screenshot({ path: testInfo.outputPath('projects-archive-after.png'), fullPage: true });

  const privateCard = page.locator('[data-project="Hospital Operations Platform"]');
  await expect(privateCard.locator('a')).toHaveCount(0);
  await privateCard.getByRole('button', { name: 'Open Hospital Operations Platform project details' }).click();
  const dialog = page.getByRole('dialog', { name: 'Hospital Operations Platform', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/cross-platform hospital operations interface/)).toBeVisible();
  await expect(dialog.locator('.lime-button')).toHaveCount(0);
  await expect(dialog.locator('.gallery-stage img')).toHaveAttribute('src', '/images/r-web/hospital-platform/dashboard.png');
  await expect(dialog.locator('.thumbnails button')).toHaveCount(4);
  for (const n of [1, 2, 3, 4]) {
    await dialog.getByRole('button', { name: `Show screenshot ${n}`, exact: true }).click();
    await expect(dialog.locator('.gallery-stage img')).toHaveClass(/decoded/);
    expect(await dialog.locator('.gallery-stage img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  }
  await page.screenshot({ path: testInfo.outputPath('hospital-platform-after.png') });

  const markup = (await page.content()).toLowerCase();
  expect(markup).not.toContain(['ddh', 'udds'].join('-'));
  expect(markup).not.toContain(['udds', 'rwebcloud', 'net'].join('.'));

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: /^Websites 10$/ }).click();
  await expect(cards).toHaveCount(6);
  await expect(cards.locator('h2')).toHaveText([
    'W Labs', 'Human Green Plus', 'UNDULIX', 'MyBizHub', 'AZIZ Projects Managed to Perform', 'Allbee Foods',
  ]);
  await page.getByRole('button', { name: 'Go to project page 2' }).click();
  await expect(cards.locator('h2')).toHaveText([
    'Muhlach Bakery',
    'Photopro Trading Corp.',
    'Azure Property Solutions Inc.',
    'Anisabel Suites',
  ]);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects');
  await expect(page.getByRole('button', { name: /^All 18$/ })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole('button', { name: /^Mobile 2$/ }).click();
  await expect(cards.locator('h2')).toHaveText(['Scalp Care Platform', 'Hospital Operations Platform']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
