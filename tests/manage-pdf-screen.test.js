/**
 * Tela "Gerenciar Caderno (PDF)" (Prompt 25, fase P8b): envio validado, visualizador com o
 * PDF gerado pelo app, ações por lição, página e item, "Desfazer", alterações pendentes,
 * prévia sob demanda, aviso ao sair e download com a versão somada uma vez.
 *
 * O PDF é gerado de verdade (jsPDF) e aberto pelo pdf.js de verdade; só o desenho no canvas
 * é simulado (o jsdom não tem canvas).
 */
import { jsPDF } from 'jspdf';
import * as fflate from 'fflate';
import { notebookToShn } from '../js/files/shn.js';
import { acceptFor } from '../js/study/notebook-file-types.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

const mocks = vi.hoisted(() => ({
  confirmDialog: vi.fn(),
  rebuild: vi.fn(),
  toast: { erro: vi.fn(), aviso: vi.fn(), info: vi.fn(), sucesso: vi.fn() },
}));
vi.mock('../js/ui/dialog.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmDialog: mocks.confirmDialog,
}));
vi.mock('../js/ui/toast.js', () => ({ toast: mocks.toast }));
vi.mock('../js/ui/notebookActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  rebuildUploadedJson: mocks.rebuild,
}));

const { TYPES } = await import('../js/config.js');
const { ManagePdfScreen, MANAGE_PDF_TEXTS: T } = await import('../js/screens/ManagePdfScreen.js');
const { generateNotebookPdf } = await import('../js/pdf/notebook.js');
const { parsePdf, readFile, notebookEntry } = await import('../js/pdf/importer.js');
const { createNotebookFromMaterial, appendLessonFromMaterial } =
  await import('../js/study/notebook-material.js');
const { serializeNotebook } = await import('../js/study/notebook.js');
const { fullPdfBytes } = await import('./helpers/notebook-copy.js');
const { MANAGE_MESSAGES, PAST_DATE_NOTICE } = await import('../js/study/notebook-manage.js');
const { LESSON_REVIEW_TEXTS } = await import('../js/study/lesson-review-flow.js');
const { SAVE_STATUS_TEXTS } = await import('../js/study/save-status.js');
const { settings } = await import('../js/services/settings.js');

const DAY1 = new Date(2026, 11, 1, 9, 0);
const DAY2 = new Date(2026, 11, 2, 9, 0);
const DAY3 = new Date(2026, 11, 3, 9, 0);
const TODAY = new Date(2026, 11, 11, 12, 0);
const WORDS = Array.from({ length: 200 }, (_, i) => `word${String(i).padStart(3, '0')}`);

function makeNotebook() {
  let notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Muitas palavras', idioma: 'en-US', itens: WORDS },
    { titulo: 'Caderno grande', hoje: DAY1 }
  );
  notebook = appendLessonFromMaterial(
    notebook,
    { tipo: TYPES.SENTENCES, titulo: 'Frases', idioma: 'en-US', itens: ['Hi there.', 'Bye now.'] },
    { hoje: DAY2 }
  );
  return appendLessonFromMaterial(
    notebook,
    { tipo: TYPES.TEXT, titulo: 'Texto', idioma: 'en-US', texto: 'First line.\n\nSecond line.' },
    { hoje: DAY3 }
  );
}

const jsonFile = (notebook, name = 'caderno.json') =>
  new File([serializeNotebook(notebook)], name, { type: 'application/json' });

async function pdfFile(notebook, modo, name = 'caderno.pdf') {
  const options = { hoje: DAY3, rasterize: null };
  const bytes =
    modo === 'completo'
      ? await fullPdfBytes(notebook, options)
      : (await generateNotebookPdf(notebook, { ...options, loadJsPdf: async () => jsPDF })).bytes;
  return new File([bytes], name, { type: 'application/pdf' });
}

/** pdf.js de verdade para abrir; o desenho é simulado e registrado. */
function viewerLib(rendered) {
  return {
    ...pdfjsLib,
    getDocument: (options) => {
      rendered.options.push(options);
      const task = pdfjsLib.getDocument(options);
      return {
        promise: task.promise.then((doc) => ({
          numPages: doc.numPages,
          getPage: async (n) => ({
            getViewport: ({ scale }) => ({ width: 595 * scale, height: 842 * scale }),
            render: () => {
              rendered.pages.push(n);
              return { promise: Promise.resolve(), cancel() {} };
            },
          }),
          destroy: () => doc.destroy(),
        })),
      };
    },
  };
}

const readPdf = async (file) => {
  if (!file.name.endsWith('.pdf')) return readFile(file, { loadZip: async () => fflate });
  const bytes = new Uint8Array(await file.arrayBuffer());
  return [await parsePdf(bytes, file.name, pdfjsLib, { loadZip: async () => fflate })];
};

let root;
let screen;
let rendered;
let downloads;
let generate;

function mount(deps = {}, params = {}) {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  rendered = { options: [], pages: [] };
  downloads = [];
  generate = vi.fn((notebook, options) =>
    generateNotebookPdf(notebook, { ...options, rasterize: null, loadJsPdf: async () => jsPDF })
  );
  screen = new ManagePdfScreen(params, {
    readPdf,
    generatePdf: generate,
    loadPdfJs: async () => viewerLib(rendered),
    previewDelay: 5,
    hoje: () => TODAY,
    downloadOptions: {
      loadJsPdf: async () => jsPDF,
      loadZip: async () => fflate,
      baixar: (blob, name) => downloads.push({ blob, name }),
    },
    ...deps,
  });
  mountScreen(screen, root);
  return screen;
}

