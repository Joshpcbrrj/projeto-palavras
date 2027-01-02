/**
 * Tela do editor geral, parte 1b (Prompt 3; Decisões 81a, 83f a 83h e 110): "Salvar avulso" em
 * .shn, JSON, PDF e EPUB, o conteúdo reaberto de um arquivo, o de Idiomas com o corpo só para leitura e
 * "Estudar agora", e o "Abrir conteúdo salvo" e o "Abrir marcador" da tela inicial. Nada é
 * guardado no navegador.
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

// Os baixadores de verdade do PDF e do EPUB têm testes próprios; aqui, só a chamada.
vi.mock('../js/pdf/exporter.js', async (original) => ({
  ...(await original()),
  exportPdf: vi.fn(async (_pkg, { fileName }) => fileName),
}));
vi.mock('../js/epub/exporter.js', async (original) => ({
  ...(await original()),
  exportEpub: vi.fn(async (_pkg, { fileName }) => fileName),
}));

vi.mock('../js/files/compression.js', async (original) => ({
  ...(await original()),
  getFflate: async () => fflate,
}));

const { ContentEditorScreen } = await import('../js/screens/ContentEditorScreen.js');
const { SAVE_DEPS, saveContent } = await import('../js/screens/content/save.js');
const { createPackage } = await import('../js/contracts/package.js');
const { contentPackage, newContent, SAVED_CONTENT_MESSAGES } =
  await import('../js/study/content-editor.js');
const { bindSavedContentButton, readSavedContent, savedContentButtonHtml, progressButtonHtml } =
  await import('../js/ui/homeActions.js');
const { BOOKMARK_HELP, createProgress, serializeProgress } =
  await import('../js/study/progress.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { render } = await import('../js/core/dom.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { UI_LANGUAGES } = await import('../js/config.js');
const { SAVE_STATUS_TEXTS } = await import('../js/study/save-status.js');
const { translate } = await import('../js/services/i18n.js');
const { SHN_MIMETYPE } = await import('../js/contracts/shn.js');
const { contentToShn, notebookToShn, readShn } = await import('../js/files/shn.js');
const { NOTEBOOK_ACCEPT } = await import('../js/study/notebook-file-types.js');

const TODAY = new Date(2026, 11, 18, 10, 5);
let root;
let screen;
const $ = (selector) => root.querySelector(selector);
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
function fill(selector, value) {
  const field = $(selector);
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}
function chooseFile(input, file) {
  Object.defineProperty(input, 'files', { configurable: true, value: file ? [file] : [] });
  input.dispatchEvent(new Event('change'));
}
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const mount = (type, params = {}, deps = {}) => {
  screen = new ContentEditorScreen(type, params, { hoje: () => TODAY, ...deps });
  mountScreen(screen, root);
  return screen;
};
const diaryPackage = () =>
  contentPackage({
    ...newContent('diario', { idioma: 'pt-BR', hoje: TODAY }),
    titulo: 'Meu dia',
    texto: 'Fui à praia.',
  });
const wordsPackage = () =>
  createPackage({
    tipo: 'palavras',
    titulo: 'Viagem',
    idioma: 'en-US',
    itens: ['ticket', 'train'],
    traducao: ['bilhete', 'trem'],
    revisao: null,
  });

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  settings.set('idiomaOrigem', 'pt-BR');
  root = document.createElement('main');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});
afterEach(() => {
  screen?.unmount?.();
  screen = null;
  root.remove();
  vi.restoreAllMocks();
});

describe('linha de estado do salvamento (Estabilização 11)', () => {
  const line = () => $('[data-save-status]');
  const state = () => line().dataset.saveState;
  /** Um download que só termina quando o teste manda. */
  const slowSave = () => {
    let finish;
    let fail;
    const save = vi.fn(
      () =>
        new Promise((resolve, reject) => {
          finish = resolve;
          fail = reject;
        })
    );
    return { save, finish: (name) => finish(name), fail: (error) => fail(error) };
  };

  test('abre sem alterações, com ícone e texto, num role="status"', () => {
    mount('diario');
    expect(line().getAttribute('role')).toBe('status');
    expect(state()).toBe('clean');
    expect(text(line())).toBe(`○ ${SAVE_STATUS_TEXTS.limpo}`);
    expect(line().querySelector('[aria-hidden="true"]').textContent).toBe('○');
  });

  test('escrever: pendente; gerando: preparando; no fim: o arquivo gerado, sem afirmar gravação', async () => {
    const slow = slowSave();
    mount('diario', {}, { save: slow.save });
    fill('[data-content-text]', 'Fui à praia.');
    expect(state()).toBe('pending');
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.pendenteEditor);
    $('[data-content-save="epub"]').click();
    expect(state()).toBe('preparing');
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.preparando);
    slow.finish('conteudo_meu-dia.epub');
    await flush();
    expect(state()).toBe('generated');
    expect(text(line())).toContain('Arquivo gerado: conteudo_meu-dia.epub.');
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.conferir);
    expect(text(line())).not.toMatch(/salvo|baixado/);
  });

  test('editar durante a geração: aviso único e, no fim, de novo pendente', async () => {
    const slow = slowSave();
    mount('diario', {}, { save: slow.save });
    fill('[data-content-text]', 'Fui à praia.');
    $('[data-content-save="json"]').click();
    fill('[data-content-text]', 'Fui à praia e ao museu.');
    fill('[data-content-text]', 'Fui à praia, ao museu e ao cinema.');
    expect(state()).toBe('preparing');
    expect(toast.info).toHaveBeenCalledTimes(1);
    slow.finish('conteudo.json');
    await flush();
    expect(toast.sucesso).toHaveBeenCalledTimes(1);
    expect(state()).toBe('pending');
    expect(screen.dirty()).toBe(true);
  });

  test('falha: volta a pendente, com o erro', async () => {
    const slow = slowSave();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mount('diario', {}, { save: slow.save });
    fill('[data-content-text]', 'Algo');
    $('[data-content-save="pdf"]').click();
    slow.fail(new Error('Sem espaço.'));
    await flush();
    expect(toast.erro).toHaveBeenCalledWith('Sem espaço.');
    expect(state()).toBe('pending');
  });

  test('sair durante a geração: nada mais muda na tela antiga', async () => {
    const slow = slowSave();
    mount('diario', {}, { save: slow.save });
    fill('[data-content-text]', 'Algo');
    $('[data-content-save="pdf"]').click();
    screen.unmount();
    slow.finish('conteudo.pdf');
    await flush();
    expect(toast.sucesso).not.toHaveBeenCalled();
    expect(state()).toBe('preparing');
  });

  test('cancelar "Adicionar ao caderno" mantém pendente; a confirmação de saída continua', async () => {
    const confirmLeave = vi.fn(() => false);
    mount('diario', {}, { add: vi.fn(async () => false), confirmLeave, go: vi.fn() });
    fill('[data-content-text]', 'Algo');
    $('[data-content-add]').click();
    await flush();
    expect(state()).toBe('pending');
    expect(screen.canLeave()).toBe(false);
    expect(confirmLeave).toHaveBeenCalled();
  });

  test('nova abertura começa sem alterações, e nada vai para o armazenamento do navegador', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    mount('diario', {}, { save: vi.fn(async () => 'conteudo.json') });
    fill('[data-content-text]', 'Algo');
    $('[data-content-save="json"]').click();
    await flush();
    expect(state()).toBe('generated');
    screen.unmount();
    root.replaceChildren();
    mount('diario');
    expect(state()).toBe('clean');
    expect(setItem.mock.calls.filter(([key]) => !/idioma|tema/i.test(key))).toEqual([]);
  });

  test('os textos da linha estão nos oito idiomas', () => {
    const texts = [
      ...Object.values(SAVE_STATUS_TEXTS).filter((t) => !t.includes('{nome}')),
      'Arquivo gerado: a.pdf.',
      'Caderno gerado: a.json.',
      'Arquivo gerado: a.pdf. Confira se o download terminou.',
    ];
    for (const language of Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR')) {
      for (const t of texts) expect(translate(t, language), `${language}: ${t}`).not.toBe(t);
    }
    expect(translate('Arquivo gerado: a.pdf. Confira se o download terminou.', 'en-US')).toBe(
      'File generated: a.pdf. Check that the download finished.'
    );
  });
});

