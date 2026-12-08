import { writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

test.use({ screenshot: 'off', trace: 'off', video: 'off' });

type RuntimeCapture = {
  network: Array<Record<string, unknown>>;
  console: Array<Record<string, unknown>>;
  pageErrors: string[];
};

const runtimeCaptures = new WeakMap<Page, RuntimeCapture>();

function safeUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.hostname === '127.0.0.1' && url.port === '3100' && url.pathname.startsWith('/api/')) {
      return `${url.origin}${url.pathname}`;
    }
    return '[redacted-url]';
  } catch {
    return '[unparseable-url]';
  }
}

function redactDiagnosticText(value: string) {
  return value
    .replace(/\bhttps?:\/\/[^\s"'<>]+/gi, '[redacted URL]')
    .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\b/gi, '[redacted host]');
}

test.beforeEach(async ({ page }) => {
  const capture: RuntimeCapture = { network: [], console: [], pageErrors: [] };
  runtimeCaptures.set(page, capture);
  page.on('request', (request) =>
    capture.network.push({
      stage: 'request',
      method: request.method(),
      url: safeUrl(request.url()),
    }),
  );
  page.on('response', (response) =>
    capture.network.push({
      stage: 'response',
      status: response.status(),
      url: safeUrl(response.url()),
    }),
  );
  page.on('requestfailed', (request) =>
    capture.network.push({
      stage: 'request-failed',
      method: request.method(),
      url: safeUrl(request.url()),
      failure: redactDiagnosticText(request.failure()?.errorText ?? 'unknown'),
    }),
  );
  page.on('console', (message) =>
    capture.console.push({
      type: message.type(),
      text: redactDiagnosticText(message.text()).slice(0, 1200),
    }),
  );
  page.on('pageerror', (error) => capture.pageErrors.push(redactDiagnosticText(error.message)));

  await page.addInitScript(() => {
    const trace: Array<Record<string, unknown>> = [];
    const redactDiagnosticText = (value: string) =>
      value
        .replace(/\bhttps?:\/\/[^\s"'<>]+/gi, '[redacted URL]')
        .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\b/gi, '[redacted host]');
    (
      window as Window & { __zdRuntimeEvidence?: Array<Record<string, unknown>> }
    ).__zdRuntimeEvidence = trace;
    const describe = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      const element = target as HTMLElement;
      return {
        tag: element.tagName.toLowerCase(),
        id: element.id || null,
        role: element.getAttribute('role'),
        ariaLabel: redactDiagnosticText(element.getAttribute('aria-label') || '') || null,
        text: redactDiagnosticText((element.innerText || element.textContent || '').trim()).slice(
          0,
          240,
        ),
        value:
          'value' in element
            ? redactDiagnosticText(String((element as HTMLInputElement).value)).slice(0, 240)
            : undefined,
      };
    };
    for (const eventType of ['click', 'input', 'change', 'submit']) {
      document.addEventListener(
        eventType,
        (event) => {
          const target = describe(event.target);
          trace.push({ stage: 'event-received', eventType, target, time: performance.now() });
          window.setTimeout(() => {
            const menus = Array.from(
              document.querySelectorAll('[role="menu"], [role="menuitem"]'),
            ).map((element) => ({
              role: element.getAttribute('role'),
              text: redactDiagnosticText((element.textContent || '').trim()).slice(0, 160),
            }));
            trace.push({
              stage: 'after-event-dispatch',
              eventType,
              target,
              time: performance.now(),
              bodyText: redactDiagnosticText(document.body?.innerText || '').slice(0, 2400),
              menus,
            });
          }, 0);
        },
        true,
      );
    }
    const observer = new MutationObserver((records) => {
      if (trace.length >= 500) return;
      trace.push({
        stage: 'dom-mutation',
        time: performance.now(),
        count: records.length,
        addedNodes: records.reduce((total, record) => total + record.addedNodes.length, 0),
        removedNodes: records.reduce((total, record) => total + record.removedNodes.length, 0),
      });
    });
    observer.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'aria-expanded'],
    });
  });
});

