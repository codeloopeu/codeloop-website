import { test as base, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

export { expect };

export type ApiCall = { endpoint: string; body: Record<string, unknown> };

type Api = {
  calls: ApiCall[];
  mailStatus: number;
  callsTo(endpoint: string): ApiCall[];
};

type Fixtures = {
  acceptCookies: boolean;
  api: Api;
  pageErrors: string[];
};

const fontsDir = path.join(__dirname, '..', 'fixtures', 'google-fonts');
const cors = { 'Access-Control-Allow-Origin': '*' };
const ipinfo = { ip: '192.0.2.1', city: 'Warsaw', region: 'Mazovia', country: 'PL', loc: '52.2298,21.0118', timezone: 'Europe/Warsaw' };

export const test = base.extend<Fixtures>({
  acceptCookies: [true, { option: true }],

  // Blocks every request outside localhost and answers the site's API and third-party calls itself,
  // so tests never touch production, send no e-mails and need no internet.
  api: [async ({ context, acceptCookies }, use) => {
    const api: Api = {
      calls: [],
      mailStatus: 200,
      callsTo(endpoint) {
        return this.calls.filter((call) => call.endpoint === endpoint);
      },
    };

    if (acceptCookies) {
      await context.addInitScript(() => {
        try {
          localStorage.setItem('cookieCodeloopAccepted', 'true');
        } catch {
          // about:blank has no localStorage
        }
      });
    }

    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.hostname === 'localhost') {
        return route.continue();
      }
      if (url.hostname === 'www.codeloop.eu' && url.pathname.startsWith('/api/')) {
        const endpoint = path.basename(url.pathname);
        api.calls.push({ endpoint, body: JSON.parse(request.postData() || '{}') });
        const status = endpoint === 'mail.php' ? api.mailStatus : 200;
        return route.fulfill({ status, headers: cors, contentType: 'text/plain', body: '' });
      }
      if (url.hostname === 'ipinfo.io') {
        return route.fulfill({ headers: cors, json: ipinfo });
      }
      if (url.hostname === 'fonts.googleapis.com') {
        return route.fulfill({ contentType: 'text/css', path: path.join(fontsDir, 'source-sans-pro.css') });
      }
      if (url.hostname === 'fonts.gstatic.com') {
        const file = path.join(fontsDir, path.basename(url.pathname));
        if (fs.existsSync(file)) {
          return route.fulfill({ headers: cors, contentType: 'font/woff2', path: file });
        }
      }
      return route.abort('blockedbyclient');
    });

    await use(api);
  }, { auto: true }],

  // Console errors and uncaught exceptions, without the expected errors of blocked third-party requests.
  pageErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      const source = message.location().url;
      const blockedThirdParty = message.text().startsWith('Failed to load resource') && !source.startsWith('http://localhost');
      if (message.type() === 'error' && !blockedThirdParty) {
        errors.push(`console: ${message.text()} (${source})`);
      }
    });
    await use(errors);
  },
});

export async function openSite(page: Page) {
  await page.goto('/');
  await page.waitForLoadState('load');
  // fonts.ready only covers faces that already started loading; load every declared face before screenshots.
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.fonts, (face) => face.load()));
    await document.fonts.ready;
  });
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete));
}

// Stops the testimonial autoplay and puts both sliders back on their initial slides, without animation.
export async function freezeSliders(page: Page) {
  await page.evaluate(() => {
    type SwiperEl = HTMLElement & { swiper: any };
    const services = (document.querySelector('.swiper-services') as SwiperEl).swiper;
    const testimony = (document.querySelector('.swiper-testimony') as SwiperEl).swiper;
    testimony.autoplay.stop();
    testimony.slideToLoop(1, 0, false);
    services.slideTo(0, 0, false);
  });
}
