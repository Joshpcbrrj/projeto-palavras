import { readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
import {
  WORDS,
  open,
  download,
  endStudy,
  startStudy,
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
  expect(original.nome).toBe('caderno_caderno-de-teste.json');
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

test('revisão do Caderno: estuda a lição atrasada, conclui e baixa a versão nova (Prompt 22)', async ({
  page,
}) => {
  // Lição criada há muito tempo: está atrasada em qualquer dia em que o teste rodar.
  const notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Casa', idioma: 'en-US', itens: WORDS },
    { titulo: TITLE, hoje: new Date(2020, 0, 6, 9, 0) }
  );
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', {
    nome: 'caderno.json',
    bytes: Buffer.from(JSON.stringify(notebook)),
  });
  const openEntry = page.locator('li.material--notebook').first();
  const queue = openEntry.getByRole('button', { name: 'Revisar atrasadas e de hoje (1)' });
  await expect(queue).toBeVisible();
  await openEntry.getByText('Lições (1)').click();
  await expect(openEntry.getByRole('button', { name: 'Revisar · Lição 1' })).toBeVisible();
  await checkAccessibility(page, 'Caderno com lição para revisar');

  await queue.click();
  const banner = page.locator('[data-lesson-review]');
  await expect(banner).toContainText(`Revisando a Lição 1 do Caderno ${TITLE}`);
  await expect(page.locator('select#cfgLanguage')).toHaveCount(0);
  await checkAccessibility(page, 'Revisão da lição: configuração');
  await startStudy(page, WORDS[0]);
  await page.click('#btnEnd');
  await expect(page.locator('#btnExport')).toHaveCount(0);
  await expect(page.locator('#btnCreateNotebook')).toHaveCount(0);
  await checkAccessibility(page, 'Revisão da lição: resultado');

  await banner.getByRole('button', { name: 'Concluir revisão' }).click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('heading', { name: 'Como foi a revisão desta lição?' })
  ).toBeVisible();
  await checkAccessibility(page, 'Concluir revisão');
  await dialog.getByRole('button', { name: 'Lembrei', exact: true }).click();

  const reviewed = page.locator('li.material--notebook').first();
  await expect(reviewed.locator('[data-reviewed-badge]')).toHaveText(
    'Revisado no app, ainda não baixado'
  );
  await expect(reviewed.locator('[data-review-summary]')).toContainText('Lições revisadas: 1');
  await checkAccessibility(page, 'Caderno revisado');
  const saved = await download(page, () =>
    reviewed.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = JSON.parse(saved.bytes.toString());
  expect(json.versaoConteudo).toBe(2);
  expect(json.sessoes[0].etapaRevisao).toBe(1);
  expect(json.sessoes[0].dataRevisao > notebook.sessoes[0].dataRevisao).toBe(true);
  await expect(reviewed.locator('[data-reviewed-badge]')).toHaveCount(0);
});

