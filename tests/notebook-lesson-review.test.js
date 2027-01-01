/**
 * Revisão do Caderno pelas telas de estudo (Prompt 22): botão "Revisar" em cada lição, fila
 * de atrasadas e de hoje, lição aberta na tela certa com a voz da variante, faixa e ações
 * escondidas, "Concluir revisão" com "Lembrei", "Preciso rever" e a sugestão, saída no meio
 * sem registrar, selo e resumo na volta, versão nova com "JSON de jornada atualizado", PDF e
 * EPUB do JSON novo, aviso ao sair sem baixar e ida e volta pelos arquivos.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

// pdf.js de mentira: devolve as propriedades do PDF, onde fica o JSON do Caderno completo.
// O jsPDF vem do pacote, sem a CDN.
const fakePdf = vi.hoisted(() => ({ keywords: '', fail: false }));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getJsPdf: async () => {
    if (fakePdf.fail) throw new Error('Sem jsPDF.');
    return (await import('jspdf')).jsPDF;
  },
  getPdfJs: async () => ({
    getDocument: () => ({
      promise: Promise.resolve({
        getMetadata: async () => ({ info: { Keywords: fakePdf.keywords } }),
      }),
    }),
  }),
}));

const downloadedFiles = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, name) => downloadedFiles.push({ blob, nome: name }),
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { StudyScreen } = await import('../js/screens/StudyScreen.js');
const { TextScreen } = await import('../js/screens/TextScreen.js');
const { TYPES, UI_LANGUAGES } = await import('../js/config.js');
const { setNavigator } = await import('../js/core/nav.js');
const { createNotebook, appendLesson, recordBrokenCopy } = await import('../js/study/notebook.js');
const { LESSON_REVIEW_TEXTS } = await import('../js/study/lesson-review-flow.js');
const { readNotebookMarker } = await import('../js/study/notebook-copy.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { readUploadedNotebook, uploadState } = await import('../js/services/uploaded-notebook.js');
const { settings } = await import('../js/services/settings.js');
const { applyUiLanguage, translate } = await import('../js/services/i18n.js');
const { toast } = await import('../js/ui/toast.js');
const { finishBack } = await import('../js/ui/backLink.js');
const { fullEpubBytes, fullPdfCopy } = await import('./helpers/notebook-copy.js');

const T = LESSON_REVIEW_TEXTS;
const CREATED = new Date(2026, 11, 1, 9, 0);
const TODAY = new Date(2026, 11, 10, 15, 0);
const TEXT = 'One cat. Two dogs.';

/** Palavras (en-GB) e Frases atrasadas, Texto futuro e uma lição fora do estudo. */
function fixture() {
  let notebook = createNotebook(
    { titulo: 'Inglês de viagem', idioma: 'en-US' },
    {
      titulo: 'Na estação',
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-GB',
        itens: ['ticket', 'train'],
        significados: ['bilhete', 'trem'],
      },
    },
    { hoje: CREATED }
  );
  notebook = appendLesson(
    notebook,
    {
      titulo: 'Bom dia',
      conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.', 'Hi.'] },
    },
    { hoje: CREATED }
  );
  notebook = appendLesson(
    notebook,
    { titulo: 'Bichos', conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', texto: TEXT } },
    { hoje: TODAY }
  );
  notebook = appendLesson(
    notebook,
    { titulo: 'Fora', conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['dog'] } },
    { hoje: CREATED }
  );
  notebook.sessoes[3].estudar = false;
  return notebook;
}

const jsonFile = (data, name = 'caderno.json') =>
  new File([JSON.stringify(data)], name, { type: 'application/json' });

let root;
let navigate;

