import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';

export default [
  {
    // lib/session.js is a vendored third-party script.
    ignores: ['dist/', 'e2e/', 'src/public/', 'lib/', '.agents/', '.claude/']
  },
  {
    // Directives left from the airbnb config name rules that are no longer enabled.
    linterOptions: { reportUnusedDisableDirectives: 'off' }
  },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: {
      globals: globals.browser
    }
  },
  {
    files: ['*.config.js'],
    languageOptions: {
      globals: globals.node
    }
  },
  {
    plugins: {
      '@stylistic': stylistic
    },
    rules: {
      'no-param-reassign': ['error', { props: false }],
      'no-shadow': ['error', { allow: ['_'] }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-useless-assignment': 'off',
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: 'error',
      '@stylistic/indent': ['error', 2],
      '@stylistic/semi': ['error', 'always'],
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
      '@stylistic/comma-dangle': ['error', 'never'],
      '@stylistic/arrow-parens': ['error', 'always'],
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
      '@stylistic/keyword-spacing': 'error',
      '@stylistic/space-before-blocks': 'error',
      '@stylistic/space-infix-ops': 'error',
      '@stylistic/comma-spacing': 'error',
      '@stylistic/key-spacing': 'error',
      '@stylistic/no-trailing-spaces': 'error',
      '@stylistic/eol-last': 'error',
      '@stylistic/no-multiple-empty-lines': ['error', { max: 1 }]
    }
  }
];
