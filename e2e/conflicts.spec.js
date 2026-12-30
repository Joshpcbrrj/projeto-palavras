/**
 * Cópias do mesmo Caderno (Estabilização 09, F06): duas cópias diferentes da mesma versão
 * bloqueiam o Caderno com as saídas; a comparação por campo, pelo teclado, com o resumo, o
 * cancelamento e o download da versão nova; e a ordem inversa, sem trocar a cópia mostrada.
 */
import { readFileSync } from 'node:fs';
import {
  open,
  download,
  uploadFile,
  expect,
  test,
  checkAccessibility,
  readNotebook,
} from './support.js';

const fixture = JSON.parse(
  readFileSync(new URL('../tests/fixtures/notebook-review-modes.json', import.meta.url), 'utf8')
);

/** Cópia B: outro título no Conteúdo 1, um item a mais no 2 e um conteúdo que só ela tem. */
function copyB() {
  const b = structuredClone(fixture);
  b.sessoes[0].titulo = 'Na estação de trem';
  b.sessoes[1].conteudo.itens = [...b.sessoes[1].conteudo.itens, 'Good night.'];
  b.sessoes.push({ ...structuredClone(b.sessoes[2]), id: 'so-em-b', titulo: 'Só em B' });
  return b;
}

const fileOf = (name, notebook) => ({ nome: name, bytes: Buffer.from(JSON.stringify(notebook)) });

async function openCopies(page, first, second) {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', first);
  await expect(page.locator('li.material--notebook')).toHaveCount(1);
  await uploadFile(page, '#filesInput', second);
  const panel = page.locator('[data-conflict-panel]');
  await expect(panel).toBeVisible();
  return panel;
}

test('compara as cópias pelo teclado, aplica e baixa a versão nova', async ({ page }) => {
  const panel = await openCopies(
    page,
    fileOf('caderno-a.json', fixture),
    fileOf('caderno-b.json', copyB())
  );
  await expect(panel).toContainText('Há duas cópias diferentes deste Caderno na versão 4.');
  await expect(panel.locator('.conflict-copy--a')).toContainText('caderno-a.json');
  await expect(panel.locator('.conflict-copy--a')).toContainText('Cópia já aberta');
  await expect(panel.locator('.conflict-copy--b')).toContainText('caderno-b.json');
  // As outras ações ficam suspensas até a escolha.
  const entry = page.locator('li.material--notebook');
  await expect(entry.getByRole('button', { name: 'Salvar meu Caderno' })).toHaveCount(0);
  await expect(entry.locator('[data-new-lesson]')).toHaveCount(0);
  await checkAccessibility(page, 'Cópias diferentes do mesmo Caderno');

  const compare = panel.getByRole('button', { name: 'Comparar e escolher' });
  await compare.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading')).toContainText('Comparar as cópias de');
  await expect(dialog.locator('[aria-current="step"]')).toHaveText('1. Escolher');
  await checkAccessibility(page, 'Comparar as cópias: escolher');

  // Título do Conteúdo 1: o da cópia B, pelo teclado (as setas trocam a opção do grupo).
  const title = dialog.locator('[data-conflict-lesson]').first().getByRole('group', {
    name: 'Título',
  });
  await title.getByRole('radio', { name: /Ficar com A/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(title.getByRole('radio', { name: /Ficar com B/ })).toBeChecked();
  // No Conteúdo 2, os itens são diferentes: a revisão acompanha o texto, se for diferente.
  await expect(dialog.getByRole('checkbox', { name: /Conteúdo 5/ })).toBeChecked();

  await dialog.getByRole('button', { name: 'Ver resumo' }).click();
  await expect(dialog.locator('[aria-current="step"]')).toHaveText('2. Resumo');
  const summary = dialog.locator('[data-conflict-summary]');
  await expect(summary).toContainText('Conteúdos no resultado: 5');
  await expect(summary).toContainText('A versão nova sai como versão 5 quando você baixar.');
  await checkAccessibility(page, 'Comparar as cópias: resumo');
  // Voltar mantém as escolhas.
  await dialog.getByRole('button', { name: 'Voltar' }).click();
  await expect(
    dialog
      .locator('[data-conflict-lesson]')
      .first()
      .getByRole('group', { name: 'Título' })
      .getByRole('radio', { name: /Ficar com B/ })
  ).toBeChecked();
  await dialog.getByRole('button', { name: 'Ver resumo' }).click();
  await dialog.getByRole('button', { name: 'Aplicar no Caderno aberto' }).click();
  await expect(dialog).toHaveCount(0);

  await expect(panel).toHaveCount(0);
  await expect(entry.locator('[data-combined-badge]')).toHaveText(
    'Cópias combinadas, ainda não baixado'
  );
  await checkAccessibility(page, 'Caderno com as cópias combinadas');
  const saved = await download(page, () =>
    entry.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = await readNotebook(saved);
  expect(json.versaoConteudo).toBe(5);
  expect(json.sessoes).toHaveLength(5);
  expect(json.sessoes[0].titulo).toBe('Na estação de trem');
  expect(json.sessoes[1].conteudo.itens).toEqual(fixture.sessoes[1].conteudo.itens);
  expect(new Set(json.sessoes.map((lesson) => lesson.id)).size).toBe(5);
  await expect(entry.locator('[data-combined-badge]')).toHaveCount(0);

  // Reabrir o resultado: a versão 5 é a mostrada, sem conflito.
  await uploadFile(page, '#filesInput', { nome: saved.nome, bytes: saved.bytes });
  await expect(page.locator('[data-conflict-panel]')).toHaveCount(0);
  await expect(entry.first()).toContainText('Versão 5');
});

test('na ordem inversa, cancelar não muda nada, e "Continuar só com A" fica com a já aberta', async ({
  page,
}) => {
  const panel = await openCopies(
    page,
    fileOf('caderno-b.json', copyB()),
    fileOf('caderno-a.json', fixture)
  );
  await expect(panel.locator('.conflict-copy--a')).toContainText('caderno-b.json');
  // Pelo teclado: no WebKit, o clique não dá foco ao botão, e o diálogo
  // devolve o foco ao elemento que estava ativo (como em voices.spec.js).
  const compare = panel.getByRole('button', { name: 'Comparar e escolher' });
  await compare.focus();
  await compare.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(panel).toBeVisible();
  await expect(compare).toBeFocused();

  await panel.getByRole('button', { name: 'Continuar só com A' }).click();
  await expect(page.locator('[data-conflict-panel]')).toHaveCount(0);
  const entry = page.locator('li.material--notebook');
  await expect(entry).toContainText('caderno-b.json');
  await entry.getByText('Conteúdos (5)').click();
  await expect(entry).toContainText('Na estação de trem');
});
