import { open, expect, test, checkAccessibility } from './support.js';

test('abre o app sem erros no console nem violação da CSP', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { name: 'O que você quer fazer hoje?' })).toBeVisible();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  await checkAccessibility(page, 'Início');

  for (const [route, title] of [
    ['texto', 'Cole seu texto aqui'],
    ['palavras', 'Estudar palavras'],
    ['frases', 'Estudar frases'],
    ['revisar', 'Abrir arquivo para estudar ou revisar'],
    ['idiomas', 'Idiomas'],
    ['apoie', '💜 Apoie o projeto'],
  ]) {
    await page.goto(`./#/${route}`);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await checkAccessibility(page, title);
  }
});

test('troca o idioma da interface', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.selectOption('#uiLanguage', 'en-US');
  const theme = page.locator('#btnTheme');
  await theme.press('Enter');
  await expect(theme).toBeFocused();
  await expect(theme).toHaveAccessibleName('Switch to light mode');
  await expect(theme).toHaveAttribute('title', 'Light mode');
  await checkAccessibility(page, 'Tema escuro em inglês');
  await page.selectOption('#uiLanguage', 'pt-BR');
  await expect(theme).toHaveAccessibleName('Ativar modo claro');
  await expect(theme).toHaveAttribute('title', 'Modo claro');
  await theme.press('Space');
  for (const locale of ['fr-FR', 'ru-RU', 'it-IT', 'zh-CN', 'es-ES']) {
    await page.selectOption('#uiLanguage', locale);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320
    );
  }
  await page.selectOption('#uiLanguage', 'en-US');
  await expect(
    page.getByRole('heading', { name: 'What would you like to do today?' })
  ).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await checkAccessibility(page, 'Início em inglês');

  await page.selectOption('#uiLanguage', 'ja-JP');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja-JP');
  await expect(page.getByRole('heading', { name: '今日は何をしますか？' })).toBeVisible();
  await checkAccessibility(page, 'Início em japonês');

  await page.selectOption('#uiLanguage', 'pt-BR');
  await expect(page.getByRole('heading', { name: 'O que você quer fazer hoje?' })).toBeVisible();
});

test('alterna o tema escuro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  const lightBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor
  );

  await page.click('#btnTheme');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#btnTheme')).toHaveAttribute('aria-pressed', 'true');
  const darkBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(darkBackground).not.toBe(lightBackground);
  await checkAccessibility(page, 'Início no tema escuro');

  await page.click('#btnTheme');
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('segue o tema escuro do sistema', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
