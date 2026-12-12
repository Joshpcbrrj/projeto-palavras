/**
 * "Editar Caderno", "Tornar Misto" e "Desfazer" no card "Cadernos abertos" (E12, Decisão 73):
 * num Caderno de Música, uma Receita pede o aviso; com "Tornar Misto" ela entra; o "Desfazer"
 * volta a Música, a Receita fica com a marca e uma Receita nova pede o aviso de novo.
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));
const downloadedFiles = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, name) => downloadedFiles.push({ blob, nome: name }),
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { clearNotebooks, openCreatedNotebook } = await import('../js/ui/openNotebooks.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { turnMixed } = await import('../js/study/notebook-type-change.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');

const DAY = new Date(2026, 11, 12, 9, 0);
const music = () =>
  createWrittenNotebook(
    {
      titulo: 'Minhas músicas',
      idioma: 'en-US',
      tipo: 'musica',
      licao: { tipo: 'letra', texto: 'Yesterday, all my troubles' },
    },
    { hoje: DAY }
  );

let root;
const dialogs = () => [...document.querySelectorAll('dialog')];
const dialog = () => dialogs().at(-1);
const card = () => root.querySelector('li.material--notebook');
const editButton = () => root.querySelector('[data-edit-notebook]');
const typeBadge = () => card().querySelector('[data-notebook-type]').textContent;

function chooseFiles(input, files) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

/** Escreve uma Receita na "Nova lição" e clica em acrescentar. */
function writeRecipe() {
  root.querySelector('[data-new-lesson]').click();
  const d = dialog();
  const select = d.querySelector('[data-lesson-type-select]');
  select.value = 'receita';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  d.querySelector('#writtenLessonText').value = 'Bolo de fubá';
  d.querySelector('[data-add-written-lesson]').click();
}
const warning = async () => {
  await vi.waitFor(() => expect(dialog().querySelector('[data-turn-mixed]')).not.toBeNull());
  return dialog();
};

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  downloadedFiles.length = 0;
  _clearOpenMaterials();
  clearNotebooks();
  root = document.createElement('div');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});
afterEach(() => {
  dialogs().forEach((d) => d.remove());
  root.remove();
  _clearOpenMaterials();
  clearNotebooks();
  vi.restoreAllMocks();
});

describe('card: "Tornar Misto" e "Desfazer"', () => {
  test('Receita num Caderno de Música, "Tornar Misto", desfazer e a Receita nova pede o aviso', async () => {
    const original = music();
    mountScreen(new ReviewScreen(), root);
    chooseFiles(root.querySelector('#filesInput'), [
      new File([JSON.stringify(original)], 'musicas.json', { type: 'application/json' }),
    ]);
    await vi.waitFor(() => expect(editButton()).not.toBeNull());
    expect(editButton().getAttribute('aria-label')).toBe('Editar Caderno · Minhas músicas');

    writeRecipe();
    (await warning()).querySelector('[data-turn-mixed]').click();
    await vi.waitFor(() => expect(typeBadge()).toContain('Misto'));
    expect(root.querySelectorAll('[data-lesson-list] [data-lesson]')).toHaveLength(2);

    editButton().click();
    const undo = dialog().querySelector('[data-undo-mixed]');
    expect(undo.textContent).toContain('Música');
    undo.click();
    await vi.waitFor(() => expect(typeBadge()).toContain('Música'));
    expect(card().querySelector('[data-mixed-badge]')).not.toBeNull();
    expect(document.activeElement).toBe(editButton());

    // O tipo anterior saiu: o "Editar Caderno" não oferece mais o "Desfazer".
    editButton().click();
    expect(dialog().querySelector('[data-undo-mixed]')).toBeNull();
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));

    writeRecipe();
    const again = await warning();
    again.querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));

    card().querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const json = JSON.parse(await downloadedFiles[0].blob.text());
    expect(json.tipo).toBe('musica');
    expect(json.sessoes.map((s) => s.tipo)).toEqual(['letra', 'receita']);
    expect(json.versaoConteudo).toBe(original.versaoConteudo + 1);
  });

  test('o Caderno criado já Misto pelo aviso mostra o "Desfazer" para o tipo escolhido', async () => {
    openCreatedNotebook(turnMixed(music()), { previousType: 'musica' });
    mountScreen(new ReviewScreen(), root);
    editButton().click();
    expect(dialog().querySelector('[data-undo-mixed]').textContent).toContain('Música');
  });

  test('salvar no "Editar Caderno": o tipo muda, e a lição fora da regra ganha a marca', async () => {
    openCreatedNotebook(music());
    mountScreen(new ReviewScreen(), root);
    editButton().click();
    const d = dialog();
    const type = d.querySelector('#notebookEditType');
    type.value = 'poesia';
    type.dispatchEvent(new Event('change', { bubbles: true }));
    expect(d.querySelector('[data-type-notice]').hidden).toBe(false);
    d.querySelector('[data-edit-notebook-save]').click();
    await vi.waitFor(() => expect(typeBadge()).toContain('Poesia'));
    expect(card().querySelector('[data-mixed-badge]')).not.toBeNull();
  });
});
