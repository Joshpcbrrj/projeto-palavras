/**
 * Tela "Gerenciar Caderno (EPUB)" (Prompt 26, fase P8c): envio validado, visualizador com os
 * capítulos do EPUB gerado pelo app (navegação por capítulo e pelo sumário, sem execução de
 * nada do arquivo), seções iguais às páginas do PDF, as mesmas ações do PDF, "Desfazer", aviso
 * ao sair, download com a versão somada uma vez, ida e volta e paridade com o PDF.
 *
 * O EPUB e o mapa de páginas são gerados de verdade (jsPDF e fflate); só o rasterizador de
 * escrita não latina fica desligado (o jsdom não tem canvas), como no teste do PDF.
 */
import { jsPDF } from 'jspdf';
import * as fflate from 'fflate';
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
const {
  ManageEpubScreen,
  MANAGE_EPUB_TEXTS: T,
  buildEpubPreview,
} = await import('../js/screens/ManageEpubScreen.js');
const { ManagePdfScreen } = await import('../js/screens/ManagePdfScreen.js');
const { generateNotebookEpubFile } = await import('../js/epub/notebook.js');
const { generateNotebookPdf } = await import('../js/pdf/notebook.js');
const { parseEpub } = await import('../js/epub/importer.js');
const { readFile, notebookEntry } = await import('../js/pdf/importer.js');
const { createNotebookFromMaterial, appendLessonFromMaterial } =
  await import('../js/study/notebook-material.js');
const { serializeNotebook } = await import('../js/study/notebook.js');
const { readShn } = await import('../js/files/shn.js');
const { fullEpubBytes } = await import('./helpers/notebook-copy.js');
const { MANAGE_MESSAGES } = await import('../js/study/notebook-manage.js');
const { LESSON_REVIEW_TEXTS } = await import('../js/study/lesson-review-flow.js');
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

async function epubFile(notebook, modo, name = 'caderno.epub') {
  const options = { hoje: DAY3 };
  const bytes =
    modo === 'completo'
      ? await fullEpubBytes(notebook, options)
      : (await generateNotebookEpubFile(notebook, { ...options, loadZip: async () => fflate }))
          .bytes;
  return new File([bytes], name, { type: 'application/epub+zip' });
}

const readEpub = async (file) => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return [await parseEpub(bytes, file.name, { unzipSync: fflate.unzipSync })];
};

const readShnBlob = async (blob) => readShn(new Uint8Array(await blob.arrayBuffer()), fflate);

const preview = (notebook, options) =>
  buildEpubPreview(notebook, { ...options, rasterize: null, loadJsPdf: async () => jsPDF });

let root;
let screen;
let downloads;
let build;

function mount(deps = {}) {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  downloads = [];
  build = vi.fn(preview);
  screen = new ManageEpubScreen(
    {},
    {
      readEpub,
      buildEpubPreview: build,
      previewDelay: 5,
      hoje: () => TODAY,
      downloadOptions: {
        loadJsPdf: async () => jsPDF,
        loadZip: async () => fflate,
        baixar: (blob, name) => downloads.push({ blob, name }),
      },
      ...deps,
    }
  );
  mountScreen(screen, root);
  return screen;
}

const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const text = (selector) => $(selector)?.textContent.replace(/\s+/g, ' ').trim();
const status = () => text('#managePreviewStatus');
const boxes = () => $$('input[data-item]');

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
const chapterFile = () => $('#manageChapter').value;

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
    expect($('#manageFiles').accept).toBe(acceptFor('epub', 'shn', 'json'));
    expect(text('h2, h1')).toContain(T.titulo);

    await upload(new File(['{ quebrado'], 'ruim.json', { type: 'application/json' }));
    expect($('#manageWorkspace').children).toHaveLength(0);
    expect(mocks.toast.erro).toHaveBeenCalled();
    await upload(new File(['não é zip'], 'ruim.epub', { type: 'application/epub+zip' }));
    expect($('#manageWorkspace').children).toHaveLength(0);
    expect(mocks.toast.erro).toHaveBeenCalledTimes(2);
  });

  test('o PDF é recusado com o pedido do EPUB ou do JSON', async () => {
    mount();
    await upload(new File(['x'], 'caderno.pdf', { type: 'application/pdf' }));
    await upload(new File(['x'], 'outro.bin', { type: 'application/pdf' }));
    const message =
      '"caderno.pdf" é um PDF. Para ele, use o Gerenciar Caderno (PDF). Aqui, envie o EPUB, o .shn ou o JSON do Caderno.';
    expect(mocks.toast.erro).toHaveBeenCalledWith(message);
    expect(mocks.toast.erro).toHaveBeenCalledWith(message.replace('caderno.pdf', 'outro.bin'));
    expect($('#manageWorkspace').children).toHaveLength(0);
  });

  test('o EPUB leve sozinho pede o JSON; o JSON enviado depois abre a sessão', async () => {
    const notebook = makeNotebook();
    mount();
    await upload(await epubFile(notebook, 'leve'));
    expect($('[data-waiting-json]')).not.toBeNull();
    expect($('#manageWorkspace').children).toHaveLength(0);
    await upload(jsonFile(notebook));
    await previewReady();
    expect(text('[data-manage-notebook]')).toContain('Caderno grande');
  });

  test('o EPUB completo sem o JSON abre com o aviso da Decisão 11', async () => {
    mount();
    await upload(await epubFile(makeNotebook(), 'completo'));
    await previewReady();
    expect($('[data-full-notice]')).not.toBeNull();
  });
});

