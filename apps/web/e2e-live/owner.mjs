// Owner switches link checking on and grants Pro; a user then checks links.
// The owner account must already exist and have a verified email.
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL ?? 'http://localhost:3000';
const owner = process.env.OWNER_EMAIL;
const password = process.env.OWNER_PASSWORD;
const user = `link-${Date.now()}@sunfernlabs.com`;
const userPassword = 'a long test password';
const browser = await chromium.launch(
  process.env.CHROME ? { executablePath: process.env.CHROME } : {},
);

async function signedIn(email, secret, register) {
  const page = await (await browser.newContext()).newPage();
  if (register) {
    await page.goto(`${base}/register`);
    await page.fill('#register-email', email);
    await page.fill('#register-password', secret);
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.getByRole('status').waitFor();
  }
  await page.goto(`${base}/login`);
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill(secret);
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/account|security/);
  return page;
}

async function check(page, url) {
  await page.goto(`${base}/security`);
  await page.getByTestId('dashboard-url-input').fill(url);
  await page.getByTestId('dashboard-url-check').click();
  await page.getByTestId('url-sharing-consent').click();
  await page.getByTestId('check-link').click();
  await page.getByText('Link scan result').waitFor();
  await page.waitForTimeout(8000);
  const text = await page.locator('body').innerText();
  console.log(url, '->', text.replace(/\s+/g, ' ').slice(0, 320));
}

const userPage = await signedIn(user, userPassword, true);
await check(userPage, 'https://example.org');

const ownerPage = await signedIn(owner, password, false);
await ownerPage.goto(`${base}/owner`);
await ownerPage.getByText(/Link checking is (on|off)\./).waitFor();
const on = ownerPage.getByRole('button', { name: 'Turn link checking on' });
if (await on.count()) await on.click();
await ownerPage.fill('#pro-email', user);
await ownerPage.getByRole('button', { name: 'Give Pro' }).click();
await ownerPage.getByText(`${user} now has Pro.`).waitFor();
console.log('owner: link checking on, Pro granted');

await check(userPage, 'https://example.org');
await check(userPage, 'https://malware.testcategory.com');
await browser.close();
