import { checkAccessibility, download, expect, open, readNotebook, test } from './support.js';

/**
 * "Texto com tradução" (Decisão 125): pelo cartão de Idiomas, a pessoa escreve o texto e a tradução de
 * cada trecho, põe num Caderno de Idiomas e estuda. O Caderno mostra os tipos que recebe.
 */

/** O campo da tradução de um trecho. */
const passage = (scope, text) => scope.getByRole('textbox', { name: `Tradução ${text}` });

const noSideScroll = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const colorScheme of ['light', 'dark']) {
  test(`do cartão ao Caderno e de volta à edição (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await open(page, 'idiomas');
    await page.locator('.mode', { hasText: 'Texto com tradução' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Novo conteúdo · Texto com tradução'
    );
    await page.getByLabel('Título').fill('My apartment');
    await page.getByLabel('Texto', { exact: true }).fill('I live here. The rent went up.');
    await passage(page, 'I live here.').fill('Moro aqui.');
    await expect(page.getByText('Tradução de cada trecho · 1 de 2')).toBeVisible();
    await expect(passage(page, 'I live here.')).toBeFocused();
    await checkAccessibility(page, `Editor do Texto com tradução (${colorScheme})`);

    await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('#notebookType')).toHaveValue('idiomas');
    await expect(dialog.locator('[data-received-type]')).toHaveCount(4);
    await checkAccessibility(page, `Adicionar com os tipos que o Caderno recebe (${colorScheme})`);
    await dialog.locator('#notebookTitle').fill('Meu inglês');
    await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();

    const card = page.locator('li.material--notebook').filter({ hasText: 'Meu inglês' });
    await expect(card.locator('[data-received-type="traduzido"]')).toContainText('1');
    await expect(card.locator('[data-received-type="palavras"]')).toContainText('nenhum ainda');
    await checkAccessibility(page, `Caderno aberto com os tipos que recebe (${colorScheme})`);

    // O que faltava traduzir volta vazio, e o resto continua.
    await card.locator('[data-notebook-lessons] summary').click();
    await card.getByRole('button', { name: 'Editar · Conteúdo 1' }).click();
    await expect(passage(page, 'I live here.')).toHaveValue('Moro aqui.');
    await expect(passage(page, 'The rent went up.')).toHaveValue('');
    await passage(page, 'The rent went up.').fill('O aluguel subiu.');
    await page.getByRole('button', { name: 'Salvar no Caderno' }).click();

    const saved = await download(page, () =>
      card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
    );
    const notebook = await readNotebook(saved);
    expect(notebook.sessoes[0]).toMatchObject({
      tipo: 'traduzido',
      conteudo: { traducaoAlinhada: ['Moro aqui.', 'O aluguel subiu.'] },
    });
  });
}

test('"Estudar agora" abre o leitor com a tradução', async ({ page }) => {
  await open(page, 'conteudo/traduzido');
  await page.getByLabel('Texto', { exact: true }).fill('I live here.');
  await passage(page, 'I live here.').fill('Moro aqui.');
  await page.getByRole('button', { name: 'Estudar agora' }).click();
  await expect(page.getByRole('heading', { name: 'Idiomas · Textos' })).toBeVisible();
  await expect(page.getByText('Moro aqui.')).toBeVisible();
  // O texto ainda não está em nenhum arquivo: sair do leitor pergunta antes.
  await page.getByRole('link', { name: 'Voltar a Idiomas' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('"Voltar" ao cartão de Idiomas, com o foco nele', async ({ page }) => {
  await open(page, 'idiomas');
  const entry = page.locator('.mode', { hasText: 'Texto com tradução' });
  await entry.click();
  await page.getByRole('link', { name: 'Idiomas', exact: true }).click();
  await expect(entry).toBeFocused();
});

test('em 320 px, a tradução no "Criar Caderno" cabe na tela', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page, 'idiomas');
  expect(await noSideScroll(page)).toBe(true);
  await page.getByRole('button', { name: '📓 Criar Caderno de Idiomas' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('[data-lesson-type-select]').selectOption('traduzido');
  await dialog.locator('#writtenLessonText').fill('I live here.');
  await passage(dialog, 'I live here.').fill('Moro aqui.');
  await checkAccessibility(page, 'Criar Caderno com Texto com tradução (320 px)');
  await dialog.locator('#notebookTitle').fill('Meu inglês');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();
  await expect(page.locator('[data-received-type="traduzido"]')).toContainText('1');
  expect(await noSideScroll(page)).toBe(true);
});
