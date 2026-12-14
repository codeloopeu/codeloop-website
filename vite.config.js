import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: 'src',
  resolve: {
    alias: {
      js: fromRoot('./src/js'),
      css: fromRoot('./src/css'),
      session: fromRoot('./lib/session.js')
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        // The SCSS still uses @import, global Sass functions and darken/lighten; migrate to @use separately.
        silenceDeprecations: ['import', 'global-builtin', 'color-functions']
      }
    }
  },
  build: {
    outDir: '../dist',
    cssMinify: 'esbuild',
    emptyOutDir: true
  },
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT || 3000)
  }
});