const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const text = (selector) => $(selector)?.textContent.replace(/\s+/g, ' ').trim();
const status = () => text('#managePreviewStatus');

async function upload(...files) {
  await screen.open(files);
}

async function previewReady() {
  await vi.waitFor(() => expect(status()).toMatch(/^Prévia atualizada em [\d.]+ s\.$/), {
    timeout: 5000,
  });
}

async function openNotebook(notebook = makeNotebook()) {
  await upload(jsonFile(notebook));
  await previewReady();
  return notebook;
}

const click = (selector) => $(selector).click();
const action = (name, lessonId) =>
  $(`[data-action="${name}"]${lessonId ? `[data-lesson-id="${lessonId}"]` : ''}`);
function change(field, value) {
  if (typeof value === 'boolean') field.checked = value;
  else field.value = value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
const changes = () => $$('[data-changes] li').map((li) => li.textContent.trim());

beforeEach(() => {
  localStorage.clear();
  settings._reset();
  mocks.confirmDialog.mockReset().mockResolvedValue(true);
  mocks.rebuild.mockReset();
  Object.values(mocks.toast).forEach((fn) => fn.mockReset());
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('envio do Caderno', () => {
  test('nada aparece antes do envio; arquivo inválido é recusado sem mudar a tela', async () => {
    mount();
    expect($('#manageWorkspace').children).toHaveLength(0);
    expect(text('#manageUpload')).toBe(T.semArquivo);
    expect($('#manageFiles').accept).toBe(acceptFor('pdf', 'shn', 'json'));

    await upload(new File(['{ quebrado'], 'ruim.json', { type: 'application/json' }));
    expect($('#manageWorkspace').children).toHaveLength(0);
    expect(mocks.toast.erro).toHaveBeenCalled();
    expect($('#manageUpload [role="alert"]')).not.toBeNull();

    // Com uma sessão aberta, outro arquivo inválido não muda o Caderno nem a tela.
    await openNotebook();
    const before = $('#manageInfo').innerHTML;
    await upload(new File(['texto solto'], 'nota.txt', { type: 'text/plain' }));
    expect($('#manageInfo').innerHTML).toBe(before);
    expect(changes()).toEqual([]);
  });

  test('o EPUB é recusado com o pedido do PDF ou do JSON', async () => {
    mount();
    await upload(new File(['x'], 'caderno.epub', { type: 'application/epub+zip' }));
    const message =
      '"caderno.epub" é um EPUB. Para ele, use o Gerenciar Caderno (EPUB). Aqui, envie o PDF, o .shn ou o JSON do Caderno.';
    expect(mocks.toast.erro).toHaveBeenCalledWith(message);
    expect(text('#manageUpload')).toContain(message);
    expect($('#manageWorkspace').children).toHaveLength(0);
    await upload();
  });

  test('o Caderno leve sozinho pede o JSON; o JSON enviado depois abre a sessão', async () => {
    const notebook = makeNotebook();
    mount();
    await upload(await pdfFile(notebook, 'leve'));
    expect($('[data-waiting-json]')).not.toBeNull();
    expect($('#manageWorkspace').children).toHaveLength(0);
    const input = $('#manageFiles');
    const choose = vi.spyOn(input, 'click');
    click('[data-choose-json]');
    expect(choose).toHaveBeenCalled();

    await upload(jsonFile(notebook));
    await previewReady();
    expect(text('[data-manage-notebook]')).toContain('Caderno grande');
    expect($('[data-waiting-json]')).toBeNull();
  });

  test('"Refazer o Caderno" abre a sessão com o Caderno refeito; cancelado, nada muda', async () => {
    const notebook = makeNotebook();
    mount();
    await upload(await pdfFile(notebook, 'leve'));
    mocks.rebuild.mockResolvedValueOnce(null);
    click('[data-rebuild-json]');
    await vi.waitFor(() => expect(mocks.rebuild).toHaveBeenCalledOnce());
    expect($('#manageWorkspace').children).toHaveLength(0);

    mocks.rebuild.mockResolvedValueOnce(notebookEntry(notebook, 'caderno.json'));
    click('[data-rebuild-json]');
    await previewReady();
    expect(mocks.rebuild.mock.calls[1][1]).toBe(TODAY);
    expect(document.activeElement).toBe($('[data-action="edit-notebook"]'));
  });

  test('o Caderno completo sem o JSON abre com o aviso da Decisão 11', async () => {
    mount();
    await upload(await pdfFile(makeNotebook(), 'completo'));
    await previewReady();
    expect($('[data-full-notice]')).not.toBeNull();
  });

  test('o .shn abre a sessão com todos os dados, sem o aviso do completo', async () => {
    const notebook = makeNotebook();
    mount();
    await upload(new File([await notebookToShn(notebook, fflate)], 'meu.shn'));
    await previewReady();
    expect(screen.session.history.current).toEqual(notebook);
    expect($('[data-full-notice]')).toBeNull();
    expect($('[data-waiting-json]')).toBeNull();
  });

  test('o resumo dos arquivos acompanha as alterações', async () => {
    mount();
    await openNotebook();
    const notes = () =>
      text('[data-export-summary-table] tbody tr:nth-child(2)').replace(/\s+/g, '');
    expect(notes()).toBe('Notas(0)NãoháNãoháNãohá');
    const { history } = screen.session;
    const [first, ...others] = history.current.sessoes;
    const changed = {
      ...history.current,
      sessoes: [{ ...first, notaConteudo: 'Rever antes da viagem.' }, ...others],
    };
    screen.apply(() => changed, 'Nota acrescentada');
    expect(notes()).toBe('Notas(1)SimSimSim');
  });

  test('a área de arquivos abre por teclado e por arrastar e soltar', async () => {
    mount();
    const area = $('#manageFileArea');
    const choose = vi.spyOn($('#manageFiles'), 'click');
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(choose).toHaveBeenCalledTimes(2);

    area.dispatchEvent(new Event('dragover'));
    expect(area.classList.contains('file-area--active')).toBe(true);
    area.dispatchEvent(new Event('dragleave'));
    expect(area.classList.contains('file-area--active')).toBe(false);
    const drop = new Event('drop');
    drop.dataTransfer = { files: [jsonFile(makeNotebook())] };
    area.dispatchEvent(drop);
    await previewReady();
    const empty = new Event('drop');
    area.dispatchEvent(empty);

    const input = $('#manageFiles');
    Object.defineProperty(input, 'files', {
      value: [jsonFile(makeNotebook())],
      configurable: true,
    });
    input.dispatchEvent(new Event('change'));
    await previewReady();
  });

  test('trocar de Caderno com alterações não baixadas pede confirmação', async () => {
    mount();
    const first = await openNotebook();
    action('down', first.sessoes[0].id).click();
    mocks.confirmDialog.mockResolvedValueOnce(false);
    const other = createNotebookFromMaterial(
      { tipo: TYPES.WORDS, titulo: 'Outro', idioma: 'en-US', itens: ['cat'] },
      { titulo: 'Outro Caderno', hoje: DAY1 }
    );
    await upload(jsonFile(other));
    expect(mocks.confirmDialog).toHaveBeenCalledWith(
      expect.objectContaining({ titulo: T.trocarTitulo, perigo: true })
    );
    expect(text('[data-manage-notebook]')).toContain('Caderno grande');

    await upload(jsonFile(other));
    await previewReady();
    expect(text('[data-manage-notebook]')).toContain('Outro Caderno');
    expect(changes()).toEqual([]);
  });
});

describe('visualizador', () => {
  test('desenha o PDF gerado pelo app, sem eval, com navegação por página e por lição', async () => {
    mount();
    const notebook = await openNotebook();
    // O PDF desenhado é o gerado a partir do Caderno, no idioma da interface.
    expect(generate).toHaveBeenCalledWith(notebook, { hoje: TODAY, idiomaInterface: 'pt-BR' });
    expect(rendered.options[0]).toMatchObject({ isEvalSupported: false, enableXfa: false });
    expect(rendered.pages).toEqual([1]);
    const total = Number($('#managePageNumber').max);
    expect(total).toBeGreaterThan(4);
    expect($('#manageCanvas').getAttribute('aria-label')).toBe(`Página 1 de ${total}`);
    expect(action('previous').disabled).toBe(true);
    expect(text('[data-page-info]')).toBe(T.semLicao);

    click('[data-action="next"]');
    await vi.waitFor(() => expect(rendered.pages).toEqual([1, 2]));
    click('[data-action="previous"]');
    await vi.waitFor(() => expect(rendered.pages.at(-1)).toBe(1));
    change($('#managePageNumber'), String(total + 5));
    await vi.waitFor(() => expect(rendered.pages.at(-1)).toBe(total));
    expect(action('next').disabled).toBe(true);
    change($('#managePageNumber'), 'abc');
    await vi.waitFor(() => expect(Number($('#managePageNumber').value)).toBe(1));

    // "Ver no PDF" leva à primeira página da lição.
    action('goto', notebook.sessoes[1].id).click();
    await vi.waitFor(() => expect(text('[data-page-info]')).toBe('Conteúdo 2 · página 1'));
    expect($$('[data-item]').map((box) => box.closest('label').textContent.trim())).toEqual([
      'Hi there.',
      'Bye now.',
    ]);
  });

  test('a página do texto mostra os parágrafos, sem "Entendi" e "Revisar"', async () => {
    mount();
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[2].id).click();
    await vi.waitFor(() => expect(text('[data-page-info]')).toBe('Conteúdo 3 · página 1'));
    expect($('[data-item]')).toBeNull();
    expect(text('.manage-items')).toContain('First line.');
    expect(text('#managePagePanel')).toContain(MANAGE_MESSAGES.nivelTexto);
    expect(action('level')).toBeNull();
  });

  test('a página sem itens da lição (tradução) não tem ações de item', async () => {
    const withTranslation = createNotebookFromMaterial(
      {
        tipo: TYPES.TEXT,
        titulo: 'Com tradução',
        idioma: 'en-US',
        texto: 'Hello.',
        traducao: Array.from({ length: 120 }, (_, i) => `Linha ${i} da tradução.`).join('\n'),
      },
      { titulo: 'Caderno traduzido', hoje: DAY1 }
    );
    mount();
    await openNotebook(withTranslation);
    const total = Number($('#managePageNumber').max);
    change($('#managePageNumber'), String(total));
    await vi.waitFor(() => expect(text('#managePagePanel')).toContain(T.semItens));
    expect(action('remove-page')).toBeNull();
  });

  test('falha na prévia: o aviso aparece, e as alterações e o JSON continuam', async () => {
    mount({ generatePdf: vi.fn().mockRejectedValue(new Error('sem jsPDF')) });
    const notebook = makeNotebook();
    await upload(jsonFile(notebook));
    await vi.waitFor(() => expect(status()).toBe(T.falhou));
    expect(mocks.toast.erro).toHaveBeenCalledWith(T.falhou);
    expect($('#managePageNumber')).toBeNull();
    expect($('#managePagePanel [inert]')).not.toBeNull();
    expect($('#manageNav [inert]')).not.toBeNull();

    action('down', notebook.sessoes[0].id).click();
    expect(changes()).toEqual(['Conteúdo 1 movido para a posição 2']);
    // Sem prévia, "Ver no PDF" avisa.
    action('goto', notebook.sessoes[0].id).click();
    expect(mocks.toast.aviso).toHaveBeenCalledWith(T.desatualizada);

    $('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0].name).toMatch(/\.json$/);
  });

  test('erro ao desenhar uma página é avisado', async () => {
    mount();
    await openNotebook();
    screen.viewer.show = vi.fn().mockRejectedValue(new Error('canvas'));
    click('[data-action="next"]');
    await vi.waitFor(() => expect(mocks.toast.erro).toHaveBeenCalledWith(T.falhou));
  });

  test('a prévia sai de novo só sob demanda ou depois da pausa; um pedido novo vence', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    expect(generate).toHaveBeenCalledTimes(1);
    action('down', notebook.sessoes[1].id).click();
    expect($('[data-stale-preview]')).not.toBeNull();
    expect(generate).toHaveBeenCalledTimes(1);

    // O botão fica desativado durante a geração; um pedido novo no meio vence o anterior.
    click('[data-action="preview"]');
    expect(action('preview').disabled).toBe(true);
    screen.updatePreview();
    await previewReady();
    await vi.waitFor(() => expect($('[data-stale-preview]')).toBeNull());
    expect(generate).toHaveBeenCalledTimes(3);
  });

  test('desfazer até o Caderno da prévia não gera outra prévia nem apaga a seleção', async () => {
    mount();
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[1].id).click();
    await vi.waitFor(() => expect($$('[data-item]')).toHaveLength(2));
    action('down', notebook.sessoes[0].id).click();
    click('[data-action="undo"]');
    expect($('[data-stale-preview]')).toBeNull();
    $('[data-item]').click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(generate).toHaveBeenCalledTimes(1);
    expect($('[data-item]').checked).toBe(true);
    expect(status()).toMatch(/^Prévia atualizada em [\d.]+ s\.$/);
  });

  test('desfazer no meio da prévia de uma alteração descarta essa prévia', async () => {
    const pending = [];
    mount();
    const notebook = await openNotebook();
    const slow = vi.fn(() => new Promise((resolve) => pending.push(resolve)));
    screen.deps.generatePdf = slow;
    action('down', notebook.sessoes[0].id).click();
    await vi.waitFor(() => expect(slow).toHaveBeenCalledOnce());
    expect(status()).toBe(T.gerando);
    click('[data-action="undo"]');
    expect(status()).toMatch(/^Prévia atualizada em [\d.]+ s\.$/);
    expect(action('preview').disabled).toBe(false);
    pending[0](new Blob());
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.preview.notebook).toBe(screen.notebook);
    expect($('[data-stale-preview]')).toBeNull();
  });

  test('Caderno grande (prévia lenta): a prévia sai só sob demanda, com o aviso', async () => {
    mount({ autoPreviewLimit: -1, previewDelay: 1 });
    const notebook = await openNotebook();
    action('down', notebook.sessoes[0].id).click();
    expect(status()).toBe(T.soSobDemanda);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(generate).toHaveBeenCalledOnce();
    expect($('[data-stale-preview]')).not.toBeNull();
    click('[data-action="preview"]');
    await previewReady();
    expect(generate).toHaveBeenCalledTimes(2);
  });

  test('a prévia que termina depois de outro pedido é descartada, mesmo se falhar', async () => {
    const rejects = [];
    const slow = vi.fn(() => new Promise((_, reject) => rejects.push(reject)));
    mount({ generatePdf: slow });
    await upload(jsonFile(makeNotebook()));
    screen.updatePreview();
    rejects[0](new Error('antigo'));
    await Promise.resolve();
    expect(status()).toBe(T.gerando);
  });

  test('sair da tela no meio da prévia descarta o resultado', async () => {
    mount();
    await upload(jsonFile(makeNotebook()));
    screen.unmount();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(rendered.pages).toEqual([]);
  });
});

