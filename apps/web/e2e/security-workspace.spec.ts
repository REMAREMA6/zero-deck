import { expect, test, type Page } from '@playwright/test';

const profile = {
  accountId: '00000000-0000-4000-8000-000000000001',
  sessionId: '00000000-0000-4000-8000-000000000002',
  email: 'screen-test@example.invalid',
  emailVerified: true,
};

async function authenticate(page: Page) {
  await page.route('**/api/session', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ profile }),
    }),
  );
}

async function openDashboard(page: Page) {
  await authenticate(page);
  await page.goto('/security');
  await expect(page.getByText('Your security', { exact: true })).toBeVisible();
}

async function submitWebsiteCheck(
  page: Page,
  response: { status: number; body: Record<string, unknown> },
) {
  await page.route('**/api/url-checks', (route) =>
    route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    }),
  );
  const dashboardUrlInput = page.getByLabel('Website URL to check');
  if (await dashboardUrlInput.count()) {
    await dashboardUrlInput.fill('https://reputation.example/path');
    await page.getByRole('button', { name: 'Check', exact: true }).click();
  }
  await expect(page.getByText('Check a website link', { exact: true })).toBeVisible();
  await page.getByLabel('Website link').fill('https://reputation.example/path');
  await page
    .getByLabel('Consent to sharing this URL with the approved reputation provider')
    .click();
  const checkButton = page.getByRole('button', { name: 'Check link', exact: true });
  await expect(checkButton).toBeEnabled();
  const requestPromise = page.waitForRequest(
    (request) => request.url().endsWith('/api/url-checks') && request.method() === 'POST',
  );
  await checkButton.click();
  const request = await requestPromise;
  return JSON.parse(request.postData() ?? '{}') as { url: string; consent: boolean };
}

