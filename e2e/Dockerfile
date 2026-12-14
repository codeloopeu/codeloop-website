# Builds the site, lints the PHP files and prepares the Playwright tests. Context: the repo root.
# Run through e2e/run.sh. Everything is linux/amd64, so the screenshots match locally and in CI.

# Set by e2e/run.sh from @playwright/test in e2e/package.json, so the image always matches the test runner.
ARG PLAYWRIGHT_VERSION

FROM node:26 AS site
WORKDIR /app
# Node 25+ ships without Corepack, so pnpm is installed explicitly (version from packageManager).
RUN npm install -g pnpm@12.27.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY vite.config.js postcss.config.js ./
COPY lib lib
COPY src src
RUN pnpm build

FROM php:8.3-cli AS php-lint
COPY --from=site /app/dist/api /api
RUN find /api -name '*.php' -print0 | xargs -0 -n1 php -l && touch /php-lint-ok

FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble AS tests
WORKDIR /e2e
RUN npm install -g pnpm@12.27.0
COPY e2e/package.json e2e/pnpm-lock.yaml e2e/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY --from=php-lint /php-lint-ok /tmp/php-lint-ok
COPY --from=site /app/dist /site
COPY e2e ./
ENV SITE_DIR=/site CI=1
CMD ["pnpm", "exec", "playwright", "test"]
