import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const siteDir = path.resolve(process.env.SITE_DIR || path.join(__dirname, '..', '..', 'dist'));

function listFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [path.relative(siteDir, full)];
  });
}

// Vite adds a content hash to the names in assets/ (index-D2tEe1qz.css); the snapshot keeps the names without it.
const withoutHash = (file: string) => file.replace(/^(assets\/.+)-[A-Za-z0-9_-]{8}(\.\w+)$/, '$1$2');

test('dist/ holds the same files', () => {
  const files = listFiles(siteDir).map(withoutHash).sort();
  expect(files.join('\n') + '\n').toMatchSnapshot('dist-files.txt');
});

test('dist/ holds the files the server needs', () => {
  const required = [
    'index.html',
    '.htaccess',
    'api/mail.php',
    'api/s.php',
    'api/t.php',
    'api/e.php',
    'api/helpers/DatabaseHelper.php',
    'static/cookie-policy.pdf',
    'static/privacy-policy.pdf',
    'sitemap.xml',
    'robots.txt',
    'manifest.json',
  ];
  for (const file of required) {
    expect(fs.existsSync(path.join(siteDir, file)), file).toBe(true);
  }
  expect(fs.readFileSync(path.join(siteDir, '.htaccess'), 'utf8')).toContain('RewriteCond %{HTTPS} !=on');

  const html = fs.readFileSync(path.join(siteDir, 'index.html'), 'utf8');
  const bundles = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((match) => match[1]);
  expect(bundles.some((file) => file.endsWith('.js')), 'index.html loads a JS bundle').toBe(true);
  expect(bundles.some((file) => file.endsWith('.css')), 'index.html loads a CSS bundle').toBe(true);
  for (const file of bundles) {
    expect(fs.existsSync(path.join(siteDir, file)), file).toBe(true);
  }
});