describe('ações', () => {
  test('apagar página: mostra os itens antes, pede confirmação e pode ser desfeito', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[0].id).click();
    await vi.waitFor(() => expect(text('[data-page-info]')).toBe('Conteúdo 1 · página 1'));
    const onPage = $$('[data-item]').map((box) => box.closest('label').textContent.trim());
    expect(onPage.length).toBeGreaterThan(5);
    expect(onPage.length).toBeLessThan(WORDS.length);

    mocks.confirmDialog.mockResolvedValueOnce(false);
    click('[data-action="remove-page"]');
    await vi.waitFor(() => expect(mocks.confirmDialog).toHaveBeenCalledOnce());
    const { details, perigo } = mocks.confirmDialog.mock.calls[0][0];
    expect(perigo).toBe(true);
    const list = document.createElement('div');
    list.innerHTML = String(details);
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(onPage);
    expect(changes()).toEqual([]);

    click('[data-action="remove-page"]');
    await vi.waitFor(() => expect(changes()).toEqual(['Conteúdo 1: página 1 apagada']));
    const current = screen.session.history.current;
    expect(current.sessoes[0].conteudo.itens).toEqual(WORDS.slice(onPage.length));
    expect($('[data-stale-preview]')).not.toBeNull();
    // Com a prévia desatualizada, as ações da página ficam fora até a prévia nova.
    await screen.removePage();
    screen.setLevel('forte');
    expect(changes()).toHaveLength(1);

    click('[data-action="undo"]');
    expect(changes()).toEqual([]);
    expect(screen.session.history.current).toBe(screen.session.origin);
    expect(screen.session.origin).toEqual(notebook);
    expect(mocks.toast.info).toHaveBeenCalledWith(T.desfeita);
    expect(action('undo').disabled).toBe(true);
    expect($('[data-stale-preview]')).toBeNull();
  });

  test('"Entendi" e "Revisar" em um item e em lote; sem seleção, o aviso', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[1].id).click();
    await vi.waitFor(() => expect($$('[data-item]')).toHaveLength(2));

    $('[data-level="forte"]').click();
    expect(mocks.toast.aviso).toHaveBeenCalledWith(T.escolhaItem);

    change($$('[data-item]')[1], true);
    $('[data-level="fraca"]').click();
    expect(changes()).toEqual(['Conteúdo 2: 1 item marcado como "Revisar"']);
    const progress = () => screen.session.history.current.sessoes[1].conteudo.progresso;
    expect(progress()[1].nivel).toBe('fraca');

    await screen.updatePreview();
    click('[data-action="select-all"]');
    expect($$('[data-item]').every((box) => box.checked)).toBe(true);
    $('[data-level="forte"]').click();
    expect(changes().at(-1)).toBe('Conteúdo 2: 2 itens marcados como "Entendi"');
    expect(progress().map((p) => p.nivel)).toEqual(['forte', 'forte']);

    await screen.updatePreview();
    expect($$('.manage-items .badge').map((b) => b.textContent.trim())).toEqual([
      'Entendi',
      'Entendi',
    ]);
    // "Selecionar todos" com tudo marcado desmarca; desmarcar um item o tira da seleção.
    click('[data-action="select-all"]');
    click('[data-action="select-all"]');
    expect($$('[data-item]').some((box) => box.checked)).toBe(false);
    change($$('[data-item]')[0], true);
    change($$('[data-item]')[0], false);
    $('[data-level="fraca"]').click();
    expect(mocks.toast.aviso).toHaveBeenCalledTimes(2);
  });

  test('mover lições para cima e para baixo; a primeira não sobe, a última não desce', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    const [a, b, c] = notebook.sessoes.map((l) => l.id);
    expect(action('up', a).disabled).toBe(true);
    expect(action('down', c).disabled).toBe(true);
    action('down', a).click();
    action('up', c).click();
    expect(screen.session.history.current.sessoes.map((l) => l.id)).toEqual([b, c, a]);
    expect(changes()).toEqual([
      'Conteúdo 1 movido para a posição 2',
      'Conteúdo 3 movido para a posição 2',
    ]);
  });

  test('apagar lição pede confirmação; a última lição não sai', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    mocks.confirmDialog.mockResolvedValueOnce(false);
    action('remove-lesson', notebook.sessoes[0].id).click();
    await vi.waitFor(() => expect(mocks.confirmDialog).toHaveBeenCalledOnce());
    expect(mocks.confirmDialog.mock.calls[0][0]).toMatchObject({
      titulo: 'Apagar o Conteúdo 1?',
      perigo: true,
    });
    expect(changes()).toEqual([]);

    action('remove-lesson', notebook.sessoes[0].id).click();
    await vi.waitFor(() => expect(changes()).toEqual(['Conteúdo 1 apagado']));
    action('remove-lesson', notebook.sessoes[1].id).click();
    await vi.waitFor(() => expect(changes()).toHaveLength(2));
    action('remove-lesson', notebook.sessoes[2].id).click();
    await vi.waitFor(() =>
      expect(mocks.toast.erro).toHaveBeenCalledWith(MANAGE_MESSAGES.ultimaLicao)
    );
    expect(changes()).toHaveLength(2);
  });

  test('data de revisão: a data passada é aceita com o aviso; a inválida é recusada', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    const field = () => $(`[data-review-date="${notebook.sessoes[1].id}"]`);
    expect(field().value).toBe(notebook.sessoes[1].dataRevisao);
    change(field(), '2027-01-20');
    expect(changes()).toEqual(['Conteúdo 2: revisão em 2027-01-20']);
    expect(mocks.toast.aviso).not.toHaveBeenCalled();
    change(field(), '2026-11-01');
    expect(mocks.toast.aviso).toHaveBeenCalledWith(PAST_DATE_NOTICE);
    change(field(), '');
    expect(mocks.toast.erro).toHaveBeenCalledWith(MANAGE_MESSAGES.data);
    expect(changes()).toHaveLength(2);
  });

  test('"Estudar este conteúdo" e o modo de revisão do Caderno', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    const study = () => $(`[data-study="${notebook.sessoes[0].id}"]`);
    expect(study().checked).toBe(true);
    change(study(), false);
    expect(study().checked).toBe(false);
    expect(text(`[data-lesson="${notebook.sessoes[0].id}"] .badge`)).toBe('Fora do estudo');
    change(study(), true);

    const days = () => $('#manageReviewDays');
    expect(days().closest('label').hidden).toBe(true);
    change($('#manageReviewMode'), 'intervalo');
    expect(days().closest('label').hidden).toBe(false);
    change(days(), '12');
    change(days(), '0');
    expect(mocks.toast.erro).toHaveBeenCalledWith(MANAGE_MESSAGES.modoRevisao);
    expect(days().value).toBe('12');
    change($('#manageReviewMode'), 'nenhum');
    change($('#manageReviewMode'), 'escada');
    expect(changes()).toEqual([
      'Conteúdo 1 fora do estudo',
      'Conteúdo 1 de volta ao estudo',
      'Modo de revisão: A cada 7 dias',
      'Modo de revisão: A cada 12 dias',
      'Modo de revisão: Sem revisão',
      'Modo de revisão: Escada',
    ]);
    expect(screen.session.history.current.revisao).toBeUndefined();
  });

  test('o foco volta para o mesmo controle depois do redesenho, ou para perto dele', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    const [a, b] = notebook.sessoes.map((l) => l.id);

    $(`[data-study="${b}"]`).focus();
    change($(`[data-study="${b}"]`), false);
    expect(document.activeElement).toBe($(`[data-study="${b}"]`));

    $('#manageReviewMode').focus();
    change($('#manageReviewMode'), 'nenhum');
    expect(document.activeElement).toBe($('#manageReviewMode'));

    // A lição sobe até o topo: o "↑" fica desativado, e o foco vai para outro botão dela.
    action('up', b).focus();
    action('up', b).click();
    expect(document.activeElement).toBe(action('goto', b));

    // A lição apagada some: o foco vai para o "Desfazer".
    action('remove-lesson', a).focus();
    action('remove-lesson', a).click();
    await vi.waitFor(() => expect(changes()).toHaveLength(4));
    expect(document.activeElement).toBe(action('undo'));

    // Um controle sem identificação na área de trabalho também cai no "Desfazer".
    const loose = document.createElement('button');
    $('#manageInfo').append(loose);
    loose.focus();
    screen.refresh();
    expect(document.activeElement).toBe(action('undo'));

    // Fora da área de trabalho, o foco fica onde está.
    $('#manageFileArea').focus();
    screen.refresh();
    expect(document.activeElement).toBe($('#manageFileArea'));
  });

  test('cliques fora das ações não fazem nada', async () => {
    mount();
    await openNotebook();
    $('#manageInfo').click();
    $('[data-notebook-download] summary').click();
    expect(changes()).toEqual([]);
  });
});

