/**
 * Auditoria de tradução: monta as telas reais, aplica o idioma da interface e acusa
 * qualquer texto que continue em alfabeto latino. O russo serve de detector (toda
 * tradução é em cirílico); a paridade de chaves estende o resultado aos demais idiomas.
 * O material do usuário usa o marcador "zzq" e não conta.
 */
import { mountScreen } from './helpers/screens.js';
import { readdirSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  readFile: vi.fn(),
  createEngine: vi.fn(),
  generateMp3: vi.fn(),
}));
vi.mock('../js/pdf/importer.js', async (importOriginal) => ({
  ...(await importOriginal()),
  readFile: mocks.readFile,
}));
vi.mock('../js/audio/export/index.js', () => ({
  createEngine: mocks.createEngine,
  generateMp3: mocks.generateMp3,
}));

const { LANGUAGES, BASE_LANGUAGES, UI_LANGUAGES } = await import('../js/config.js');
const { MenuScreen } = await import('../js/screens/MenuScreen.js');
const { LanguagesScreen } = await import('../js/screens/LanguagesScreen.js');
const { SupportScreen } = await import('../js/screens/SupportScreen.js');
const { ContentEditorScreen } = await import('../js/screens/ContentEditorScreen.js');
const { openAddContent } = await import('../js/screens/content/add.js');
const { clearNotebooks, openCreatedNotebook } = await import('../js/ui/openNotebooks.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { StudyScreen } = await import('../js/screens/StudyScreen.js');
const { TextScreen } = await import('../js/screens/TextScreen.js');
const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { applyUiLanguage, catalogKeys, translate } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { createPackage, createReview } = await import('../js/contracts/package.js');
const { isoDate, addDays } = await import('../js/core/utils.js');
const { openMp3Export } = await import('../js/ui/mp3Dialog.js');
const { confirmDialog } = await import('../js/ui/dialog.js');
const { setNavigator } = await import('../js/core/nav.js');
const { ManagePdfScreen } = await import('../js/screens/ManagePdfScreen.js');
const { ManageEpubScreen } = await import('../js/screens/ManageEpubScreen.js');
const { buildNotebookEpubFiles } = await import('../js/epub/notebook.js');
const { notebookEntry } = await import('../js/pdf/importer.js');
const { createNotebookFromMaterial } = await import('../js/study/notebook-material.js');

// Nomes próprios, siglas, formatos e unidades que ficam iguais em qualquer idioma.
const UNIVERSAL =
  /Aprendendo Palavras|Number 3… window|\b(?:API|txt|json|Markdown|MP3|PDF|EPUB|ZIP|TXT|MD|SRT|VTT|JSON|TSV|Anki|Kokoro|WebGPU|WASM|Workers?|YouGlish|MIT|QR|Pix|Bitcoin|BlueWallet|HiddenSwap|bc1q[a-z0-9]+|Chrome|Edge|Safari|Enter|Esc|Escape|Heart|Bella|Michael|Puck|Emma|George|MB|min|shadowing|Shadowing)\b/g;

let root;
let screen;

function visibleTexts() {
  const texts = [];
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) texts.push(nodes.currentNode.nodeValue);
  for (const element of document.body.querySelectorAll('*')) {
    for (const attribute of ['aria-label', 'placeholder', 'title', 'alt']) {
      texts.push(element.getAttribute(attribute) || '');
    }
  }
  return texts;
}