describe('visualizador', () => {
  test('mostra os capítulos do EPUB gerado pelo app, com navegação por capítulo', async () => {
    mount();
    const notebook = await openNotebook();
    expect(build).toHaveBeenCalledWith(notebook, { hoje: TODAY, idiomaInterface: 'pt-BR' });
    const options = $$('#manageChapter option').map((o) => o.value);
    expect(options).toEqual([
      'capa.xhtml',
      'painel.xhtml',
      'nav.xhtml',
      'sessao-1.xhtml',
      'sessao-2.xhtml',
      'sessao-3.xhtml',
    ]);
    expect(chapterFile()).toBe('capa.xhtml');
    expect($('#manageEpubFrame').getAttribute('aria-label')).toBe('Capítulo 1 de 6');
    // O quadro rola: precisa receber o foco para rolar pelo teclado.
    expect($('#manageEpubFrame').getAttribute('tabindex')).toBe('0');
    expect(text('#manageEpubPage h1')).toBe('Caderno grande');
    expect($('#manageEpubPage').hasAttribute('data-i18n-ignore')).toBe(true);
    // O estilo do EPUB fica restrito ao visualizador.
    const css = $('#manageEpubStyle').textContent;
    expect(css).toContain('.epub-page h1 {');
    expect(css).not.toMatch(/^body/m);
    expect(text('[data-page-info]')).toBe(T.semLicao);
    expect(action('previous').disabled).toBe(true);

    click('[data-action="next"]');
    expect(chapterFile()).toBe('painel.xhtml');
    click('[data-action="previous"]');
    expect(chapterFile()).toBe('capa.xhtml');
    change($('#manageChapter'), 'sessao-3.xhtml');
    expect(chapterFile()).toBe('sessao-3.xhtml');
    expect(action('next').disabled).toBe(true);
    click('[data-action="next"]');
    expect(chapterFile()).toBe('sessao-3.xhtml');
    // Nada de script, quadro ou atributo de evento no capítulo desenhado.
    expect($('#manageEpubPage').innerHTML).not.toMatch(/<script|<iframe|onclick|onerror|href=/);
  });

  test('navegação pelo sumário e pelo "Ver no EPUB" de cada lição', async () => {
    mount();
    const notebook = await openNotebook();
    change($('#manageChapter'), 'nav.xhtml');
    $('#manageEpubPage [data-chapter="sessao-2.xhtml"]').click();
    expect(chapterFile()).toBe('sessao-2.xhtml');
    expect(text('[data-page-info]')).toBe('Conteúdo 2 · seção 1');
    action('goto', notebook.sessoes[0].id).click();
    expect(chapterFile()).toBe('sessao-1.xhtml');
    expect($('[data-action="goto"]').textContent.trim()).toBe(T.verNoPdf);
    // Sem a lição na prévia, o aviso.
    screen.gotoLesson('outra');
    expect(mocks.toast.aviso).toHaveBeenCalledWith(T.desatualizada);
    // Capítulo que não existe não muda nada.
    screen.showChapter('nada.xhtml');
    expect(chapterFile()).toBe('sessao-1.xhtml');
  });

  test('seções: as mesmas páginas do PDF, com a marca no capítulo e o painel dos itens', async () => {
    mount();
    const notebook = await openNotebook();
    const { pages } = await generateNotebookPdf(notebook, {
      hoje: TODAY,
      idiomaInterface: 'pt-BR',
      rasterize: null,
      loadJsPdf: async () => jsPDF,
    });
    action('goto', notebook.sessoes[0].id).click();
    const sections = $$('[data-action="section"]');
    expect(sections).toHaveLength(pages[0].paginas.length);
    expect(sections.length).toBeGreaterThan(1);
    expect(sections[0].getAttribute('aria-pressed')).toBe('true');
    expect(text('#manageSectionsTitle')).toBe(T.secoes);
    const marks = $$('#manageEpubPage [data-section]');
    expect(marks.map((m) => m.textContent)).toEqual(
      pages[0].paginas.map((p) => `Seção ${p.pagina}`)
    );

    for (const page of pages[0].paginas) {
      $(`[data-action="section"][data-section="${page.pagina}"]`).click();
      expect(text('[data-page-info]')).toBe(`Conteúdo 1 · seção ${page.pagina}`);
      expect(boxes().map((b) => Number(b.dataset.item))).toEqual(page.itens);
    }
    expect($(`[data-section="${pages[0].paginas.length}"]`).getAttribute('aria-pressed')).toBe(
      'true'
    );
    // A seção da lição de Texto mostra os parágrafos, sem "Entendi" e "Revisar".
    action('goto', notebook.sessoes[2].id).click();
    expect($$('.manage-items__list li').map((li) => li.textContent.trim())).toEqual([
      'First line.',
      'Second line.',
    ]);
    expect($('[data-level]')).toBeNull();
  });

  test('a seção sem itens da lição (tradução) não tem ações de item', async () => {
    mount();
    const notebook = appendLessonFromMaterial(
      createNotebookFromMaterial(
        {
          tipo: TYPES.WORDS,
          titulo: 'Traduzidas',
          idioma: 'en-US',
          itens: ['cat'],
          traducao: ['gato'],
        },
        { titulo: 'Caderno', hoje: DAY1 }
      ),
      { tipo: TYPES.WORDS, titulo: 'Outra', idioma: 'en-US', itens: ['dog'] },
      { hoje: DAY2 }
    );
    await openNotebook(notebook);
    action('goto', notebook.sessoes[0].id).click();
    const last = $$('[data-action="section"]').at(-1);
    last.click();
    expect(text('#managePagePanel')).toContain(T.semItens);
  });

  test('a marca das seções sai no idioma da interface', async () => {
    settings.set('idiomaInterface', 'en-US');
    mount();
    const notebook = await openNotebook();
    expect(build).toHaveBeenCalledWith(notebook, { hoje: TODAY, idiomaInterface: 'en-US' });
    action('goto', notebook.sessoes[0].id).click();
    expect($('#manageEpubPage [data-section="1"]').textContent).toBe('Section 1');
  });

  test('a seleção de texto do capítulo é lida pela tela', async () => {
    mount();
    expect(screen.selectedText()).toBe('');
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[1].id).click();
    const range = document.createRange();
    range.selectNodeContents($('#manageEpubPage [data-item="1"] .item'));
    document.getSelection().removeAllRanges();
    document.getSelection().addRange(range);
    expect(screen.selectedText()).toBe('Bye now.');
    document.getSelection().removeAllRanges();
  });

  test('falha na prévia: o aviso aparece, e as alterações e o JSON continuam', async () => {
    mount({ buildEpubPreview: vi.fn().mockRejectedValue(new Error('falhou')) });
    const notebook = makeNotebook();
    await upload(jsonFile(notebook));
    await vi.waitFor(() => expect(status()).toBe(T.falhou));
    expect(mocks.toast.erro).toHaveBeenCalledWith(T.falhou);
    expect($('#manageNav').children).toHaveLength(0);
    action('goto', notebook.sessoes[0].id).click();
    expect(mocks.toast.aviso).toHaveBeenCalledWith(T.desatualizada);
    action('down', notebook.sessoes[0].id).click();
    expect(changes()).toEqual(['Conteúdo 1 movido para a posição 2']);
  });

  test('a prévia depois de uma alteração volta ao mesmo capítulo e à mesma seção', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[0].id).click();
    click('[data-action="section"][data-section="2"]');
    action('down', notebook.sessoes[2].id).click();
    expect(changes()).toHaveLength(0);
    action('up', notebook.sessoes[2].id).click();
    expect($('[data-stale-preview]')).not.toBeNull();
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    await screen.updatePreview();
    expect(chapterFile()).toBe('sessao-1.xhtml');
    expect(text('[data-page-info]')).toBe('Conteúdo 1 · seção 2');
    expect(scroll).toHaveBeenCalled();
    delete Element.prototype.scrollIntoView;

    // A última lição saiu: a prévia volta para a capa.
    change($('#manageChapter'), 'sessao-3.xhtml');
    action('remove-lesson', screen.notebook.sessoes[2].id).click();
    await vi.waitFor(() => expect(changes()).toHaveLength(2));
    await screen.updatePreview();
    expect(chapterFile()).toBe('capa.xhtml');
  });

  test('sair da tela no meio da prévia descarta o resultado', async () => {
    let release;
    mount({
      buildEpubPreview: vi.fn(
        (notebook, options) =>
          new Promise((resolve) => {
            release = () => resolve(preview(notebook, options));
          })
      ),
    });
    await upload(jsonFile(makeNotebook()));
    screen.unmount();
    release();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect($('#manageChapter')).toBeNull();
    expect(screen.viewer).toBeNull();
  });
});

