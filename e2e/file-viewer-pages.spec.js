import { UI_LANGUAGES } from '../js/config.js';
import { chapter, epubFile, pdfFile } from '../tests/helpers/external-files.js';
import { checkAccessibility, expect, open, test } from './support.js';

/**
 * PDF e EPUB de fora do app no visualizador (Prompt 5, parte 1b): páginas e capítulos, as duas
 * vistas, a seleção livre sobre a página e a segurança do EPUB.
 */

const upload = (name, bytes) => ({ name, mimeType: '', buffer: Buffer.from(bytes) });
const line = (n) => `Line ${n} has a few simple words to read.`;
const pdf = () =>
  pdfFile(
    Array.from({ length: 12 }, (_, page) => [
      `Heading ${page + 1}`,
      ...Array.from({ length: 15 }, (_, n) => line(n + 1)),
    ]),
    {
      outline: [
        ['Basics', 2, [['First steps', 3]]],
        ['Songs', 7],
      ],
    }
  );
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);
const epub = () =>
  epubFile(
    {
      'one.xhtml': chapter(
        `<article><h1>One</h1><blockquote>A quote stays.</blockquote><img src="p.png" alt="A dot"/>
        <img src="https://example.com/x.png" alt="outside"/><script>window.hacked = 1</script>
        <form action="https://example.com"><input name="q"/></form>
        <p class="btn" onclick="window.hacked = 1">${'Many words here. '.repeat(120)}</p></article>`,
        '<link rel="stylesheet" href="https://example.com/a.css"/><style>body{display:none}</style>'
      ),
      'two.xhtml': chapter('<h1>Two</h1><p>The second chapter.</p>'),
      'p.png': new Uint8Array(PIXEL),
    },
    { nav: '<li><a href="one.xhtml">Chapter 1</a></li><li><a href="two.xhtml">Chapter 2</a></li>' }
  );

async function read(page, kind, file) {
  await page.locator('[data-content-card="ler"]').click();
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator(`[data-open-file="${kind}"]`).click(),
  ]);
  await chooser.setFiles(file);
}
const title = (page) => page.getByRole('heading', { level: 1 });
const count = (page) => page.locator('[data-selection-count]');
const textLayer = (page) => page.locator('.file-page__text');

test('um PDF pelo Ler: marcadores, página desenhada, intervalo, seleção livre e as vistas', async ({
  page,
}) => {
  await open(page);
  await read(page, 'pdf', upload('violao.pdf', pdf()));
  await expect(title(page)).toHaveText('violao.pdf');
  await expect(page.locator('[data-file-size]')).toContainText('PDF · Páginas: 12 · Marcadores: 3');
  await expect(textLayer(page)).toContainText('Heading 1');
  const inked = await page.locator('.file-page canvas').evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] && data[i] < 128) dark++;
    return dark;
  });
  expect(inked).toBeGreaterThan(100);
  await checkAccessibility(page, 'Visualizador com um PDF');

  await page.getByRole('checkbox', { name: 'Selecionar: Basics' }).check();
  await expect(count(page)).toContainText('Páginas selecionadas: 5');
  await expect(page.getByRole('checkbox', { name: 'Selecionar: First steps' })).toBeChecked();
  await page.locator('[data-range]').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('De', { exact: true }).fill('8');
  await dialog.getByLabel('Até', { exact: true }).fill('10');
  await dialog.getByRole('button', { name: 'Selecionar', exact: true }).click();
  await expect(count(page)).toContainText('Páginas selecionadas: 3');
  await expect(page.getByText('Selecionadas: 3 de 6')).toBeVisible();
  await expect(textLayer(page)).toContainText('Heading 8');
  await checkAccessibility(page, 'Visualizador com parte de um capítulo');

  // O texto invisível fica em cima do desenho: um duplo clique seleciona a palavra.
  await textLayer(page)
    .getByText(line(3))
    .dblclick({ position: { x: 8, y: 6 } });
  await expect(count(page)).toHaveText('Seleção livre · Palavras: 1');

  await page.locator('[data-step="1"]').click();
  await expect(textLayer(page)).toContainText('Heading 9');
  await page.locator('.segmented__option', { hasText: 'Texto' }).click();
  await expect(page.locator('[data-view]')).toContainText('Heading 9');
  await expect(page.locator('.file-page')).toHaveCount(0);
  await checkAccessibility(page, 'Vista Texto de um PDF');

  await page.locator('[data-study="frases"]').click();
  await expect(page.getByRole('heading', { name: 'Estudar frases' })).toBeVisible();
});

test('um EPUB: capítulos, só o que é do arquivo, e nada executado nem buscado', async ({
  page,
}) => {
  const external = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'example.com') external.push(request.url());
  });
  await open(page);
  await read(page, 'epub', upload('livro.epub', epub()));
  await expect(page.locator('[data-file-size]')).toContainText('EPUB · Capítulos: 2');
  const view = page.locator('.file-page--book');
  await expect(view).toContainText('A quote stays.');
  await expect(view.locator('img')).toHaveCount(1);
  expect(await view.locator('img').evaluate((image) => image.naturalWidth)).toBe(1);
  await expect(view.locator('script, form, input, style, [class], [onclick]')).toHaveCount(0);
  await checkAccessibility(page, 'Visualizador com um EPUB');
  await page.locator('[data-show="1"]').click();
  await expect(view).toContainText('The second chapter.');
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  expect(external).toEqual([]);
});

test('de Palavras e da tela Revisar: o PDF abre no visualizador e a volta funciona', async ({
  page,
}) => {
  await open(page, 'palavras');
  await page.setInputFiles('#textFile', upload('a.pdf', pdf()));
  await expect(title(page)).toHaveText('a.pdf');
  await page.locator('[data-study="palavras"]').click();
  await expect(page.locator('#textInput')).toHaveValue(/Heading 1/);

  await open(page, 'revisar');
  await page.setInputFiles('#epubInput', upload('b.epub', epub()));
  await expect(title(page)).toHaveText('b.epub');
  await page.setInputFiles('#fileViewerInput', upload('c.pdf', pdf()));
  await expect(title(page)).toHaveText('c.pdf');
  await expect(textLayer(page)).toContainText('Heading 1');
  await page.locator('[data-back]').click();
  await expect(page.locator('#epubArea')).toBeFocused();
});

test('320 px, nos 8 idiomas e nos dois temas: a página cabe na tela', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  await read(page, 'pdf', upload('violao.pdf', pdf()));
  await expect(textLayer(page)).toContainText('Heading 1');
  for (const language of Object.keys(UI_LANGUAGES)) {
    await page.locator('#uiLanguage').selectOption(language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, language).toBeLessThanOrEqual(0);
  }
  await page.locator('#uiLanguage').selectOption('pt-BR');
  await expect(textLayer(page)).toContainText('Heading 1');
  const [box, view] = await Promise.all([
    page.locator('.file-page canvas').boundingBox(),
    page.locator('[data-view]').boundingBox(),
  ]);
  expect(box.width).toBeLessThanOrEqual(view.width);
  for (let i = 0; i < 2; i++) {
    await checkAccessibility(page, 'PDF em 320 px');
    await page.locator('#btnTheme').click();
  }
});
