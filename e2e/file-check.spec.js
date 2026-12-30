/**
 * "Verificar arquivo" e "Refazer o Caderno" (12.2; Prompt 4c, parte 3): conferir um arquivo sem
 * abrir nada, e refazer o Caderno pelo PDF e pelo EPUB, com a capa, até salvar e reabrir o `.shn`.
 */
import * as fflate from 'fflate';
import { TYPES } from '../js/config.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  checkAccessibility,
  download,
  expect,
  notebookFile,
  open,
  readNotebook,
  test,
  uploadFile,
  WORDS,
} from './support.js';

const card = (page) => page.locator('li.material--notebook').first();
const result = (page) => page.getByRole('dialog', { name: 'Verificar arquivo' });
const stateOf = (page) => result(page).locator('[data-file-check]');

/** Uma capa de 60×80 com quatro cores, feita no próprio navegador. */
const drawCover = (page, type) =>
  page.evaluate((mime) => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [60, 80];
    const context = canvas.getContext('2d');
    ['#c0392b', '#2471a3', '#239b56', '#f4d03f'].forEach((color, index) => {
      context.fillStyle = color;
      context.fillRect((index % 2) * 30, Math.floor(index / 2) * 40, 30, 40);
    });
    return canvas.toDataURL(mime, 0.95);
  }, type);

/** As cores do meio de cada quadrante, para comparar capas de formatos diferentes. */
const coverColors = (page, dataUrl) =>
  page.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    return [0.25, 0.75].flatMap((y) =>
      [0.25, 0.75].flatMap((x) => [
        ...context
          .getImageData(Math.floor(canvas.width * x), Math.floor(canvas.height * y), 1, 1)
          .data.slice(0, 3),
      ])
    );
  }, dataUrl);

async function expectSameCover(page, found, original) {
  const [before, after] = [await coverColors(page, original), await coverColors(page, found)];
  after.forEach((value, index) => {
    expect(Math.abs(value - before[index]), `cor ${index}`).toBeLessThanOrEqual(12);
  });
}

function notebookWith(cover) {
  const notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Casa', idioma: 'en-US', itens: WORDS },
    { titulo: 'Viagem de trem', hoje: new Date(2020, 0, 6, 9, 0) }
  );
  return { ...notebook, ...(cover && { imagemCapa: cover }) };
}

/** O arquivo de leitura que o app baixa para este Caderno. */
async function readingFile(page, notebook, format) {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', await notebookFile(notebook));
  await card(page).getByText('Baixar arquivos do Caderno').click();
  return download(page, () => card(page).locator(`[data-download="${format}"]`).click());
}

/** Outra visita, só com o arquivo: o botão da tela inicial abre o seletor. */
async function checkFile(page, { nome: name, bytes }) {
  await open(page);
  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Verificar arquivo' }).click(),
  ]);
  await picker.setFiles({ name, mimeType: '', buffer: bytes });
}

