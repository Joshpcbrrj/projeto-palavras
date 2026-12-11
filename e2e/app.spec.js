import { abrir, expect, test, verificarAcessibilidade } from './support.js';

test('abre o app sem erros no console nem violação da CSP', async ({ page }) => {
  await abrir(page);
  await expect(page.getByRole('heading', { name: 'O que você quer estudar?' })).toBeVisible();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  await verificarAcessibilidade(page, 'Início');

  for (const [rota, titulo] of [
    ['texto', 'Cole seu texto aqui'],
    ['palavras', 'Estudar palavras'],
    ['frases', 'Estudar frases'],
    ['revisar', 'Abrir arquivo para estudar ou revisar'],
  ]) {
    await page.goto(`./#/${rota}`);
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
    await verificarAcessibilidade(page, titulo);
  }
});

test('troca o idioma da interface', async ({ page }) => {
  await abrir(page);
  await page.selectOption('#idiomaInterface', 'en-US');
  await expect(page.getByRole('heading', { name: 'What would you like to study?' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await verificarAcessibilidade(page, 'Início em inglês');

  await page.selectOption('#idiomaInterface', 'ja-JP');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja-JP');
  await expect(page.getByRole('heading', { name: '何を学習しますか？' })).toBeVisible();
  await verificarAcessibilidade(page, 'Início em japonês');

  await page.selectOption('#idiomaInterface', 'pt-BR');
  await expect(page.getByRole('heading', { name: 'O que você quer estudar?' })).toBeVisible();
});

test('alterna o tema escuro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await abrir(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  const fundoClaro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.click('#btnTema');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#btnTema')).toHaveAttribute('aria-pressed', 'true');
  const fundoEscuro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(fundoEscuro).not.toBe(fundoClaro);
  await verificarAcessibilidade(page, 'Início no tema escuro');

  await page.click('#btnTema');
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('segue o tema escuro do sistema', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await abrir(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
