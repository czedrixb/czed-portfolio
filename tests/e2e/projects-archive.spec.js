import { expect, test } from '@playwright/test';

test('project archive lists, filters, attributes, and protects unnamed work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  await expect(page.locator('.project-panel')).toHaveCount(5);
  const archiveLink = page.getByRole('link', { name: /View all projects/ });
  await expect(archiveLink).toHaveAttribute('href', '/projects');
  await page.addStyleTag({ content: '.skip-link { display: none !important; }' });
  await page.screenshot({ path: 'docs/verification/projects-archive-homepage-after.png', fullPage: true });

  await archiveLink.click({ force: true });
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole('heading', { name: 'All projects.' })).toBeVisible();

  const cards = page.locator('.archive-card');
  await expect(cards).toHaveCount(6);
  expect(await cards.locator('h2').allTextContents()).toEqual([
    'Sentrix',
    'Forkcast',
    'Arawan',
    'Tindahan',
    'My Notes',
    'W Labs',
  ]);

  await expect(cards.getByText('Worked with W Labs', { exact: true })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Visit W Labs live site' })).toHaveAttribute('href', 'https://wlabs.space/ko');
  await page.getByRole('button', { name: 'Go to project page 2' }).click({ force: true });
  await expect(cards).toHaveCount(2);
  await expect(cards.locator('h2')).toHaveText(['Human Green Plus', 'Scalp Care Platform']);
  await expect(cards.getByText('Worked with W Labs', { exact: true })).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Visit Human Green Plus live site' })).toHaveAttribute('href', 'https://www.humangreen.kr/');
  await expect(page.locator('a[target="_blank"][rel="noopener noreferrer"]')).toHaveCount(1);

  const anonymousCard = page.locator('[data-project="Scalp Care Platform"]');
  const anonymousDetails = anonymousCard.getByRole('button', { name: 'Open Scalp Care Platform project details' });
  await expect(anonymousCard.locator('a')).toHaveCount(0);
  await expect(anonymousDetails).toBeVisible();
  await expect(anonymousCard.locator('img')).toHaveCount(2);
  const restrictedName = ['Cafu', 'ne'].join('');
  const restrictedHost = ['cafu', 'ne.wsoftlabs.dev'].join('');
  const markup = (await page.content()).toLowerCase();
  expect(markup).not.toContain(restrictedName.toLowerCase());
  expect(markup).not.toContain(restrictedHost.toLowerCase());

  await page.getByRole('button', { name: /^Websites/ }).click({ force: true });
  await expect(cards).toHaveCount(2);
  await expect(cards.locator('h2')).toHaveText(['W Labs', 'Human Green Plus']);

  await page.getByRole('button', { name: /^Mobile/ }).click({ force: true });
  await expect(cards).toHaveCount(1);
  await expect(cards.locator('h2')).toHaveText('Scalp Care Platform');

  await page.getByRole('button', { name: /^Web Apps/ }).click({ force: true });
  await expect(cards).toHaveCount(6);

  await page.getByRole('button', { name: /^All/ }).click({ force: true });
  await expect(cards).toHaveCount(6);
  await page.screenshot({ path: 'docs/verification/projects-archive-desktop.png', fullPage: true });

  await page.getByRole('button', { name: 'Go to project page 2' }).click({ force: true });
  await expect(cards).toHaveCount(2);
  await anonymousDetails.click({ force: true });
  const anonymousDialog = page.getByRole('dialog', { name: 'Scalp Care Platform', exact: true });
  await expect(anonymousDialog).toBeVisible();
  await anonymousDialog.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)));
  await expect(anonymousDialog.locator('.lime-button')).toHaveCount(0);
  await expect(anonymousDialog.locator('.thumbnails button')).toHaveCount(4);
  await expect(anonymousDialog.locator('.gallery-stage img')).toHaveAttribute('src', '/images/scalp-platform-web.png');
  await anonymousDialog.getByRole('button', { name: 'Show screenshot 2', exact: true }).click({ force: true });
  await expect(anonymousDialog.locator('.gallery-stage img')).toHaveAttribute('src', '/images/scalp-platform-mobile.png');
  await expect(anonymousDialog.locator('.gallery-stage img')).toHaveClass(/decoded/);
  await anonymousDialog.getByRole('button', { name: 'Show screenshot 3', exact: true }).click({ force: true });
  await expect(anonymousDialog.locator('.gallery-stage img')).toHaveAttribute('src', '/images/scalp-platform-quality-check.png');
  await anonymousDialog.getByRole('button', { name: 'Show screenshot 4', exact: true }).click({ force: true });
  await expect(anonymousDialog.locator('.gallery-stage img')).toHaveAttribute('src', '/images/scalp-platform-history.png');
  await expect(anonymousDialog.locator('.gallery-stage img')).toHaveClass(/decoded/);
  await anonymousDialog.evaluate(element => element.scrollTo({ top: 0 }));
  await page.screenshot({ path: 'docs/verification/scalp-platform-details.png' });
  await anonymousDialog.getByRole('button', { name: 'Expand project image' }).click({ force: true });
  await expect(page.getByRole('dialog', { name: 'Expanded project image' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Expanded project image' })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(anonymousDialog).toBeHidden();
  await expect(anonymousDetails).toBeFocused();

  await page.getByRole('button', { name: 'Go to project page 1' }).click({ force: true });
  await page.getByRole('button', { name: 'Open Sentrix project details' }).click({ force: true });
  await expect(page.getByRole('dialog', { name: 'Sentrix', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.project-tray')).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects');
  await expect(page.getByRole('heading', { name: 'All projects.' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const mobileFilter = page.getByRole('button', { name: /^Mobile/ });
  await expect(mobileFilter).toBeVisible();
  await mobileFilter.click({ force: true });
  await expect(page.locator('.archive-card')).toHaveCount(1);
  await page.screenshot({ path: 'docs/verification/projects-archive-mobile.png', fullPage: true });
});