function chooseFiles(selector, files) {
  const input = root.querySelector(selector);
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

const text = (element = root) => element.textContent.replace(/\s+/g, ' ').trim();
const lastDialog = () => [...document.querySelectorAll('dialog')].at(-1);
function answer(value) {
  const dialog = lastDialog();
  dialog.returnValue = value;
  dialog.dispatchEvent(new Event('close'));
}
const lessonButton = (n) =>
  root.querySelectorAll('[data-lesson]')[n - 1].querySelector('[data-review-lesson]');

function mountReview() {
  root.replaceChildren();
  return mountScreen(new ReviewScreen(), root);
}

/** Abre o Caderno na tela Revisar. */
async function openNotebook(file = jsonFile(fixture()), area = '#filesInput') {
  const screen = mountReview();
  chooseFiles(area, [file]);
  await vi.waitFor(() => expect(root.querySelector('[data-notebook-download]')).not.toBeNull());
  return screen;
}

/** Clica em "Revisar" de uma lição e devolve a rota e os parâmetros da tela de estudo. */
function startReview(n) {
  lessonButton(n).click();
  const [route, params] = navigate.mock.calls.at(-1);
  return { route, params };
}

/** Monta a tela de estudo da rota com os parâmetros, como o roteador. */
function mountStudy({ route, params }) {
  root.replaceChildren();
  const screen =
    route === 'texto'
      ? new TextScreen(params)
      : new StudyScreen(route === 'frases' ? TYPES.SENTENCES : TYPES.WORDS, params);
  return mountScreen(screen, root);
}

/** Estuda os itens com marcações e vai para o resultado. */
function studyWithMarks(screen, marks) {
  root.querySelector('#btnStart').click();
  marks.forEach((mark, i) => screen.marcacoesEscuta.set(i, mark));
  screen.endSession();
}

/** "Concluir revisão" com a resposta e volta para a tela Revisar. */
async function finish(value) {
  root.querySelector('[data-finish-review]').click();
  await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
  answer(value);
  await vi.waitFor(() => expect(navigate.mock.calls.at(-1)?.[0]).toBe('revisar'));
  mountReview();
}

async function downloadJson() {
  const before = downloadedFiles.length;
  root.querySelector('[data-notebook-download] [data-download="json"]').click();
  await vi.waitFor(() => expect(downloadedFiles.length).toBe(before + 1));
  return JSON.parse(await downloadedFiles.at(-1).blob.text());
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
  _clearOpenMaterials();
  settings._reset();
  settings.set('audioAutomatico', false);
  settings.set('embaralhar', false);
  downloadedFiles.length = 0;
  fakePdf.keywords = '';
  fakePdf.fail = false;
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
  navigate = vi.fn();
  setNavigator(navigate);
  root = document.createElement('div');
  document.body.append(root);
});

