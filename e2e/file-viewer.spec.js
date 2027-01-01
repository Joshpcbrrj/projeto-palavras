import { UI_LANGUAGES } from '../js/config.js';
import { checkAccessibility, expect, notebookFile, open, test } from './support.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

/**
 * Visualizador de arquivos (Prompt 5, parte 1a): abrir TXT, MD, SRT e VTT, andar pelas partes,
 * selecionar e estudar o arquivo inteiro, a partir do Ler e das telas de estudo.
 */

const SRT = Array.from({ length: 60 }, (_, i) => {
  const time = (s) => `00:0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')},000`;
  return `${i + 1}\n${time(i * 3)} --> ${time(i * 3 + 2)}\nThis is the long line number ${i + 1} here.\n`;
}).join('\n');

const upload = (name, content) => ({
  name,
  mimeType: '',
  buffer: Buffer.from(content),
});

/** Abre um arquivo pelo cartão Ler. */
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
const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('uma legenda pelo Ler: partes, intervalo por tempo, estudo e a volta', async ({ page }) => {
  await open(page);
  await read(page, 'srt', upload('filme.srt', SRT));
  await expect(title(page)).toHaveText('filme.srt');
  await expect(title(page)).toBeFocused();
  await expect(page.locator('[data-file-size]')).toContainText('SRT · Falas: 60');
  await expect(count(page)).toHaveText('Nada selecionado: vale o arquivo inteiro.');
  await checkAccessibility(page, 'Visualizador com uma legenda');

  await page.locator('[data-range]').click();
  const dialog = page.getByRole('dialog');
  await checkAccessibility(page, 'Intervalo do visualizador');
  await dialog.getByLabel('De', { exact: true }).fill('0:06');
  await dialog.getByLabel('Até', { exact: true }).fill('0:13');
  await dialog.getByRole('button', { name: 'Selecionar', exact: true }).click();
  await expect(count(page)).toContainText('Partes selecionadas: 3');
  await expect(page.locator('[data-range]')).toBeFocused();
  await expect(page.locator('[data-select="2"]')).toBeChecked();

  await page.locator('[data-page="1"]').click();
  await expect(page.locator('[data-page="-1"]')).toBeFocused();
  await expect(page.locator('[data-select]')).toHaveCount(10);

  await page.locator('[data-back]').click();
  await expect(page.locator('[data-content-card="ler"]')).toBeFocused();

  await read(page, 'srt', upload('filme.srt', SRT));
  await page.locator('[data-study="frases"]').click();
  await expect(page.getByRole('heading', { name: 'Idiomas · Frases' })).toBeVisible();
  await expect(page.locator('#cfgAmount')).toHaveAttribute('max', '60');
});

test('uma cifra em TXT: espaços iguais, seleção por teclado e livre, e troca de arquivo', async ({
  page,
}) => {
  await open(page);
  await read(page, 'txt', upload('cifra.txt', 'G       C\nO sol entrou\n\nD7      G\nE acordou'));
  const part = page.locator('[data-view-part="0"]');
  await expect(part).toHaveText('G       C\nO sol entrou', { useInnerText: true });
  await expect(count(page)).toContainText('Partes selecionadas: 2');

  await page.locator('[data-select="1"]').focus();
  await page.keyboard.press('Space');
  await expect(count(page)).toContainText('Partes selecionadas: 1');

  await part.evaluate((element) => {
    const range = document.createRange();
    range.setStart(element.firstChild, 10);
    range.setEnd(element.firstChild, 15);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  });
  await expect(count(page)).toHaveText('Seleção livre · Palavras: 2');

  await page.setInputFiles('#fileViewerInput', upload('outro.txt', 'Outro texto.'));
  await expect(title(page)).toHaveText('outro.txt');
  await expect(page.locator('[data-view]')).not.toContainText('O sol');
  await expect(count(page)).toHaveText('Partes selecionadas: 1 · Palavras: 2');
});