function withoutTranslation() {
  applyUiLanguage('ru-RU');
  const leftovers = visibleTexts()
    .map((text) => text.replace(/\s+/g, ' ').trim())
    .filter((text) =>
      /\p{Script=Latin}{2,}/u.test(text.replace(/\S*zzq[^\s”"]*/giu, '').replace(UNIVERSAL, ''))
    );
  applyUiLanguage('pt-BR');
  return [...new Set(leftovers)];
}

const $ = (selector) => document.querySelector(selector);
const click = (selector) => $(selector).click();
function fill(selector, value, event = 'input') {
  const field = $(selector);
  field.value = value;
  field.dispatchEvent(new Event(event, { bubbles: true }));
}
function mark(selector) {
  const field = $(selector);
  field.checked = !field.checked;
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
function build(newOne) {
  screen?.unmount?.();
  document.body.innerHTML = '<main id="app"></main>';
  root = $('#app');
  screen = newOne;
  mountScreen(screen, root);
  return screen;
}

beforeEach(() => {
  HTMLElement.prototype.scrollTo ||= () => {};
  localStorage.clear();
  settings._reset();
  _clearOpenMaterials();
  setNavigator(vi.fn());
  mocks.readFile.mockReset();
  document.body.innerHTML = '';
});

afterEach(() => {
  screen?.unmount?.();
  screen = null;
  vi.useRealTimers();
});

const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');

describe('catálogos dos oito idiomas', () => {
  const all = [...new Set(languages.flatMap(catalogKeys))];

  test.each(languages)('%s tem todas as chaves presentes nos outros idiomas', (language) => {
    const present = new Set(catalogKeys(language));
    expect(all.filter((key) => !present.has(key))).toEqual([]);
  });

  test('há um catálogo em js/i18n/ para cada idioma da interface, menos o pt-BR', () => {
    const files = readdirSync('js/i18n')
      .map((name) => name.replace(/\.js$/, ''))
      .sort();
    expect(files).toEqual([...languages].sort());
  });

  // Os idiomas novos (Prompt 38: grego, latim, turco, indonésio, malaio, tailandês e o
  // laosiano como tradução) precisam do nome traduzido em todos os catálogos.
  test.each(languages)('%s traduz o nome de todos os idiomas de estudo', (language) => {
    const names = [...Object.values(LANGUAGES), ...Object.values(BASE_LANGUAGES)].map(
      (i) => i.nome
    );
    const present = new Set(catalogKeys(language));
    expect(names.filter((name) => !present.has(name))).toEqual([]);
  });

  test.each(languages)('%s preserva os marcadores de valores das chaves', (language) => {
    const markers = (text) => (text.match(/\{\w+\}/g) || []).sort();
    const divergent = catalogKeys(language).filter(
      (key) => String(markers(translate(key, language))) !== String(markers(key))
    );
    expect(divergent).toEqual([]);
  });

  test('textos com números e nomes mantêm os valores em todos os idiomas', () => {
    for (const language of languages) {
      expect(translate('Estudar palavras capturadas (3)', language)).toContain('(3)');
      expect(translate('Estudar palavras capturadas (3)', language)).not.toContain('capturadas (');
      expect(translate('"zzq.pdf" não é um JSON válido.', language)).toContain('zzq.pdf');
      expect(translate('Ouvir zzqalpha', language)).toContain('zzqalpha');
    }
    expect(translate('Não foi possível gerar o PDF. Não há conteúdo para exportar.', 'en-US')).toBe(
      'Could not generate the PDF. There is no content to export.'
    );
    expect(translate('🔊 Ouvir 🇺🇸', 'en-US')).toBe('🔊 Listen 🇺🇸');
  });
});

describe('telas sem texto em português depois de trocar o idioma', () => {
  test('menu', () => {
    build(new MenuScreen());
    expect(withoutTranslation()).toEqual([]);
    // O menu do Ler e a faixa do manual (com um guia de teste) também.
    click('[data-content-card="ler"]');
    expect(withoutTranslation()).toEqual([]);
    build(new MenuScreen({ guides: { 'pt-BR': { tela: 'g/', pdf: 'g.pdf', epub: 'g.epub' } } }));
    expect($('[data-manual-strip]')).not.toBeNull();
    expect(withoutTranslation()).toEqual([]);
  });

  test.each(['diario', 'documentacao', 'letra', 'livre'])(
    'editor geral (%s): formulário, prévia e "Adicionar ao caderno"',
    async (type) => {
      build(new ContentEditorScreen(type));
      expect(withoutTranslation()).toEqual([]);
      fill('[data-content-title]', 'zzqtitle');
      fill('[data-content-text]', 'zzqbody');
      expect(withoutTranslation()).toEqual([]);
      // Sem Caderno aberto: o Caderno novo; com um aberto, "Onde entra".
      clearNotebooks();
      openAddContent(screen.content);
      expect(withoutTranslation()).toEqual([]);
      document.querySelectorAll('dialog').forEach((d) => d.remove());
      openCreatedNotebook(
        createWrittenNotebook({
          titulo: 'zzqnotebook',
          idioma: 'en-US',
          tipo: 'misto',
          licao: { tipo: 'anotacao', texto: 'zzqone' },
        })
      );
      openAddContent(screen.content);
      expect(withoutTranslation()).toEqual([]);
      document.querySelectorAll('dialog').forEach((d) => d.remove());
      clearNotebooks();
    }
  );

  test('subpágina Idiomas e página Apoie (E13)', () => {
    build(new LanguagesScreen());
    expect(withoutTranslation()).toEqual([]);
    build(new SupportScreen());
    expect(withoutTranslation()).toEqual([]);
  });

  test.each(['palavras', 'frases'])('estudo de %s: entrada do material', async (type) => {
    vi.useFakeTimers();
    build(new StudyScreen(type));
    expect(withoutTranslation()).toEqual([]);
    for (const value of ['!!!', 'zzqalpha.', 'zzqalpha. zzqbeta.']) {
      fill('#textInput', value);
      await vi.advanceTimersByTimeAsync(200);
      expect(withoutTranslation()).toEqual([]);
    }
  });

  test('flashcards de palavras: configuração, sessão e resultado', () => {
    build(
      new StudyScreen('palavras', {
        itens: ['zzqalpha', 'zzqbeta'],
        contextos: ['zzqcontext zzqalpha', ''],
      })
    );
    expect(withoutTranslation()).toEqual([]);
    click('#btnStart');
    expect(withoutTranslation()).toEqual([]);
    click('#btnPause');
    expect(withoutTranslation()).toEqual([]);
    click('#btnEnd');
    expect(withoutTranslation()).toEqual([]);
    click('#btnList');
    click('[data-favorite]');
    expect(withoutTranslation()).toEqual([]);
  });

  test('quiz de palavras', () => {
    build(
      new StudyScreen('palavras', {
        itens: ['zzqalpha', 'zzqbeta'],
        significados: ['zzqone', 'zzqtwo'],
      })
    );
    mark('#cfgQuiz');
    expect(withoutTranslation()).toEqual([]);
    click('#btnStart');
    expect(withoutTranslation()).toEqual([]);
    click('[data-quiz-option]');
    expect(withoutTranslation()).toEqual([]);
  });

  test('escuta ativa de frases com shadowing e resultado', async () => {
    build(new StudyScreen('frases', { itens: ['zzqalpha.', 'zzqbeta.'] }));
    mark('#cfgActiveListening');
    mark('#cfgShadowing');
    expect(withoutTranslation()).toEqual([]);
    click('#btnStart');
    expect(withoutTranslation()).toEqual([]);
    click('#btnListen');
    await vi.waitFor(() => expect($('#btnReveal').disabled).toBe(false));
    expect(withoutTranslation()).toEqual([]);
    click('#btnReveal');
    expect(withoutTranslation()).toEqual([]);
    click('[data-listening="revisar"]');
    click('#btnEnd');
    expect(withoutTranslation()).toEqual([]);
  });

  test('ditado: comparação da resposta', () => {
    build(new StudyScreen('frases', { itens: ['zzqalpha zzqbeta.'] }));
    mark('#cfgDictation');
    click('#btnStart');
    expect(withoutTranslation()).toEqual([]);
    fill('#dictationAnswer', 'zzqalpha');
    click('#btnCheckDictation');
    expect(withoutTranslation()).toEqual([]);
  });

  test('material reaberto com revisão', () => {
    const material = createPackage({
      tipo: 'frases',
      titulo: 'zzqtitle',
      idioma: 'en-US',
      itens: ['zzqalpha.'],
      revisao: createReview({ intervaloDias: 3 }),
    });
    build(new StudyScreen('frases', { itens: material.itens, material }));
    expect(withoutTranslation()).toEqual([]);
    click('#btnStart');
    click('#btnNext');
    expect(withoutTranslation()).toEqual([]);
  });

  test('leitor de textos: editor, leitura, repetição, lacuna e exportação', () => {
    build(new TextScreen());
    expect(withoutTranslation()).toEqual([]);
    click('#btnGoListen');
    expect(withoutTranslation()).toEqual([]);
    fill('#textContent', 'Zzqalpha zzqbeta. Zzqgamma zzqdelta.');
    fill('#alignedTranslationText', 'zzqone');
    expect(withoutTranslation()).toEqual([]);
    fill('#alignedTranslationText', 'zzqone\nzzqtwo');
    expect(withoutTranslation()).toEqual([]);
    click('#btnGoListen');
    expect(withoutTranslation()).toEqual([]);
    click('#btnMarkPassage');
    click('#btnLoopB');
    expect(withoutTranslation()).toEqual([]);
    click('#btnLoopA');
    expect(withoutTranslation()).toEqual([]);
    click('#btnLoopB');
    expect(withoutTranslation()).toEqual([]);
    click('#btnClearLoop');
    click('#btnLoopSelection');
    $('#btnLoopSelection').disabled = false;
    click('#btnLoopSelection');
    expect(withoutTranslation()).toEqual([]);
    click('#btnClozeSentence');
    click('#clozeCheck');
    expect(withoutTranslation()).toEqual([]);
    fill('#clozeAnswer', 'zzqwrong');
    click('#clozeCheck');
    expect(withoutTranslation()).toEqual([]);
    click('#clozeReveal');
    expect(withoutTranslation()).toEqual([]);
    screen.vocabularySelection = { palavra: 'zzqalpha', contexto: 'Zzqalpha zzqbeta.' };
    screen.captureSelectedWord();
    expect(withoutTranslation()).toEqual([]);
    screen.vocabularySelection = { palavra: 'zzqalpha', contexto: 'Zzqalpha zzqbeta.' };
    screen.captureSelectedWord();
    expect(withoutTranslation()).toEqual([]);
    mark('#leitorShadowing');
    click('#btnRevealText');
    expect(withoutTranslation()).toEqual([]);
  });

  test('revisão de arquivos: lista vazia, materiais, fila de hoje e combinação', async () => {
    build(new ReviewScreen());
    expect(withoutTranslation()).toEqual([]);
    const yesterday = isoDate(addDays(new Date(), -3));
    const list = (title) =>
      createPackage({
        tipo: 'palavras',
        titulo: title,
        idioma: 'en-US',
        itens: ['zzqalpha', 'zzqbeta'],
        contextos: ['zzqcontext', ''],
        significados: ['zzqmeaning', ''],
        notas: ['zzqnote', ''],
        progresso: [{ revisadoEm: yesterday, revisarEm: yesterday, nivel: 'fraca' }, null],
      });
    mocks.readFile
      .mockResolvedValueOnce([{ ...list('zzqfirst'), fileName: 'zzqa.pdf', origin: 'legado' }])
      .mockResolvedValueOnce([
        { ...list('zzqsecond'), fileName: 'zzqb.pdf', origin: 'texto-livre' },
      ])
      .mockResolvedValueOnce([
        {
          ...createPackage({
            tipo: 'texto',
            titulo: 'zzqthird',
            idioma: 'en-US',
            texto: 'zzqalpha zzqbeta.',
            revisao: createReview({ intervaloDias: 1 }),
          }),
          fileName: 'zzqc.pdf',
        },
      ])
      .mockRejectedValueOnce(new Error('"zzqd.json" não é um JSON válido.'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await screen.open(['a', 'b', 'c', 'd'].map((n) => new File([''], `zzq${n}.pdf`)));
    expect(withoutTranslation()).toEqual([]);
    click('[data-combine-pdf]');
    expect(withoutTranslation()).toEqual([]);
  });

  test('cópias diferentes do mesmo Caderno: painel, comparação e resumo (Estabilização 09)', async () => {
    clearNotebooks();
    build(new ReviewScreen());
    const a = createNotebookFromMaterial(
      {
        tipo: 'palavras',
        titulo: 'zzqlesson',
        idioma: 'en-US',
        itens: ['zzqalpha', 'zzqbeta'],
        traducao: ['zzqum', 'zzqdois'],
      },
      { titulo: 'zzqnotebook', criador: 'zzqana', hoje: new Date(2026, 11, 1) }
    );
    a.notas = [
      {
        id: 'n1',
        titulo: 'zzqnote',
        markdown: 'zzqtext [zzqlink](#licao:' + a.sessoes[0].id + ')',
        dataCriacao: '2026-12-01',
        dataEdicao: '2026-12-01',
        edicoes: 0,
      },
    ];
    const b = structuredClone(a);
    b.titulo = 'zzqother';
    delete b.criador;
    b.imagemCapa = undefined;
    b.notasAtivas = false;
    b.revisao = { modo: 'intervalo', dias: 7 };
    b.sessoes[0].titulo = 'zzqchanged';
    b.sessoes[0].etiquetas = ['zzqtag'];
    b.sessoes[0].estudar = false;
    b.sessoes[0].conteudo.itens = ['zzqalpha', 'zzqgamma'];
    b.sessoes[0].conteudo.traducao = ['zzqum', 'zzqtres'];
    b.sessoes[0].conteudo.progresso = [
      { revisadoEm: '2026-12-02', revisarEm: '2026-12-05', nivel: 'forte' },
      null,
    ];
    b.notas[0].markdown = 'zzqchanged';
    b.notas.push({ ...b.notas[0], id: 'n2', titulo: 'zzqonly' });
    mocks.readFile
      .mockResolvedValueOnce([notebookEntry(a, 'zzqa.json')])
      .mockResolvedValueOnce([notebookEntry(b, 'zzqb.json')]);
    await screen.open([new File([''], 'zzqa.json')]);
    await screen.open([new File([''], 'zzqb.json')]);
    expect($('[data-conflict-panel]')).not.toBeNull();
    expect(withoutTranslation()).toEqual([]);
    click('[data-conflict-compare]');
    expect($('[data-conflict-dialog]')).not.toBeNull();
    expect(withoutTranslation()).toEqual([]);
    mark('[data-conflict-both]');
    expect(withoutTranslation()).toEqual([]);
    click('[data-conflict-next]');
    expect($('[data-conflict-summary]')).not.toBeNull();
    expect(withoutTranslation()).toEqual([]);
    click('[data-close]');
    clearNotebooks();
  });

  test.each(['cadernos-pdf', 'cadernos-epub'])(
    'revisão de arquivos aberta pelo menu: %s',
    (area) => {
      location.hash = `#/revisar?area=${area}`;
      build(new ReviewScreen());
      location.hash = '';
      expect(withoutTranslation()).toEqual([]);
    }
  );

  test('Gerenciar Caderno (PDF): envio, prévia, página, lições e alterações', async () => {
    const notebook = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'zzqlesson', idioma: 'en-US', itens: ['zzqalpha', 'zzqbeta'] },
      { titulo: 'zzqnotebook', hoje: new Date(2026, 11, 1) }
    );
    const pages = [
      {
        id: notebook.sessoes[0].id,
        number: 1,
        inicio: 2,
        fim: 2,
        paginas: [{ pagina: 1, secao: 'itens', itens: [0, 1] }],
      },
    ];
    const page = {
      getViewport: () => ({ width: 1, height: 1 }),
      render: () => ({ promise: Promise.resolve(), cancel() {} }),
    };
    const lib = {
      getDocument: () => ({
        promise: Promise.resolve({
          numPages: 2,
          getPage: async () => page,
          destroy: async () => {},
        }),
      }),
    };
    build(
      new ManagePdfScreen(
        {},
        {
          readPdf: async () => [notebookEntry(notebook, 'zzq.json')],
          generatePdf: async () => ({ bytes: new Uint8Array(), pages }),
          loadPdfJs: async () => lib,
          previewDelay: 60_000,
        }
      )
    );
    const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(withoutTranslation()).toEqual([]);
    await screen.open([new File([''], 'zzq.epub')]);
    expect(withoutTranslation()).toEqual([]);
    await screen.open([new File(['{}'], 'zzq.json')]);
    await vi.waitFor(() => expect($('#managePageNumber')).not.toBeNull());
    expect(withoutTranslation()).toEqual([]);
    click('[data-action="next"]');
    await vi.waitFor(() => expect($('[data-item]')).not.toBeNull());
    expect(withoutTranslation()).toEqual([]);
    click('[data-action="select-all"]');
    click('[data-level="forte"]');
    fill('#manageReviewMode', 'intervalo', 'change');
    fill(`[data-study="${notebook.sessoes[0].id}"]`, '', 'change');
    expect(withoutTranslation()).toEqual([]);
    click('[data-action="preview"]');
    await vi.waitFor(() => expect($('[data-item]')).not.toBeNull());
    click('[data-level="fraca"]');
    expect(withoutTranslation()).toEqual([]);
    click('[data-action="undo"]');
    expect(withoutTranslation()).toEqual([]);
    context.mockRestore();
  });

  test('Gerenciar Caderno (EPUB): envio, capítulos, seções, lições e alterações', async () => {
    const notebook = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'zzqlesson', idioma: 'en-US', itens: ['zzqalpha', 'zzqbeta'] },
      { titulo: 'zzqnotebook', hoje: new Date(2026, 11, 1) }
    );
    const pages = [
      {
        id: notebook.sessoes[0].id,
        numero: 1,
        paginas: [
          { pagina: 1, secao: 'itens', itens: [0] },
          { pagina: 2, secao: 'itens', itens: [1] },
        ],
      },
    ];
    // O capítulo, os títulos dos capítulos e o estilo vêm do EPUB gerado no idioma da
    // interface do momento da prévia (como as páginas do PDF): ficam fora da conferência.
    const outsideViewer = () => {
      const parts = ['#manageEpubPage', '#manageChapter', '#manageEpubStyle']
        .map((selector) => $(selector))
        .filter(Boolean)
        .map((element) => [element, [...element.childNodes]]);
      parts.forEach(([element]) => element.replaceChildren());
      const result = withoutTranslation();
      parts.forEach(([element, nodes]) => element.replaceChildren(...nodes));
      return result;
    };
    build(
      new ManageEpubScreen(
        {},
        {
          readPdf: async () => [notebookEntry(notebook, 'zzq.json')],
          buildEpubPreview: async (current, options) => ({
            files: buildNotebookEpubFiles(current, { ...options, marcarItens: true }).arquivos,
            pages,
          }),
          previewDelay: 60_000,
        }
      )
    );
    expect(outsideViewer()).toEqual([]);
    await screen.open([new File([''], 'zzq.pdf')]);
    expect(outsideViewer()).toEqual([]);
    await screen.open([new File(['{}'], 'zzq.json')]);
    await vi.waitFor(() => expect($('#manageChapter')).not.toBeNull());
    expect(outsideViewer()).toEqual([]);
    fill('#manageChapter', 'sessao-1.xhtml', 'change');
    await vi.waitFor(() => expect($('input[data-item]')).not.toBeNull());
    expect(outsideViewer()).toEqual([]);
    click('[data-action="section"][data-section="2"]');
    click('[data-action="select-all"]');
    click('[data-level="forte"]');
    expect(outsideViewer()).toEqual([]);
    fill('#manageChapter', 'capa.xhtml', 'change');
    expect(outsideViewer()).toEqual([]);
    click('[data-action="undo"]');
    expect(outsideViewer()).toEqual([]);
  });

  test.each([
    ['palavras', { tipo: 'palavras', idioma: 'fr-FR', itens: ['zzqalpha'] }],
    ['diálogo', { tipo: 'texto', idioma: 'en-US', texto: 'Zzqa: zzqalpha.\nZzqb: zzqbeta.' }],
  ])('diálogo de MP3: %s', (_, content) => {
    openMp3Export({ titulo: 'zzqtitle', ...content });
    expect(withoutTranslation()).toEqual([]);
  });

  test.each([
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.',
    '3 arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.',
    'Gerar um único PDF com 4 palavras de 2 arquivos?',
    'Gerar um único PDF com 4 frases de 2 arquivos?',
    '2 palavras encontrada(s), sem repetições.',
    '1 frase encontrada(s), sem repetições.',
    '≈ 2 min para 4 palavras',
    'Frase 1 de 2',
    '📋 Ocultar palavras',
    '📋 Ocultar frases',
    '12 palavras · 3 frases · ≈ 2 min de leitura',
    '3 traduções alinhadas ao texto.',
    'Informe exatamente 3 linhas não vazias, uma por frase do texto.',
    '2 frase(s) marcada(s) para destacar no PDF.',
    'Início A marcado na frase 2.',
    'Nenhuma frase encontrada no texto.',
    'Nenhuma palavra encontrada no texto.',
    'Nenhuma voz de zzq instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.',
    '4 voz(es) disponível(is). ★ indica vozes mais naturais.',
    '4 voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.',
    'Em 7 dias',
    'Em 7 dias (recomendado)',
    'Revisar em 7 dias',
    'Revisão atrasada há 7 dias',
    'Repetir cada frase',
    'Repetir cada palavra',
    '2,5 s (tempo para repetir)',
    'Preparando a voz…',
    'Preparando a voz… 40%',
    'Gerando trecho 2 de 9…',
    'Motor selecionado: WASM. A síntese, preparação e codificação ocorrem em Workers.',
    'Modelo pronto; gerando o áudio…',
    'Montando o arquivo MP3…',
    '✕ Cancelar',
    'Gerando o PDF e preparando a voz…',
    'Traduzindo para o PDF e preparando a voz…',
    'Desempenho desta geração (medido apenas nesta página)',
    'Modelo frio: 4.0 s · síntese 2.0 s · preparação 0.5 s · codificação 0.7 s · total 7.2 s.',
    'Modelo quente: 0.0 s · síntese 2.0 s · preparação 0.5 s · codificação 0.7 s · total 3.2 s.',
    'Arquivos abertos (3)',
    '3 arquivos abertos.',
    'Revisar fracas (2)',
    'Revisar vencidas (2)',
    'Nenhuma palavra encontrada.',
    'Nenhuma frase encontrada.',
    'Pausa entre frases (segundos)',
    'Pausa entre palavras (segundos)',
    'Falar cada palavra automaticamente',
    'Falar cada frase automaticamente',
    'Todas (3)',
    'Para revisar (1)',
    'Entendi (1)',
    'Estudadas (3)',
  ])('mensagem montada em tempo de execução: %s', (message) => {
    const notice = document.createElement('p');
    notice.textContent = message;
    document.body.append(notice);
    expect(withoutTranslation()).toEqual([]);
  });

  test('o conteúdo do usuário não é traduzido, mesmo quando coincide com um rótulo', () => {
    build(
      new StudyScreen('palavras', {
        itens: ['zzqalpha', 'zzqbeta'],
        significados: ['Cancelar', 'Salvar'],
      })
    );
    mark('#cfgQuiz');
    click('#btnStart');
    applyUiLanguage('en-US');
    const options = [...document.querySelectorAll('[data-quiz-option]')].map((o) =>
      o.textContent.trim()
    );
    applyUiLanguage('pt-BR');
    expect(options.sort()).toEqual(['Cancelar', 'Salvar']);
  });

  test('a instrução do cartão acompanha a troca de idioma durante a sessão', () => {
    build(new StudyScreen('frases', { itens: ['zzqalpha.'] }));
    mark('#cfgActiveListening');
    click('#btnStart');
    applyUiLanguage('en-US');
    const inEnglish = $('#flashcardText').textContent;
    applyUiLanguage('pt-BR');
    expect(inEnglish).toBe(translate('Ouça a frase e tente compreendê-la.', 'en-US'));
    expect($('#flashcardText').textContent).toBe('Ouça a frase e tente compreendê-la.');
  });

  test('diálogo de confirmação', () => {
    confirmDialog({ titulo: 'Exportar PDF combinado', message: '', confirmDialog: 'Gerar PDF' });
    expect(withoutTranslation()).toEqual([]);
  });
});
