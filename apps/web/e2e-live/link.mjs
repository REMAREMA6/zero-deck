// A new account checks links on a deployed site. It waits for Pro to be granted.
import { chromium } from '@playwright/test';
import { randomBytes } from 'node:crypto';

const base = process.env.BASE_URL;
const email = `live-link-${process.env.GITHUB_RUN_ID}@sunfernlabs.com`;
const password = randomBytes(18).toString('base64url');
const browser = await chromium.launch();
const page = await browser.newPage();

await page.goto(`${base}/register`, { waitUntil: 'networkidle' });
await page.fill('#register-email', email);
await page.fill('#register-password', password);
await page.getByRole('button', { name: 'Create account' }).click();
await page.getByRole('status').waitFor();
await page.goto(`${base}/login`, { waitUntil: 'networkidle' });
await page.fill('#login-email', email);
await page.fill('#login-password', password);
await page.locator('form button[type=submit]').click();
await page.waitForURL(/account|security/);
console.log('account ready', email);

async function check(url) {
  await page.goto(`${base}/security`);
  await page.getByTestId('dashboard-url-input').fill(url);
  await page.getByTestId('dashboard-url-check').click();
  await page.getByTestId('url-sharing-consent').click();
  await page.getByTestId('check-link').click();
  await page.getByText('Link scan result').waitFor();
  await page.waitForTimeout(6000);
  return (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 420);
}

let first = await check('https://example.org');
console.log('before Pro:', first);
for (let i = 0; i < 40 && /not authorized/i.test(first); i++) {
  await page.waitForTimeout(10000);
  first = await check('https://example.org');
}
console.log('example.org:', first);
console.log('malware test:', await check('https://malware.testcategory.com'));
console.log('phishing test:', await check('https://phishing.testcategory.com'));
await browser.close();