describe('ações', () => {
  test('apagar seção: mostra os itens antes, pede confirmação e pode ser desfeito', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[0].id).click();
    const onSection = boxes().map((box) => box.closest('label').textContent.trim());
    expect(onSection.length).toBeGreaterThan(5);
    expect(onSection.length).toBeLessThan(WORDS.length);

    mocks.confirmDialog.mockResolvedValueOnce(false);
    click('[data-action="remove-page"]');
    await vi.waitFor(() => expect(mocks.confirmDialog).toHaveBeenCalledOnce());
    const { titulo, details } = mocks.confirmDialog.mock.calls[0][0];
    expect(titulo).toBe(T.apagarPaginaTitulo);
    const list = document.createElement('div');
    list.innerHTML = String(details);
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(onSection);
    expect(changes()).toEqual([]);

    click('[data-action="remove-page"]');
    await vi.waitFor(() => expect(changes()).toEqual(['Conteúdo 1: seção 1 apagada']));
    expect(screen.notebook.sessoes[0].conteudo.itens).toEqual(WORDS.slice(onSection.length));
    expect($('[data-stale-preview]')).not.toBeNull();
    await screen.removePage();
    screen.setLevel('forte');
    expect(changes()).toHaveLength(1);

    click('[data-action="undo"]');
    expect(changes()).toEqual([]);
    expect(screen.session.history.current).toBe(screen.session.origin);
    expect(mocks.toast.info).toHaveBeenCalledWith(T.desfeita);
  });

  test('"Entendi" e "Revisar" em um item e em lote; sem seleção, o aviso', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('goto', notebook.sessoes[1].id).click();
    $('[data-level="forte"]').click();
    expect(mocks.toast.aviso).toHaveBeenCalledWith(T.escolhaItem);

    change(boxes()[1], true);
    $('[data-level="fraca"]').click();
    expect(changes()).toEqual(['Conteúdo 2: 1 item marcado como "Revisar"']);
    await screen.updatePreview();
    // O item "Revisar" aparece destacado no capítulo da prévia nova.
    expect($('#manageEpubPage [data-item="1"]').className).toBe('revisar');
    click('[data-action="select-all"]');
    $('[data-level="forte"]').click();
    expect(changes().at(-1)).toBe('Conteúdo 2: 2 itens marcados como "Entendi"');
    expect(screen.notebook.sessoes[1].conteudo.progresso.map((p) => p.nivel)).toEqual([
      'forte',
      'forte',
    ]);
    // Ficar na mesma seção mantém a seleção; trocar de seção ou de capítulo a limpa.
    await screen.updatePreview();
    action('goto', notebook.sessoes[0].id).click();
    change(boxes()[0], true);
    screen.showSection(1);
    screen.showChapter('sessao-1.xhtml', 1);
    expect(screen.selected.size).toBe(1);
    screen.showSection(2);
    expect(screen.selected.size).toBe(0);
    change(boxes()[0], true);
    screen.showChapter('sessao-2.xhtml');
    expect(screen.selected.size).toBe(0);
    $('[data-level="forte"]').click();
    expect(mocks.toast.aviso).toHaveBeenCalledTimes(2);
    expect(changes()).toHaveLength(2);
  });

  test('mover, apagar lição, data, "Estudar este conteúdo" e modo de revisão', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    const [a, b, c] = notebook.sessoes.map((l) => l.id);
    action('down', a).click();
    action('remove-lesson', c).click();
    await vi.waitFor(() => expect(changes()).toHaveLength(2));
    change($(`[data-review-date="${b}"]`), '2027-01-20');
    change($(`[data-study="${b}"]`), false);
    change($('#manageReviewMode'), 'intervalo');
    expect(changes()).toEqual([
      'Conteúdo 1 movido para a posição 2',
      'Conteúdo 3 apagado',
      'Conteúdo 1: revisão em 2027-01-20',
      'Conteúdo 1 fora do estudo',
      'Modo de revisão: A cada 7 dias',
    ]);
    action('remove-lesson', a).click();
    await vi.waitFor(() => expect(changes()).toHaveLength(6));
    action('remove-lesson', b).click();
    await vi.waitFor(() =>
      expect(mocks.toast.erro).toHaveBeenCalledWith(MANAGE_MESSAGES.ultimaLicao)
    );
  });
});

