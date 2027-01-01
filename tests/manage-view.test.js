/**
 * Gerenciar Caderno numa tela só (Prompt 6, Decisão 124b): a vista inicial, "Ver como PDF ou EPUB"
 * sem perder alterações, a organização da tela e a volta à origem. As ações de cada vista estão em
 * `manage-pdf-screen.test.js` e `manage-epub-screen.test.js`.
 */
import { jsPDF } from 'jspdf';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { TYPES } from '../js/config.js';
import { ROUTES, setNavigator } from '../js/core/nav.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { notebookEntry } from '../js/files/importer.js';
import { MANAGE_VIEWS, ManageNotebookScreen } from '../js/screens/ManageNotebookScreen.js';
import { buildEpubPreview } from '../js/screens/manage/epub-view.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';
import { NOTEBOOKS_ORIGIN, finishBack, openFrom } from '../js/ui/backLink.js';
import { toast } from '../js/ui/toast.js';

const WORDS = Array.from({ length: 120 }, (_, i) => `word${i}`);

function makeNotebook() {
  const first = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Muitas', idioma: 'en-US', itens: WORDS },
    { titulo: 'Viagem', hoje: new Date(2026, 11, 1) }
  );
  return appendLessonFromMaterial(
    first,
    { tipo: TYPES.SENTENCES, titulo: 'Frases', idioma: 'en-US', itens: ['Hi there.', 'Bye now.'] },
    { hoje: new Date(2026, 11, 2) }
  );
}

let root;
let screen;
const $ = (selector) => root.querySelector(selector);
const format = () => $('[name="manageView"]:checked').value;
const place = () => $('[data-page-info]')?.textContent.replace(/\s+/g, ' ').trim();
const order = (a, b) =>
  Boolean($(a).compareDocumentPosition($(b)) & Node.DOCUMENT_POSITION_FOLLOWING);

/** As páginas são as do PDF de verdade; só o desenho no canvas é simulado. */
function pdfPreview(notebook, options) {
  const { pages } = generateNotebookDocument(notebook, { ...options, jsPDF, rasterize: null });
  return { bytes: new Uint8Array(), pages };
}

const pdfLib = {
  GlobalWorkerOptions: {},
  getDocument: () => ({
    promise: Promise.resolve({
      numPages: 30,
      getPage: async () => ({
        getViewport: () => ({ width: 10, height: 10 }),
        render: () => ({ promise: Promise.resolve(), cancel() {} }),
      }),
      destroy: async () => {},
    }),
  }),
};

function mount(params = {}, deps = {}) {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  const read = async (file) => [notebookEntry(file.notebook, file.name)];
  screen = new ManageNotebookScreen(params, {
    readPdf: read,
    readEpub: read,
    generatePdf: async (notebook, options) => pdfPreview(notebook, options),
    buildEpubPreview: (notebook, options) =>
      buildEpubPreview(notebook, { ...options, rasterize: null, loadJsPdf: async () => jsPDF }),
    loadPdfJs: async () => pdfLib,
    previewDelay: 60_000,
    ...deps,
  });
  mountScreen(screen, root);
}

const file = (name, notebook = makeNotebook()) => Object.assign(new File([''], name), { notebook });
const ready = () =>
  vi.waitFor(() => expect($('#managePreviewStatus').textContent).toMatch(/^Prévia atualizada/));

async function choose(value) {
  const radio = $(`[name="manageView"][value="${value}"]`);
  radio.focus();
  radio.checked = true;
  radio.dispatchEvent(new Event('change', { bubbles: true }));
  await ready();
}

beforeEach(() => {
  for (const kind of ['erro', 'aviso', 'info', 'sucesso'])
    vi.spyOn(toast, kind).mockImplementation(() => {});
});
afterEach(() => {
  screen.unmount();
  vi.restoreAllMocks();
});

describe('vista inicial', () => {
  test.each([
    [MANAGE_VIEWS.PDF, 'a.shn', 'pdf'],
    [MANAGE_VIEWS.PDF, 'a.epub', 'epub'],
    [MANAGE_VIEWS.EPUB, 'a.json', 'epub'],
    [MANAGE_VIEWS.EPUB, 'a.pdf', 'pdf'],
  ])('pelo endereço %s, o arquivo %s abre em %s', async (view, name, expected) => {
    mount({ view });
    await screen.open([file(name)]);
    await ready();
    expect(format()).toBe(expected);
    expect(toast.erro).not.toHaveBeenCalled();
  });

  test('sem vista no endereço, começa em PDF', async () => {
    mount();
    await screen.open([file('a.json')]);
    expect(format()).toBe('pdf');
  });
});

