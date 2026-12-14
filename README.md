# Codeloop Website

[Codeloop](http://codeloop.eu/) - Fresh software by experienced developers.

## Technologies

* JavaScript ES6
* Sass
* HTML5
* jQuery 3.3
* Bootstrap 4.1
* Webpack
* eslint
* stylelint
* postcss and autoprefixer
* imagemin-webpack-plugin
* swiper

## Codestyle

We use use [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript) for JavaScript and [Primer Stylelint Config](https://github.com/primer/primer/tree/master/tools/stylelint-config-primer) for Sass.

## Git hooks

Enable the pre-commit hook that blocks committing credentials (`.user.ini`, `liquibase.properties`, passwords, tokens):

```
git config core.hooksPath .githooks
```

## Webpack

### Install dependencies

```
yarn
```

### Build

```
yarn build
```

### Dev

```
yarn start
open http://localhost:3000/
```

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

The baselines come from the pre-upgrade build. Every step of the technology upgrade must pass without updating them. GitHub Actions runs the same script on every pull request and push to `master` (`.github/workflows/e2e.yml`).

