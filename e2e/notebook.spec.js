import {
  WORDS,
  open,
  download,
  endStudy,
  uploadFile,
  studyWords,
  expect,
  test,
  checkAccessibility,
} from './support.js';

const TITLE = 'Caderno de teste';

test('cria um Caderno, edita uma lição e baixa a versão nova', async ({ page }) => {
  await studyWords(page);
  await endStudy(page);

  await page.click('#btnCriarCaderno');
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Criar Caderno' })).toBeVisible();
  await dialog.locator('#cadernoTitulo').fill(TITLE);
  await checkAccessibility(page, 'Criar Caderno');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  await checkAccessibility(page, 'Caderno pronto para baixar');
  const original = await download(page, () =>
    dialog.getByRole('button', { name: 'Baixar JSON' }).click()
  );
  expect(original.nome).toMatch(/^caderno_caderno-de-teste_.+\.json$/);
  const notebook = JSON.parse(original.bytes.toString());
  expect(notebook.titulo).toBe(TITLE);
  expect(notebook.versaoConteudo).toBe(1);
  await dialog.getByRole('button', { name: 'Fechar' }).click();

  await open(page, 'revisar');
  await uploadFile(page, '#entradaArquivos', original);
  const openEntry = page.locator('li.material--caderno').filter({ hasText: TITLE });
  await expect(openEntry).toContainText('1 lição · Versão 1');
  await checkAccessibility(page, 'Caderno aberto');

  await openEntry.getByText('Lições (1)').click();
  await openEntry.getByRole('button', { name: /Editar/ }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Editar lição' })).toBeVisible();
  await expect(dialog.locator('li.licao-item')).toHaveCount(WORDS.length);
  await dialog.locator('textarea').fill('bread');
  await checkAccessibility(page, 'Editar lição');
  await dialog.getByRole('button', { name: 'Salvar edição' }).click();

  dialog = page.getByRole('dialog');
  const newOne = await download(page, () =>
    dialog.getByRole('button', { name: 'Baixar JSON' }).click()
  );
  const edited = JSON.parse(newOne.bytes.toString());
  expect(edited.id).toBe(notebook.id);
  expect(edited.versaoConteudo).toBe(2);
  expect(JSON.stringify(edited)).toContain('bread');
  // O arquivo enviado nunca é alterado: o original continua na versão 1.
  expect(JSON.stringify(notebook)).not.toContain('bread');
});
