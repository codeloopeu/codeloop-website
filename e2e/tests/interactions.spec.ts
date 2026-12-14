import { test, expect, openSite } from './fixtures';

test.describe('desktop', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop interactions');
  });

  test('services slider follows the slide navigation', async ({ page }) => {
    await openSite(page);
    const links = page.locator('.js-service');

    await links.nth(2).click();

    await expect(links.nth(2)).toHaveClass(/c-slide-nav__link--active/);
    await expect(links.nth(0)).not.toHaveClass(/c-slide-nav__link--active/);
    await expect(page.locator('.c-slider--services .c-slider__slide').nth(2)).toHaveClass(/c-slider__slide--active/);
  });

  test('testimonial slider moves to a clicked slide', async ({ page }) => {
    await openSite(page);
    const slides = page.locator('.c-slider--testimony .c-slider__slide');
    await expect(slides.nth(1)).toHaveClass(/c-slider__slide--active/);

    await slides.nth(2).click();

    await expect(slides.nth(2)).toHaveClass(/c-slider__slide--active/);
    await expect(slides.nth(1)).not.toHaveClass(/c-slider__slide--active/);
  });

  test('form label rises on focus and stays raised while the field has a value', async ({ page }) => {
    await openSite(page);
    const label = page.locator('label[for="contact-form-name"]');
    const input = page.locator('#contact-form-name');

    await expect(label).not.toHaveCSS('bottom', '0px');
    await input.focus();
    await expect(label).toHaveCSS('bottom', '0px');
    await input.fill('Jan');
    await input.blur();
    await expect(label).toHaveCSS('bottom', '0px');
    await input.fill('');
    await input.blur();
    await expect(label).not.toHaveCSS('bottom', '0px');
  });

  test('empty form shows validation errors and sends nothing', async ({ page, api }) => {
    await openSite(page);

    await page.locator('#form-send-btn').click();

    await expect(page.locator('#contact-form :invalid')).toHaveCount(3);
    await expect(page.locator('#contact-form-name ~ .invalid-feedback')).toHaveCSS('opacity', '1');
    await expect(page.locator('#contact-form-message ~ .invalid-feedback')).toHaveCSS('opacity', '0');
    expect(api.callsTo('mail.php')).toEqual([]);
  });

  test('valid form sends the message and shows the success info', async ({ page, api }) => {
    await openSite(page);

    await fillForm(page);
    await page.locator('#form-send-btn').click();

    await expect(page.locator('.js-msgSent')).toHaveClass(/show/);
    await expect(page.locator('.js-msgNotSent')).not.toHaveClass(/show/);
    await expect(page.locator('#contact-form-name')).toHaveValue('');
    expect(api.callsTo('mail.php').map((call) => call.body)).toEqual([
      { name: 'Jan Kowalski', email: 'jan@example.com', body: 'Hello from the e2e test' },
    ]);
  });

  test('failed sending shows the failure info', async ({ page, api }) => {
    api.mailStatus = 500;
    await openSite(page);

    await fillForm(page);
    await page.locator('#form-send-btn').click();

    await expect(page.locator('.js-msgNotSent')).toHaveClass(/show/);
    await expect(page.locator('.js-msgSent')).not.toHaveClass(/show/);
  });
});

test.describe('cookie banner', () => {
  test.use({ acceptCookies: false });

  test('is shown until closed and stays closed after reload', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'checked once');
    await openSite(page);
    const banner = page.locator('.c-cookie-info');
    await expect(banner).toBeVisible();

    await page.locator('#alert-close-btn').click();

    await expect(banner).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('cookieCodeloopAccepted'))).toBe('true');
    await page.reload();
    await expect(banner).toBeHidden();
  });
});

test('mobile menu opens and closes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'mobile menu exists only on small screens');
  await openSite(page);
  const menu = page.locator('.c-nav__menu');
  const toggle = page.locator('#nav-menu-toggle');

  await toggle.click();
  await expect(menu).toHaveClass(/h-open/);
  await expect(page.locator('#nav-contact-link')).toBeVisible();

  await page.locator('#nav-contact-link').click();
  await expect(menu).not.toHaveClass(/h-open/);
});

async function fillForm(page: import('@playwright/test').Page) {
  await page.locator('#contact-form-name').fill('Jan Kowalski');
  await page.locator('#contact-form-email').fill('jan@example.com');
  await page.locator('#contact-form-message').fill('Hello from the e2e test');
  // The real input is hidden behind a styled box and an invisible error box, so the click goes to it directly.
  await page.locator('#form-checkbox').dispatchEvent('click');
  await expect(page.locator('#form-checkbox')).toBeChecked();
}
