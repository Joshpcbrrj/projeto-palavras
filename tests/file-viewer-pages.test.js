import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as fflate from 'fflate';
import './helpers/pdfjs.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { setNavigator } from '../js/core/nav.js';
import { FileViewerScreen } from '../js/screens/FileViewerScreen.js';
import { clearMaterials } from '../js/screens/review/state.js';
import { toast } from '../js/ui/toast.js';
import { chapter, epubFile, pdfFile } from './helpers/external-files.js';

vi.mock('../js/pdf/libs.js', () => ({ getPdfJs: async () => pdfjsLib }));
vi.mock('../js/files/compression.js', async (original) => ({
  ...(await original()),
  getFflate: async () => fflate,
}));

let root, screen, navigations;
const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const file = (bytes, name) => new File([bytes], name);
const clean = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const count = () => clean($('[data-selection-count]'));
const LONG = 'word '.repeat(12).trim();
const page = (title) => [title, ...Array(10).fill(LONG)];
const book = () =>
  epubFile(
    {
      'a.xhtml': chapter(`<h1>One</h1><p>${'first '.repeat(200)}</p>`),
      'b.xhtml': chapter(`<h1>Two</h1><p>${'second '.repeat(200)}</p>`),
      'c.xhtml': chapter('<img src="x.png" alt=""/>'),
    },
    {
      nav: '<li><span>Part I</span><ol><li><a href="a.xhtml">One</a></li><li><a href="b.xhtml">Two</a></li></ol></li><li><a href="c.xhtml">Picture</a></li>',
    }
  );

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.querySelector('#app');
  navigations = [];
  setNavigator((route, params) => navigations.push({ route, params }));
});
afterEach(() => {
  screen?.unmount();
  clearMaterials();
});
async function show(params) {
  screen = new FileViewerScreen(params);
  screen.build(root);
  await screen.loading;
}
const check = (index, on) => {
  const box = $(`[data-select="${index}"]`);
  box.checked = on;
  box.dispatchEvent(new Event('change', { bubbles: true }));
};
const choose = (view) => {
  const radio = $(`[name="fileView"][value="${view}"]`);
  radio.checked = true;
  radio.dispatchEvent(new Event('change', { bubbles: true }));
};

describe('PDF no visualizador', () => {
  const outline = [
    ['Start', 2],
    ['End', 5],
  ];
  const pdf = () => pdfFile(['Cover', 'p2', 'p3', 'p4', 'p5'].map(page), { outline });

  test('os marcadores, o tamanho e as páginas de cada um', async () => {
    await show({ file: file(pdf(), 'livro.pdf') });
    expect(clean($('[data-file-size]'))).toMatch(
      /^PDF · Páginas: 5 · Marcadores: 2 · Palavras: \d+/
    );
    expect($$('.file-part__title').map(clean)).toEqual(['Cover', 'Start', 'End']);
    expect($$('[data-part-meta]').map((meta) => clean(meta).replace(/ ·.*/, ''))).toEqual([
      'Página 1',
      'Páginas 2–4',
      'Página 5',
    ]);
  });

  test('marcar um capítulo marca as páginas dele; o intervalo é por página (D1)', async () => {
    await show({ file: file(pdf(), 'livro.pdf') });
    check(1, true);
    expect(count()).toContain('Páginas selecionadas: 3');
    check(1, false);
    $('[data-range]').click();
    const dialog = document.querySelector('dialog');
    expect(dialog.textContent).toContain('número da página');
    dialog.querySelector('#rangeFrom').value = '3';
    dialog.querySelector('#rangeTo').value = '4';
    dialog.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() => expect(count()).toContain('Páginas selecionadas: 2'));
    const box = $('[data-select="1"]');
    expect([box.checked, box.indeterminate]).toEqual([false, true]);
    expect(clean(box.closest('li').querySelector('[data-selected-text]'))).toBe(
      'Selecionadas: 2 de 3'
    );
    expect($('[data-show="1"]').getAttribute('aria-current')).toBe('true');
  });

  test('a vista Texto mostra uma página por vez, e a lista acompanha', async () => {
    await show({ file: file(pdf(), 'livro.pdf') });
    choose('text');
    expect(clean($('[data-view]'))).toContain('Cover');
    expect($('[data-view] canvas')).toBeNull();
    $('[data-step="1"]').click();
    expect(clean($('[data-view]'))).toContain('p2');
    expect($('[data-show="1"]').getAttribute('aria-current')).toBe('true');
    $('[data-show="2"]').click();
    expect(clean($('[data-view]'))).toContain('p5');
    expect($('[data-step="1"]').disabled).toBe(true);
  });

  test('uma página que não pode ser desenhada avisa, e o texto continua à mão', async () => {
    // O jsdom não desenha: é o caso de uma página com defeito.
    await show({ file: file(pdf(), 'livro.pdf') });
    await vi.waitFor(() =>
      expect(clean($('[data-view] [role="alert"]'))).toContain('Não foi possível mostrar')
    );
    expect($('[data-step="1"]').disabled).toBe(false);
  });

  test('uma página em branco usa o número no nome; o erro de um arquivo já trocado não aparece', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await show({ file: file(pdfFile([page('One'), []]), 'a.pdf') });
    expect($$('.file-part__title').map(clean)).toEqual(['One', 'Página 2']);
    await vi.waitFor(() => expect(log).toHaveBeenCalled());
    log.mockClear();
    let fail;
    screen.pages.show = () => new Promise((_, reject) => (fail = reject));
    const drawing = screen.showPage();
    const next = screen.load(file(book(), 'b.epub'));
    fail(new Error('tarde'));
    await Promise.all([drawing, next]);
    expect(log).not.toHaveBeenCalled();
    expect($('[role="alert"]')).toBeNull();
  });

  test('trocar de arquivo e sair soltam o documento aberto', async () => {
    await show({ file: file(pdf(), 'a.pdf') });
    const first = vi.spyOn(screen.opened, 'close');
    await screen.load(file(pdf(), 'b.pdf'));
    expect(first).toHaveBeenCalledOnce();
    const second = vi.spyOn(screen.opened, 'close');
    screen.unmount();
    expect(second).toHaveBeenCalledOnce();
    screen = null;
  });

  test('a leitura mostra as páginas lidas; cancelar no meio não deixa resto', async () => {
    const erro = vi.spyOn(toast, 'erro');
    screen = new FileViewerScreen({ file: file(pdf(), 'a.pdf'), from: 'frases' });
    screen.build(root);
    const read = [];
    const original = screen.showProgress;
    vi.spyOn(screen, 'showProgress').mockImplementation((...page) => {
      original.apply(screen, page);
      read.push([$('progress').value, $('progress').max]);
      if (read.length === 2) $('[data-cancel]').click();
    });
    await screen.loading;
    expect(navigations).toEqual([{ route: 'frases', params: undefined }]);
    expect(erro).not.toHaveBeenCalled();
    expect($('[data-parts]')).toBeNull();
    expect(screen.opened).toBeNull();
    expect(read).toEqual([
      [1, 5],
      [2, 5],
    ]);
  });
});

