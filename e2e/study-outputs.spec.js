/**
 * Idiomas, a volta das telas de estudo e o fim do estudo (Prompt 6, parte 3): o link do topo leva à
 * tela que abriu o estudo, com o foco no botão usado, e "Guardar este estudo" cabe em 320 px, nos dois
 * temas, com as opções dos arquivos abertas.
 */
import { TYPES } from '../js/config.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  checkAccessibility,
  download,
  endStudy,
  expect,
  notebookFile,
  open,
  readNotebook,
  startStudy,
  studyWords,
  test,
  uploadFile,
} from './support.js';

const backLink = (page) => page.locator('.back-link a');

/** Um Caderno de palavras com um conteúdo atrasado. */
const lateNotebook = () =>
  createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['water'] },
    { titulo: 'Viagem', hoje: new Date(2026, 0, 5, 9) }
  );

/** Clica no link do topo, com o texto esperado, e confere quem recebeu o foco. */
async function goBack(page, text, opener) {
  await expect(backLink(page)).toHaveText(`← ${text}`);
  await backLink(page).click();
  await expect(opener).toBeFocused();
}

/** Quanto a página passa da largura da tela. */
const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('Idiomas: cada modo volta para o próprio cartão, também pelo "voltar" do navegador', async ({
  page,
}) => {
  await open(page, 'idiomas');
  for (const [mode, title] of [
    ['texto', 'Idiomas · Textos'],
    ['frases', 'Idiomas · Frases'],
    ['palavras', 'Idiomas · Palavras'],
  ]) {
    const opener = page.locator(`a.mode[href="#/${mode}"]`);
    await opener.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await goBack(page, 'Voltar a Idiomas', opener);
  }
  const words = page.locator('a.mode[href="#/palavras"]');
  await words.click();
  await expect(backLink(page)).toBeVisible();
  await page.goBack();
  await expect(words).toBeFocused();
});

test('a revisão volta aos Cadernos abertos e à Fila do dia, com o foco no botão', async ({
  page,
}) => {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', await notebookFile(lateNotebook()));
  const review = page.locator('li.material--notebook [data-review-queue]').first();
  await review.click();
  await expect(page.locator('[data-lesson-review]')).toBeVisible();
  await goBack(page, 'Voltar aos Cadernos abertos', review);

  // Da lista de conteúdos, que volta recolhida: ela abre para o botão receber o foco.
  await page.locator('[data-notebook-lessons] > summary').click();
  const listed = page.locator('[data-notebook-lessons] [data-review-lesson]').first();
  await listed.click();
  await expect(page.locator('[data-lesson-review]')).toBeVisible();
  await goBack(page, 'Voltar aos Cadernos abertos', listed);

  await page.locator('[data-notebook-calendar-open]').click();
  await page.locator('[data-open-queue]').first().click();
  const queued = page.getByRole('button', { name: 'Revisar · 1. Viagem · Viagem' });
  await queued.click();
  await expect(page.locator('[data-lesson-review]')).toBeVisible();
  await goBack(page, 'Voltar à Fila do dia', queued);
});

test('o arquivo avulso volta aos arquivos abertos, com o foco no botão', async ({ page }) => {
  await studyWords(page);
  await endStudy(page);
  await page.fill('#pdfTitle', 'Avulso');
  const epub = await download(page, () => page.click('#btnExportEpub'));

  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', epub);
  const study = page
    .locator('li.material')
    .filter({ hasText: 'Avulso' })
    .getByRole('button', { name: /Estudar/ });
  await study.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Idiomas · Palavras');
  await goBack(page, 'Voltar aos arquivos abertos', study);
});

