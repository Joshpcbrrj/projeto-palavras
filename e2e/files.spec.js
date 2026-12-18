import {
  WORDS,
  open,
  download,
  endStudy,
  uploadFile,
  studyWords,
  expect,
  startStudy,
  epubPackage,
  test,
  checkAccessibility,
} from './support.js';

const TITLE = 'Palavras de teste';

/** Estuda as palavras e deixa a tela de resultado pronta para exportar. */
async function prepareExport(page) {
  await studyWords(page);
  await endStudy(page);
  await page.fill('#pdfTitle', TITLE);
}

/** Abre o arquivo na tela Revisar e confere o material reaberto. */
async function reopen(page, format, file) {
  await open(page);
  await page.locator('[data-content-card="ler"]').press('Enter');
  await page.locator(`[data-open-file="${format}"]`).press('Enter');
  await uploadFile(page, '#homeFile', file);
  const material = page.locator('li.material').filter({ hasText: TITLE });
  await expect(material).toBeVisible({ timeout: 30_000 });
  await expect(material).toContainText(`${WORDS.length} palavras`);
  await expect(material).toContainText(file.nome);
  await checkAccessibility(page, 'Revisar com arquivo aberto');
  return material;
}

test('exporta o PDF e reabre na tela Revisar com o mesmo material', async ({ page }) => {
  await prepareExport(page);
  const pdf = await download(page, () => page.click('#btnExport'));
  expect(pdf.nome).toMatch(/^palavras_palavras-de-teste_\d{4}-\d{2}-\d{2}_\d{2}h\d{2}\.pdf$/);
  expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');

  // Reabrir passa pelo pdf.js, que lê o pacote embutido no PDF.
  const material = await reopen(page, 'pdf', pdf);
  await material.getByRole('button', { name: /Estudar/ }).click();
  await startStudy(page, WORDS[0]);
});

test('exporta o EPUB e reabre na tela Revisar com o mesmo pacote', async ({ page }) => {
  await prepareExport(page);
  const epub = await download(page, () => page.click('#btnExportEpub'));
  expect(epub.nome).toMatch(/^palavras_palavras-de-teste_.+\.epub$/);

  const pkg = epubPackage(epub.bytes);
  expect(pkg.titulo).toBe(TITLE);
  expect(pkg.itens.map((item) => item.toLowerCase())).toEqual(WORDS);

  await reopen(page, 'epub', epub);
});

test('salva o Marcador e o abre em "Continuar" na tela inicial', async ({ page }) => {
  await prepareExport(page);
  const json = await download(page, () => page.click('#btnSaveProgress'));
  expect(json.nome).toMatch(/^marcador_palavras-de-teste_.+\.json$/);
  const progress = JSON.parse(json.bytes.toString());
  expect(JSON.stringify(progress)).toContain(TITLE);

  await open(page);
  await expect(page.getByRole('button', { name: /Abrir marcador/ })).toBeVisible();
  await expect(page.getByText('O Marcador é o arquivo .json do seu progresso')).toBeVisible();
  await uploadFile(page, '#progressFile', json);
  await expect(page.getByText(TITLE).first()).toBeVisible();
  await checkAccessibility(page, 'Progresso aberto');
});

/**
 * pdf.js 4.10 (Prompt 23): no navegador, com a CSP do site, o app carrega a biblioteca como
 * módulo (com SRI), abre o worker conferido por uma URL blob: e desenha uma página e a
 * camada de texto, que o visualizador do Caderno (Prompt 25) e a seleção na página
 * (Prompt 33) vão usar.
 */
test('o pdf.js desenha uma página e a camada de texto, com o worker de verdade', async ({
  page,
}) => {
  await open(page);
  const result = await page.evaluate(async () => {
    const { getJsPdf, getPdfJs } = await import('./js/pdf/libs.js');
    const jsPDF = await getJsPdf();
    const doc = new jsPDF();
    doc.setFontSize(28);
    doc.text('Página desenhada', 20, 40);
    const pdfjsLib = await getPdfJs();
    const task = pdfjsLib.getDocument({
      data: new Uint8Array(doc.output('arraybuffer')),
      isEvalSupported: false,
    });
    const pdf = await task.promise;
    const pdfPage = await pdf.getPage(1);
    const viewport = pdfPage.getViewport({ scale: 1 });

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');
    await pdfPage.render({ canvasContext: context, viewport }).promise;
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let inked = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] && data[i] < 128) inked++;

    const container = document.createElement('div');
    document.body.append(container);
    const textLayer = new pdfjsLib.TextLayer({
      textContentSource: pdfPage.streamTextContent(),
      container,
      viewport,
    });
    await textLayer.render();
    const text = container.textContent;
    container.remove();

    const worker = Boolean(task._worker?._webWorker);
    const workerSrc = pdfjsLib.GlobalWorkerOptions.workerSrc;
    await pdf.destroy();
    return { inked, text, worker, workerSrc };
  });
  expect(result.inked).toBeGreaterThan(100);
  expect(result.text).toContain('Página desenhada');
  // O worker roda em outra thread (não na "falsa thread" do pdf.js), aberto por blob:.
  expect(result.worker).toBe(true);
  expect(result.workerSrc).toMatch(/^blob:/);
});