test.afterEach(async ({ page }, testInfo) => {
  const capture = runtimeCaptures.get(page) ?? { network: [], console: [], pageErrors: [] };
  const pageState = await page
    .evaluate(() => {
      const redactDiagnosticText = (value: string) =>
        value
          .replace(/\bhttps?:\/\/[^\s"'<>]+/gi, '[redacted URL]')
          .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\b/gi, '[redacted host]');
      const interactive = Array.from(
        document.querySelectorAll(
          'button, a, input, select, textarea, [role="button"], [role="menu"], [role="menuitem"], [role="dialog"], [role="alert"]',
        ),
      ).map((node) => {
        const element = node as HTMLElement;
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const x = Math.max(0, Math.min(window.innerWidth - 1, rect.left + rect.width / 2));
        const y = Math.max(0, Math.min(window.innerHeight - 1, rect.top + rect.height / 2));
        const top = document.elementFromPoint(x, y);
        const intersectsViewport =
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > 0 &&
          rect.right > 0 &&
          rect.top < window.innerHeight &&
          rect.left < window.innerWidth;
        return {
          tag: element.tagName.toLowerCase(),
          id: element.id || null,
          role: element.getAttribute('role'),
          ariaLabel: element.getAttribute('aria-label'),
          text: redactDiagnosticText((element.innerText || element.textContent || '').trim()).slice(
            0,
            240,
          ),
          disabled:
            'disabled' in element ? Boolean((element as HTMLButtonElement).disabled) : false,
          bounds: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          style: {
            display: style.display,
            visibility: style.visibility,
            opacity: style.opacity,
            position: style.position,
            zIndex: style.zIndex,
            overflow: style.overflow,
          },
          visibleByLayout:
            intersectsViewport &&
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            Number(style.opacity) > 0,
          centerCoveredBy:
            top && top !== element && !element.contains(top)
              ? {
                  tag: (top as HTMLElement).tagName.toLowerCase(),
                  id: (top as HTMLElement).id || null,
                }
              : null,
        };
      });
      const overflowCandidates = Array.from(document.querySelectorAll('body *'))
        .map((node) => {
          const element = node as HTMLElement;
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          const ancestors: Array<Record<string, unknown>> = [];
          let parent = element.parentElement;
          while (parent && ancestors.length < 7) {
            const parentRect = parent.getBoundingClientRect();
            const parentStyle = getComputedStyle(parent);
            ancestors.push({
              tag: parent.tagName.toLowerCase(),
              id: parent.id || null,
              className: typeof parent.className === 'string' ? parent.className.slice(0, 240) : '',
              bounds: {
                x: parentRect.x,
                y: parentRect.y,
                width: parentRect.width,
                height: parentRect.height,
                right: parentRect.right,
              },
              clientWidth: parent.clientWidth,
              scrollWidth: parent.scrollWidth,
              overflowX: parentStyle.overflowX,
            });
            parent = parent.parentElement;
          }
          return {
            tag: element.tagName.toLowerCase(),
            id: element.id || null,
            className: typeof element.className === 'string' ? element.className.slice(0, 240) : '',
            text: redactDiagnosticText(
              (element.innerText || element.textContent || '').trim(),
            ).slice(0, 160),
            bounds: {
              x: rect.x,
              y: rect.y,
              width: rect.width,
              height: rect.height,
              right: rect.right,
            },
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
            overflowX: style.overflowX,
            ancestors,
          };
        })
        .filter(
          (item) =>
            item.bounds.x < -1 ||
            item.bounds.right > window.innerWidth + 1 ||
            item.scrollWidth > item.clientWidth + 1,
        )
        .slice(0, 60);
      return {
        url: `${location.origin}${location.pathname}`,
        title: document.title,
        readyState: document.readyState,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        scroll: {
          width: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
          x: window.scrollX,
          y: window.scrollY,
        },
        bodyText: redactDiagnosticText(document.body?.innerText || '').slice(0, 12000),
        domSnapshot: redactDiagnosticText(document.body?.innerHTML || '').slice(0, 60000),
        interactiveElements: interactive,
        overflowCandidates,
        eventTrace:
          (window as Window & { __zdRuntimeEvidence?: Array<Record<string, unknown>> })
            .__zdRuntimeEvidence ?? [],
      };
    })
    .catch((error) => ({ captureError: String(error) }));

  const evidence = {
    test: {
      title: testInfo.title,
      file: testInfo.file,
      status: testInfo.status,
      expectedStatus: testInfo.expectedStatus,
      duration: testInfo.duration,
    },
    runtime: pageState,
    network: capture.network,
    console: capture.console,
    pageErrors: capture.pageErrors,
    instrumentationLimit:
      'Generic event/DOM/network capture does not prove a particular application handler function was invoked. Add a targeted spy or application trace marker when that distinction is necessary.',
  };
  if (testInfo.title.startsWith('website check requires explicit consent')) {
    expect(pageState).not.toHaveProperty('captureError');
    const serializedEvidence = JSON.stringify(evidence);
    for (const sensitiveValue of ['reputation.example', 'private=sentinel', 'clipboard-sentinel']) {
      expect(serializedEvidence).not.toContain(sensitiveValue);
    }
  }
  await writeFile(testInfo.outputPath('runtime-evidence.json'), JSON.stringify(evidence, null, 2));
  await page
    .screenshot({
      path: testInfo.outputPath('final-screen.png'),
      fullPage: true,
      mask: [page.getByText(/https?:\/\//), page.getByText(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/i)],
    })
    .catch(() => undefined);
});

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
    .getByLabel('Consent to sending this URL to ZeroDeck and its selected reputation provider')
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

    const horizontallyClippedElements = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body *'))
        .map((node) => {
          const element = node as HTMLElement;
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return {
            tag: element.tagName.toLowerCase(),
            text: (element.innerText || element.textContent || '').trim().slice(0, 120),
            left: rect.left,
            right: rect.right,
            visible:
              rect.width > 0 &&
              rect.height > 0 &&
              style.display !== 'none' &&
              style.visibility !== 'hidden' &&
              Number(style.opacity) > 0,
          };
        })
        .filter((item) => item.visible && (item.left < -1 || item.right > window.innerWidth + 1))
        .slice(0, 30),
    );
    expect(horizontallyClippedElements).toEqual([]);
    if (viewport.name === 'wide-desktop-2560') {
      const frame = page.getByTestId('security-workspace-frame');
      const bounds = await frame.boundingBox();
      expect(bounds?.width).toBe(1440);
      expect(Math.abs(bounds!.x + bounds!.width / 2 - 1280)).toBeLessThanOrEqual(1);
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

// Playwright does not allow worker-changing test.use() fixture overrides inside a describe group.
test.describe('website check consent privacy', () => {
  test('website check requires explicit consent, resets consent after edits, and never fetches the destination', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openDashboard(page);
    let destinationRequested = false;
    let urlCheckRequests = 0;
    page.on('request', (request) => {
      if (new URL(request.url()).hostname === 'reputation.example') destinationRequested = true;
      if (request.url().endsWith('/api/url-checks') && request.method() === 'POST') {
        urlCheckRequests += 1;
      }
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
    const consent = page.getByLabel(
      'Consent to sending this URL to ZeroDeck and its selected reputation provider',
    );
    await expect(
      page.getByText(/including its path, query parameters and any fragment/),
    ).toBeVisible();
    await expect(checkButton).toBeDisabled();
    await expect(consent).not.toBeChecked();
    expect(urlCheckRequests).toBe(0);

    const websiteInput = page.getByLabel('Website link');
    await websiteInput.fill('javascript:alert(1)');
    await websiteInput.press('Enter');
    await expect(page.getByText('Enter a valid HTTP or HTTPS URL', { exact: true })).toBeVisible();
    await expect(checkButton).toBeDisabled();
    expect(urlCheckRequests).toBe(0);

    await websiteInput.fill('https://reputation.example/path');
    await expect(checkButton).toBeDisabled();
    expect(urlCheckRequests).toBe(0);

    await consent.click();
    await expect(checkButton).toBeEnabled();
    await websiteInput.fill('https://reputation.example/changed?private=sentinel');
    await expect(consent).not.toBeChecked();
    await expect(checkButton).toBeDisabled();
    expect(urlCheckRequests).toBe(0);

    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.evaluate(async () => {
      await navigator.clipboard.writeText(
        'https://reputation.example/pasted?private=clipboard-sentinel',
      );
    });
    await page.getByText('Paste', { exact: true }).click();
    await expect(websiteInput).toHaveValue(
      'https://reputation.example/pasted?private=clipboard-sentinel',
    );
    await expect(consent).not.toBeChecked();
    await expect(checkButton).toBeDisabled();
    expect(urlCheckRequests).toBe(0);

    await consent.click();
    await expect(checkButton).toBeEnabled();
    const requestPromise = page.waitForRequest(
      (request) => request.url().endsWith('/api/url-checks') && request.method() === 'POST',
    );
    await checkButton.click();
    const request = await requestPromise;
    expect(JSON.parse(request.postData() ?? '{}')).toEqual({
      url: 'https://reputation.example/pasted?private=clipboard-sentinel',
      consent: true,
    });
    await expect(page.getByText('Check unavailable', { exact: true }).first()).toBeVisible();
    await expect(
      page.getByText(/No approved provider response was available/).first(),
    ).toBeVisible();
    expect(urlCheckRequests).toBe(1);
    expect(destinationRequested).toBe(false);
  });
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
