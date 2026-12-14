import { test, expect, openSite } from './fixtures';

const sections = [
  ['banner', '#banner'],
  ['services', '#services'],
  ['process', '#process'],
  ['technologies', '#technologies'],
  ['about', '#about'],
  ['testimony', '#testimony'],
  ['contact', '#form'],
  ['footer', '#footer'],
] as const;

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await openSite(page);
});

for (const [name, selector] of sections) {
  test(`section ${name}`, async ({ page }) => {
    const section = page.locator(selector);
    // Scroll to a whole pixel at or above the section top: a section that is not fully in view makes Playwright scroll on its own, to a fractional offset that varies between runs. Instant, because the page scrolls smoothly.
    await section.evaluate((el) => window.scrollTo({ top: Math.floor(el.getBoundingClientRect().top + window.scrollY), behavior: 'instant' }));
    await expect(section).toHaveScreenshot(`${name}.png`);
  });
}

test('mobile menu open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'mobile menu exists only on small screens');
  await page.locator('#nav-menu-toggle').click();
  await expect(page.locator('.c-nav__menu')).toHaveClass(/h-open/);
  await expect(page).toHaveScreenshot('menu-open.png');
});