describe('saída', () => {
  test('aviso ao sair só com alterações não baixadas', async () => {
    mount({ previewDelay: 60_000 });
    expect(screen.canLeave()).toBe(true);
    const notebook = await openNotebook();
    expect(screen.canLeave()).toBe(true);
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

  test('download: a versão soma 1 uma vez; o JSON tira a pendência; o EPUB leve não', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = await openNotebook();
    action('down', notebook.sessoes[0].id).click();
    $('[data-download="epub"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0].name).toMatch(/\.epub$/);
    expect($('[data-pending]').dataset.pending).toBe('sim');
    // O EPUB baixado sai sem as marcas do visualizador.
    const files = fflate.unzipSync(new Uint8Array(await downloads[0].blob.arrayBuffer()));
    const chapter = new TextDecoder().decode(files['OEBPS/sessao-1.xhtml']);
    expect(chapter).not.toMatch(/data-(item|paragrafo)/);

    for (const expected of [2, 3]) {
      $('[data-download="json"]').click();
      await vi.waitFor(() => expect(downloads).toHaveLength(expected));
    }
    const versions = await Promise.all(
      downloads.slice(1).map(async (d) => JSON.parse(await d.blob.text()).versaoConteudo)
    );
    expect(versions).toEqual([notebook.versaoConteudo + 1, notebook.versaoConteudo + 1]);
    expect($('[data-pending]').dataset.pending).toBe('nao');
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
    const reopened = await readShnBlob(shn.blob);
    expect(reopened.caderno).toEqual(json);
    expect(reopened.caderno.sessoes.map((l) => l.id)).toEqual([
      notebook.sessoes[1].id,
      notebook.sessoes[0].id,
      notebook.sessoes[2].id,
    ]);
  });
});

describe('paridade com o Gerenciar Caderno (PDF)', () => {
  /** PDF de verdade, aberto pelo pdf.js de verdade; o desenho no canvas é simulado. */
  const pdfJs = () => ({
    ...pdfjsLib,
    getDocument: (options) => {
      const task = pdfjsLib.getDocument(options);
      return {
        promise: task.promise.then((doc) => ({
          numPages: doc.numPages,
          getPage: async () => ({
            getViewport: ({ scale }) => ({ width: 595 * scale, height: 842 * scale }),
            render: () => ({ promise: Promise.resolve(), cancel() {} }),
          }),
          destroy: () => doc.destroy(),
        })),
      };
    },
  });

  async function savedJson(current, notebook) {
    current.root.querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloads.length).toBeGreaterThan(0));
    const saved = JSON.parse(await downloads.at(-1).blob.text());
    expect(saved.id).toBe(notebook.id);
    return saved;
  }

  test('o mesmo Caderno editado pelo PDF e pelo EPUB dá o mesmo JSON', async () => {
    const notebook = makeNotebook();
    const [first, second, third] = notebook.sessoes.map((l) => l.id);

    // Pelo EPUB: apagar a seção 2 do Conteúdo 1, "Revisar" num item do Conteúdo 2, mover o Conteúdo 3.
    mount({ previewDelay: 60_000 });
    await openNotebook(notebook);
    action('goto', first).click();
    click('[data-action="section"][data-section="2"]');
    click('[data-action="remove-page"]');
    await vi.waitFor(() => expect(changes()).toHaveLength(1));
    action('goto', second).click();
    await screen.updatePreview();
    action('goto', second).click();
    change(boxes()[0], true);
    $('[data-level="fraca"]').click();
    action('up', third).click();
    const viaEpub = await savedJson(screen, notebook);

    // Pelo PDF: as mesmas alterações, com a página 2 do Conteúdo 1.
    document.body.innerHTML = '<main id="app"></main>';
    root = document.getElementById('app');
    downloads = [];
    screen = new ManagePdfScreen(
      {},
      {
        readPdf: readFile,
        generatePdf: (n, options) =>
          generateNotebookPdf(n, { ...options, rasterize: null, loadJsPdf: async () => jsPDF }),
        loadPdfJs: async () => pdfJs(),
        previewDelay: 60_000,
        hoje: () => TODAY,
        downloadOptions: {
          loadJsPdf: async () => jsPDF,
          loadZip: async () => fflate,
          baixar: (blob, name) => downloads.push({ blob, name }),
        },
      }
    );
    mountScreen(screen, root);
    await upload(jsonFile(notebook));
    await previewReady();
    action('goto', first).click();
    await vi.waitFor(() => expect(text('[data-page-info]')).toBe('Conteúdo 1 · página 1'));
    click('[data-action="next"]');
    await vi.waitFor(() => expect(text('[data-page-info]')).toBe('Conteúdo 1 · página 2'));
    click('[data-action="remove-page"]');
    await vi.waitFor(() => expect(changes()).toHaveLength(1));
    await screen.updatePreview();
    action('goto', second).click();
    await vi.waitFor(() => expect(text('[data-page-info]')).toBe('Conteúdo 2 · página 1'));
    change(boxes()[0], true);
    $('[data-level="fraca"]').click();
    action('up', third).click();
    const viaPdf = await savedJson(screen, notebook);

    expect(viaEpub).toEqual(viaPdf);
    expect(viaEpub.sessoes[0].conteudo.itens.length).toBeLessThan(WORDS.length);
    expect(viaEpub.sessoes.map((l) => l.id)).toEqual([first, third, second]);
    expect(viaEpub.sessoes[2].conteudo.progresso[0].nivel).toBe('fraca');
  });

  test('buildEpubPreview: o mapa de páginas é o do PDF, e o EPUB leva as marcas', async () => {
    const notebook = makeNotebook();
    const { files, pages } = await preview(notebook, { hoje: TODAY, idiomaInterface: 'pt-BR' });
    const pdf = await generateNotebookPdf(notebook, {
      hoje: TODAY,
      idiomaInterface: 'pt-BR',
      rasterize: null,
      loadJsPdf: async () => jsPDF,
    });
    expect(pages.map((p) => p.paginas)).toEqual(pdf.pages.map((p) => p.paginas));
    expect(files['OEBPS/sessao-1.xhtml']).toContain('data-item="0"');
    expect(notebookEntry).toBeTypeOf('function');
  });
});