afterEach(() => {
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  root.remove();
  applyUiLanguage('pt-BR');
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('entrada no card "Cadernos abertos"', () => {
  test('"Revisar" em cada lição da revisão, as futuras incluídas, e a fila', async () => {
    await openNotebook();
    expect([1, 2, 3].map((n) => Boolean(lessonButton(n)))).toEqual([true, true, true]);
    expect(lessonButton(4)).toBeNull();
    expect(lessonButton(1).getAttribute('aria-label')).toBe('Revisar · Conteúdo 1');
    // "Revisar" fica ao lado do "Editar".
    expect(lessonButton(1).previousElementSibling.dataset.editLesson).toBeDefined();
    const queue = root.querySelector('[data-review-queue]');
    expect(text(queue)).toBe(`${T.fila} (2)`);
  });

  test('Caderno de recordação: sem "Revisar" e sem fila', async () => {
    await openNotebook(jsonFile({ ...fixture(), revisao: { modo: 'nenhum' } }));
    expect(root.querySelector('[data-review-lesson]')).toBeNull();
    expect(root.querySelector('[data-review-queue]')).toBeNull();
  });

  test('a fila começa pela primeira lição atrasada, na ordem do Caderno', async () => {
    const notebook = fixture();
    await openNotebook(jsonFile(notebook));
    root.querySelector('[data-review-queue]').click();
    const [route, params] = navigate.mock.calls.at(-1);
    expect(route).toBe('palavras');
    expect(params.lessonReview.lessonId).toBe(notebook.sessoes[0].id);
  });

  test('cada modo abre na tela certa, com a variante da lição', async () => {
    await openNotebook();
    const words = startReview(1);
    expect(words.route).toBe('palavras');
    expect(words.params.idioma).toBe('en-GB');
    expect(startReview(2).route).toBe('frases');
    const future = startReview(3);
    expect(future.route).toBe('texto');
    expect(future.params.material.texto).toBe(TEXT);
  });
});

describe('estudar a lição', () => {
  test('a tela Estudo mostra a faixa e usa a voz da variante, sem trocar o idioma', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(1));
    const banner = root.querySelector('[data-lesson-review]');
    expect(text(banner)).toContain('Revisando o Conteúdo 1 do Caderno Inglês de viagem');
    expect(banner.querySelector('[data-finish-review]').textContent.trim()).toBe(T.concluir);
    expect(screen.config.idioma).toBe('en-GB');
    expect(root.querySelector('select#cfgLanguage')).toBeNull();
  });

  test('o resultado esconde exportações, Caderno, "Novo estudo", favoritos e notas', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(1));
    studyWithMarks(screen, []);
    for (const selector of [
      '#btnExport',
      '#btnExportEpub',
      '#btnKit',
      '#btnExportMp3',
      '#btnExportTsv',
      '#btnSaveProgress',
      '#btnCreateNotebook',
      '#btnAppendNotebook',
      '#btnNew',
      '[data-favorite]',
      '[data-meaning]',
      '#studyChangesNotice',
    ]) {
      expect(root.querySelector(selector), selector).toBeNull();
    }
    expect(root.querySelector('[data-review-notice]')).not.toBeNull();
    expect(root.querySelector('#btnAgain')).not.toBeNull();
    expect(root.querySelector('[data-lesson-review]')).not.toBeNull();
  });

  test('a tela Texto esconde a edição, as exportações e os flashcards', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(3));
    expect(root.querySelector('[data-lesson-review]')).not.toBeNull();
    for (const selector of [
      '#tabEdit',
      '#btnExportText',
      '#btnSaveProgress',
      '#btnCreateNotebook',
      '#btnStudyWords',
      'select#readerLanguage',
    ]) {
      expect(root.querySelector(selector), selector).toBeNull();
    }
    expect(root.querySelector('.vocabulary-capture').hidden).toBe(true);
    expect(screen.idioma).toBe('en-US');
    expect(root.querySelector('#btnMarkPassage')).not.toBeNull();
  });

  test('o estudo avulso continua com tudo', () => {
    root.replaceChildren();
    mountScreen(new StudyScreen(TYPES.WORDS, { itens: ['a', 'b'] }), root);
    expect(root.querySelector('[data-lesson-review]')).toBeNull();
    expect(root.querySelector('select#cfgLanguage')).not.toBeNull();
    root.replaceChildren();
    mountScreen(new TextScreen({ lessonReview: { number: 1 } }), root);
    expect(root.querySelector('#tabEdit')).not.toBeNull();
    expect(root.querySelector('[data-lesson-review]')).toBeNull();
  });
});