const viewports = [
  { name: 'small-phone', width: 320, height: 720 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1680', width: 1680, height: 1050 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'wide-desktop-2560', width: 2560, height: 1440 },
];

for (const viewport of viewports) {
  test(`dashboard layout and empty state at ${viewport.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await openDashboard(page);
    await expect(page.getByText('Recent scan activity', { exact: true })).toBeVisible();
    await expect(page.getByText('No completed scans yet', { exact: true })).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
    if (viewport.name === 'wide-desktop-2560') {
      const frame = page.getByTestId('security-workspace-frame');
      const bounds = await frame.boundingBox();
      expect(bounds?.width).toBe(1440);
      expect(Math.abs((bounds!.x + bounds!.width / 2) - 1280)).toBeLessThanOrEqual(1);
    }

    await page.screenshot({
      path: testInfo.outputPath(`dashboard-${viewport.name}.png`),
      fullPage: true,
    });
  });
}

test('account and authentication navigation remain reachable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDashboard(page);
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole('button', { name: 'Open security workspace' })).toBeVisible();
  await page.getByRole('button', { name: 'Open security workspace' }).click();
  await expect(page.getByText('Your security', { exact: true })).toBeVisible();
});

test('unauthenticated users are redirected before the security workspace renders', async ({
  page,
}) => {
  await page.route('**/api/session', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: 'UNAUTHENTICATED' } }),
    }),
  );
  await page.goto('/security');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText('Your security', { exact: true })).toHaveCount(0);
});

test('file selection reads metadata only and reports the unavailable analysis state', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.setViewportSize({ width: 390, height: 844 });
  await openDashboard(page);

  await page.getByRole('button', { name: 'Scan file', exact: true }).click();
  await expect(page.getByText('Choose a file to review', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole('button', { name: 'Open security workspace' }).click();
  await expect(page.getByText('Your security', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Scan file', exact: true }).click();
  await expect(page.getByText('Choose a file to review', { exact: true })).toBeVisible();

  const continueButton = page.getByRole('button', {
    name: 'Continue to analysis status',
    exact: true,
  });
  await expect(continueButton).toBeDisabled();

  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Browse device', exact: true }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: 'review-only.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('This content must not be read or uploaded by the selection screen.'),
  });

  await expect(page.getByText('Selected: review-only.txt', { exact: true })).toBeVisible();
  await expect(continueButton).toBeEnabled();
  await continueButton.click();

  await expect(page.getByText('Analysis unavailable', { exact: true })).toBeVisible();
  await expect(page.getByText('No scan was started.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'View analysis status', exact: true }).click();
  await expect(page.getByText('Failed: Could not decide', { exact: true })).toBeVisible();
  await expect(
    page
      .getByText('The file could not be analysed by the available local engine.', { exact: true })
      .first(),
  ).toBeVisible();

  expect(requests.some((url) => url.includes('/api/') && !url.includes('/api/session'))).toBe(
    false,
  );
});

test('website check requires consent and never fetches the destination in the browser', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDashboard(page);
  let destinationRequested = false;
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'reputation.example') destinationRequested = true;
  });

  await page.route('**/api/url-checks', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        error: {
          code: 'URL_PROVIDER_UNAVAILABLE',
          message: 'No approved website reputation provider is configured.',
        },
      }),
    }),
  );

  await page.getByLabel('Website URL to check').fill('https://reputation.example/path');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByText('Check a website link', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole('button', { name: 'Open security workspace' }).click();
  await expect(page.getByText('Your security', { exact: true })).toBeVisible();
  await page.getByLabel('Website URL to check').fill('https://reputation.example/path');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByText('Check a website link', { exact: true })).toBeVisible();
  const checkButton = page.getByRole('button', { name: 'Check link', exact: true });
  await expect(checkButton).toBeDisabled();
  await page.getByLabel('Website link').fill('https://reputation.example/path');
  await page
    .getByLabel('Consent to sharing this URL with the approved reputation provider')
    .click();
  await expect(checkButton).toBeEnabled();

  const requestPromise = page.waitForRequest(
    (request) => request.url().endsWith('/api/url-checks') && request.method() === 'POST',
  );
  await checkButton.click();
  const request = await requestPromise;
  expect(JSON.parse(request.postData() ?? '{}')).toEqual({
    url: 'https://reputation.example/path',
    consent: true,
  });
  await expect(page.getByText('Check unavailable', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/No approved provider response was available/).first()).toBeVisible();
  expect(destinationRequested).toBe(false);
});

test('website result keeps denied and cancelled states distinct', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDashboard(page);
  const denied = await submitWebsiteCheck(page, {
    status: 403,
    body: {
      error: { code: 'URL_CHECK_NOT_ELIGIBLE', message: 'An active Pro entitlement is required.' },
    },
  });
  expect(denied).toEqual({ url: 'https://reputation.example/path', consent: true });
  await expect(page.getByText('Check not authorized', { exact: true }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Check another link', exact: true }).click();
  const cancelled = await submitWebsiteCheck(page, {
    status: 409,
    body: {
      error: { code: 'URL_CHECK_CANCELLED', message: 'Authorization changed during this check.' },
    },
  });
  expect(cancelled.consent).toBe(true);
  await expect(page.getByText('Check cancelled', { exact: true }).first()).toBeVisible();
});

test('no-known-match and inconclusive URL results are not presented as safe', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDashboard(page);
  await submitWebsiteCheck(page, {
    status: 200,
    body: { verdict: 'no_match', explanation: 'The provider returned no known match.' },
  });
  await expect(page.getByText('No known match', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('No known match is not a safety guarantee.', { exact: true }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Check another link', exact: true }).click();
  await submitWebsiteCheck(page, {
    status: 200,
    body: { verdict: 'inconclusive', explanation: 'The provider could not decide.' },
  });
  await expect(page.getByText('Could not decide', { exact: true }).first()).toBeVisible();
});

test('quarantine list and details show unavailable states without invented records', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDashboard(page);
  await page.getByText('Quarantine', { exact: true }).first().click();
  await expect(
    page.getByText(
      'Quarantine is not available in this build. No files are stored or isolated here.',
    ),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole('button', { name: 'Open security workspace' }).click();
  await expect(page.getByText('Your security', { exact: true })).toBeVisible();
  await page.getByText('Quarantine', { exact: true }).first().click();
  await page.getByRole('button', { name: 'View quarantine details', exact: true }).click();
  await expect(page.getByText('Quarantine details unavailable', { exact: true })).toBeVisible();
  await expect(page.getByText(/No quarantined item is available to display/)).toBeVisible();
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
});