test('um MD com script, formulário e imagem externa: só texto, sem buscar nada', async ({
  page,
}) => {
  const external = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'example.com') external.push(request.url());
  });
  await open(page);
  await read(
    page,
    'txt',
    upload(
      'aula.md',
      '# Um\n**Forte**\n\n<script>window.hacked = 1</script>\n<img src="https://example.com/a.png" onerror="window.hacked = 1">\n<form action="https://example.com"></form>\n![x](https://example.com/b.png)\n\n# Dois\n- item\n'
    )
  );
  const view = page.locator('[data-view]');
  await expect(view.locator('strong')).toHaveText('Forte');
  await expect(view.locator('script, img, form, a')).toHaveCount(0);
  await page.locator('[data-step="1"]').click();
  await expect(view.locator('li')).toHaveText('item');
  await expect(page.locator('[data-step="-1"]')).toBeFocused();
  await checkAccessibility(page, 'Visualizador com um MD');
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  expect(external).toEqual([]);
});

test('de Palavras e de Textos: o que estava escrito volta, e o arquivo entra no campo', async ({
  page,
}) => {
  await open(page, 'palavras');
  await page.locator('#textInput').fill('minhas palavras');
  await page.setInputFiles('#textFile', upload('lista.txt', 'apple\nbridge'));
  await expect(title(page)).toHaveText('lista.txt');
  await page.goBack();
  await expect(page.locator('#textInput')).toHaveValue('minhas palavras');

  await page.setInputFiles('#textFile', upload('lista.txt', 'apple\nbridge'));
  await page.locator('[data-study="palavras"]').click();
  await expect(page.locator('#textInput')).toHaveValue('apple\nbridge');
  await expect(page.locator('#btnContinue')).toBeEnabled();

  await open(page, 'texto');
  await page.locator('#textTitle').fill('Meu título');
  await page.locator('#textContent').fill('Um texto meu.');
  await page.setInputFiles('#textFileName', upload('conto.txt', 'Era uma vez.'));
  // Sair para outra tela perderia o texto não salvo: o app pergunta antes.
  await page.locator('a.brand').click();
  await page.getByRole('button', { name: 'Continuar aqui' }).click();
  await expect(title(page)).toHaveText('conto.txt');
  await page.locator('[data-back]').click();
  await expect(page.locator('#textContent')).toHaveValue('Um texto meu.');
  await expect(page.locator('#textTitle')).toHaveValue('Meu título');
});

test('um Caderno em .shn pelo Ler abre nos Cadernos abertos', async ({ page }) => {
  const notebook = createNotebookFromMaterial(
    { tipo: 'palavras', titulo: 'Base', idioma: 'en-US', itens: ['water'] },
    { titulo: 'Viagem', hoje: new Date(2026, 11, 1, 9) }
  );
  const { bytes } = await notebookFile(notebook);
  await open(page);
  await read(page, 'txt', { name: 'viagem.shn', mimeType: '', buffer: Buffer.from(bytes) });
  await expect(page.locator('li.material--notebook')).toContainText('Viagem');
  await expect(page.locator('#openNotebooksCard')).toBeFocused();
});

test('320 px, nos 8 idiomas e nos dois temas: nada passa da tela', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  await read(page, 'srt', upload(`${'nome-comprido-'.repeat(6)}.srt`, SRT));
  await expect(page.locator('[data-parts]')).toBeVisible();
  for (const language of Object.keys(UI_LANGUAGES)) {
    await page.locator('#uiLanguage').selectOption(language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    expect(await overflow(page), language).toBeLessThanOrEqual(0);
  }
  await page.locator('#uiLanguage').selectOption('pt-BR');
  for (let i = 0; i < 2; i++) {
    await checkAccessibility(page, 'Visualizador em 320 px');
    await page.locator('#btnTheme').click();
  }
  await page.locator('[data-go-use]').click();
  await expect(page.locator('#fileUseTitle')).toBeFocused();
  await expect(page.locator('#fileUseTitle')).toBeInViewport();
});

test('sem arquivo, depois de recarregar: a tela pede um', async ({ page }) => {
  await open(page, 'arquivo');
  await expect(page.getByRole('button', { name: 'Escolher arquivo' })).toBeVisible();
  await checkAccessibility(page, 'Visualizador sem arquivo');
});