/** Refaz, salva o `.shn` pelo card e o devolve lido. O axe das duas telas roda num teste só. */
async function rebuildAndSave(page, { accessibility = false } = {}) {
  await result(page).getByRole('button', { name: 'Refazer o Caderno' }).click();
  const confirmation = page.getByRole('dialog', { name: 'Refazer o Caderno?' });
  await expect(confirmation.locator('[data-recovery-losses]')).toContainText('Não volta:');
  if (accessibility) await checkAccessibility(page, 'Confirmação de "Refazer o Caderno"');
  await confirmation.getByRole('button', { name: 'Refazer o Caderno' }).click();

  const notice = card(page).locator('[data-rebuilt-notice]');
  await expect(notice).toContainText('existe só nesta página');
  if (accessibility) await checkAccessibility(page, 'Caderno refeito, ainda não salvo');
  const panel = card(page).locator('[data-notebook-download]');
  if ((await panel.getAttribute('open')) === null) {
    await card(page).getByText('Baixar arquivos do Caderno').click();
  }
  const saved = await download(page, () =>
    panel.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  await expect(notice).toHaveCount(0);
  return { saved, notebook: await readNotebook(saved) };
}

test('confere um .shn íntegro sem abrir, e abre só quando a pessoa pede', async ({ page }) => {
  const file = await notebookFile(notebookWith());
  await checkFile(page, file);
  await expect(stateOf(page)).toHaveAttribute('data-file-check', 'ok');
  await expect(result(page)).toContainText('Arquivo íntegro');
  await expect(result(page).locator('[data-check-row="inside"]')).toContainText(
    'Conteúdos: 1 · Itens: 3'
  );
  await expect(result(page).locator('[data-file-check-state]')).toBeFocused();
  await checkAccessibility(page, 'Verificar arquivo: .shn íntegro');

  await result(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByRole('button', { name: 'Verificar arquivo' })).toBeFocused();
  await expect(page).not.toHaveURL(/revisar/);

  await checkFile(page, file);
  await result(page).getByRole('button', { name: 'Abrir Caderno' }).click();
  await expect(card(page)).toContainText('Viagem de trem');
});

test('um .shn alterado é apontado, e dá para verificar outro', async ({ page }) => {
  const { mimetype, ...files } = fflate.unzipSync(
    new Uint8Array((await notebookFile(notebookWith())).bytes)
  );
  const text = fflate.strFromU8(files['caderno.json']).replace('Viagem de trem', 'Viagem de moto');
  files['caderno.json'] = fflate.strToU8(text);
  const changed = fflate.zipSync({ mimetype: [mimetype, { level: 0 }], ...files });
  await checkFile(page, { nome: 'alterado.shn', bytes: Buffer.from(changed) });
  await expect(stateOf(page)).toHaveAttribute('data-file-check', 'error');
  await expect(result(page)).toContainText('O .shn foi alterado fora do app');
  await checkAccessibility(page, 'Verificar arquivo: .shn alterado');
  await Promise.all([
    page.waitForEvent('filechooser'),
    result(page).getByRole('button', { name: 'Verificar outro' }).click(),
  ]);
});

test('EPUB: refaz o Caderno com a mesma capa, salva e reabre o .shn', async ({ page }) => {
  await open(page);
  const cover = await drawCover(page, 'image/png');
  const epub = await readingFile(page, notebookWith(cover), 'epub');
  await checkFile(page, epub);
  await expect(result(page)).toContainText('Só para ler, mas pode ser refeito');
  await expect(result(page).locator('[data-check-row="images"]')).toContainText(
    'A capa volta igual.'
  );

  const { saved, notebook } = await rebuildAndSave(page);
  expect(saved.nome).toMatch(/\.shn$/);
  expect(notebook.imagemCapa).toBe(cover);
  expect(notebook.sessoes[0].conteudo.itens).toHaveLength(WORDS.length);

  await checkFile(page, saved);
  await expect(result(page)).toContainText('Arquivo íntegro');
  await result(page).getByRole('button', { name: 'Abrir Caderno' }).click();
  await expect(card(page)).toContainText('Viagem de trem');
});

for (const type of ['image/png', 'image/jpeg', 'image/webp']) {
  test(`PDF: refaz o Caderno com a capa ${type}`, async ({ page }) => {
    await open(page);
    const cover = await drawCover(page, type);
    const pdf = await readingFile(page, notebookWith(cover), 'pdf');
    await checkFile(page, pdf);
    await expect(result(page).locator('[data-check-row="images"]')).toContainText('A capa volta');
    const { notebook } = await rebuildAndSave(page, { accessibility: type === 'image/png' });
    await expectSameCover(page, notebook.imagemCapa, cover);
    expect(notebook.sessoes[0].conteudo.itens).toHaveLength(WORDS.length);
  });
}

test('cancelar durante a leitura descarta o resultado', async ({ page }) => {
  const file = await notebookFile(notebookWith());
  await open(page);
  // A leitura fica parada até o teste liberar, para o Cancelar vir sempre antes do resultado.
  await page.evaluate(() => {
    const original = Blob.prototype.arrayBuffer;
    const gate = new Promise((resolve) => (window.releaseRead = resolve));
    Blob.prototype.arrayBuffer = async function read() {
      await gate;
      return original.call(this);
    };
  });
  await uploadFile(page, '#checkFile', file);
  await expect(result(page)).toContainText('Conferindo o arquivo…');
  await checkAccessibility(page, 'Verificar arquivo: conferindo');
  await result(page).getByRole('button', { name: 'Cancelar' }).click();
  await page.evaluate(() => window.releaseRead());
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Verificar arquivo' })).toBeFocused();
});

test('o resultado cabe em 320 px, no claro e no escuro', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const epub = await readingFile(page, notebookWith(), 'epub');
  await checkFile(page, epub);
  await expect(stateOf(page)).toHaveAttribute('data-file-check', 'warning');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    const overflow = await result(page).evaluate((dialog) =>
      Math.max(
        dialog.scrollWidth - dialog.clientWidth,
        document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
    );
    expect(overflow, colorScheme).toBeLessThanOrEqual(0);
    await page.screenshot({ path: test.info().outputPath(`verificar-${colorScheme}.png`) });
    await checkAccessibility(page, `Verificar arquivo em 320 px, ${colorScheme}`);
  }
});
