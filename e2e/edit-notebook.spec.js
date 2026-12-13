import { download, open, uploadFile, expect, test, checkAccessibility } from './support.js';

/** Abre a "Nova lição" do card e escreve uma Receita. */
async function writeRecipe(page, card, text) {
  await card.getByRole('button', { name: 'Nova lição · Minhas músicas' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('[data-lesson-type-select]').selectOption('receita');
  await dialog.locator('#writtenLessonText').fill(text);
  await dialog.getByRole('button', { name: 'Acrescentar lição' }).click();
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
  await expect(card).toContainText('1 lição · Versão 1');
  await expect(card.locator('[data-notebook-type]')).toContainText('Música');

  // A Receita fica no grupo "Outros tipos"; ao acrescentar, o aviso de tipo restrito.
  await card.getByRole('button', { name: 'Nova lição · Minhas músicas' }).click();
  dialog = page.getByRole('dialog');
  await expect(
    dialog.locator('[data-lesson-type-select] optgroup[data-other-types] option[value="receita"]')
  ).toHaveCount(1);
  await dialog.locator('[data-lesson-type-select]').selectOption('receita');
  await dialog.locator('#writtenLessonText').fill('Bolo de fubá');
  await dialog.getByRole('button', { name: 'Acrescentar lição' }).click();
  const warning = page.getByRole('dialog', { name: 'Tipo de Caderno restrito' });
  await expect(warning).toContainText('Música');
  await expect(warning.getByRole('button', { name: 'Tornar Misto' })).toBeFocused();
  await checkAccessibility(page, 'Aviso de tipo restrito');
  await warning.getByRole('button', { name: 'Tornar Misto' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(card).toContainText('2 lições · Versão 1');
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
  await expect(card).toContainText('2 lições');

  // Uma Receita nova pede o aviso de novo; cancelar não muda nada.
  await writeRecipe(page, card, 'Pão de queijo');
  await expect(page.getByRole('dialog', { name: 'Tipo de Caderno restrito' })).toBeVisible();
  await page
    .getByRole('dialog', { name: 'Tipo de Caderno restrito' })
    .getByRole('button', { name: 'Cancelar' })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  await expect(card).toContainText('2 lições');

  // Baixar e reabrir: Música, com as duas lições e a marca.
  const saved = await download(page, () =>
    card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const notebook = JSON.parse(saved.bytes.toString());
  expect(notebook.tipo).toBe('musica');
  expect(notebook.versaoConteudo).toBe(1);
  expect(notebook.sessoes.map((s) => s.tipo)).toEqual(['letra', 'receita']);
  await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();
  await uploadFile(page, '#filesInput', saved);
  const reopened = page.locator('li.material--notebook').filter({ hasText: 'Minhas músicas' });
  await expect(reopened).toContainText('2 lições · Versão 1');
  await expect(reopened.locator('[data-mixed-badge]')).toBeVisible();
  await checkAccessibility(page, 'Caderno reaberto, com a marca Misto');
});