describe('EPUB no visualizador', () => {
  test('capítulos em dois níveis, a vista formatada e a do texto', async () => {
    await show({ file: file(book(), 'livro.epub') });
    expect(clean($('[data-file-size]'))).toContain('EPUB · Capítulos: 4');
    expect($$('.file-part--inner .file-part__title').map(clean)).toEqual(['One', 'Two']);
    expect($('[data-view] h3').textContent).toBe('One');
    check(0, true);
    expect($$('[data-select]').map((box) => box.checked)).toEqual([true, true, true, false]);
    $('[data-step="1"]').click();
    expect($('[data-view] h3').textContent).toBe('Two');
    choose('text');
    expect($('[data-view] h3')).toBeNull();
    expect(clean($('[data-view]'))).toContain('Two second');
    $('[data-step="1"]').click();
    expect(clean($('[data-view]'))).toBe('Esta parte não tem texto.');
    choose('pages');
    expect($('[data-view] [data-view-part="2"]')).not.toBeNull();
  });

  test('estudar usa o livro inteiro; um arquivo quebrado avisa', async () => {
    await show({ file: file(book(), 'livro.epub') });
    $('[data-study="texto"]').click();
    expect(navigations.at(-1).params.material.titulo).toBe('The Book');
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    await screen.load(file('x', 'ruim.epub'));
    expect(erro.mock.calls[0][0]).toContain('corrompido');
  });

  test('um EPUB do app vai para a área de EPUB da tela Revisar', async () => {
    vi.spyOn(toast, 'info').mockImplementation(() => {});
    const own = file(book(), 'livro.epub');
    screen = new FileViewerScreen({});
    screen.build(root);
    await screen.openOwnFile(own);
    expect(navigations.at(-1)).toEqual({
      route: 'revisar?area=epub',
      params: { groups: [{ format: 'EPUB', files: [own] }], ownFile: true },
    });
  });
});

test('mudar o tamanho da janela redesenha a página do PDF', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  try {
    await show({ file: file(book(), 'livro.epub') });
    const draw = vi.spyOn(screen.pages, 'show');
    // No celular, a barra de endereço muda só a altura: redesenhar apagaria a seleção livre.
    window.dispatchEvent(new Event('resize'));
    vi.runAllTimers();
    expect(draw).not.toHaveBeenCalled();
    vi.stubGlobal('innerWidth', 500);
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    vi.runAllTimers();
    expect(draw).toHaveBeenCalledExactlyOnceWith(0);
    choose('text');
    vi.stubGlobal('innerWidth', 600);
    window.dispatchEvent(new Event('resize'));
    vi.runAllTimers();
    expect(draw).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});
