# Builds the site, lints the PHP files and prepares the Playwright tests. Context: the repo root.
# Run through e2e/run.sh. Everything is linux/amd64, so the screenshots match locally and in CI.

# Until the upgrade the site builds only on Node 12.
FROM node:12 AS site
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY .eslintrc .stylelintrc postcss.config.js webpack.config.js ./
COPY lib lib
COPY src src
RUN yarn build

FROM php:8.3-cli AS php-lint
COPY --from=site /app/dist/api /api
RUN find /api -name '*.php' -print0 | xargs -0 -n1 php -l && touch /php-lint-ok

FROM mcr.microsoft.com/playwright:v1.66.0-noble AS tests
WORKDIR /e2e
COPY e2e/package.json e2e/package-lock.json ./
RUN npm ci
COPY --from=php-lint /php-lint-ok /tmp/php-lint-ok
COPY --from=site /app/dist /site
COPY e2e ./
ENV SITE_DIR=/site CI=1
CMD ["npx", "playwright", "test"]
