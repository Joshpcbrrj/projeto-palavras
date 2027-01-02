import {
  buildNotebook,
  download,
  open,
  uploadFile,
  expect,
  test,
  checkAccessibility,
  notebookFile,
  readNotebook,
} from './support.js';

/** "Novo conteúdo" do card: escolhe o tipo (Decisão 85c) e continua. */
async function chooseType(page, card, name) {
  await card.getByRole('button', { name: 'Novo conteúdo · Meu misto' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio', { name }).check();
  await dialog.getByRole('button', { name: 'Continuar' }).click();
}

/** Escreve uma lição no diálogo aberto (o tipo, o idioma e o conteúdo). */
async function writeLesson(dialog, { type, language, text }) {
  await dialog.locator('[data-lesson-type-select]').selectOption(type);
  if (language) await dialog.locator('#writtenLanguage').selectOption(language);
  await dialog.locator('#writtenLessonText').fill(text);
}

test('cria um Caderno Misto pela tela inicial, baixa e reabre', async ({ page }) => {
  await open(page);
  await page.click('[data-home-action="create"]');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Criar Caderno' })).toBeVisible();
  await dialog.locator('#notebookType').selectOption('misto');
  await expect(dialog.locator('[data-lesson-type-select] > option')).toHaveCount(13);
  await dialog.locator('#notebookTitle').fill('Meu misto');
  await writeLesson(dialog, {
    type: 'anotacao',
    language: 'pt-BR',
    text: 'Ideias do dia\n\nSegunda linha',
  });
  await checkAccessibility(page, 'Criar Caderno na tela inicial');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

  // O Caderno criado abre no card, com o aviso de que só fica guardado no download.
  const card = page.locator('li.material--notebook').filter({ hasText: 'Meu misto' });
  await expect(card).toContainText('1 conteúdo · Versão 1');
  await expect(card.locator('[data-created-notice]')).toBeVisible();
  await expect(card.locator('[data-edited-badge]')).toBeVisible();
  await checkAccessibility(page, 'Caderno criado, no card');

  const saved = await download(page, () =>
    card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(saved.nome).toBe('caderno_meu-misto.shn');
  const notebook = await readNotebook(saved);
  expect(notebook.tipo).toBe('misto');
  expect(notebook.versaoConteudo).toBe(1);
  await expect(card.locator('[data-created-notice]')).toHaveCount(0);

  // Reabrir o arquivo baixado: o mesmo Caderno, sem o aviso de criado agora.
  await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();
  await uploadFile(page, '#filesInput', saved);
  const reopened = page.locator('li.material--notebook').filter({ hasText: 'Meu misto' });
  await expect(reopened).toContainText('1 conteúdo · Versão 1');
  await expect(reopened.locator('[data-created-notice]')).toHaveCount(0);
});

test('acrescenta Palavras e Letra pelo card de um Caderno Misto, baixa e reabre', async ({
  page,
}) => {
  const file = await notebookFile(
    buildNotebook({ titulo: 'Meu misto', tipo: 'misto' }, [
      { tipo: 'anotacao', idioma: 'pt-BR', texto: 'Ideias do dia\n\nSegunda linha' },
    ])
  );
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', file);
  const card = page.locator('li.material--notebook').filter({ hasText: 'Meu misto' });
  await expect(card).toContainText('1 conteúdo · Versão 1');

  // "Novo conteúdo": Palavras abre o diálogo de sempre, só com os tipos de Idiomas.
  await chooseType(page, card, 'Palavras');
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Novo conteúdo' })).toBeVisible();
  await expect(dialog.locator('[data-lesson-type-select] > option')).toHaveCount(3);
  await writeLesson(dialog, { type: 'palavras', language: 'en-US', text: 'apple\nbanana' });
  await checkAccessibility(page, 'Novo conteúdo');
  await dialog.getByRole('button', { name: 'Acrescentar conteúdo' }).click();
  await expect(card).toContainText('2 conteúdos · Versão 1');

  // A Letra vai ao editor geral, com este Caderno já escolhido em "Adicionar ao caderno".
  await chooseType(page, card, 'Letra');
  await expect(page).toHaveURL(/#\/conteudo\/letra$/);
  await page.locator('#contentLanguage').selectOption('es-ES');
  await page.locator('[data-content-field="artista"]').fill('Manu Chao');
  await page.getByLabel('Texto', { exact: true }).fill('Solo voy con mi pena');
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('radio', { name: 'Meu misto' })).toBeChecked();
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(card).toContainText('3 conteúdos · Versão 1');

  const saved = await download(page, () =>
    card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const notebook = await readNotebook(saved);
  // Aberto de um arquivo, o Caderno sobe uma versão no download (o criado na visita sai na 1).
  expect(notebook.versaoConteudo).toBe(2);
  expect(notebook.sessoes.map((s) => s.tipo ?? s.modo)).toEqual(['anotacao', 'palavras', 'letra']);
  expect(notebook.sessoes[2].campos).toEqual({ artista: 'Manu Chao' });

  // Reabrir o arquivo baixado: o mesmo Caderno, com as três lições.
  await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();
  await uploadFile(page, '#filesInput', saved);
  const reopened = page.locator('li.material--notebook').filter({ hasText: 'Meu misto' });
  await expect(reopened).toContainText('3 conteúdos · Versão 2');
});

test('o Caderno de Idiomas criado na tela inicial oferece os quatro tipos dele', async ({
  page,
}) => {
  await open(page);
  await page.click('[data-home-action="create"]');
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('#notebookType')).toHaveValue('idiomas');
  const types = await dialog
    .locator('[data-lesson-type-select] > option')
    .evaluateAll((options) => options.map((o) => o.value));
  expect(types).toEqual(['palavras', 'frases', 'texto', 'traduzido']);
  await expect(dialog.locator('[data-received-type]')).toHaveCount(4);
  await dialog.locator('#notebookTitle').fill('Inglês');
  await dialog.locator('#writtenLessonText').fill('apple\nhouse');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

  const card = page.locator('li.material--notebook').filter({ hasText: 'Inglês' });
  await expect(card).toContainText('1 conteúdo · Versão 1');
  await card.getByRole('button', { name: 'Novo conteúdo · Inglês' }).click();
  const next = page.getByRole('dialog');
  const nextTypes = await next
    .getByRole('group', { name: 'Idiomas' })
    .getByRole('radio')
    .evaluateAll((options) => options.map((o) => o.value));
  expect(nextTypes).toEqual(['palavras', 'frases', 'texto', 'traduzido']);
});

for (const colorScheme of ['light', 'dark']) {
  test(`em 320 px, os diálogos mostram o essencial e guardam o resto em "Mais opções" (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page);
    const dialog = page.getByRole('dialog');
    const more = dialog.locator('[data-more-options]');
    const check = async (name) => {
      const overflow = await dialog.evaluate((d) => d.scrollWidth - d.clientWidth);
      expect(overflow, name).toBeLessThanOrEqual(0);
      await checkAccessibility(page, `${name}, 320 px (${colorScheme})`);
    };

    await page.click('[data-home-action="create"]');
    await expect(dialog.locator('#notebookTitle')).toBeFocused();
    await expect(dialog.locator('#notebookCreator')).toBeHidden();
    await expect(more).toContainText('Criador, modo de revisão (Escada) e etiquetas');
    await check('Criar Caderno');
    await dialog.locator('#notebookTitle').fill('Meu misto');
    await dialog.locator('#writtenLessonText').fill('kitchen\nspoon');
    await more.locator('summary').click();
    await dialog.locator('#notebookReviewMode').selectOption('intervalo');
    await expect(more.locator('summary')).toContainText('modo de revisão (A cada 7 dias)');
    await check('Criar Caderno com Mais opções');

    // Um erro nas opções recolhidas abre a parte e leva o foco até o campo.
    await dialog.locator('#notebookReviewDays').fill('0');
    await more.locator('summary').click();
    await dialog.getByRole('button', { name: 'Criar Caderno' }).click();
    await expect(dialog.locator('#notebookReviewDays')).toBeFocused();
    await dialog.locator('#notebookReviewDays').fill('10');
    await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

    const card = page.locator('li.material--notebook').filter({ hasText: 'Meu misto' });
    await card.getByRole('button', { name: 'Novo conteúdo · Meu misto' }).click();
    await expect(dialog).toContainText('Que tipo de conteúdo?');
    await check('Novo conteúdo (escolha do tipo)');
    await dialog.getByRole('button', { name: 'Continuar' }).click();
    await expect(dialog.locator('#writtenLessonText')).toBeVisible();
    await check('Novo conteúdo');
    await dialog.getByRole('button', { name: 'Cancelar' }).click();

    await card.getByRole('button', { name: 'Editar Caderno · Meu misto' }).click();
    await expect(dialog.getByRole('heading', { name: 'Conteúdos do Caderno (1)' })).toBeVisible();
    await check('Editar Caderno');
    await dialog.getByRole('button', { name: 'Editar um conteúdo' }).click();
    await dialog.locator('[data-choice]').first().click();
    await expect(dialog.locator('[data-lesson-items]')).toBeVisible();
    await more.locator('summary').click();
    await check('Editar conteúdo');
    await dialog.locator('[data-new-items]').fill('fork');
    await dialog.getByRole('button', { name: 'Salvar edição' }).click();

    await expect(dialog.getByRole('heading', { name: 'Caderno pronto para baixar' })).toBeVisible();
    await expect(dialog.locator('[data-lesson-list]')).toBeHidden();
    await dialog.locator('[data-version-contents] > summary').click();
    await check('Caderno pronto para baixar');
  });
}