describe('nome do arquivo e "Renomear" (E10)', () => {
  test('o EPUB completo aberto junto com o JSON: vale o nome do JSON', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = makeNotebook();
    await upload(
      await epubFile(notebook, 'completo', 'leitura.epub'),
      jsonFile(notebook, 'meu-ingles.json')
    );
    await previewReady();
    $('[data-download="epub"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0].name).toBe('meu-ingles.epub');
  });

  test('o EPUB completo sozinho dá o nome dele; renomeado, caderno_<título> com o título novo', async () => {
    mount({ previewDelay: 60_000 });
    const notebook = makeNotebook();
    await upload(await epubFile(notebook, 'completo', 'leitura.epub'));
    await previewReady();
    $('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0].name).toBe('leitura.json');

    action('edit-notebook').click();
    const dialog = document.querySelector('dialog');
    dialog.querySelector('#notebookEditTitle').value = 'Japonês — Animes';
    dialog.querySelector('[data-edit-notebook-save]').click();
    await vi.waitFor(() => expect(changes()).toEqual(['Caderno renomeado: Japonês — Animes']));
    $('[data-download="shn"]').click();
    await vi.waitFor(() => expect(downloads).toHaveLength(2));
    expect(downloads[1].name).toBe('caderno_japones-animes.shn');
    const reopened = await readShnBlob(downloads[1].blob);
    expect(reopened.caderno.titulo).toBe('Japonês — Animes');
  });
});