test('notas do Caderno: cria com a barra e o link, desliga a seção e baixa a versão nova (E02)', async ({
  page,
}) => {
  const fixture = JSON.parse(
    readFileSync(new URL('../tests/fixtures/notebook-review-modes.json', import.meta.url), 'utf8')
  );
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', {
    nome: 'caderno.json',
    bytes: Buffer.from(JSON.stringify(fixture)),
  });
  const openEntry = page.locator('li.material--notebook').first();
  await openEntry.getByRole('button', { name: /Notas \(0\)/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Notas' })).toBeVisible();
  await checkAccessibility(page, 'Notas: lista vazia');

  await dialog.getByRole('button', { name: 'Nova nota' }).click();
  await dialog.getByLabel('Título', { exact: true }).fill('Diário');
  const text = dialog.locator('[data-note-markdown]');
  await text.fill('Hoje revisei ');
  await text.press('End');
  await dialog.getByRole('button', { name: 'Inserir link' }).click();
  await text.press('End');
  await text.pressSequentially(' muito bom');
  await text.selectText();
  await dialog.getByRole('button', { name: 'Negrito' }).click();
  const modes = dialog.getByRole('group', { name: 'Visualização' });
  if (await modes.isVisible()) {
    // Tela estreita: "Ver" troca o texto pela visualização.
    await modes.getByRole('button', { name: 'Ver' }).click();
  }
  const preview = dialog.locator('[data-note-preview]');
  await expect(preview.locator('a')).toHaveText(`Lição 1 · ${fixture.sessoes[0].titulo}`);
  await expect(preview.locator('strong').first()).toBeVisible();
  await checkAccessibility(page, 'Notas: editor');
  await dialog.getByRole('button', { name: 'Salvar nota' }).click();

  await expect(dialog.locator('[data-note]')).toHaveCount(1);
  await dialog.getByLabel('Mostrar a seção "Notas" no PDF e no EPUB').uncheck();
  await checkAccessibility(page, 'Notas: lista');
  await dialog.getByRole('button', { name: 'Fechar' }).click();

  await expect(openEntry.locator('[data-notes-off]')).toHaveText('Notas desligadas · 1 guardadas');
  await expect(openEntry.locator('[data-edited-badge]')).toBeVisible();
  const saved = await download(page, () =>
    openEntry.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = JSON.parse(saved.bytes.toString());
  expect(json.versaoConteudo).toBe(fixture.versaoConteudo + 1);
  expect(json.notasAtivas).toBe(false);
  expect(json.notas).toEqual([
    expect.objectContaining({
      titulo: 'Diário',
      markdown: expect.stringContaining(`(#licao:${fixture.sessoes[0].id} "Lição 1 · `),
      edicoes: 0,
    }),
  ]);
  expect(json.notas[0].markdown).toMatch(/^\*\*Hoje revisei /);
});

test('nome do arquivo: revisa e baixa com o nome aberto; renomeia e baixa caderno_<título> (E10)', async ({
  page,
}) => {
  const notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Casa', idioma: 'en-US', itens: WORDS },
    { titulo: TITLE, hoje: new Date(2020, 0, 6, 9, 0) }
  );
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', {
    nome: 'meu-ingles.json',
    bytes: Buffer.from(JSON.stringify(notebook)),
  });
  let openEntry = page.locator('li.material--notebook').first();
  await openEntry.getByRole('button', { name: 'Revisar atrasadas e de hoje (1)' }).click();
  await startStudy(page, WORDS[0]);
  await page.click('#btnEnd');
  await page
    .locator('[data-lesson-review]')
    .getByRole('button', { name: 'Concluir revisão' })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lembrei', exact: true }).click();

  openEntry = page.locator('li.material--notebook').first();
  const reviewed = await download(page, () =>
    openEntry.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(reviewed.nome).toBe('meu-ingles.json');
  expect(JSON.parse(reviewed.bytes.toString()).versaoConteudo).toBe(notebook.versaoConteudo + 1);

  const rename = openEntry.getByRole('button', { name: `Renomear · ${TITLE}` });
  await rename.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Renomear Caderno' })).toBeVisible();
  const field = dialog.getByLabel('Título do Caderno');
  await expect(field).toBeFocused();
  await field.fill('');
  await dialog.getByRole('button', { name: 'Renomear', exact: true }).click();
  await expect(dialog.getByRole('alert')).toHaveText('O Caderno precisa de um título.');
  await checkAccessibility(page, 'Renomear Caderno, com o erro');
  await field.fill('Inglês — Trabalho');
  await field.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(
    openEntry.getByRole('button', { name: 'Renomear · Inglês — Trabalho' })
  ).toBeFocused();
  await expect(openEntry.locator('[data-edited-badge]')).toBeVisible();
  await checkAccessibility(page, 'Caderno renomeado');

  const renamed = await download(page, () =>
    openEntry.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(renamed.nome).toBe('caderno_ingles-trabalho.json');
  const json = JSON.parse(renamed.bytes.toString());
  expect(json.titulo).toBe('Inglês — Trabalho');
  expect(Object.keys(json).sort()).toEqual(Object.keys(notebook).sort());
  const epub = await download(page, () =>
    openEntry.getByRole('button', { name: 'Baixar EPUB' }).click()
  );
  expect(epub.nome).toBe('caderno_ingles-trabalho.epub');
  const opf = new TextDecoder().decode(unzipSync(new Uint8Array(epub.bytes))['OEBPS/content.opf']);
  expect(opf).toContain('<dc:title>Inglês — Trabalho</dc:title>');
  const pdf = await download(page, () =>
    openEntry.getByRole('button', { name: 'Baixar PDF' }).click()
  );
  expect(pdf.nome).toBe('caderno_ingles-trabalho.pdf');
});
