import { download, open, uploadFile, expect, test, checkAccessibility } from './support.js';

/** Escreve uma lição no diálogo aberto (o tipo, o idioma e o conteúdo). */
async function writeLesson(dialog, { type, language, text }) {
  await dialog.locator('[data-lesson-type-select]').selectOption(type);
  if (language) await dialog.locator('#writtenLanguage').selectOption(language);
  await dialog.locator('#writtenLessonText').fill(text);
}

test('cria um Caderno Misto pela tela inicial, escreve lições no card, baixa e reabre', async ({
  page,
}) => {
  await open(page);
  await page.click('[data-home-action="create"]');
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Criar Caderno' })).toBeVisible();
  await dialog.locator('#notebookType').selectOption('misto');
  await expect(dialog.locator('[data-lesson-type-select] > option')).toHaveCount(12);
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
  await expect(card).toContainText('1 lição · Versão 1');
  await expect(card.locator('[data-created-notice]')).toBeVisible();
  await expect(card.locator('[data-edited-badge]')).toBeVisible();
  await checkAccessibility(page, 'Caderno criado, no card');

  await card.getByRole('button', { name: 'Nova lição · Meu misto' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Nova lição' })).toBeVisible();
  await writeLesson(dialog, { type: 'palavras', language: 'en-US', text: 'apple\nbanana' });
  await checkAccessibility(page, 'Nova lição');
  await dialog.getByRole('button', { name: 'Acrescentar lição' }).click();
  await expect(card).toContainText('2 lições · Versão 1');

  await card.getByRole('button', { name: 'Nova lição · Meu misto' }).click();
  dialog = page.getByRole('dialog');
  await writeLesson(dialog, { type: 'letra', language: 'es-ES', text: 'Solo voy con mi pena' });
  await dialog.locator('[data-lesson-field="artista"]').fill('Manu Chao');
  await dialog.getByRole('button', { name: 'Acrescentar lição' }).click();
  await expect(card).toContainText('3 lições · Versão 1');

  const saved = await download(page, () =>
    card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(saved.nome).toBe('caderno_meu-misto.json');
  const notebook = JSON.parse(saved.bytes.toString());
  expect(notebook.tipo).toBe('misto');
  expect(notebook.versaoConteudo).toBe(1);
  expect(notebook.sessoes.map((s) => s.tipo ?? s.modo)).toEqual(['anotacao', 'palavras', 'letra']);
  expect(notebook.sessoes[2].campos).toEqual({ artista: 'Manu Chao' });
  await expect(card.locator('[data-created-notice]')).toHaveCount(0);

  // Reabrir o JSON baixado: o mesmo Caderno, com as três lições.
  await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();
  await uploadFile(page, '#filesInput', saved);
  const reopened = page.locator('li.material--notebook').filter({ hasText: 'Meu misto' });
  await expect(reopened).toContainText('3 lições · Versão 1');
  await expect(reopened.locator('[data-created-notice]')).toHaveCount(0);
});

test('o Caderno de Idiomas criado na tela inicial oferece só Palavras, Frases e Texto', async ({
  page,
}) => {
  await open(page);
  await page.click('[data-home-action="create"]');
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('#notebookType')).toHaveValue('idiomas');
  const types = await dialog
    .locator('[data-lesson-type-select] > option')
    .evaluateAll((options) => options.map((o) => o.value));
  expect(types).toEqual(['palavras', 'frases', 'texto']);
  await dialog.locator('#notebookTitle').fill('Inglês');
  await dialog.locator('#writtenLessonText').fill('apple\nhouse');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();

  const card = page.locator('li.material--notebook').filter({ hasText: 'Inglês' });
  await expect(card).toContainText('1 lição · Versão 1');
  await card.getByRole('button', { name: 'Nova lição · Inglês' }).click();
  const next = page.getByRole('dialog');
  const nextTypes = await next
    .locator('[data-lesson-type-select] > option')
    .evaluateAll((options) => options.map((o) => o.value));
  expect(nextTypes).toEqual(['palavras', 'frases', 'texto']);
});
