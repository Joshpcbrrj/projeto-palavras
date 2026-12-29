import guards from './scripts/eslint-guards.js';
import js from '@eslint/js';
import compat from 'eslint-plugin-compat';
import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules/**',
      'coverage/**',
      'dist/**',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['js/**/*.js'],
    plugins: { guards },
    rules: { 'guards/html': 'error', 'guards/privacy': 'error' },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
    },
  },
  // Piso de navegadores (README, "Navegadores atendidos"; Prompt 23): acusa as APIs acima
  // do `browserslist` do package.json. A sintaxe e os métodos estáticos novos ficam com os
  // testes de tests/project.test.js e tests/epub-exporter.test.js (lookbehind).
  {
    ...compat.configs['flat/recommended'],
    files: ['js/**/*.js', 'sw.js'],
  },
  {
    files: ['sw.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.serviceworker },
    },
  },
  {
    files: ['tests/**/*.js', 'e2e/**/*.js', 'scripts/**/*.js', '*.config.js'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
  },
  {
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },
];
