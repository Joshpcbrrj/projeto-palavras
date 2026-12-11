import { readFileSync } from 'node:fs';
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
import { TYPES } from '../js/config.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';

const TITLE = 'Caderno de teste';

test('cria um Caderno, salva, edita uma lição e baixa a versão nova', async ({ page }) => {
  await studyWords(page);
  await endStudy(page);

  await page.click('#btnCreateNotebook');
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Criar Caderno' })).toBeVisible();
  await dialog.locator('#notebookTitle').fill(TITLE);
  await checkAccessibility(page, 'Criar Caderno');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  await checkAccessibility(page, 'Caderno pronto para baixar');
  // Prompt 21: "Salvar meu Caderno" (o JSON) é a ação principal; o resto fica abaixo.
  const save = dialog.getByRole('button', { name: 'Salvar meu Caderno' });
  await expect(save).toBeVisible();
  await expect(dialog.getByRole('group', { name: 'Versão para ler ou imprimir' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'PDF completo' })).toBeHidden();
  await dialog.getByText('Mais opções').click();
  await expect(dialog.getByRole('button', { name: 'PDF completo' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Baixar tudo (ZIP)' })).toBeVisible();
  await checkAccessibility(page, 'Caderno pronto para baixar, com Mais opções');
  await save.focus();
  const original = await download(page, () => page.keyboard.press('Enter'));
  expect(original.nome).toMatch(/^caderno_caderno-de-teste_.+\.json$/);
  const notebook = JSON.parse(original.bytes.toString());
  expect(notebook.titulo).toBe(TITLE);
  expect(notebook.versaoConteudo).toBe(1);
  await dialog.getByRole('button', { name: 'Fechar' }).click();

  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', original);
  const openEntry = page.locator('li.material--notebook').filter({ hasText: TITLE });
  await expect(openEntry).toContainText('1 lição · Versão 1');
  await checkAccessibility(page, 'Caderno aberto');
  // O card usa o mesmo painel, recolhido.
  await openEntry.getByText('Baixar arquivos do Caderno').click();
  await expect(openEntry.getByRole('button', { name: 'Salvar meu Caderno' })).toBeVisible();
  await checkAccessibility(page, 'Caderno aberto, painel de download');

  await openEntry.getByText('Lições (1)').click();
  await openEntry.getByRole('button', { name: /Editar/ }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Editar lição' })).toBeVisible();
  await expect(dialog.locator('li.lesson-item')).toHaveCount(WORDS.length);
  await dialog.locator('textarea').fill('bread');
  await checkAccessibility(page, 'Editar lição');
  await dialog.getByRole('button', { name: 'Salvar edição' }).click();

  dialog = page.getByRole('dialog');
  const newOne = await download(page, () =>
    dialog.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const edited = JSON.parse(newOne.bytes.toString());
  expect(edited.id).toBe(notebook.id);
  expect(edited.versaoConteudo).toBe(2);
  expect(JSON.stringify(edited)).toContain('bread');
  // O arquivo enviado nunca é alterado: o original continua na versão 1.
  expect(JSON.stringify(notebook)).not.toContain('bread');
});

test('palavras repetidas: a marca, o link para a lição de origem e o "Editar"', async ({
  page,
}) => {
  // Caderno montado com as funções do app: "water" está nas lições 1 e 3.
  let notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Cozinha', idioma: 'en-US', itens: ['water', 'bread'] },
    { titulo: TITLE, hoje: new Date(2026, 11, 1, 9, 0) }
  );
  for (const [title, items, day] of [
    ['Frutas', ['apple'], 2],
    ['Mercado', ['milk', 'Water'], 3],
  ]) {
    notebook = appendLessonFromMaterial(
      notebook,
      { tipo: TYPES.WORDS, titulo: title, idioma: 'en-GB', itens: items },
      { hoje: new Date(2026, 11, day, 9, 0) }
    );
  }

  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', {
    nome: 'caderno.json',
    bytes: Buffer.from(JSON.stringify(notebook)),
  });
  const openEntry = page.locator('li.material--notebook').filter({ hasText: TITLE });
  await openEntry.getByText('Lições (3)').click();
  const link = openEntry.getByRole('button', { name: 'Palavra já estudada na Lição 1' });
  await expect(link).toHaveCount(1);
  await expect(openEntry.locator('.notebook-repeated__item')).toHaveText('Water');
  await checkAccessibility(page, 'Caderno aberto com palavras repetidas');
  await link.click();
  await expect(openEntry.locator('[data-lesson]').first()).toBeFocused();

  await openEntry
    .getByRole('button', { name: /Editar/ })
    .last()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('li.lesson-item--repeated')).toHaveCount(1);
  await expect(dialog.locator('li.lesson-item--repeated')).toContainText(
    'Palavra já estudada na Lição 1'
  );
  await checkAccessibility(page, 'Editar lição com palavras repetidas');
});

test('modo de revisão: lições fora do estudo e Caderno de recordação (E01)', async ({ page }) => {
  // Caderno de teste: intervalo de 7 dias, lições 2 e 4 desmarcadas de "Estudar esta lição".
  const fixture = JSON.parse(
    readFileSync(new URL('../tests/fixtures/notebook-review-modes.json', import.meta.url), 'utf8')
  );
  const keepsake = { ...fixture, id: 'caderno-recordacao', revisao: { modo: 'nenhum' } };

  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', {
    nome: 'caderno.json',
    bytes: Buffer.from(JSON.stringify(fixture)),
  });
  const openEntry = page.locator('li.material--notebook').first();
  await expect(openEntry.locator('[data-review-mode]')).toContainText('A cada 7 dias');
  await expect(openEntry.locator('.material__reviews')).toHaveCount(1);
  await openEntry.getByText('Lições (4)').click();
  await expect(openEntry.locator('[data-out-of-study]')).toHaveCount(2);
  await expect(openEntry.locator('[data-out-of-study]').first()).toHaveText('Fora do estudo');
  await checkAccessibility(page, 'Caderno com lições fora do estudo');

  await uploadFile(page, '#filesInput', {
    nome: 'recordacao.json',
    bytes: Buffer.from(JSON.stringify(keepsake)),
  });
  const keepsakeEntry = page
    .locator('li.material--notebook')
    .filter({ hasText: 'recordacao.json' });
  await expect(keepsakeEntry.locator('[data-review-mode]')).toContainText('Sem revisão');
  await expect(keepsakeEntry).toContainText('Caderno de recordação: sem revisões programadas');
  await expect(keepsakeEntry.locator('.material__reviews')).toHaveCount(0);
  await expect(keepsakeEntry).not.toContainText('Próxima revisão');
  await checkAccessibility(page, 'Caderno de recordação');
});