describe('concluir a revisão', () => {
  test('a sugestão vem destacada; "Continuar estudando" volta sem registrar', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(1));
    studyWithMarks(screen, ['entendi', 'entendi']);
    root.querySelector('[data-finish-review]').click();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    const dialog = lastDialog();
    expect(text(dialog)).toContain(T.pergunta);
    expect(text(dialog.querySelector('[data-review-suggestion]'))).toContain('Lembrei');
    expect(dialog.querySelector('button[value="lembrei"]').className).toContain('btn--primary');
    expect(dialog.querySelector('button[value="rever"]').className).toContain('btn--secondary');
    answer('continuar');
    await Promise.resolve();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(root.querySelector('[data-lesson-review]')).not.toBeNull();
  });

  test('sem item marcado, não há sugestão; "Preciso rever" fica em destaque se for a sugerida', async () => {
    await openNotebook();
    let screen = mountStudy(startReview(1));
    studyWithMarks(screen, []);
    root.querySelector('[data-finish-review]').click();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    expect(text(lastDialog())).toContain(T.semSugestao);
    answer('');
    mountReview();
    screen = mountStudy(startReview(1));
    studyWithMarks(screen, ['revisar', 'revisar']);
    root.querySelector('[data-finish-review]').click();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    expect(lastDialog().querySelector('button[value="rever"]').className).toContain('btn--primary');
    answer('');
  });

  test('"Lembrei" grava as marcações e volta com o selo, o resumo e a próxima lição', async () => {
    const notebook = fixture();
    await openNotebook(jsonFile(notebook));
    const screen = mountStudy(startReview(1));
    studyWithMarks(screen, ['entendi', 'revisar']);
    await finish('lembrei');
    expect(toast.sucesso).toHaveBeenCalledWith(T.registrada);

    expect(root.querySelector('[data-reviewed-badge]').textContent.trim()).toBe(T.selo);
    const summary = root.querySelector('[data-review-summary]');
    expect(text(summary)).toContain('Conteúdos revisados: 1');
    expect(text(summary)).toContain('Lembrei: 1');
    expect(text(summary)).toContain('Preciso rever: 0');
    expect(text(summary)).toContain('Conteúdos pendentes: 1');
    expect(text(summary)).toContain('Conteúdo 1 · Na estação · Lembrei');
    expect(text(summary)).toContain('Sequência atual: 1 dia');
    expect(text(summary)).toContain('Dia de estudo adicionado, mas revisões em atraso');
    expect(root.querySelector('[data-notebook-download]').open).toBe(true);
    const next = root.querySelector('[data-review-next]');
    expect(text(next)).toBe(`${T.proximaLicao} · Conteúdo 2`);
    next.click();
    expect(navigate.mock.calls.at(-1)[1].lessonReview.number).toBe(2);

    const saved = await downloadJson();
    expect(saved.sessoes[0].dataRevisao).toBe('2026-12-13');
    expect(saved.sessoes[0].etapaRevisao).toBe(1);
    expect(saved.sessoes[0].conteudo.progresso.map((p) => p.nivel)).toEqual(['forte', 'fraca']);
    expect(saved.sessoes[0].conteudo.significados).toEqual(['bilhete', 'trem']);
    expect(saved.sessoes.slice(1)).toEqual(notebook.sessoes.slice(1));
    expect(saved.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(saved.diasEstudo).toContain('2026-12-10');
  });

  test('várias lições e uma versão nova só, com "JSON de jornada atualizado"', async () => {
    const notebook = fixture();
    await openNotebook(jsonFile(notebook));
    studyWithMarks(mountStudy(startReview(1)), ['entendi']);
    await finish('lembrei');
    root.querySelector('[data-review-next]').click();
    studyWithMarks(mountStudy({ route: 'frases', params: navigate.mock.calls.at(-1)[1] }), []);
    await finish('rever');
    expect(text(root.querySelector('[data-review-summary]'))).toContain('Conteúdos revisados: 2');
    expect(root.querySelector('[data-review-next]')).toBeNull();
    expect(root.querySelector('[data-review-queue]')).toBeNull();

    const first = await downloadJson();
    expect(toast.info).toHaveBeenCalledWith(T.jsonAtualizado);
    expect(first.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(first.sessoes[1].dataRevisao).toBe('2026-12-11');
    const again = await downloadJson();
    expect(again).toEqual(first);
    expect(toast.info.mock.calls.filter(([m]) => m === T.jsonAtualizado)).toHaveLength(1);
    // Baixado o JSON, sai o selo.
    expect(root.querySelector('[data-reviewed-badge]')).toBeNull();
  });

  test('a lição futura pode ser revisada antes da data', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(3));
    root.querySelector('#btnMarkPassage').click();
    expect(screen.marcacoesTexto.size).toBe(1);
    await finish('rever');
    const saved = await downloadJson();
    expect(saved.sessoes[2].conteudo.marcacoesTexto).toEqual([0]);
    expect(saved.sessoes[2].dataRevisao).toBe('2026-12-11');
  });

  test('"Estudar de novo" soma as marcações das duas sessões', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(1));
    studyWithMarks(screen, ['revisar']);
    const first = screen.sessao.itens[0];
    root.querySelector('#btnAgain').click();
    const second = screen.sessao.itens.findIndex((item) => item !== first);
    screen.marcacoesEscuta.set(second, 'entendi');
    screen.endSession();
    await finish('lembrei');
    const saved = await downloadJson();
    expect(saved.sessoes[0].conteudo.progresso.filter(Boolean)).toHaveLength(2);
  });
});

