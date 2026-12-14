import { defineConfig } from '@playwright/test';

const port = 8080;
const screenshot = { maxDiffPixelRatio: 0.001, threshold: 0.01, animations: 'disabled', caret: 'hide' } as const;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // Baselines are always made in the same Linux amd64 Playwright image (e2e/run.sh), so no platform suffix.
  snapshotPathTemplate: '{testDir}/{testFileName}-snapshots/{projectName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: screenshot,
  },
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    // Same pixels on every CPU: no SIMD-specific Skia paths, no hinting, subpixel positioning or LCD text.
    launchOptions: {
      args: [
        '--disable-skia-runtime-opts',
        '--font-render-hinting=none',
        '--disable-font-subpixel-positioning',
        '--disable-lcd-text',
        '--force-color-profile=srgb',
      ],
    },
  },
  webServer: {
    command: 'node serve.js',
    env: { PORT: String(port) },
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'build',
      testMatch: 'dist.spec.ts',
    },
    {
      name: 'desktop',
      testIgnore: 'dist.spec.ts',
      use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } },
      // In CI, Chromium sometimes draws desktop text outside composited layers at another sub-pixel offset (up to 4% of pixels).
      expect: { toHaveScreenshot: { ...screenshot, maxDiffPixelRatio: 0.05 } },
    },
    {
      name: 'phone',
      testIgnore: 'dist.spec.ts',
      use: { browserName: 'chromium', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
  ],
});
