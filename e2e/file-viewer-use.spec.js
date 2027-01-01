import { chapter, epubFile, pdfFile } from '../tests/helpers/external-files.js';
import { UI_LANGUAGES } from '../js/config.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { checkAccessibility, expect, notebookFile, open, test } from './support.js';

/** "Usar o trecho" do visualizador (Prompt 5, parte 2): estudar, criar um conteúdo e copiar. */

const CHORDS =
  '      G          C\nO sol entrou pela janela\n\n   D7        G\nE  acordou o quintal';
const SRT = Array.from(
  { length: 6 },
  (_, i) => `${i + 1}\n00:00:0${i},000 --> 00:00:0${i},900\nThis is line number ${i + 1}.\n`
).join('\n');
const upload = (name, content) => ({ name, mimeType: '', buffer: Buffer.from(content) });

async function read(page, kind, file) {
  await page.locator('[data-content-card="ler"]').click();
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator(`[data-open-file="${kind}"]`).click(),
  ]);
  await chooser.setFiles(file);
}
const title = (page) => page.getByRole('heading', { level: 1 });

/** Troca a área de transferência, que cada navegador libera de um jeito. */
const clipboard = (page, accepts) =>
  page.addInitScript((ok) => {
    window.copied = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(text) {
          if (!ok) throw new Error('negado');
          window.copied.push(text);
        },
      },
    });
  }, accepts);

test('um TXT com cifra vira Letra num Caderno de Música, com os espaços iguais', async ({
  page,
}) => {
  const notebook = createWrittenNotebook({
    titulo: 'Violão',
    idioma: 'pt-BR',
    tipo: 'musica',
    licao: { tipo: 'letra', titulo: 'Primeira', texto: 'Verso' },
  });
  const { bytes } = await notebookFile(notebook);
  await open(page);
  await read(page, 'txt', upload('violao.shn', bytes));
  await expect(page.locator('li.material--notebook')).toContainText('Violão');
  await page.locator('a.brand').click();
  await read(page, 'txt', upload('cancao.txt', CHORDS));
  await expect(title(page)).toHaveText('cancao.txt');
  await expect(page.locator('[data-destinations]')).toContainText('Há acordes sobre a letra.');
  await checkAccessibility(page, 'Destinos do trecho');
  await page.getByRole('button', { name: 'Novo conteúdo de Letra' }).click();

  await expect(page.locator('[data-content-text]')).toHaveValue(CHORDS);
  await expect(page.locator('[data-content-title]')).toHaveValue('cancao');
  await checkAccessibility(page, 'Editor com o trecho');
  // Nada foi salvo ainda: sair pergunta.
  await page.locator('a.brand').click();
  await page.getByRole('button', { name: 'Continuar editando' }).click();
  await page.locator('[data-content-add]').click();
  await page.getByRole('dialog').locator('.btn--primary').click();
  const card = page.locator('li.material--notebook');
  await expect(card).toContainText('cancao');
});

test('falas de um SRT viram Frases', async ({ page }) => {
  await open(page);
  await read(page, 'srt', upload('filme.srt', SRT));
  await page.locator('[data-select-all]').click();
  await page.getByRole('checkbox', { name: /line number 2/ }).check();
  await page.getByRole('checkbox', { name: /line number 3/ }).check();
  await page.locator('[data-study="frases"]').click();
  await expect(page.getByRole('heading', { name: 'Idiomas · Frases' })).toBeVisible();
  await expect(page.locator('#cfgAmount')).toHaveAttribute('max', '2');
});

test('capítulos de um EPUB viram um Trecho, com o autor e o livro', async ({ page }) => {
  const words = 'Many words here. '.repeat(120);
  const book = epubFile(
    { 'a.xhtml': chapter(`<p>First. ${words}</p>`), 'b.xhtml': chapter('<p>Second one.</p>') },
    {
      nav: '<li><a href="a.xhtml">Chapter 1</a></li><li><a href="b.xhtml">Chapter 2</a></li>',
      meta: '<dc:creator>Ana Lima</dc:creator>',
    }
  );
  await open(page);
  await read(page, 'epub', upload('livro.epub', book));
  await page.getByRole('checkbox', { name: 'Selecionar: Chapter 2' }).check();
  await page.getByRole('button', { name: 'Novo conteúdo de Trecho' }).click();
  await expect(page.locator('[data-content-title]')).toHaveValue('The Book — Chapter 2');
  await expect(page.locator('[data-content-text]')).toHaveValue('Second one.');
  await expect(page.locator('[data-content-field="autor"]')).toHaveValue('Ana Lima');
  await expect(page.locator('[data-content-field="livro"]')).toHaveValue('The Book');
  await expect(page.locator('[data-content-field="capitulo"]')).toHaveValue('Chapter 2');
});

test('uma seleção livre no PDF é copiada', async ({ page }) => {
  await clipboard(page, true);
  await open(page);
  await read(page, 'pdf', upload('a.pdf', pdfFile([['Morning coffee'], ['Second page']])));
  const layer = page.locator('.file-page__text');
  await expect(layer).toContainText('Morning coffee');
  await layer.getByText('Morning coffee').dblclick({ position: { x: 8, y: 6 } });
  await expect(page.locator('[data-free-text]')).toHaveText('Morning');
  await page.locator('[data-copy]').click();
  await expect(page.getByText('Trecho copiado.')).toBeVisible();
  expect(await page.evaluate(() => window.copied)).toEqual(['Morning']);
  // A seleção continua valendo depois do toque no botão, até ser limpa.
  await expect(page.locator('[data-free-text]')).toHaveText('Morning');
  await page.locator('[data-clear-free]').click();
  await expect(page.locator('#fileUseTitle')).toBeFocused();
});

test('um triplo clique no último parágrafo seleciona o parágrafo todo', async ({ page }) => {
  await open(page);
  await read(page, 'txt', upload('a.txt', 'Um dois três.\n\nQuatro cinco seis.'));
  await page.locator('[data-view-part="1"]').click({ clickCount: 3 });
  await expect(page.locator('[data-free-text]')).toHaveText('Quatro cinco seis.');
});

test('cópia recusada e escolha do tipo pelo teclado, em 320 px e nos 8 idiomas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await clipboard(page, false);
  await open(page);
  await read(page, 'txt', upload('cancao.txt', CHORDS));
  await page.locator('[data-copy]').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('textarea')).toBeFocused();
  await expect(dialog.locator('textarea')).toHaveValue(CHORDS);
  await checkAccessibility(page, 'Cópia recusada');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-copy]')).toBeFocused();

  for (const language of Object.keys(UI_LANGUAGES)) {
    await page.locator('#uiLanguage').selectOption(language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, language).toBeLessThanOrEqual(0);
  }
  await page.locator('#uiLanguage').selectOption('pt-BR');
  for (let i = 0; i < 2; i++) {
    await checkAccessibility(page, 'Destinos em 320 px');
    await page.locator('#btnTheme').click();
  }

  await page.locator('[data-other-type]').focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByLabel('Tipo do conteúdo')).toBeFocused();
  await checkAccessibility(page, 'Tipo do conteúdo do trecho');
  await dialog.getByLabel('Tipo do conteúdo').selectOption('poema');
  await dialog.getByRole('button', { name: 'Abrir no editor' }).click();
  await expect(page.locator('[data-content-type]')).toHaveValue('poema');
  await expect(page.locator('[data-content-text]')).toHaveValue(CHORDS);
});
