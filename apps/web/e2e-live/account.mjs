// Real account life cycle on the live site: register, sign in, every account button, delete.
import { chromium } from '@playwright/test';
import { randomBytes } from 'node:crypto';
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
const email = `live-account-${Date.now()}@sunfernlabs.com`;
const password = randomBytes(18).toString('base64url');
const open = (path) => page.goto(base + path, { waitUntil: 'networkidle' });
const button = (name) => page.getByRole('button', { name, exact: true });
const check = (label, ok) => {
  console.log(ok ? 'ok  ' : 'FAIL', label);
  if (!ok) process.exitCode = 1;
};
async function signIn() {
  await open('/login');
  await page.fill('#login-email', email);
  await page.fill('#login-password', password);
  await button('Sign in').click();
}
async function signedIn() {
  await signIn();
  await page.waitForURL(/\/account/);
  await page.getByText(email).waitFor();
}

await open('/register');
await page.fill('#register-email', email);
await page.fill('#register-password', password);
await button('Create account').click();
await page.getByRole('status').waitFor();
check('register', true);

await signedIn();
check('sign in', true);
await button('Rotate session credential').click();
await page.waitForTimeout(3000);
await open('/account');
await page.getByText(email).waitFor();
check('rotate session keeps you signed in', true);
await button('Open security workspace').click();
await page.waitForURL(/\/security/);
check('open security workspace', true);
await open('/account');
await button('Sign out').click();
await page.waitForURL((url) => url.pathname === '/');
// The redirect leaves a request open, so the network never goes idle here.
await page.goto(base + '/security');
await page.waitForURL(/\/login/);
check('sign out closes the workspace', true);
await signedIn();
await button('Sign out all devices').click();
await page.waitForURL((url) => url.pathname === '/');
check('sign out all devices', true);
await signedIn();
await button('Delete account').click();
await button('Cancel').click();
check('cancel deletion', (await page.locator('#deletion-password').count()) === 0);
await button('Delete account').click();
await page.fill('#deletion-password', password);
await page.fill('#deletion-confirmation', 'DELETE MY ACCOUNT');
await button('Confirm account deletion').click();
await page.getByText('Account access is disabled. Personal data').waitFor();
check('delete account', true);
await signIn();
await page.getByRole('alert').filter({ hasText: /./ }).first().waitFor();
check('deleted account cannot sign in', page.url().includes('/login'));
await page.goto(base + '/file-analysis');
await page.waitForURL(/\/(security|login)/);
check('old file page goes to the real scanner', !page.url().includes('file-analysis'));
for (const path of ['/', '/login', '/register', '/recover', '/verify']) {
  await open(path);
  const links = await page.locator('a[href^="/"]').evaluateAll((all) => all.map((a) => a.href));
  for (const link of new Set(links)) {
    const status = (await page.request.get(link)).status();
    if (status >= 400) check(`${path} links to ${link} (${status})`, false);
  }
}
check('page links', true);
check('no page errors ' + errors.join('; '), errors.length === 0);
await browser.close();
