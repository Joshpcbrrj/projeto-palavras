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

/**
 * "Novo conteúdo" do card: a Receita é escolhida no grupo "Outros tipos" e vai ao editor geral
 * (Decisão 85c), com o Caderno já marcado em "Adicionar ao caderno".
 */
async function writeRecipe(page, card, text, { check } = {}) {
  await card.getByRole('button', { name: 'Novo conteúdo · Minhas músicas' }).click();
  const dialog = page.getByRole('dialog');
  const recipe = dialog
    .getByRole('group', { name: 'Outros tipos' })
    .getByRole('radio', { name: 'Receita' });
  await expect(recipe).toHaveCount(1);
  if (check) await checkAccessibility(page, 'Novo conteúdo (escolha do tipo, Outros tipos)');
  await recipe.check();
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await expect(page).toHaveURL(/#\/conteudo\/receita$/);
  await page.getByLabel('Texto', { exact: true }).fill(text);
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  await expect(
    page.getByRole('dialog').getByRole('radio', { name: 'Minhas músicas' })
  ).toBeChecked();
  await page.getByRole('dialog').getByRole('button', { name: 'Adicionar', exact: true }).click();
}

test('num Caderno de Música, uma Receita pede "Tornar Misto"; o "Desfazer" volta e mantém a Receita', async ({
  page,
}) => {
  await open(page);
  await page.click('[data-home-action="create"]');
  let dialog = page.getByRole('dialog');
  await dialog.locator('#notebookType').selectOption('musica');
  await dialog.locator('#notebookTitle').fill('Minhas músicas');
  await dialog.locator('[data-lesson-type-select]').selectOption('letra');
  await dialog.locator('#writtenLessonText').fill('Yesterday, all my troubles');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Minhas músicas' });
  await expect(card).toContainText('1 conteúdo · Versão 1');
  await expect(card.locator('[data-notebook-type]')).toContainText('Música');

  // A Receita fica no grupo "Outros tipos"; ao acrescentar, o aviso de tipo restrito.
  await writeRecipe(page, card, 'Bolo de fubá', { check: true });
  const warning = page.getByRole('dialog', { name: 'Tipo de Caderno restrito' });
  await expect(warning).toContainText('Música');
  await expect(warning.getByRole('button', { name: 'Tornar Misto' })).toBeFocused();
  await checkAccessibility(page, 'Aviso de tipo restrito');
  await warning.getByRole('button', { name: 'Tornar Misto' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(card).toContainText('2 conteúdos · Versão 1');
  await expect(card.locator('[data-notebook-type]')).toContainText('Misto');

  // "Editar Caderno": o "Desfazer" volta a Música, e a Receita fica com a marca "Misto".
  const edit = card.getByRole('button', { name: 'Editar Caderno · Minhas músicas' });
  await edit.click();
  dialog = page.getByRole('dialog', { name: 'Editar Caderno' });
  await expect(dialog.locator('#notebookEditType')).toHaveValue('misto');
  await checkAccessibility(page, 'Editar Caderno, com o Desfazer');
  await dialog.getByRole('button', { name: 'Desfazer: voltar a Música' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(edit).toBeFocused();
  await expect(card.locator('[data-notebook-type]')).toContainText('Música');
  await expect(card.locator('[data-mixed-badge]')).toBeVisible();
  await expect(card).toContainText('2 conteúdos');

  // O arquivo baixado: Música, com as duas lições.
  const saved = await download(page, () =>
    card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const notebook = await readNotebook(saved);
  expect(notebook.tipo).toBe('musica');
  expect(notebook.versaoConteudo).toBe(1);
  expect(notebook.sessoes.map((s) => s.tipo)).toEqual(['letra', 'receita']);
});

test('Caderno de Música reaberto com uma Receita: a marca "Misto", e cancelar outra não muda nada', async ({
  page,
}) => {
  // A Receita entrou quando o Caderno era Misto, e o "Desfazer" voltou a Música.
  const mixed = buildNotebook({ titulo: 'Minhas músicas', tipo: 'misto' }, [
    { tipo: 'letra', idioma: 'en-US', texto: 'Yesterday, all my troubles' },
    { tipo: 'receita', idioma: 'pt-BR', texto: 'Bolo de fubá' },
  ]);
  const file = await notebookFile({ ...mixed, tipo: 'musica' });
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', file);
  const card = page.locator('li.material--notebook').filter({ hasText: 'Minhas músicas' });
  await expect(card).toContainText('2 conteúdos · Versão 1');
  await expect(card.locator('[data-mixed-badge]')).toBeVisible();
  await checkAccessibility(page, 'Caderno reaberto, com a marca Misto');

  // Uma Receita nova pede o aviso de novo; cancelar não muda nada.
  await writeRecipe(page, card, 'Pão de queijo');
  await expect(page.getByRole('dialog', { name: 'Tipo de Caderno restrito' })).toBeVisible();
  await page
    .getByRole('dialog', { name: 'Tipo de Caderno restrito' })
    .getByRole('button', { name: 'Cancelar' })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  // O texto continua no editor; a volta ao Caderno pergunta antes de descartar.
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue('Pão de queijo');
  await page.getByRole('link', { name: 'Caderno' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sair sem salvar' }).click();
  await expect(page).toHaveURL(/#\/revisar\?area=cadernos$/);
  await expect(card).toContainText('2 conteúdos');
  await expect(card.locator('[data-notebook-type]')).toContainText('Música');
});
