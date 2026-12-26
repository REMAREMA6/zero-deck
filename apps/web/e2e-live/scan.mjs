import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const base = process.env.BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch(
  process.env.CHROME ? { executablePath: process.env.CHROME } : {},
);
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  ignoreHTTPSErrors: true,
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const email = `check-${Date.now()}@sunfernlabs.com`;
await page.goto(`${base}/register`, { waitUntil: 'networkidle' });
await page.fill('#register-email', email);
await page.fill('#register-password', 'a long test password');
await page.getByRole('button', { name: 'Create account' }).click();
await page.getByRole('status').waitFor();
await page.goto(`${base}/login`, { waitUntil: 'networkidle' });
await page.locator('input[type=email]').fill(email);
await page.locator('input[type=password]').fill('a long test password');
await page.locator('form button[type=submit]').click();
await page.waitForURL(/account|security/);
await page.goto(`${base}/security`);
async function scan(name, content, afterScan) {
  writeFileSync(`/tmp/e2e/${name}`, content);
  await page.getByText('Scan file', { exact: true }).first().click();
  const chooser = page.waitForEvent('filechooser', { timeout: 8000 });
  chooser.catch(() => {});
  await page.getByLabel('Browse device').click();
  await (await chooser).setFiles(`/tmp/e2e/${name}`);
  await page.getByLabel('Continue to analysis status').click();
  await page.getByText('Scan result').waitFor({ timeout: 60000 });
  await page.screenshot({ path: `/tmp/e2e/${name}.png` });
  console.log(
    name,
    (await page.locator('body').innerText()).match(
      /Threat confirmed|No known threat found|Could not decide/,
    )?.[0],
  );
  await afterScan?.();
  await page.getByText('Back to Home').first().click();
}
const eicar = ['X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR', '-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'].join(
  '',
);
const button = (name) => page.getByRole('button', { name }).first();
const see = (text) =>
  page
    .getByText(text)
    .first()
    .waitFor({ timeout: 60000 })
    .catch(async (e) => {
      await page.screenshot({ path: '/tmp/e2e/fail.png', fullPage: true });
      console.log((await page.locator('body').innerText()).slice(0, 1500));
      throw e;
    });
await scan('eicar.txt', eicar, async () => {
  await button('Move to quarantine').click();
  await see('An encrypted copy is in quarantine');
  await button('View quarantine').click();
  await see('eicar.txt');
  await page.reload();
  await page.getByText('Scan file', { exact: true }).first().waitFor();
  await button('Open quarantine')
    .or(page.getByText('Quarantine', { exact: true }))
    .first()
    .click();
  await see('eicar.txt');
  await button('Restore to downloads').click();
  await button('Yes, restore').click();
  await see('cannot be restored');
  await button('View details').click();
  await see('SHA-256');
  await button('Back to list').click();
  await button('Delete permanently').click();
  await button('Cancel').click();
  await see('eicar.txt');
  await button('Delete permanently').click();
  await button('Yes, delete').click();
  await see('No quarantined files');
  await page.screenshot({ path: '/tmp/e2e/quarantine-empty.png' });
  console.log('quarantine: saved, survived reload, restore blocked, details, delete ok');
});
await scan('notes.txt', `meeting notes ${Date.now()}`);
console.log('page errors:', errors.length, errors.slice(0, 3));
await browser.close();