describe('saída', () => {
  test('aviso ao sair só com alterações não baixadas', async () => {
    mount({ previewDelay: 60_000 });
    expect(screen.canLeave()).toBe(true);
    const notebook = await openNotebook();
    expect(screen.canLeave()).toBe(true);
    const unload = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(false);

    action('down', notebook.sessoes[0].id).click();
    mocks.confirmDialog.mockResolvedValueOnce(false);
    await expect(screen.canLeave()).resolves.toBe(false);
    expect(mocks.confirmDialog).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: T.sairTitulo,
        confirmDialog: LESSON_REVIEW_TEXTS.sairTela,
        perigo: true,
      })
    );
    const pending = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(pending);
    expect(pending.defaultPrevented).toBe(true);
  });

  test('download: a versão soma 1 uma vez; o JSON tira a pendência; o PDF leve não', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('down', notebook.sessoes[0].id).click();
    expect($('[data-pending]').dataset.pending).toBe('sim');
    // A linha de estado (Estabilização 11): pendente, com o caminho para guardar.
    const pendingLine = $('[data-pending] [data-save-status]');
    expect(pendingLine.dataset.saveState).toBe('pending');
    expect(text('[data-pending]')).toContain(SAVE_STATUS_TEXTS.pendenteCaderno);
    const panelLine = () => $('[data-notebook-download] [data-save-status]');

    $('[data-download="pdf"]').click();
    expect(panelLine().dataset.saveState).toBe('preparing');
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0].name).toMatch(/\.pdf$/);
    expect($('[data-pending]').dataset.pending).toBe('sim');
    // O PDF leve não guarda as alterações: o painel diz que só o JSON guarda.
    await vi.waitFor(() => expect(panelLine().dataset.saveState).toBe('in-visit'));
    expect(panelLine().textContent).toContain(`Arquivo gerado: ${downloads[0].name}.`);
    expect(panelLine().textContent).toContain(SAVE_STATUS_TEXTS.soNoJson);

    for (const expected of [2, 3]) {
      $('[data-download="json"]').click();
      await vi.waitFor(() => expect(downloads).toHaveLength(expected));
    }
    const [first, second] = await Promise.all(
      downloads.slice(1).map(async (d) => JSON.parse(await d.blob.text()))
    );
    expect(first.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(second.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(first.dataAtualizacao).toBe('2026-12-11');
    expect(downloads[1].name).toBe(downloads[0].name.replace(/\.pdf$/, '.json'));
    expect($('[data-pending]').dataset.pending).toBe('nao');
    expect($('[data-pending] [data-save-status]')).toBeNull();
    // Sem afirmar gravação: "Caderno gerado" e o pedido de conferir o download.
    expect(panelLine().dataset.saveState).toBe('generated');
    expect(panelLine().textContent).toContain(`Caderno gerado: ${downloads[2].name}.`);
    expect(panelLine().textContent).toContain(SAVE_STATUS_TEXTS.conferir);
    expect(screen.canLeave()).toBe(true);
    // O arquivo enviado não muda.
    expect(notebook.versaoConteudo).toBe(3);
  });

  test('ida e volta: JSON → alterações → .shn → reabrir dá o Caderno idêntico', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('down', notebook.sessoes[0].id).click();
    change($(`[data-study="${notebook.sessoes[1].id}"]`), false);
    $('[data-download="shn"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    $('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(2));
    const shn = downloads.find((d) => d.name.endsWith('.shn'));
    const json = JSON.parse(await downloads.find((d) => d.name.endsWith('.json')).blob.text());
    const [reopened] = await readPdf(new File([await shn.blob.arrayBuffer()], shn.name));
    expect(reopened.caderno).toEqual(json);
    expect(reopened.caderno.sessoes.map((l) => l.id)).toEqual([
      notebook.sessoes[1].id,
      notebook.sessoes[0].id,
      notebook.sessoes[2].id,
    ]);
  });

  test('o download falho não tira a pendência; Caderno de outro id é recusado', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('down', notebook.sessoes[0].id).click();
    screen.deps.downloadOptions = {
      baixar: () => {
        throw new Error('bloqueado');
      },
    };
    $('[data-download="json"]').click();
    await vi.waitFor(() => expect(mocks.toast.erro).toHaveBeenCalled());
    expect($('[data-pending]').dataset.pending).toBe('sim');

    screen.session = { ...screen.session, origin: { ...notebook, id: 'outro' } };
    mocks.toast.erro.mockReset();
    $('[data-download="json"]').click();
    await vi.waitFor(() => expect(mocks.toast.erro).toHaveBeenCalledOnce());
  });

  test('uma alteração durante o download mantém a pendência', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('down', notebook.sessoes[0].id).click();
    $('[data-download="json"]').click();
    action('down', notebook.sessoes[1].id).click();
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    expect($('[data-pending]').dataset.pending).toBe('sim');
    // O arquivo saiu (o aviso dele aparece), com o aviso único das alterações novas (D4).
    await vi.waitFor(() =>
      expect(mocks.toast.info).toHaveBeenCalledWith(SAVE_STATUS_TEXTS.editsDuringDownload)
    );
    expect(
      mocks.toast.info.mock.calls.filter(([m]) => m === SAVE_STATUS_TEXTS.editsDuringDownload)
    ).toHaveLength(1);
    expect(mocks.toast.sucesso).toHaveBeenCalledWith(
      expect.stringMatching(/^Arquivo gerado: .+\.json\. Confira se o download terminou\.$/)
    );
    expect($('[data-pending] [data-save-status]').dataset.saveState).toBe('pending');
  });
});

