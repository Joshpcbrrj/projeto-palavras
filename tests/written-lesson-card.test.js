/**
 * Caderno criado na tela inicial e "Novo conteúdo" no card "Cadernos abertos" (E11, Decisão 71):
 * o card com o aviso de que o Caderno só fica guardado no download, o selo "Editado" até o
 * download, a lição escrita no app e a versão nova uma vez por download.
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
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
const { EDIT_LESSON_TEXTS } = await import('../js/ui/notebookEdit.js');
const { WRITTEN_LESSON_TEXTS } = await import('../js/ui/writtenLesson.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');

const DAY = new Date(2026, 11, 12, 9, 0);
const created = () =>
  createWrittenNotebook(
    {
      titulo: 'Meu misto',
      idioma: 'pt-BR',
      tipo: 'misto',
      licao: { tipo: 'anotacao', texto: 'Primeira nota' },
    },
    { hoje: DAY }
  );

let root;
const dialog = () => [...document.querySelectorAll('dialog')].at(-1);
const card = () => root.querySelector('li.material--notebook');
const newLessonButton = () => root.querySelector('[data-new-lesson]');

function chooseFiles(input, files) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

async function download(kind = 'json') {
  const count = downloadedFiles.length;
  card().querySelector(`[data-download="${kind}"]`).click();
  await vi.waitFor(() => expect(downloadedFiles).toHaveLength(count + 1));
  return downloadedFiles.at(-1);
}
const downloadedJson = async () => JSON.parse(await (await download('json')).blob.text());

/** Escolhe o tipo no "Novo conteúdo" (parte 1c do Prompt 3) e escreve a lição de Idiomas. */
async function writeLesson(type, text, language) {
  newLessonButton().click();
  await vi.waitFor(() => expect(dialog().querySelector('[data-new-lesson-types]')).not.toBeNull());
  dialog().querySelector(`input[value="${type}"]`).checked = true;
  dialog().querySelector('[data-choose-type]').click();
  await vi.waitFor(() => expect(dialog()?.querySelector('[data-lesson-type-select]')).toBeTruthy());
  const d = dialog();
  const select = d.querySelector('[data-lesson-type-select]');
  select.value = type;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  if (language) d.querySelector('#writtenLanguage').value = language;
  d.querySelector('#writtenLessonText').value = text;
  d.querySelector('[data-add-written-lesson]').click();
  await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
}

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
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  root.remove();
  _clearOpenMaterials();
  clearNotebooks();
  location.hash = '';
  vi.restoreAllMocks();
});

describe('Caderno criado na tela inicial, no card', () => {
  test('aberto no card, com o aviso, o selo e o painel de download; o foco no card', () => {
    openCreatedNotebook(created());
    location.hash = '#/revisar?area=cadernos';
    mountScreen(new ReviewScreen(), root);
    expect(document.activeElement).toBe(root.querySelector('#openNotebooksCard'));
    expect(card().querySelector('.material__title').textContent).toBe('Meu misto');
    expect(card().querySelector('[data-created-notice]').textContent.trim()).toBe(
      WRITTEN_LESSON_TEXTS.guardar
    );
    expect(card().querySelector('[data-edited-badge]').textContent).toBe(
      EDIT_LESSON_TEXTS.seloEditado
    );
    expect(card().querySelector('[data-notebook-download]').open).toBe(true);
  });

  test('"Novo conteúdo" e download: versão 1, com o nome caderno_<título>; o aviso sai', async () => {
    openCreatedNotebook(created());
    mountScreen(new ReviewScreen(), root);
    expect(newLessonButton().getAttribute('aria-label')).toBe('Novo conteúdo · Meu misto');
    await writeLesson('palavras', 'apple\nbanana', 'en-US');
    await writeLesson('texto', 'Solo voy con mi pena', 'es-ES');
    expect(document.activeElement).toBe(newLessonButton());
    expect(card().querySelector('[data-notebook-lessons]').open).toBe(true);
    expect(root.querySelectorAll('[data-lesson-list] [data-lesson]')).toHaveLength(3);
    const file = await download('json');
    expect(file.nome).toBe('caderno_meu-misto.json');
    const json = JSON.parse(await file.blob.text());
    expect(json.versaoConteudo).toBe(1);
    expect(json.sessoes.map((s) => s.tipo ?? s.modo)).toEqual(['anotacao', 'palavras', 'texto']);
    await vi.waitFor(() => expect(card().querySelector('[data-created-notice]')).toBeNull());
    expect(card().querySelector('[data-edited-badge]')).toBeNull();
  });

  test('cancelar a "Novo conteúdo": nada muda', async () => {
    openCreatedNotebook(created());
    mountScreen(new ReviewScreen(), root);
    newLessonButton().click();
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    expect(root.querySelectorAll('[data-lesson-list] [data-lesson]')).toHaveLength(1);
  });
});

describe('"Novo conteúdo" num Caderno aberto de um arquivo', () => {
  test('a versão nova sai uma vez no download, com o selo até ele', async () => {
    const original = created();
    mountScreen(new ReviewScreen(), root);
    chooseFiles(root.querySelector('#filesInput'), [
      new File([JSON.stringify(original)], 'meu.json', { type: 'application/json' }),
    ]);
    await vi.waitFor(() => expect(newLessonButton()).not.toBeNull());
    expect(card().querySelector('[data-edited-badge]')).toBeNull();
    expect(card().querySelector('[data-created-notice]')).toBeNull();
    await writeLesson('palavras', 'apple');
    await writeLesson('frases', 'I am here.');
    expect(card().querySelector('[data-edited-badge]')).not.toBeNull();
    const json = await downloadedJson();
    expect(json.versaoConteudo).toBe(2);
    expect(json.sessoes).toHaveLength(3);
    expect(downloadedFiles.at(-1).nome).toBe('meu.json');
    expect(card().querySelector('[data-edited-badge]')).toBeNull();
  });
});
