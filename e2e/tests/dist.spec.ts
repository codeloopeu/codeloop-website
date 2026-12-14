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

test('dist/ holds the same files', () => {
  const files = listFiles(siteDir).sort();
  expect(files.join('\n') + '\n').toMatchSnapshot('dist-files.txt');
});

test('dist/ holds the files the server needs', () => {
  const required = [
    'index.html',
    'bundle.js',
    'main.css',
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
});