describe('nome do arquivo e "Renomear" (E10)', () => {
  const dialog = () => document.querySelector('dialog');
  async function rename(title) {
    action('edit-notebook').click();
    const field = dialog().querySelector('#notebookEditTitle');
    field.value = title;
    dialog().querySelector('[data-edit-notebook-save]').click();
  }
  async function downloadJson(count) {
    $('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(count));
    return downloads[count - 1];
  }

  test('descarta falha tardia do adaptador depois de sair', async () => {
    const book = makeNotebook();
    const entry = { id: book.id, caderno: book, arquivo: 'json', pendingDownload: true };
    mount(
      {
        previewDelay: 60000,
        downloadFromPanel: async () => {
          throw new Error('tardia');
        },
      },
      { entry, onSaved: vi.fn() }
    );
    const pending = screen.download($('[data-notebook-download]'), $('[data-download="json"]'));
    screen.unmount();
    await pending;
    expect(mocks.toast.erro).not.toHaveBeenCalled();
  });

  test('sair antes da conclusão do JSON preserva a pendência da visita', async () => {
    const book = makeNotebook();
    const onSaved = vi.fn();
    const entry = { id: book.id, caderno: book, arquivo: 'json', pendingDownload: true };
    mount({ previewDelay: 60000 }, { entry, onSaved });
    const session = screen.session;
    const pending = screen.download($('[data-notebook-download]'), $('[data-download="json"]'));
    screen.unmount();
    await pending;
    expect(onSaved).not.toHaveBeenCalled();
    expect(screen.session).toBe(session);
  });

  test('Caderno da visita entra sem envio e só o JSON concluído quita a pendência', async () => {
    const book = makeNotebook();
    const onSaved = vi.fn();
    const entry = {
      id: book.id,
      caderno: book,
      fileName: 'livro.json',
      arquivo: 'json',
      pendingDownload: true,
      renamed: true,
    };
    mount({}, { entry, fullWithoutJson: false, onSaved });
    expect(screen.notebook).toBe(book);
    expect(text('#manageInfo')).toContain('Caderno já aberto');
    expect(text('#manageUpload')).toBe('');
    expect($('[data-pending]').dataset.pending).toBe('sim');
    expect(onSaved).not.toHaveBeenCalled();
    const file = await downloadJson(1);
    const version = JSON.parse(await file.blob.text());
    expect(version.id).toBe(book.id);
    expect(version.versaoConteudo).toBe(book.versaoConteudo + 1);
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ id: book.id }));
    expect(screen.canLeave()).toBe(true);
  });

  test('o download sai com o nome do arquivo enviado, sem o sufixo de cópia', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = makeNotebook();
    await upload(jsonFile(notebook, 'meu-ingles (1).json'));
    await previewReady();
    action('down', notebook.sessoes[0].id).click();
    expect((await downloadJson(1)).name).toBe('meu-ingles.json');
    $('[data-download="pdf"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(2));
    expect(downloads[1].name).toBe('meu-ingles.pdf');
  });

  test('renomear: o título valida no diálogo, entra nas alterações e no "Desfazer"', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = makeNotebook();
    await upload(jsonFile(notebook, 'meu-ingles.json'));
    await previewReady();
    const button = action('edit-notebook');
    expect(button.getAttribute('aria-label')).toBe('Editar Caderno · Caderno grande');
    button.focus();

    await rename('   ');
    expect(dialog().querySelector('[data-edit-notebook-status]').textContent).toBe(
      MANAGE_MESSAGES.titulo
    );
    expect(dialog().querySelector('#notebookEditTitle').getAttribute('aria-invalid')).toBe('true');
    expect(changes()).toEqual([]);
    // Enter no campo também confirma.
    const field = dialog().querySelector('#notebookEditTitle');
    field.value = 'Inglês — Trabalho';
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(dialog()).not.toBeNull();
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('Caderno editado.');
    // A alteração entra depois que o diálogo fecha (o WebKit recusa o foco no que foi
    // redesenhado com o modal aberto).
    await vi.waitFor(() => expect(changes()).toEqual(['Caderno renomeado: Inglês — Trabalho']));
    expect(text('[data-manage-notebook] strong')).toBe('Inglês — Trabalho');
    await vi.waitFor(() => expect(document.activeElement).toBe(action('edit-notebook')));

    const saved = await downloadJson(1);
    expect(saved.name).toBe('caderno_ingles-trabalho.json');
    const json = JSON.parse(await saved.blob.text());
    expect(json.titulo).toBe('Inglês — Trabalho');
    expect(json.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    // Renomear não conta como dia de estudo.
    expect(json.diasEstudo).toEqual(notebook.diasEstudo);

    // Desfeito, o título volta, e o nome do arquivo enviado também.
    action('undo').click();
    expect(changes()).toEqual([]);
    expect((await downloadJson(2)).name).toBe('meu-ingles.json');
  });

  test('"Editar Caderno" (E12): o tipo entra como alteração, e o "Desfazer" volta ao anterior', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('edit-notebook').click();
    expect(dialog().querySelector('[data-undo-mixed]')).toBeNull();
    const type = dialog().querySelector('#notebookEditType');
    type.value = 'misto';
    type.dispatchEvent(new Event('change', { bubbles: true }));
    dialog().querySelector('#notebookEditCreator').value = 'Ana';
    dialog().querySelector('[data-edit-notebook-save]').click();
    await vi.waitFor(() =>
      expect(changes()).toEqual(['Caderno editado: Caderno grande · tipo Misto'])
    );
    await vi.waitFor(() => expect(document.activeElement).toBe(action('edit-notebook')));

    action('edit-notebook').click();
    const undo = dialog().querySelector('[data-undo-mixed]');
    expect(undo.textContent).toContain('Idiomas');
    undo.click();
    await vi.waitFor(() => expect(changes()).toHaveLength(2));
    expect(changes()[1]).toBe('Caderno editado: Caderno grande · tipo Idiomas');

    const saved = await downloadJson(1);
    const json = JSON.parse(await saved.blob.text());
    expect(json).not.toHaveProperty('tipo');
    expect(json.criador).toBe('Ana');
    expect(json.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(json.diasEstudo).toEqual(notebook.diasEstudo);
  });

  test('o mesmo título ou cancelar não muda nada', async () => {
    mount({ previewDelay: 60_000 });
    await openNotebook();
    await rename('Caderno grande');
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(changes()).toEqual([]);
    action('edit-notebook').click();
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(changes()).toEqual([]);
    expect(mocks.toast.sucesso).toHaveBeenCalledOnce();
  });
});

