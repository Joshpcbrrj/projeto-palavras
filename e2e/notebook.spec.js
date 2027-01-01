import { readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
import {
  WORDS,
  buildNotebook,
  notebookFile,
  open,
  download,
  endStudy,
  startStudy,
  uploadFile,
  studyWords,
  expect,
  test,
  checkAccessibility,
  readNotebook,
} from './support.js';
import { TYPES } from '../js/config.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';

const TITLE = 'Caderno de teste';

test('cria um Caderno a partir do estudo, salva e reabre', async ({ page }) => {
  await studyWords(page);
  await endStudy(page);

  await page.click('#btnCreateNotebook');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Criar Caderno' })).toBeVisible();
  await dialog.locator('#notebookTitle').fill(TITLE);
  await checkAccessibility(page, 'Criar Caderno');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  await checkAccessibility(page, 'Caderno pronto para baixar');
  // Prompt 21: "Salvar meu Caderno" (o `.shn`) é a ação principal; o resto fica abaixo.
  const save = dialog.getByRole('button', { name: 'Salvar meu Caderno' });
  await expect(save).toBeVisible();
  await expect(dialog.getByRole('group', { name: 'Versão para ler ou imprimir' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Baixar tudo (ZIP)' })).toBeVisible();
  await save.focus();
  const original = await download(page, () => page.keyboard.press('Enter'));
  expect(original.nome).toBe('caderno_caderno-de-teste.shn');
  const notebook = await readNotebook(original);
  expect(notebook.titulo).toBe(TITLE);
  expect(notebook.versaoConteudo).toBe(1);
  await dialog.getByRole('button', { name: 'Fechar' }).click();

  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', original);
  const openEntry = page.locator('li.material--notebook').filter({ hasText: TITLE });
  await expect(openEntry).toContainText('1 conteúdo · Versão 1');
  await checkAccessibility(page, 'Caderno aberto');
});

test('edita um conteúdo do Caderno aberto e baixa a versão nova', async ({ page }) => {
  const notebook = buildNotebook({ titulo: TITLE, tipo: 'idiomas' }, [
    { tipo: 'palavras', idioma: 'en-US', texto: WORDS.join('\n') },
  ]);
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', await notebookFile(notebook));
  const openEntry = page.locator('li.material--notebook').filter({ hasText: TITLE });
  await expect(openEntry).toContainText('1 conteúdo · Versão 1');
  // O card usa o mesmo painel, recolhido.
  await openEntry.getByText('Baixar arquivos do Caderno').click();
  await expect(openEntry.getByRole('button', { name: 'Salvar meu Caderno' })).toBeVisible();
  await checkAccessibility(page, 'Caderno aberto, painel de download');

  await openEntry.getByText('Conteúdos (1)').click();
  await openEntry.getByRole('button', { name: /^Editar · Conteúdo/ }).click();
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Editar conteúdo' })).toBeVisible();
  await expect(dialog.locator('li.lesson-item')).toHaveCount(WORDS.length);
  await dialog.locator('[data-new-items]').fill('bread');
  // A Nota do conteúdo (Prompt 3, parte 2b), com a mesma barra das notas gerais.
  await dialog.getByLabel('Nota do conteúdo (opcional)').fill('aula de sexta');
  await dialog.getByLabel('Nota do conteúdo (opcional)').selectText();
  await dialog.getByRole('button', { name: 'Negrito' }).click();
  await expect(dialog.getByLabel('Nota do conteúdo (opcional)')).toHaveValue('**aula de sexta**');
  await checkAccessibility(page, 'Editar conteúdo');
  await dialog.getByRole('button', { name: 'Salvar edição' }).click();

  dialog = page.getByRole('dialog');
  const newOne = await download(page, () =>
    dialog.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const edited = await readNotebook(newOne);
  expect(edited.id).toBe(notebook.id);
  expect(edited.versaoConteudo).toBe(2);
  expect(JSON.stringify(edited)).toContain('bread');
  expect(edited.sessoes[0].notaConteudo).toBe('**aula de sexta**');
  expect(edited.sessoes[0].conteudo).not.toHaveProperty('notaConteudo');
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
  await openEntry.getByText('Conteúdos (3)').click();
  const link = openEntry.getByRole('button', { name: 'Palavra já estudada no Conteúdo 1' });
  await expect(link).toHaveCount(1);
  await expect(openEntry.locator('.notebook-repeated__item')).toHaveText('Water');
  await checkAccessibility(page, 'Caderno aberto com palavras repetidas');
  await link.click();
  await expect(openEntry.locator('[data-lesson]').first()).toBeFocused();

  await openEntry
    .getByRole('button', { name: /^Editar · Conteúdo/ })
    .last()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('li.lesson-item--repeated')).toHaveCount(1);
  await expect(dialog.locator('li.lesson-item--repeated')).toContainText(
    'Palavra já estudada no Conteúdo 1'
  );
  await checkAccessibility(page, 'Editar lição com palavras repetidas');
});

test('modo de revisão: lições fora do estudo e Caderno de recordação (E01)', async ({ page }) => {
  // Caderno de teste: intervalo de 7 dias, lições 2 e 4 desmarcadas de "Estudar este conteúdo".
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
  await openEntry.getByText('Conteúdos (4)').click();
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
  await openEntry.getByText('Conteúdos (1)').click();
  await expect(openEntry.getByRole('button', { name: 'Revisar · Conteúdo 1' })).toBeVisible();
  await checkAccessibility(page, 'Caderno com lição para revisar');

  await queue.click();
  const banner = page.locator('[data-lesson-review]');
  await expect(banner).toContainText(`Revisando o Conteúdo 1 do Caderno ${TITLE}`);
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
    dialog.getByRole('heading', { name: 'Como foi a revisão deste conteúdo?' })
  ).toBeVisible();
  await checkAccessibility(page, 'Concluir revisão');
  await dialog.getByRole('button', { name: 'Lembrei', exact: true }).click();

  const reviewed = page.locator('li.material--notebook').first();
  await expect(reviewed.locator('[data-reviewed-badge]')).toHaveText(
    'Revisado no app, ainda não baixado'
  );
  await expect(reviewed.locator('[data-review-summary]')).toContainText('Conteúdos revisados: 1');
  await checkAccessibility(page, 'Caderno revisado');
  const saved = await download(page, () =>
    reviewed.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = await readNotebook(saved);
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
  await expect(preview.locator('a')).toHaveText(`Conteúdo 1 · ${fixture.sessoes[0].titulo}`);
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
  const json = await readNotebook(saved);
  expect(json.versaoConteudo).toBe(fixture.versaoConteudo + 1);
  expect(json.notasAtivas).toBe(false);
  expect(json.notas).toEqual([
    expect.objectContaining({
      titulo: 'Diário',
      markdown: expect.stringContaining(`(#licao:${fixture.sessoes[0].id} "Conteúdo 1 · `),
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
  expect(reviewed.nome).toBe('meu-ingles.shn');
  expect((await readNotebook(reviewed)).versaoConteudo).toBe(notebook.versaoConteudo + 1);

  const rename = openEntry.getByRole('button', { name: `Editar Caderno · ${TITLE}` });
  await rename.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Editar Caderno' })).toBeVisible();
  const field = dialog.getByLabel('Título do Caderno');
  await expect(field).toBeFocused();
  await field.fill('');
  await dialog.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(dialog.getByRole('alert')).toHaveText('O Caderno precisa de um título.');
  await checkAccessibility(page, 'Editar Caderno, com o erro');
  await field.fill('Inglês — Trabalho');
  await field.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(
    openEntry.getByRole('button', { name: 'Editar Caderno · Inglês — Trabalho' })
  ).toBeFocused();
  await expect(openEntry.locator('[data-edited-badge]')).toBeVisible();
  await checkAccessibility(page, 'Caderno renomeado');

  const renamed = await download(page, () =>
    openEntry.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(renamed.nome).toBe('caderno_ingles-trabalho.shn');
  const json = await readNotebook(renamed);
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

/** Preenche a tela Texto com um material novo. */
async function writeText(page, title, language, text) {
  await page.fill('#textTitle', title);
  await page.selectOption('#textLanguage', language);
  await page.fill('#textContent', text);
}

/** Um Caderno de Música, com a letra em inglês, o artista e a etiqueta. */
const YESTERDAY = {
  tipo: 'letra',
  titulo: 'Yesterday',
  idioma: 'en-GB',
  texto: 'Yesterday, all my troubles seemed so far away.',
  campos: { artista: 'The Beatles' },
  etiquetas: ['rock'],
};
const MUSIC = { titulo: 'Minhas músicas', tipo: 'musica' };

test('tipos: cria um Caderno de Música, com campos e etiquetas (E03)', async ({ page }) => {
  await open(page, 'texto');
  await writeText(page, 'Yesterday', 'en-GB', 'Yesterday, all my troubles seemed so far away.');
  await page.click('#btnCreateNotebook');
  const dialog = page.getByRole('dialog');
  await dialog.locator('#notebookTitle').fill('Minhas músicas');
  await dialog.getByLabel('Tipo do Caderno').selectOption('musica');
  await expect(dialog.getByLabel('Tipo do conteúdo')).toHaveValue('letra');
  await expect(dialog.getByText('os conteúdos nascem fora do estudo')).toBeVisible();
  await dialog.locator('[data-more-options] > summary').click();
  await dialog.getByLabel('Artista', { exact: true }).fill('The Beatles');
  await dialog.getByLabel('Nova etiqueta').fill('rock');
  await dialog.getByRole('button', { name: 'Acrescentar etiqueta' }).click();
  await expect(dialog.getByRole('button', { name: 'Tirar a etiqueta · rock' })).toBeVisible();
  await expect(dialog.getByLabel('Nova etiqueta')).toBeFocused();
  await checkAccessibility(page, 'Criar Caderno de Música');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();
  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  const created = await download(page, () =>
    dialog.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const first = await readNotebook(created);
  expect(first.tipo).toBe('musica');
  expect(first).not.toHaveProperty('revisao');
  expect(first.sessoes[0]).toMatchObject({
    tipo: 'letra',
    estudar: false,
    etiquetas: ['rock'],
    campos: { artista: 'The Beatles' },
  });
});

test('tipos: incrementa o Caderno de Música com uma letra em outro idioma (E03)', async ({
  page,
}) => {
  await open(page, 'texto');
  // Letra em espanhol num Caderno de inglês: fora de Idiomas, cada lição tem o seu idioma.
  await writeText(page, 'Clandestino', 'es-ES', 'Solo voy con mi pena, sola va mi condena.');
  await page.click('#btnAppendNotebook');
  const dialog = page.getByRole('dialog');
  // Desistir do seletor de arquivos não fecha o diálogo. O Playwright não cancela o seletor de
  // verdade nos três navegadores: aqui vai o mesmo evento, que borbulha.
  await page
    .locator('#uploadedNotebook')
    .evaluate((input) => input.dispatchEvent(new Event('cancel', { bubbles: true })));
  await expect(dialog).toBeVisible();
  await uploadFile(
    page,
    '#uploadedNotebook',
    await notebookFile(buildNotebook(MUSIC, [YESTERDAY]))
  );
  await expect(dialog.getByLabel('Tipo do conteúdo')).toHaveValue('letra');
  await dialog.getByRole('button', { name: '+ #rock' }).click();
  await dialog.getByLabel('Artista', { exact: true }).fill('Manu Chao');
  await dialog.getByLabel('Ano', { exact: true }).fill('1998');
  await checkAccessibility(page, 'Incrementar ao Caderno de Música');
  await dialog.getByRole('button', { name: 'Acrescentar conteúdo' }).click();
  await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
  const appended = await download(page, () =>
    dialog.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const second = await readNotebook(appended);
  expect(second.sessoes[1]).toMatchObject({
    tipo: 'letra',
    estudar: false,
    etiquetas: ['rock'],
    campos: { artista: 'Manu Chao', ano: 1998 },
  });
  expect(second.sessoes[1].conteudo.idioma).toBe('es-ES');
});

test('tipos: troca o tipo de um conteúdo no editor geral e guarda os campos (E03)', async ({
  page,
}) => {
  const second = buildNotebook(MUSIC, [
    YESTERDAY,
    {
      tipo: 'letra',
      titulo: 'Clandestino',
      idioma: 'es-ES',
      texto: 'Solo voy con mi pena, sola va mi condena.',
      campos: { artista: 'Manu Chao', ano: 1998 },
      etiquetas: ['rock'],
    },
  ]);
  // Trocar o tipo: a Anotação não usa "Artista", que fica guardado; não conta como dia de estudo.
  // O Caderno de Música não aceita Poema (regra B da E11).
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', await notebookFile(second));
  const openEntry = page.locator('li.material--notebook').first();
  await openEntry.getByText('Conteúdos (2)').click();
  await openEntry
    .getByRole('button', { name: /^Editar · Conteúdo/ })
    .last()
    .click();
  // Fora de Idiomas, a lição abre no editor geral (Decisões 83a e 85); o Poema, que o Caderno
  // de Música não aceita, continua na lista e pediria "Tornar Misto" ao salvar.
  await expect(page).toHaveURL(/#\/conteudo\/letra$/);
  const type = page.locator('#contentType');
  await expect(type.locator('option[value="poema"]')).toHaveCount(1);
  await type.selectOption('anotacao');
  await expect(page.getByLabel('Artista', { exact: true })).toHaveCount(0);
  await checkAccessibility(page, 'Editar conteúdo: tipo, campos e etiquetas');
  await page.getByRole('button', { name: 'Salvar no Caderno' }).click();
  await expect(page).toHaveURL(/#\/revisar\?area=cadernos$/);
  await expect(openEntry.locator('[data-edited-badge]')).toBeVisible();
  const edited = await download(page, () =>
    openEntry.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const third = await readNotebook(edited);
  expect(third.sessoes[1].tipo).toBe('anotacao');
  expect(third.sessoes[1].campos).toEqual({ artista: 'Manu Chao', ano: 1998 });
  expect(third.versaoConteudo).toBe(second.versaoConteudo + 1);
  expect(third.diasEstudo).toEqual(second.diasEstudo);
});
