import { test, expect, openSite } from './fixtures';

test('page loads without errors and every local asset returns 200', async ({ page, pageErrors }) => {
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.url().startsWith('http://localhost') && response.status() >= 400) {
      failed.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith('http://localhost')) {
      failed.push(`${request.failure()?.errorText} ${request.url()}`);
    }
  });

  await openSite(page);
  await page.mouse.wheel(0, 20000);
  await page.waitForLoadState('networkidle');

  expect(failed).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('content and SEO tags stay the same', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'content is checked once');
  await openSite(page);

  const seo = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    meta: Array.from(document.querySelectorAll('meta[name], meta[property]')).map((meta) => ({
      key: meta.getAttribute('name') || meta.getAttribute('property'),
      content: meta.getAttribute('content'),
    })),
    links: Array.from(document.querySelectorAll('link[rel]')).map((link) => ({
      rel: link.getAttribute('rel'),
      // Vite adds a content hash to bundle names; keep the name without it.
      href: (link.getAttribute('href') || '').replace(/^(\/assets\/.+)-[A-Za-z0-9_-]{8}(\.\w+)$/, '$1$2'),
    })),
    anchors: Array.from(document.querySelectorAll('a[href]')).map((a) => ({
      href: a.getAttribute('href'),
      text: (a.textContent || '').trim().replace(/\s+/g, ' '),
    })),
  }));
  expect(JSON.stringify(seo, null, 2) + '\n').toMatchSnapshot('seo.json');

  const text = await page.locator('body').innerText();
  expect(text.replace(/[ \t]+\n/g, '\n').trim() + '\n').toMatchSnapshot('text.txt');
});
