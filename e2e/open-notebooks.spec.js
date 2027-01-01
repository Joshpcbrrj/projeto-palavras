/**
 * Cadernos abertos e Abrir arquivo (Prompt 6, parte 1): a mesma tela com e sem Caderno, a área
 * única para todos os formatos e a volta do Calendário e da Fila do dia à tela de origem.
 */
import * as fflate from 'fflate';
import { TYPES } from '../js/config.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  checkAccessibility,
  download,
  expect,
  notebookFile,
  open,
  test,
  uploadFile,
} from './support.js';

/** Caderno com um conteúdo atrasado. */
const lateNotebook = () =>
  createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Na cozinha', idioma: 'en-US', itens: ['water', 'cup'] },
    { titulo: 'Viagem', hoje: new Date(2026, 0, 5, 9) }
  );

const card = (page) => page.locator('li.material--notebook');
const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const isBefore = (page, first, second) =>
  page.evaluate(
    ([a, b]) => {
      const box = (selector) => document.querySelector(selector).getBoundingClientRect();
      return box(a).bottom <= box(b).top;
    },
    [first, second]
  );

test('sem Caderno é "Abrir arquivo"; com um Caderno, ele sobe e o foco vai com ele', async ({
  page,
}) => {
  await open(page, 'revisar');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Abrir arquivo');
  await expect(page).toHaveTitle(/^Abrir arquivo ·/);

  await uploadFile(page, '#filesInput', await notebookFile(lateNotebook()));
  await expect(card(page)).toHaveCount(1);
  await expect(page.locator('#openNotebooksCard')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cadernos abertos (1)');
  await expect(page).toHaveTitle(/^Cadernos abertos ·/);
  await expect(page.locator('[data-review-queue]')).toBeInViewport();
  expect(await isBefore(page, '[data-review-queue]', '[data-notebook-lessons]')).toBe(true);
  expect(await isBefore(page, 'li.material--notebook', '#fileArea')).toBe(true);

  await page.locator('#btnClearNotebooks').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Abrir arquivo');
  await expect(page).toHaveTitle(/^Abrir arquivo ·/);
});

test('a área única abre o Caderno em .shn, JSON, PDF e EPUB, sozinhos e juntos', async ({
  page,
}) => {
  const notebook = lateNotebook();
  const shn = await notebookFile(notebook);
  const json = { nome: 'caderno.json', bytes: Buffer.from(JSON.stringify(notebook)) };
  const epub = {
    nome: 'caderno.epub',
    bytes: Buffer.from(generateNotebookEpub(notebook, { zipSync: fflate.zipSync }).bytes),
  };
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', shn);
  await page.locator('[data-notebook-download] > summary').click();
  const pdf = await download(page, () => page.locator('[data-download="pdf"]').click());

  for (const file of [shn, json, pdf, epub]) {
    await open(page, 'revisar');
    await uploadFile(page, '#filesInput', file);
    await expect(card(page)).toHaveCount(1, { timeout: 30_000 });
    await expect(page.locator('#openNotebooksCard')).toBeFocused();
  }

  await open(page, 'revisar');
  await page.setInputFiles(
    '#filesInput',
    [pdf, epub, shn].map(({ nome, bytes }) => ({
      name: nome,
      mimeType: 'application/octet-stream',
      buffer: bytes,
    }))
  );
  await expect(page.getByText('3 arquivos abertos.')).toBeVisible({ timeout: 30_000 });
  await expect(card(page)).toHaveCount(1);
  await expect(card(page).locator('[data-review-queue]')).toBeVisible();
});

test('o Calendário e a Fila do dia voltam à tela de origem, com o foco no botão', async ({
  page,
}) => {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', await notebookFile(lateNotebook()));
  const opener = page.locator('[data-notebook-calendar-open]');
  const back = page.locator('.back-link a');

  await opener.click();
  await expect(back).toHaveText('← Voltar aos Cadernos abertos');
  await page.locator('[data-open-queue]').first().click();
  await expect(back).toHaveText('← Calendário de revisões');
  await back.click();
  await expect(page.locator('[data-open-queue]').first()).toBeFocused();
  await expect(back).toHaveText('← Voltar aos Cadernos abertos');
  await back.click();
  await expect(opener).toBeFocused();

  // O "voltar" do navegador faz o mesmo.
  await opener.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calendário de revisões');
  await page.goBack();
  await expect(opener).toBeFocused();

  await back.click();
  const strip = page.locator('[data-open-calendar]');
  await strip.click();
  await expect(back).toHaveText('← Voltar ao início');
  await back.click();
  await expect(strip).toBeFocused();

  await open(page, 'calendario');
  await expect(back).toHaveText('← Voltar ao início');
});

for (const theme of ['light', 'dark']) {
  test(`em 320 px, nada passa da tela, com e sem Caderno (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, 'revisar');
    if (theme === 'dark') await page.click('#btnTheme');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Abrir arquivo (${theme})`);

    await uploadFile(page, '#filesInput', await notebookFile(lateNotebook()));
    await expect(card(page)).toHaveCount(1);
    for (const panel of await card(page).locator('details').all()) {
      if ((await panel.getAttribute('open')) === null) {
        await panel.locator(':scope > summary').click();
      }
    }
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Cadernos abertos (${theme})`);
  });
}
