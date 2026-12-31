import {
  buildNotebook,
  checkAccessibility,
  expect,
  notebookFile,
  open,
  test,
  uploadFile,
} from './support.js';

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

test('carrega o catálogo do idioma só quando ele é escolhido', async ({ page }) => {
  const catalogs = [];
  page.on('request', (request) => {
    if (request.url().includes('/js/i18n/')) catalogs.push(new URL(request.url()).pathname);
  });
  await open(page);
  // O português é a origem: a abertura não importa nenhum catálogo.
  expect(catalogs).toEqual([]);
  await page.selectOption('#uiLanguage', 'en-US');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await page.selectOption('#uiLanguage', 'pt-BR');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.selectOption('#uiLanguage', 'en-US');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  // Reutilizado na visita: uma importação só.
  expect(catalogs).toEqual(['/js/i18n/en-US.js']);
});

test('trocas rápidas: vale o último idioma escolhido', async ({ page }) => {
  let release;
  const held = new Promise((resolve) => (release = resolve));
  await page.route('**/js/i18n/en-US.js', async (route) => {
    await held;
    await route.continue();
  });
  await open(page);
  await page.selectOption('#uiLanguage', 'en-US');
  await expect(page.locator('#uiLanguage')).toHaveAttribute('aria-busy', 'true');
  await page.selectOption('#uiLanguage', 'es-ES');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
  const late = page.waitForResponse('**/js/i18n/en-US.js');
  release();
  // O inglês chega depois e é descartado: a interface fica em espanhol.
  await late;
  await expect(page.locator('#uiLanguage')).not.toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
  await expect(page.locator('#uiLanguage')).toHaveValue('es-ES');
  await expect(page.getByRole('heading', { name: '¿Qué quieres hacer hoy?' })).toBeVisible();
});

test.describe('sem o catálogo do japonês', () => {
  // A importação recusada aparece no console do navegador.
  test.use({ expectedErrors: [/ERR_FAILED|dynamically imported module|ja-JP\.js/i] });

  test('falha ao carregar um idioma: mantém a interface e permite tentar de novo', async ({
    page,
  }) => {
    await page.route('**/js/i18n/ja-JP.js', (route) => route.abort());
    await open(page);
    await page.selectOption('#uiLanguage', 'en-US');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await page.selectOption('#uiLanguage', 'ja-JP');
    await expect(
      page.getByText(
        'The chosen language could not be loaded. The interface stays in the previous language. Try again.'
      )
    ).toBeVisible();
    await expect(page.locator('#uiLanguage')).toHaveValue('en-US');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { name: 'What would you like to do today?' })
    ).toBeVisible();
    await checkAccessibility(page, 'Aviso de falha do idioma');

    await page.unroute('**/js/i18n/ja-JP.js');
    await page.selectOption('#uiLanguage', 'ja-JP');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja-JP');
    await expect(page.getByRole('heading', { name: '今日は何をしますか？' })).toBeVisible();
  });
});

test('alterna o tema escuro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  const lightBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor
  );

  // O sol no modo claro e a lua no escuro.
  await expect(page.locator('.theme-icon--sun')).toBeVisible();
  await expect(page.locator('.theme-icon--moon')).toBeHidden();
  await page.click('#btnTheme');
  await expect(page.locator('.theme-icon--moon')).toBeVisible();
  await expect(page.locator('.theme-icon--sun')).toBeHidden();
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

test('abrir um Caderno em português não regrava textos, e a volta ao português devolve os originais', async ({
  page,
}) => {
  await open(page);
  await page.evaluate(() => {
    window.rewrites = [];
    new MutationObserver((records) => {
      for (const { target } of records) window.rewrites.push(target.nodeValue);
    }).observe(document.body, { subtree: true, characterData: true });
  });
  // O título é igual a um texto da interface: sendo da pessoa, nunca é traduzido.
  const lessons = ['Um', 'Dois', 'Três'].map((titulo) => ({
    tipo: 'anotacao',
    idioma: 'en-US',
    titulo,
    texto: 'The house is near the water.',
  }));
  const notebook = buildNotebook({ titulo: 'Revisar', tipo: 'misto' }, lessons);
  await uploadFile(page, '#notebookFiles', await notebookFile(notebook));
  const card = page.locator('li.material--notebook');
  await expect(card).toHaveCount(1);
  expect(await page.evaluate(() => window.rewrites)).toEqual([]);

  const edit = card.locator('[data-edit-notebook]');
  // O texto visível: o calendário do card é redesenhado na troca, com outra indentação no HTML.
  const original = await card.innerText();
  for (const [language, label] of [
    ['en-US', 'Edit notebook'],
    ['ja-JP', null],
    ['fr-FR', null],
    ['pt-BR', 'Editar Caderno'],
  ]) {
    await page.selectOption('#uiLanguage', language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    if (label) await expect(edit).toContainText(label);
    await expect(card.locator('.material__title').first()).toContainText('Revisar');
  }
  expect(await card.innerText()).toBe(original);
  await checkAccessibility(page, 'Início, com um Caderno aberto');
});
