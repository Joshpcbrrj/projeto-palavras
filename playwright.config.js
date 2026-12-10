import { defineConfig, devices } from '@playwright/test';

/**
 * Testes de ponta a ponta (Prompt 18): o app servido como no GitHub Pages, em Chromium,
 * Firefox e WebKit (o mais perto do Safari que dá para testar de graça), em largura de
 * computador e de celular (390 px). Ver CONTRIBUTING.md, "Testes de ponta a ponta".
 */
const PORTA = 4173;
const CI = Boolean(process.env.CI);

const NAVEGADORES = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
};

// Celular: só a largura e o toque. `isMobile` não existe no Firefox, e o layout do app
// depende da largura, não do agente do navegador.
const CELULAR = { viewport: { width: 390, height: 844 }, hasTouch: true };

export default defineConfig({
  testDir: './e2e',
  // A CI roda um navegador por job (`--project=chromium*`), com dois workers por job.
  fullyParallel: true,
  forbidOnly: CI,
  // Uma nova tentativa na CI: as bibliotecas de PDF e EPUB vêm da CDN, como no site.
  retries: CI ? 1 : 0,
  workers: CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORTA}/`,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    acceptDownloads: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: Object.entries(NAVEGADORES).flatMap(([nome, aparelho]) => [
    { name: nome, use: { ...aparelho } },
    { name: `${nome}-celular`, use: { ...aparelho, ...CELULAR } },
  ]),
  webServer: {
    command: 'node e2e/servidor.js',
    url: `http://127.0.0.1:${PORTA}/`,
    reuseExistingServer: !CI,
    env: { PORTA_E2E: String(PORTA) },
  },
});