describe('"Salvar avulso"', () => {
  test('o menu mostra os quatro formatos; cada um baixa o pacote e marca como salvo', async () => {
    const save = vi.fn(async (format) => `conteudo_meu-dia.${format}`);
    mount('diario', {}, { save });
    const toggle = $('[data-content-save-toggle]');
    expect($('#contentSaveFormats').hidden).toBe(true);
    toggle.click();
    expect($('#contentSaveFormats').hidden).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect([...root.querySelectorAll('[data-content-save]')].map(text)).toEqual([
      '.shn',
      'JSON',
      'PDF',
      'EPUB',
    ]);
    fill('[data-content-title]', 'Meu dia');
    fill('[data-content-text]', 'Fui à praia.');
    expect(screen.dirty()).toBe(true);
    $('[data-content-save="pdf"]').click();
    await flush();
    const [format, pkg, options] = save.mock.calls[0];
    expect(format).toBe('pdf');
    expect(pkg).toMatchObject({ tipoConteudo: 'diario', campos: { data: '2026-12-18' } });
    expect(options.hoje).toBe(TODAY);
    expect(toast.sucesso).toHaveBeenCalledWith(
      'Arquivo gerado: conteudo_meu-dia.pdf. Confira se o download terminou.'
    );
    expect(screen.dirty()).toBe(false);
    expect(screen.canLeave()).toBe(true);
    // O próximo download mantém o id; mudar algo volta a pedir confirmação.
    $('[data-content-save="json"]').click();
    await flush();
    expect(save.mock.calls[1][1].id).toBe(pkg.id);
    fill('[data-content-text]', 'Mudou.');
    expect(screen.dirty()).toBe(true);
    toggle.click();
    expect($('#contentSaveFormats').hidden).toBe(true);
  });

  test('conteúdo vazio não baixa nada e mostra o motivo', async () => {
    const save = vi.fn();
    mount('diario', {}, { save });
    $('[data-content-save="json"]').click();
    await flush();
    expect(save).not.toHaveBeenCalled();
    expect($('[data-content-status]').textContent).not.toBe('');
    expect(toast.erro).toHaveBeenCalled();
  });

  test('falha no download avisa e o conteúdo continua com alterações', async () => {
    const save = vi.fn(async () => {
      throw new Error('Não foi possível baixar o EPUB.');
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mount('diario', {}, { save });
    fill('[data-content-text]', 'Algo');
    $('[data-content-save="epub"]').click();
    await flush();
    expect(toast.erro).toHaveBeenCalledWith('Não foi possível baixar o EPUB.');
    expect(screen.dirty()).toBe(true);
  });

  test('saveContent baixa no formato pedido com o nome do conteúdo', async () => {
    const deps = { json: vi.fn(), pdf: vi.fn(), epub: vi.fn() };
    const pkg = diaryPackage();
    const name = await saveContent('epub', pkg, { hoje: TODAY, deps });
    expect(name).toBe('conteudo_meu-dia_2026-12-18_10h05.epub');
    expect(deps.epub).toHaveBeenCalledWith(pkg, name);
    await expect(saveContent('docx', pkg, { deps })).rejects.toThrow('docx');
    expect(Object.keys(SAVE_DEPS)).toEqual(['shn', 'json', 'pdf', 'epub']);
  });

  test('o PDF e o EPUB vão para os exportadores com o nome do conteúdo', async () => {
    const { exportPdf } = await import('../js/pdf/exporter.js');
    const { exportEpub } = await import('../js/epub/exporter.js');
    const pkg = diaryPackage();
    await saveContent('pdf', pkg, { hoje: TODAY });
    expect(exportPdf).toHaveBeenCalledWith(pkg, {
      fileName: 'conteudo_meu-dia_2026-12-18_10h05.pdf',
    });
    await saveContent('epub', pkg, { hoje: TODAY });
    expect(exportEpub).toHaveBeenCalledWith(pkg, {
      fileName: 'conteudo_meu-dia_2026-12-18_10h05.epub',
    });
  });

  test('o .shn vem primeiro no menu e baixa o conteúdo avulso, com o tipo do arquivo', async () => {
    mount('diario');
    const formats = [...root.querySelectorAll('[data-content-save]')].map((b) => text(b));
    expect(formats).toEqual(['.shn', 'JSON', 'PDF', 'EPUB']);

    const urls = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const pkg = diaryPackage();
    const name = await saveContent('shn', pkg, { hoje: TODAY });
    expect(name).toBe('conteudo_meu-dia_2026-12-18_10h05.shn');
    const blob = urls.mock.calls[0][0];
    expect(blob.type).toBe(SHN_MIMETYPE);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(await readShn(bytes, fflate)).toMatchObject({ tipo: 'conteudo', conteudo: pkg });
    expect(await readSavedContent(new File([bytes], name))).toEqual(pkg);
  });

  test('o JSON baixado é o próprio pacote', async () => {
    const urls = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clicks = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const pkg = diaryPackage();
    await saveContent('json', pkg, { hoje: TODAY });
    const blob = urls.mock.calls[0][0];
    expect(JSON.parse(await blob.text())).toEqual(pkg);
    expect(clicks).toHaveBeenCalled();
  });
});

describe('conteúdo reaberto de um arquivo', () => {
  test('um Diário abre com tudo preenchido e "Conteúdo salvo" na barra', () => {
    mount('diario', { conteudo: diaryPackage() });
    expect(text($('h1'))).toBe('Conteúdo salvo · Diário');
    expect($('[data-content-title]').value).toBe('Meu dia');
    expect($('[data-content-text]').value.trim()).toBe('Fui à praia.');
    expect($('[data-content-field="data"]').value).toBe('2026-12-18');
    expect($('[data-content-study]')).toBeNull();
    expect(screen.dirty()).toBe(false);
  });

  test('Idiomas: só o título muda, com "Estudar agora" (D8)', () => {
    const study = vi.fn();
    const pkg = wordsPackage();
    mount('palavras', { conteudo: pkg }, { study });
    expect($('[data-content-type]').disabled).toBe(true);
    expect($('[data-content-language]').disabled).toBe(true);
    expect($('[data-content-text]').readOnly).toBe(true);
    expect($('[data-content-text]').value.trim()).toBe('ticket\ntrain');
    expect(text($('#contentTextHelp'))).toContain('use Estudar agora');
    fill('[data-content-title]', 'Viagem 2');
    $('[data-content-study]').click();
    expect(study).toHaveBeenCalledWith({ ...pkg, titulo: 'Viagem 2' }, true);
  });

  test('Idiomas "Estudar agora" abre a tela de estudo com o material', async () => {
    const nav = await import('../js/core/nav.js');
    const navigate = vi.fn();
    nav.setNavigator(navigate);
    mount('palavras', { conteudo: wordsPackage() });
    $('[data-content-study]').click();
    expect(navigate).toHaveBeenCalledWith(
      'palavras',
      expect.objectContaining({ itens: ['ticket', 'train'] })
    );
    nav.setNavigator(() => {});
  });

  test('o endereço de Idiomas sem arquivo leva à tela de estudo', () => {
    const redirect = vi.fn();
    mount('frases', {}, { redirect });
    expect(redirect).toHaveBeenCalledWith('frases');
    expect(root.children).toHaveLength(0);
    expect(screen.dirty()).toBe(false);
    expect(screen.canLeave()).toBe(true);
  });

  test('sem `redirect` próprio, o endereço de Idiomas navega depois da montagem', async () => {
    const nav = await import('../js/core/nav.js');
    const navigate = vi.fn();
    nav.setNavigator(navigate);
    mount('texto', {});
    expect(navigate).not.toHaveBeenCalled();
    await flush();
    expect(navigate.mock.calls[0][0]).toBe('texto');
    nav.setNavigator(() => {});
  });

  test('"Estudar agora" com o material recusado pelo validador não abre o estudo', () => {
    const study = vi.fn();
    mount('palavras', { conteudo: wordsPackage() }, { study });
    screen.content.pacote = { ...screen.content.pacote, app: 'outro' };
    $('[data-content-study]').click();
    expect(study).not.toHaveBeenCalled();
  });

  test('o "Adicionar ao caderno" de um conteúdo de Idiomas leva o material inteiro', async () => {
    const add = vi.fn(async () => true);
    const go = vi.fn();
    mount('palavras', { conteudo: wordsPackage() }, { add, go });
    $('[data-content-add]').click();
    await flush();
    expect(add.mock.calls[0][0]).toMatchObject({ tipo: 'palavras', pacote: expect.any(Object) });
    expect(go).toHaveBeenCalled();
  });
});

describe('"Abrir conteúdo salvo" na tela inicial', () => {
  const json = (data, name = 'conteudo.json') =>
    new File([JSON.stringify(data)], name, { type: 'application/json' });

  test('um JSON de conteúdo abre o pacote', async () => {
    const pkg = diaryPackage();
    expect(await readSavedContent(json(pkg))).toEqual(pkg);
  });

  test('um Marcador, um Caderno e um JSON quebrado são recusados com a mensagem certa', async () => {
    const progress = createProgress({
      data: { tipo: 'palavras', titulo: 'T', idioma: 'en-US', itens: ['a'] },
    });
    await expect(
      readSavedContent(new File([serializeProgress(progress)], 'marcador.json'))
    ).rejects.toThrow(SAVED_CONTENT_MESSAGES.marcador);
    const notebook = createWrittenNotebook(
      { titulo: 'C', idioma: 'pt-BR', tipo: 'misto', licao: { tipo: 'anotacao', texto: 'a' } },
      { hoje: TODAY }
    );
    await expect(readSavedContent(json(notebook, 'caderno.json'))).rejects.toThrow(
      SAVED_CONTENT_MESSAGES.caderno
    );
    await expect(readSavedContent(new File(['{x'], 'quebrado.json'))).rejects.toThrow(
      'não é um JSON válido'
    );
  });

  test('.shn: o conteúdo abre; o Caderno e o arquivo estragado são recusados', async () => {
    const pkg = wordsPackage();
    const content = await contentToShn(pkg, fflate);
    expect(await readSavedContent(new File([content], 'viagem.shn'))).toEqual(pkg);
    // Um seletor do celular que troca o nome: valem os primeiros bytes.
    expect(await readSavedContent(new File([content], 'documento'))).toEqual(pkg);
    const notebook = createWrittenNotebook(
      { titulo: 'C', idioma: 'pt-BR', tipo: 'misto', licao: { tipo: 'anotacao', texto: 'a' } },
      { hoje: TODAY }
    );
    await expect(
      readSavedContent(new File([await notebookToShn(notebook, fflate)], 'caderno.shn'))
    ).rejects.toThrow(SAVED_CONTENT_MESSAGES.caderno);
    await expect(readSavedContent(new File(['x'], 'estragado.shn'))).rejects.toMatchObject({
      motivo: 'outroArquivo',
    });
  });

  test('o seletor aceita o .shn, inclusive no iPhone, que não conhece a extensão', () => {
    render(root, savedContentButtonHtml());
    expect($('#savedContentFile').accept).toBe(NOTEBOOK_ACCEPT);
  });

  test('um PDF e um EPUB vão aos leitores de cada formato', async () => {
    const pkg = diaryPackage();
    const found = [{ ...pkg, fileName: 'x', origin: 'pacote' }];
    const read = vi.fn(async () => found);
    const readEpub = vi.fn(async () => found);
    expect(await readSavedContent(new File(['x'], 'a.pdf'), { read, readEpub })).toEqual(pkg);
    expect(read).toHaveBeenCalled();
    expect(
      await readSavedContent(new File(['x'], 'a.epub', { type: 'application/epub+zip' }), {
        read,
        readEpub,
      })
    ).toEqual(pkg);
    expect(readEpub).toHaveBeenCalled();
  });

  test('um TXT de fora é recusado com o caminho do cartão Ler', async () => {
    await expect(readSavedContent(new File(['Olá mundo'], 'nota.txt'))).rejects.toThrow(
      SAVED_CONTENT_MESSAGES.fora
    );
  });

  test('o botão abre o editor do tipo com o pacote; a recusa vira aviso', async () => {
    render(root, savedContentButtonHtml());
    const pkg = diaryPackage();
    const go = vi.fn();
    const read = vi
      .fn()
      .mockResolvedValueOnce(pkg)
      .mockRejectedValueOnce(new Error('Recusado.'))
      .mockRejectedValueOnce(new Error(''));
    bindSavedContentButton(root, { read, go });
    const input = $('#savedContentFile');
    const click = vi.spyOn(input, 'click');
    $('#btnOpenSaved').click();
    expect(click).toHaveBeenCalled();
    chooseFile(input, new File(['x'], 'a.json'));
    await flush();
    expect(go).toHaveBeenCalledWith('conteudo/diario', { conteudo: pkg });
    chooseFile(input, new File(['x'], 'b.json'));
    await flush();
    expect(toast.erro).toHaveBeenCalledWith('Recusado.');
    chooseFile(input, new File(['x'], 'c.json'));
    await flush();
    expect(toast.erro).toHaveBeenLastCalledWith('Não foi possível abrir o conteúdo salvo.');
    chooseFile(input, null);
    await flush();
    expect(read).toHaveBeenCalledTimes(3);
  });
});

describe('Marcador (Decisões 77 e 83k)', () => {
  test('o botão diz "Abrir marcador" e a ajuda explica que ele é o .json do progresso', () => {
    render(root, progressButtonHtml());
    expect(text($('#btnOpenProgress'))).toBe('🔖 Abrir marcador →');
    expect(text($('#progressHelp'))).toBe(BOOKMARK_HELP);
    expect($('#btnOpenProgress').getAttribute('aria-describedby')).toBe('progressHelp');
  });

  test('nenhum texto da interface chama o progresso de "JSON"', async () => {
    const { MenuScreen } = await import('../js/screens/MenuScreen.js');
    const { studyOutputsHtml } = await import('../js/ui/studyOutputs.js');
    const { confirmLeaveUnsaved } = await import('../js/ui/dialog.js');
    mountScreen(new MenuScreen(), root);
    const panel = document.createElement('div');
    render(panel, studyOutputsHtml({ noticeId: 'aviso', pdfId: 'btnPdf' }));
    confirmLeaveUnsaved();
    const leave = [...document.querySelectorAll('dialog')].at(-1);
    for (const element of [root, panel, leave]) {
      expect(element.textContent).not.toMatch(/progresso[^.]*\(?JSON/i);
      expect(element.textContent).not.toMatch(/JSON de progresso/i);
    }
    expect(panel.textContent).toContain('Salvar marcador');
    leave.remove();
  });

  test('"Salvar marcador" que falha diz "Marcador", com ou sem a mensagem do erro', async () => {
    const { saveProgress } = await import('../js/ui/exportActions.js');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const failing = (thrown) =>
      new Proxy(
        {},
        {
          get() {
            throw thrown;
          },
        }
      );
    expect(saveProgress(failing(new Error('sem espaço')))).toBeNull();
    expect(toast.erro).toHaveBeenLastCalledWith('Não foi possível salvar o Marcador. sem espaço');
    expect(saveProgress(failing({}))).toBeNull();
    expect(toast.erro).toHaveBeenLastCalledWith('Não foi possível salvar o Marcador. ');
  });

  test('a ajuda do Marcador está nos 8 idiomas', async () => {
    for (const language of Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR')) {
      const { default: catalog } = await import(`../js/i18n/${language}.js`);
      expect(Object.hasOwn(catalog, BOOKMARK_HELP), language).toBe(true);
    }
  });
});

describe('nada guardado no navegador', () => {
  test('criar, salvar avulso e reabrir não grava nada', async () => {
    localStorage.clear();
    sessionStorage.clear();
    const save = vi.fn(async () => 'x.json');
    mount('diario', {}, { save });
    fill('[data-content-text]', 'Fui à praia.');
    $('[data-content-save="json"]').click();
    await flush();
    const pkg = save.mock.calls[0][1];
    screen.unmount();
    mount('diario', { conteudo: pkg });
    expect(Object.keys(localStorage)).toEqual([]);
    expect(Object.keys(sessionStorage)).toEqual([]);
  });
});