test('"Guardar no Caderno": o Caderno criado fica aberto, recebe outro estudo e sai numa versão só', async ({
  page,
}) => {
  await studyWords(page);
  await endStudy(page);
  const dialog = page.getByRole('dialog');
  const append = page.locator('#btnAppendNotebook');

  await page.click('#btnCreateNotebook');
  await dialog.locator('#notebookTitle').fill('Meu inglês');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();
  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.locator('#btnCreateNotebook')).toBeFocused();

  // O Caderno criado já está na lista; outro entra pelo arquivo e fica escolhido.
  await append.click();
  const created = dialog.getByRole('radio', { name: 'Meu inglês' });
  await expect(created).toBeChecked();
  await expect(created).toBeFocused();
  await uploadFile(page, '#uploadedNotebook', await notebookFile(lateNotebook()));
  await expect(dialog.getByRole('radio', { name: 'Viagem' })).toBeChecked();
  await checkAccessibility(page, 'Adicionar ao caderno, no fim do estudo');
  await created.check();
  await dialog.getByRole('button', { name: 'Acrescentar conteúdo' }).click();
  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  const saved = await readNotebook(
    await download(page, () => dialog.getByRole('button', { name: 'Salvar meu Caderno' }).click())
  );
  expect(saved.sessoes).toHaveLength(2);
  expect(saved.versaoConteudo).toBe(1);
  await dialog.getByRole('button', { name: 'Fechar' }).click();
  await expect(append).toBeFocused();
  await expect(page.locator('#studyChangesNotice')).toBeHidden();

  // Sem recarregar a página: os dois Cadernos continuam abertos, sem nada por baixar.
  await page.evaluate(() => (location.hash = '#/revisar'));
  await expect(page.locator('li.material--notebook')).toHaveCount(2);
  await expect(page.locator('[data-created-notice], [data-edited-badge]')).toHaveCount(0);
});

for (const theme of ['light', 'dark']) {
  test(`em 320 px, "Adicionar ao caderno" cabe na tela (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, 'texto');
    if (theme === 'dark') await page.click('#btnTheme');
    await page.selectOption('#textLanguage', 'en-US');
    await page.fill('#textContent', 'The sun rises early.');
    await page.click('#btnAppendNotebook');
    await uploadFile(page, '#uploadedNotebook', await notebookFile(lateNotebook()));
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('radio', { name: 'Viagem' })).toBeChecked();
    const extra = await dialog.evaluate((d) => d.scrollWidth - d.clientWidth);
    expect(extra).toBeLessThanOrEqual(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Adicionar ao caderno em 320 px (${theme})`);
    await page.screenshot({ path: test.info().outputPath(`adicionar-${theme}.png`) });
  });
}

for (const theme of ['light', 'dark']) {
  test(`em 320 px, Idiomas e "Guardar este estudo" cabem na tela (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, 'idiomas');
    if (theme === 'dark') await page.click('#btnTheme');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Idiomas (${theme})`);

    // Sem sair da página: o tema vale só para a visita.
    await page.locator('a.mode[href="#/palavras"]').click();
    await page.fill('#textInput', 'apple\nhouse\nwater');
    await page.click('#btnContinue');
    await page.selectOption('#cfgLanguage', 'en-US');
    await startStudy(page, 'apple');
    await endStudy(page);
    await page.click('#btnList');
    const outputs = page.locator('[data-study-outputs]');
    await expect(outputs.getByRole('heading', { level: 3 })).toHaveText([
      'Guardar no Caderno',
      'Baixar',
      'Continuar depois',
    ]);
    await expect(outputs.locator('[data-more-options]')).toHaveAttribute('open', '');
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    // A palavra da lista fica numa linha só.
    const [line, text] = await page
      .locator('.item-list__text')
      .first()
      .evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return [
          parseFloat(getComputedStyle(element).lineHeight),
          range.getBoundingClientRect().height,
        ];
      });
    expect(text).toBeLessThan(line * 1.5);
    await checkAccessibility(page, `Fim do estudo (${theme})`);
  });

  test(`em 320 px, Textos cabe na tela com as opções abertas (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, 'texto');
    if (theme === 'dark') await page.click('#btnTheme');
    await page.fill('#textTitle', 'A short story');
    await page.selectOption('#textLanguage', 'en-US');
    await page.fill('#textContent', 'The sun rises early. Birds sing in the garden.');
    const outputs = page.locator('[data-study-outputs]');
    await outputs.locator('[data-more-options] > summary').click();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Textos (${theme})`);
  });
}