describe('sair no meio', () => {
  test('sair da tela de estudo pede confirmação e não registra nada', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(1));
    expect(screen.canLeave()).toBe(true);
    root.querySelector('#btnStart').click();
    const leaving = screen.canLeave();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    expect(text(lastDialog())).toContain(T.sairTitulo);
    expect(text(lastDialog())).toContain(T.sairMensagem);
    answer('sim');
    expect(await leaving).toBe(true);
    screen.unmount();
    mountReview();
    expect(root.querySelector('[data-reviewed-badge]')).toBeNull();
    expect(root.querySelector('[data-review-summary]')).toBeNull();
  });

  test('a tela Texto também pede confirmação depois de uma marcação', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(3));
    expect(screen.canLeave()).toBe(true);
    root.querySelector('#btnMarkPassage').click();
    const leaving = screen.canLeave();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    expect(text(lastDialog())).toContain(T.sairTitulo);
    answer('nao');
    expect(await leaving).toBe(false);
  });

  test('sair da tela Revisar com o Caderno revisado e não baixado pede confirmação', async () => {
    await openNotebook();
    let screen = mountReview();
    expect(screen.canLeave()).toBe(true);
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);

    studyWithMarks(mountStudy(startReview(1)), []);
    await finish('lembrei');
    screen = mountReview();
    const unload = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(true);
    const leaving = screen.canLeave();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    expect(text(lastDialog())).toContain(T.sairTelaTitulo);
    answer('nao');
    expect(await leaving).toBe(false);

    await downloadJson();
    expect(screen.canLeave()).toBe(true);
  });

  test('Caderno fechado durante a revisão: o erro aparece e nada muda', async () => {
    await openNotebook();
    const screen = mountStudy(startReview(1));
    studyWithMarks(screen, []);
    _clearOpenMaterials();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    root.querySelector('[data-finish-review]').click();
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    answer('lembrei');
    await vi.waitFor(() =>
      expect(toast.erro).toHaveBeenCalledWith('O Caderno desta revisão não está mais aberto.')
    );
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(screen.pendingChanges).toBe(true);
  });
});

