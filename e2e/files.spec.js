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
  await page.fill('#pdfTitulo', TITLE);
}

/** Abre o arquivo na tela Revisar e confere o material reaberto. */
async function reopen(page, input, file) {
  await open(page, 'revisar');
  await uploadFile(page, input, file);
  const material = page.locator('li.material').filter({ hasText: TITLE });
  await expect(material).toBeVisible({ timeout: 30_000 });
  await expect(material).toContainText(`${WORDS.length} palavras`);
  await expect(material).toContainText(file.nome);
  await checkAccessibility(page, 'Revisar com arquivo aberto');
  return material;
}

test('exporta o PDF e reabre na tela Revisar com o mesmo material', async ({ page }) => {
  await prepareExport(page);
  const pdf = await download(page, () => page.click('#btnExportar'));
  expect(pdf.nome).toMatch(/^palavras_palavras-de-teste_\d{4}-\d{2}-\d{2}_\d{2}h\d{2}\.pdf$/);
  expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');

  // Reabrir passa pelo pdf.js, que lê o pacote embutido no PDF.
  const material = await reopen(page, '#entradaArquivos', pdf);
  await material.getByRole('button', { name: /Estudar/ }).click();
  await startStudy(page, WORDS[0]);
});

test('exporta o EPUB e reabre na tela Revisar com o mesmo pacote', async ({ page }) => {
  await prepareExport(page);
  const epub = await download(page, () => page.click('#btnExportarEpub'));
  expect(epub.nome).toMatch(/^palavras_palavras-de-teste_.+\.epub$/);

  const pkg = epubPackage(epub.bytes);
  expect(pkg.titulo).toBe(TITLE);
  expect(pkg.itens.map((item) => item.toLowerCase())).toEqual(WORDS);

  await reopen(page, '#entradaEpub', epub);
});

test('salva o progresso em JSON e abre de novo', async ({ page }) => {
  await prepareExport(page);
  const json = await download(page, () => page.click('#btnSalvarProgresso'));
  expect(json.nome).toMatch(/^progresso_palavras-de-teste_.+\.json$/);
  const progress = JSON.parse(json.bytes.toString());
  expect(JSON.stringify(progress)).toContain(TITLE);

  await open(page);
  await uploadFile(page, '#arquivoProgresso', json);
  await expect(page.getByText(TITLE).first()).toBeVisible();
  await checkAccessibility(page, 'Progresso aberto');
});
