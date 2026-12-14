# Codeloop Website

[Codeloop](http://codeloop.eu/) - Fresh software by experienced developers.

## Technologies

* JavaScript ES2015+
* Sass
* HTML5
* Vite (Lightning CSS for prefixes and minification)
* ESLint and stylelint
* pnpm, Node 26

No runtime libraries: plain DOM and `fetch`, an own grid (`src/css/styles/_grid.scss`) and an own scroll-snap slider (`src/js/slides.js`). Fonts are self-hosted in `src/css/fonts/`.

## Codestyle

ESLint with the recommended rules and [@stylistic](https://eslint.style/) (`eslint.config.js`) for JavaScript, [stylelint-config-standard-scss](https://github.com/stylelint-scss/stylelint-config-standard-scss) (`stylelint.config.js`) for Sass:

```
pnpm lint
```

Images are committed already optimised; optimise new ones by hand before committing.

## Git hooks

Enable the pre-commit hook that blocks committing credentials (`.user.ini`, `liquibase.properties`, passwords, tokens):

```
git config core.hooksPath .githooks
```

## Build

Node version in `.node-version`, pnpm version in `packageManager` in `package.json`.

### Install dependencies

```
pnpm install
```

### Build

```
pnpm build
```

The site goes to `dist/`. Files in `src/public/` (PHP API, `.htaccess`, runtime images, PDFs) are copied as they are.

### Dev

```
pnpm dev
open http://localhost:3000/
```

## Deploy

Every push to `main` deploys the site: after lint and the E2E tests pass, `.github/workflows/e2e.yml` uploads the tested `dist/` to the FTP server (FTPS, `s148.cyber-folks.pl`, `public_html/`). Only changed files are sent, and files removed from the build (old hashed assets) are deleted from the server. Run it by hand with "Run workflow" on `main` in GitHub Actions.

Repository secrets: `FTP_USERNAME` and `FTP_PASSWORD` of the FTP account whose home is the codeloop.eu directory. The database password stays on the server in `api/.user.ini` and is never uploaded or deleted.

## Screenshots

### Desktop


### Tablet


### Mobile

## E2E tests and screenshots

`e2e/` holds Playwright tests of the built site: the files in `dist/`, a clean page load, content and SEO tags, interactions, tracking calls and screenshots of every section (desktop 1440 px, phone 375 px). Network requests outside localhost are blocked and the API is mocked, so the tests never touch production.

Run everything (build in Docker, PHP lint, tests) with Docker only:

```
e2e/run.sh
```

When a test fails, open `e2e/playwright-report/index.html`: for screenshots it shows the baseline, the actual image and the diff. Update the baselines only after you accept the change on purpose:

```
e2e/run.sh --update-snapshots
```

The baselines come from the pre-upgrade build. Every step of the technology upgrade must pass without updating them. GitHub Actions runs the same script on every pull request and push to `main` (`.github/workflows/e2e.yml`).

