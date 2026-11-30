import { appendFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('live production Codespace Web and API readiness plus unauthenticated workspace redirect', async ({
  page,
  request,
}) => {
  const evidenceDir = process.env.EVIDENCE;
  const pageErrors: string[] = [];
  const relevantResponses: Array<{ url: string; status: number }> = [];

  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('response', (response) => {
    if (
      response.url().includes('/api/session') ||
      response.url().includes('/api/url-checks') ||
      response.url().includes(':4000/')
    ) {
      relevantResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const apiHealthResponse = await request.get('http://127.0.0.1:4000/health/ready');
  const apiHealthBody = await apiHealthResponse.json();
  expect(apiHealthResponse.status()).toBe(200);
  expect(apiHealthBody).toEqual({ status: 'ready' });

  const homeResponse = await page.goto('http://127.0.0.1:3000/');
  expect(homeResponse?.status()).toBe(200);
  const homeHeading = (await page.locator('#hero-title').textContent())?.replace(/\\s+/g, ' ').trim();
  expect(homeHeading).toContain('See clearly.');
  expect(homeHeading).toContain('Stay in control.');

  if (evidenceDir) {
    await page.screenshot({
      path: `${evidenceDir}/live-production-home.png`,
      fullPage: true,
    });
  }

  const sessionResponse = await request.get('http://127.0.0.1:3000/api/session');
  const sessionBody = await sessionResponse.json();
  expect(sessionResponse.status()).toBe(401);
  expect(sessionBody?.error?.code).toBe('UNAUTHENTICATED');

  const securityResponse = await page.goto('http://127.0.0.1:3000/security');
  expect(securityResponse?.status()).toBe(200);
  await expect(page).toHaveURL(/\\/login$/);
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await expect(page.locator('#login-email')).toBeVisible();
  await expect(page.locator('#login-password')).toBeVisible();

  if (evidenceDir) {
    await page.screenshot({
      path: `${evidenceDir}/live-production-auth-redirect.png`,
      fullPage: true,
    });
  }

  expect(pageErrors).toEqual([]);
  const observation = {
    scenario: 'live_production_codespace_web_api_and_auth_redirect',
    api: {
      healthStatus: apiHealthResponse.status(),
      healthBody: apiHealthBody,
    },
    web: {
      homeStatus: homeResponse?.status(),
      homeHeading,
      securityRouteStatus: securityResponse?.status(),
      finalUrl: page.url(),
      loginHeading: await page.getByRole('heading', { name: 'Welcome back.' }).textContent(),
      loginEmailVisible: await page.locator('#login-email').isVisible(),
      loginPasswordVisible: await page.locator('#login-password').isVisible(),
    },
    sessionProbe: {
      status: sessionResponse.status(),
      body: sessionBody,
    },
    relevantResponses,
    pageErrors,
  };
  if (evidenceDir) {
    appendFileSync(
      `${evidenceDir}/live-production-runtime-observations.ndjson`,
      `${JSON.stringify(observation)}\\n`,
    );
  }
});
