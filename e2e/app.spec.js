import { open, expect, test, checkAccessibility } from './support.js';

test('abre o app sem erros no console nem violação da CSP', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { name: 'O que você quer estudar?' })).toBeVisible();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  await checkAccessibility(page, 'Início');

  for (const [route, title] of [
    ['texto', 'Cole seu texto aqui'],
    ['palavras', 'Estudar palavras'],
    ['frases', 'Estudar frases'],
    ['revisar', 'Abrir arquivo para estudar ou revisar'],
  ]) {
    await page.goto(`./#/${route}`);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await checkAccessibility(page, title);
  }
});

test('troca o idioma da interface', async ({ page }) => {
  await open(page);
  await page.selectOption('#idiomaInterface', 'en-US');
  await expect(page.getByRole('heading', { name: 'What would you like to study?' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await checkAccessibility(page, 'Início em inglês');

  await page.selectOption('#idiomaInterface', 'ja-JP');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja-JP');
  await expect(page.getByRole('heading', { name: '何を学習しますか？' })).toBeVisible();
  await checkAccessibility(page, 'Início em japonês');

  await page.selectOption('#idiomaInterface', 'pt-BR');
  await expect(page.getByRole('heading', { name: 'O que você quer estudar?' })).toBeVisible();
});

test('alterna o tema escuro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  const lightBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor
  );

  await page.click('#btnTema');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#btnTema')).toHaveAttribute('aria-pressed', 'true');
  const darkBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(darkBackground).not.toBe(lightBackground);
  await checkAccessibility(page, 'Início no tema escuro');

  await page.click('#btnTema');
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('segue o tema escuro do sistema', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
