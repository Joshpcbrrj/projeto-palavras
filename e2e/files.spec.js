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

const TITULO = 'Palavras de teste';

/** Estuda as palavras e deixa a tela de resultado pronta para exportar. */
async function prepararExportacao(page) {
  await studyWords(page);
  await endStudy(page);
  await page.fill('#pdfTitulo', TITULO);
}

/** Abre o arquivo na tela Revisar e confere o material reaberto. */
async function reabrir(page, entrada, arquivo) {
  await open(page, 'revisar');
  await uploadFile(page, entrada, arquivo);
  const material = page.locator('li.material').filter({ hasText: TITULO });
  await expect(material).toBeVisible({ timeout: 30_000 });
  await expect(material).toContainText(`${WORDS.length} palavras`);
  await expect(material).toContainText(arquivo.nome);
  await checkAccessibility(page, 'Revisar com arquivo aberto');
  return material;
}

test('exporta o PDF e reabre na tela Revisar com o mesmo material', async ({ page }) => {
  await prepararExportacao(page);
  const pdf = await download(page, () => page.click('#btnExportar'));
  expect(pdf.nome).toMatch(/^palavras_palavras-de-teste_\d{4}-\d{2}-\d{2}_\d{2}h\d{2}\.pdf$/);
  expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');

  // Reabrir passa pelo pdf.js, que lê o pacote embutido no PDF.
  const material = await reabrir(page, '#entradaArquivos', pdf);
  await material.getByRole('button', { name: /Estudar/ }).click();
  await startStudy(page, WORDS[0]);
});

test('exporta o EPUB e reabre na tela Revisar com o mesmo pacote', async ({ page }) => {
  await prepararExportacao(page);
  const epub = await download(page, () => page.click('#btnExportarEpub'));
  expect(epub.nome).toMatch(/^palavras_palavras-de-teste_.+\.epub$/);

  const pacote = epubPackage(epub.bytes);
  expect(pacote.titulo).toBe(TITULO);
  expect(pacote.itens.map((item) => item.toLowerCase())).toEqual(WORDS);

  await reabrir(page, '#entradaEpub', epub);
});

test('salva o progresso em JSON e abre de novo', async ({ page }) => {
  await prepararExportacao(page);
  const json = await download(page, () => page.click('#btnSalvarProgresso'));
  expect(json.nome).toMatch(/^progresso_palavras-de-teste_.+\.json$/);
  const progresso = JSON.parse(json.bytes.toString());
  expect(JSON.stringify(progresso)).toContain(TITULO);

  await open(page);
  await uploadFile(page, '#arquivoProgresso', json);
  await expect(page.getByText(TITULO).first()).toBeVisible();
  await checkAccessibility(page, 'Progresso aberto');
});