test('sair do Gerenciar durante o desenho não mostra erro de uma prévia descartada', async () => {
  mount();
  await openNotebook();
  const pending = Promise.withResolvers();
  vi.spyOn(screen.viewer, 'show').mockReturnValueOnce(pending.promise);
  const drawing = screen.showPage(1);
  screen.unmount();
  const error = new Error('Transport destroyed');
  pending.reject(error);
  await drawing;
  expect(console.error).not.toHaveBeenCalledWith(error);
  expect(mocks.toast.erro).not.toHaveBeenCalledWith(T.falhou);
});

test('a prévia lenta compensa apenas o deslocamento acima da janela e deixa de observar ao sair', async () => {
  const disconnect = vi.fn();
  const observe = vi.fn();
  const scroll = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
  let resize;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback) {
        resize = callback;
      }
      observe = observe;
      disconnect = disconnect;
    }
  );
  try {
    mount();
    await openNotebook();
    expect(observe).toHaveBeenCalledWith($('.manage__viewer'));
    const controls = $('.manage__side');
    const position = vi.spyOn(controls, 'getBoundingClientRect');
    const viewer = vi.spyOn($('.manage__viewer'), 'getBoundingClientRect');
    viewer.mockReturnValue({ top: 0 });
    position.mockReturnValue({ top: 400 });
    resize();
    expect(scroll).not.toHaveBeenCalled();
    viewer.mockReturnValue({ top: -1200 });
    position.mockReturnValue({ top: -388 });
    resize();
    expect(scroll).toHaveBeenCalledWith({ top: 412, behavior: 'instant' });
    position.mockReturnValue({ top: -388 });
    resize();
    expect(scroll).toHaveBeenCalledTimes(1);
    viewer.mockReturnValue({ top: 0 });
    position.mockReturnValue({ top: 700 });
    resize();
    expect(scroll).toHaveBeenCalledTimes(1);
    screen.unmount();
    expect(disconnect).toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
