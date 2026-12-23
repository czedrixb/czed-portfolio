import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const resumePath = '/pdf/RESUME-2026-CZEDRIX-BARCENA.pdf';
const expectedSha256 = '3cade972295946647220bc809fe7d512248b35e7a81910e620ce3225e965a6e1';
const reportDir = process.env.RESUME_REPORT_DIR;
const phase = process.env.RESUME_PHASE || 'after';

test('portfolio CV links serve the updated resume PDF', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const cvLinks = page.getByRole('link', { name: /View (my|full) CV/ });
  await expect(cvLinks).toHaveCount(2);
  for (const link of await cvLinks.all()) {
    await expect(link).toHaveAttribute('href', resumePath);
    await expect(link).toHaveAttribute('target', '_blank');
  }

  await page.getByRole('button', { name: 'Open work experience details' }).click();
  const trayCvLink = page.getByRole('dialog').getByRole('link', { name: /View full CV/ });
  await expect(trayCvLink).toHaveAttribute('href', resumePath);
  await expect(trayCvLink).toHaveAttribute('target', '_blank');

  const response = await request.get(resumePath);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  const body = await response.body();
  expect(body.subarray(0, 5).toString()).toBe('%PDF-');

  if (phase === 'after') {
    expect(createHash('sha256').update(body).digest('hex')).toBe(expectedSha256);
  }

  if (reportDir) {
    mkdirSync(reportDir, { recursive: true });
    await page.locator('.experience-tray .tray-header').screenshot({
      path: `${reportDir}/resume-link-${phase}.png`,
    });
  }
});
