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

const TITULO = 'Caderno de teste';

test('cria um Caderno, edita uma lição e baixa a versão nova', async ({ page }) => {
  await studyWords(page);
  await endStudy(page);

  await page.click('#btnCriarCaderno');
  let dialogo = page.getByRole('dialog');
  await expect(dialogo.getByRole('heading', { name: 'Criar Caderno' })).toBeVisible();
  await dialogo.locator('#cadernoTitulo').fill(TITULO);
  await checkAccessibility(page, 'Criar Caderno');
  await dialogo.getByRole('button', { name: 'Criar Caderno' }).click();

  await expect(dialogo.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  await checkAccessibility(page, 'Caderno pronto para baixar');
  const original = await download(page, () =>
    dialogo.getByRole('button', { name: 'Baixar JSON' }).click()
  );
  expect(original.nome).toMatch(/^caderno_caderno-de-teste_.+\.json$/);
  const caderno = JSON.parse(original.bytes.toString());
  expect(caderno.titulo).toBe(TITULO);
  expect(caderno.versaoConteudo).toBe(1);
  await dialogo.getByRole('button', { name: 'Fechar' }).click();

  await open(page, 'revisar');
  await uploadFile(page, '#entradaArquivos', original);
  const aberto = page.locator('li.material--caderno').filter({ hasText: TITULO });
  await expect(aberto).toContainText('1 lição · Versão 1');
  await checkAccessibility(page, 'Caderno aberto');

  await aberto.getByText('Lições (1)').click();
  await aberto.getByRole('button', { name: /Editar/ }).click();
  dialogo = page.getByRole('dialog');
  await expect(dialogo.getByRole('heading', { name: 'Editar lição' })).toBeVisible();
  await expect(dialogo.locator('li.licao-item')).toHaveCount(WORDS.length);
  await dialogo.locator('textarea').fill('bread');
  await checkAccessibility(page, 'Editar lição');
  await dialogo.getByRole('button', { name: 'Salvar edição' }).click();

  dialogo = page.getByRole('dialog');
  const nova = await download(page, () =>
    dialogo.getByRole('button', { name: 'Baixar JSON' }).click()
  );
  const editado = JSON.parse(nova.bytes.toString());
  expect(editado.id).toBe(caderno.id);
  expect(editado.versaoConteudo).toBe(2);
  expect(JSON.stringify(editado)).toContain('bread');
  // O arquivo enviado nunca é alterado: o original continua na versão 1.
  expect(JSON.stringify(caderno)).not.toContain('bread');
});
