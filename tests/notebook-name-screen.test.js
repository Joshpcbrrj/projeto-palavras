/**
 * Nome do Caderno e dos arquivos nas telas (E10, Decisão 70): o card "Cadernos abertos" baixa
 * com o nome do arquivo aberto, o "Renomear" do card (diálogo, validação, selo, foco e o nome
 * `caderno_<título>` depois) e o incremento, que também mantém o nome do arquivo enviado.
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getJsPdf: async () => (await import('jspdf')).jsPDF,
}));
const downloadedFiles = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, name) => downloadedFiles.push({ blob, nome: name }),
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { TYPES } = await import('../js/config.js');
const { createNotebookFromMaterial } = await import('../js/study/notebook-material.js');
const { MANAGE_MESSAGES } = await import('../js/study/notebook-manage.js');
const { EDIT_LESSON_TEXTS } = await import('../js/ui/notebookEdit.js');
const { openAppendLesson } = await import('../js/ui/notebookActions.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');

const DAY = new Date(2026, 11, 1, 9, 0);
const material = (titulo = 'Viagem') => ({
  tipo: TYPES.WORDS,
  titulo,
  idioma: 'en-US',
  itens: ['ticket', 'train'],
});
const notebook = () => createNotebookFromMaterial(material(), { titulo: 'Inglês', hoje: DAY });
const jsonFile = (data, name) =>
  new File([JSON.stringify(data)], name, { type: 'application/json' });

let root;
const dialog = () => [...document.querySelectorAll('dialog')].at(-1);
const card = () => root.querySelector('li.material--notebook');
const renameButton = () => root.querySelector('[data-edit-notebook]');

function chooseFiles(input, files) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

async function openCard(file) {
  root.replaceChildren();
  mountScreen(new ReviewScreen(), root);
  chooseFiles(root.querySelector('#filesInput'), [file]);
  await vi.waitFor(() => expect(renameButton()).not.toBeNull());
}

async function download(kind = 'json') {
  const count = downloadedFiles.length;
  card().querySelector(`[data-download="${kind}"]`).click();
  await vi.waitFor(() => expect(downloadedFiles).toHaveLength(count + 1));
  return downloadedFiles.at(-1);
}

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  downloadedFiles.length = 0;
  _clearOpenMaterials();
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
  vi.restoreAllMocks();
});

describe('card "Cadernos abertos"', () => {
  test('o download sai com o nome do arquivo aberto, nos cinco downloads', async () => {
    const original = notebook();
    await openCard(jsonFile(original, 'meu-ingles (2).json'));
    expect((await download('shn')).nome).toBe('meu-ingles.shn');
    expect((await download('json')).nome).toBe('meu-ingles.json');
    expect((await download('pdf')).nome).toBe('meu-ingles.pdf');
    expect((await download('epub')).nome).toBe('meu-ingles.epub');
    const zip = await download('zip');
    expect(zip.nome).toBe('meu-ingles.zip');
    const inside = Object.keys(fflate.unzipSync(new Uint8Array(await zip.blob.arrayBuffer())));
    expect(inside.sort()).toEqual(['meu-ingles.epub', 'meu-ingles.pdf', 'meu-ingles.shn']);
  });

  test('nome com caractere que o sistema recusa: caderno_<título>', async () => {
    await openCard(jsonFile(notebook(), 'meu|ingles.json'));
    expect((await download('json')).nome).toBe('caderno_ingles.json');
  });

  test('"Editar Caderno": o título valida no diálogo, mostra o selo e baixa como caderno_<título>', async () => {
    const original = notebook();
    await openCard(jsonFile(original, 'meu-ingles.json'));
    expect(renameButton().getAttribute('aria-label')).toBe('Editar Caderno · Inglês');
    expect(card().querySelector('[data-edited-badge]')).toBeNull();
    renameButton().focus();
    renameButton().click();

    const field = dialog().querySelector('#notebookEditTitle');
    expect(dialog().querySelector('.dialog__title').textContent).toBe('Editar Caderno');
    expect(field.value).toBe('Inglês');
    expect(document.activeElement).toBe(field);
    field.value = 'x'.repeat(200);
    // O campo limita a 200; acima disso, o validador recusa com a mensagem dele.
    expect(field.getAttribute('maxlength')).toBe('200');
    field.value = '';
    dialog().querySelector('[data-edit-notebook-save]').click();
    expect(dialog().querySelector('[data-edit-notebook-status]').textContent).toBe(
      MANAGE_MESSAGES.titulo
    );

    field.value = 'Inglês — Trabalho';
    dialog().querySelector('[data-edit-notebook-save]').click();
    await vi.waitFor(() =>
      expect(card().querySelector('.material__title').textContent).toBe('Inglês — Trabalho')
    );
    expect(document.querySelector('dialog')).toBeNull();
    expect(document.activeElement).toBe(renameButton());
    expect(card().querySelector('[data-edited-badge]').textContent).toBe(
      EDIT_LESSON_TEXTS.seloEditado
    );

    const saved = await download('json');
    expect(saved.nome).toBe('caderno_ingles-trabalho.json');
    const json = JSON.parse(await saved.blob.text());
    expect(json.titulo).toBe('Inglês — Trabalho');
    expect(json.versaoConteudo).toBe(original.versaoConteudo + 1);
    expect(json.diasEstudo).toEqual(original.diasEstudo);
    // O JSON baixado tira o selo; o nome continua o do título novo.
    await vi.waitFor(() => expect(card().querySelector('[data-edited-badge]')).toBeNull());
    const again = await download('json');
    expect(again.nome).toBe('caderno_ingles-trabalho.json');
    expect(JSON.parse(await again.blob.text()).versaoConteudo).toBe(original.versaoConteudo + 1);
  });

  test('cancelar não muda o Caderno nem o nome', async () => {
    await openCard(jsonFile(notebook(), 'meu-ingles.json'));
    renameButton().click();
    dialog().querySelector('#notebookEditTitle').value = 'Outro';
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    expect(card().querySelector('.material__title').textContent).toBe('Inglês');
    expect((await download('json')).nome).toBe('meu-ingles.json');
  });
});

describe('incrementar ao Caderno enviado', () => {
  test('a versão nova sai com o nome do arquivo enviado', async () => {
    const closed = openAppendLesson(material('Hotel'), { hoje: () => DAY });
    const d = dialog();
    const button = d.querySelector('[data-append-lesson]');
    chooseFiles(d.querySelector('#uploadedNotebook'), [jsonFile(notebook(), 'meu-ingles.json')]);
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    await closed;
    dialog().querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    expect(downloadedFiles[0].nome).toBe('meu-ingles.json');
  });
});