describe('"Ver como"', () => {
  test('a troca mantém as alterações, o "Desfazer", o lugar e o foco', async () => {
    mount();
    const notebook = makeNotebook();
    await screen.open([file('a.shn', notebook)]);
    await ready();
    $(`[data-study="${notebook.sessoes[1].id}"]`).click();
    await screen.updatePreview();
    screen.view.gotoLesson(notebook.sessoes[0].id);
    $('[data-action="next"]').click();
    expect(place()).toBe('Conteúdo 1 · página 2');
    const { session } = screen;

    await choose('epub');
    expect(screen.session).toBe(session);
    expect($('[data-changes]').children).toHaveLength(1);
    expect($('[data-pending]').dataset.pending).toBe('sim');
    expect(place()).toBe('Conteúdo 1 · seção 2');
    expect(document.activeElement).toBe($('[name="manageView"][value="epub"]'));
    expect($('#manageCanvas')).toBeNull();

    await choose('pdf');
    expect(place()).toBe('Conteúdo 1 · página 2');
    expect($('#manageEpubPage')).toBeNull();
    $('[data-action="undo"]').click();
    expect(screen.notebook).toBe(screen.session.origin);
  });

  test('trocar de novo, ou falhar, antes de a prévia ficar pronta não perde o lugar', async () => {
    const pending = [];
    let wait = false;
    mount(
      {},
      {
        buildEpubPreview: () => {
          const next = Promise.withResolvers();
          pending.push(next);
          return next.promise;
        },
        generatePdf: async (current, options) => {
          if (wait) throw new Error('sem jsPDF');
          return pdfPreview(current, options);
        },
      }
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const notebook = makeNotebook();
    await screen.open([file('a.shn', notebook)]);
    await ready();
    screen.view.gotoLesson(notebook.sessoes[1].id);
    expect(place()).toBe('Conteúdo 2 · página 1');

    screen.setView('epub');
    wait = true;
    await screen.setView('pdf');
    expect($('#managePreviewStatus').textContent).toBe(screen.T.falhou);
    wait = false;
    await screen.updatePreview();
    expect(place()).toBe('Conteúdo 2 · página 1');
    pending.forEach((next) => next.resolve({ chapters: [], pages: [] }));
  });

  test('marcar itens na prévia deixa o foco no painel dela, sem subir ao topo', async () => {
    mount();
    const notebook = makeNotebook();
    await screen.open([file('a.shn', notebook)]);
    await ready();
    screen.view.gotoLesson(notebook.sessoes[1].id);
    $('#managePagePanel [data-item="1"]').click();
    const button = $('[data-action="level"][data-level="fraca"]');
    button.focus();
    button.click();
    expect($('[data-changes]').children).toHaveLength(1);
    expect(document.activeElement).toBe($('#managePagePanel'));
    await screen.updatePreview();
    expect(document.activeElement).toBe($('#managePagePanel'));
  });

  test('sem conteúdo na página mostrada, a outra vista abre na capa', async () => {
    mount();
    await screen.open([file('a.shn')]);
    await ready();
    await choose('epub');
    expect($('#manageChapter').value).toBe('capa.xhtml');
  });

  test('trocar com a prévia em andamento descarta a antiga', async () => {
    const slow = Promise.withResolvers();
    mount({}, { generatePdf: () => slow.promise });
    await screen.open([file('a.shn')]);
    await choose('epub');
    slow.resolve({ bytes: new Uint8Array(), pages: [] });
    await slow.promise;
    await new Promise((resolve) => setTimeout(resolve));
    expect(format()).toBe('epub');
    expect(screen.preview.chapters.length).toBeGreaterThan(0);
    expect($('[data-action="preview"]').disabled).toBe(false);
  });
});

describe('organização da tela', () => {
  test('sem Caderno, só a área de arquivos; com ele, salvar no topo e a área recolhida', async () => {
    mount();
    expect($('h1').textContent).toBe('Gerenciar Caderno');
    expect($('#manageOpen').open).toBe(true);
    expect($('#manageOpenTitle').hidden).toBe(true);
    expect($('#manageIntro').hidden).toBe(false);

    await screen.open([file('meu.shn')]);
    expect(document.activeElement).toBe($('#manageTitle'));
    expect($('[data-manage-notebook]').textContent).toContain('meu.shn');
    expect($('#manageOpen').open).toBe(false);
    expect($('#manageOpenTitle').hidden).toBe(false);
    expect($('#manageIntro').hidden).toBe(true);
    const parts = [
      '[data-download="shn"]',
      '[data-action="undo"]',
      '#manageChanges',
      '[data-download="json"]',
      '#manageLessons',
      '#manageData',
      '[name="manageView"]',
      '#manageFileArea',
    ];
    parts.slice(1).forEach((part, i) => expect(order(parts[i], part), part).toBe(true));
    for (const kind of ['pdf', 'epub', 'zip'])
      expect($(`#manageDownload [data-download="${kind}"]`)).not.toBeNull();
  });

  test('a lista de alterações continua aberta depois de outra alteração', async () => {
    mount();
    const notebook = makeNotebook();
    await screen.open([file('a.json', notebook)]);
    $('#manageChanges').open = true;
    $(`[data-study="${notebook.sessoes[0].id}"]`).click();
    expect($('#manageChanges').open).toBe(true);
    expect($('#manageChangesTitle').textContent).toBe('Alterações (1)');
  });
});

describe('volta', () => {
  afterEach(() => setNavigator(() => {}));

  test('pelo endereço direto, ao início; pelo card, aos Cadernos abertos, com o foco no botão', () => {
    const link = () => $('.back-link a');
    mount();
    expect(link().getAttribute('href')).toBe('#/');
    expect(link().textContent).toContain('Voltar ao início');
    screen.unmount();

    finishBack(ROUTES.REVISAR, root);
    openFrom(ROUTES.MANAGE_EPUB, { from: NOTEBOOKS_ORIGIN, focus: '#edit' });
    mount({ view: MANAGE_VIEWS.EPUB });
    finishBack(ROUTES.MANAGE_EPUB, root);
    expect(link().getAttribute('href')).toBe('#/revisar?area=cadernos');
    expect(link().textContent).toContain('Voltar aos Cadernos abertos');

    root.insertAdjacentHTML('beforeend', '<button id="edit">Editar</button>');
    finishBack(ROUTES.REVISAR, root);
    expect(document.activeElement.id).toBe('edit');
  });
});