describe('arquivos da versão nova', () => {
  test('PDF e EPUB saem do JSON novo; falha do PDF não impede o EPUB nem o JSON', async () => {
    const notebook = fixture();
    await openNotebook(jsonFile(notebook));
    studyWithMarks(mountStudy(startReview(1)), []);
    await finish('lembrei');
    const panel = () => root.querySelector('[data-notebook-download]');

    fakePdf.fail = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    panel().querySelector('[data-download="pdf"]').click();
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalled());
    expect(downloadedFiles).toHaveLength(0);

    panel().querySelector('[data-download="epub"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const epub = fflate.unzipSync(new Uint8Array(await downloadedFiles[0].blob.arrayBuffer()));
    const marker = readNotebookMarker(new TextDecoder().decode(epub['OEBPS/content.opf']));
    expect(marker.identificacao.versaoConteudo).toBe(notebook.versaoConteudo + 1);

    const saved = await downloadJson();
    expect(saved.versaoConteudo).toBe(notebook.versaoConteudo + 1);

    fakePdf.fail = false;
    panel().querySelector('[data-download="pdf"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(3));
    expect(downloadedFiles[2].nome).toMatch(/\.pdf$/);
    // Todos com o mesmo nome-base.
    const base = (name) => name.replace(/(-leve)?\.\w+$/, '');
    expect(new Set(downloadedFiles.map((f) => base(f.nome))).size).toBe(1);
  });

  test('ida e volta: o .shn reaberto traz o mesmo Caderno do JSON', async () => {
    await openNotebook();
    studyWithMarks(mountStudy(startReview(2)), ['entendi', 'entendi']);
    await finish('lembrei');
    const saved = await downloadJson();
    const panel = root.querySelector('[data-notebook-download]');
    panel.querySelector('[data-download="shn"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));
    const file = new File([await downloadedFiles[1].blob.arrayBuffer()], 'c.shn');
    const { state } = await readUploadedNotebook([file]);
    expect(uploadState(state).openEntry.caderno).toEqual(saved);
    const reopenedJson = await readUploadedNotebook([jsonFile(saved)]);
    expect(uploadState(reopenedJson.state).openEntry.caderno).toEqual(saved);
  });

  test('revisando a partir do PDF completo', async () => {
    const notebook = fixture();
    fakePdf.keywords = (await fullPdfCopy(notebook, TODAY)).marcador;
    await openNotebook(new File(['%PDF'], 'caderno.pdf', { type: 'application/pdf' }));
    studyWithMarks(mountStudy(startReview(1)), []);
    await finish('rever');
    const saved = await downloadJson();
    expect(saved.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(saved.sessoes[0].dataRevisao).toBe('2026-12-11');
  });

  test('revisando a partir do EPUB completo, com a cópia quebrada descontada', async () => {
    const notebook = recordBrokenCopy(fixture(), { hoje: CREATED });
    const bytes = await fullEpubBytes(notebook, { hoje: TODAY });
    await openNotebook(
      new File([bytes], 'caderno.epub', { type: 'application/epub+zip' }),
      '#filesInput'
    );
    studyWithMarks(mountStudy(startReview(1)), []);
    await finish('lembrei');
    const saved = await downloadJson();
    expect(saved.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(saved.avisoCopiaQuebrada).toBeUndefined();
  });

  test('Caderno leve sozinho: pede o JSON, sem "Revisar"', async () => {
    const notebook = fixture();
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync });
    mountReview();
    chooseFiles('#filesInput', [new File([bytes], 'leve.epub', { type: 'application/epub+zip' })]);
    await vi.waitFor(() => expect(root.querySelector('[data-light-notebook]')).not.toBeNull());
    expect(root.querySelector('[data-review-lesson]')).toBeNull();
    expect(root.querySelector('[data-recover-notebook]')).not.toBeNull();
  });
});

describe('textos nos 8 idiomas', () => {
  test('a faixa, o card e a pergunta saem traduzidos', async () => {
    await openNotebook();
    for (const language of Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR')) {
      settings.set('idiomaInterface', language);
      mountReview();
      applyUiLanguage(language);
      expect(text(root.querySelector('[data-review-queue]'))).toBe(
        translate(`${T.fila} (2)`, language)
      );
      expect(translate(`${T.fila} (2)`, language)).not.toBe(`${T.fila} (2)`);
      expect(lessonButton(1).textContent.trim()).toBe(translate('Revisar', language));
    }
  });
});

describe('registro com a data dada', () => {
  test('`finishLessonReview` usa o `hoje` recebido', async () => {
    const { finishLessonReview } = await import('../js/ui/lessonReview.js');
    await openNotebook();
    const { params } = startReview(1);
    const done = finishLessonReview(params.lessonReview, params.lessonReview.content, {
      hoje: new Date(2026, 11, 12, 10),
    });
    await vi.waitFor(() => expect(lastDialog()).toBeTruthy());
    answer('lembrei');
    expect(await done).toBe(true);
    mountReview();
    const saved = await downloadJson();
    expect(saved.sessoes[0].dataRevisao).toBe('2026-12-15');
    expect(saved.ultimaRevisao).toBe('2026-12-12');
  });
});

test('JSON anterior não quita uma edição posterior', async () => {
  await openNotebook();
  studyWithMarks(mountStudy(startReview(1)), []);
  await finish('lembrei');
  mountReview();
  const { openNotebookEntries, recordOpenLessonReview, hasPendingReviewDownload } =
    await import('../js/ui/openNotebooks.js');
  const [entry] = openNotebookEntries();
  root.querySelector('[data-notebook-download] [data-download="json"]').click();
  recordOpenLessonReview(entry.id, entry.caderno.sessoes[1].id, {
    remembered: true,
    content: entry.caderno.sessoes[1].conteudo,
    hoje: TODAY,
  });
  await vi.waitFor(() => expect(downloadedFiles.length).toBe(1));
  await Promise.resolve();
  expect(hasPendingReviewDownload()).toBe(true);
});

test('a pendência continua protegida ao desmontar Revisar', async () => {
  await openNotebook();
  studyWithMarks(mountStudy(startReview(1)), []);
  await finish('lembrei');
  const { unmountScreens } = await import('./helpers/screens.js');
  unmountScreens();
  const unload = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(unload);
  expect(unload.defaultPrevented).toBe(true);
});

describe('volta aos Cadernos abertos (Prompt 6)', () => {
  test('sem concluir, a lista abre e o foco volta ao botão; concluída, o foco não vai a ele', async () => {
    await openNotebook();
    finishBack('revisar', root);
    const review = startReview(1);
    finishBack(review.route, document.createElement('div'));
    mountReview();
    expect(root.querySelector('[data-notebook-lessons]').open).toBe(false);
    finishBack('revisar', root);
    expect(root.querySelector('[data-notebook-lessons]').open).toBe(true);
    expect(document.activeElement).toBe(lessonButton(1));

    const again = startReview(1);
    finishBack(again.route, document.createElement('div'));
    studyWithMarks(mountStudy(again), ['entendi']);
    await finish('lembrei');
    finishBack('revisar', root);
    expect(document.activeElement).not.toBe(lessonButton(1));
  });
});
