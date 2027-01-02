/**
 * Tela Revisar: os endereços `#/revisar?area=…` (Prompt 25), os arquivos vindos da tela inicial e a
 * organização com e sem Caderno aberto (Prompt 6).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { TYPES } from '../js/config.js';
import { REVIEW_AREAS, SCREEN_TITLE_EVENT, routeQuery, setNavigator } from '../js/core/nav.js';
import { createPackage, encodePackage } from '../js/contracts/package.js';
import { finishReturn } from '../js/ui/fileViewerLink.js';
import { chapter, epubFile } from './helpers/external-files.js';
import { OPEN_NOTEBOOK, ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';
import { registerNotebookFile } from '../js/ui/openNotebooks.js';
import { notebookEntry } from '../js/pdf/importer.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

vi.mock('../js/files/compression.js', async (original) => ({
  ...(await original()),
  getFflate: () => import('fflate'),
}));

let root;

function show(area) {
  location.hash = area ? `#/revisar?area=${area}` : '#/revisar';
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  mountScreen(new ReviewScreen(), root);
}

beforeEach(() => _clearOpenMaterials());
afterEach(() => {
  _clearOpenMaterials();
  location.hash = '';
});

describe('áreas da tela Revisar', () => {
  test('os parâmetros depois do "?" do endereço', () => {
    location.hash = '#/revisar?area=epub&x=1';
    expect(routeQuery().get('area')).toBe('epub');
    location.hash = '#/revisar';
    expect(routeQuery().get('area')).toBeNull();
  });

  test('sem área, nada recebe o foco', () => {
    show();
    expect(document.activeElement).toBe(document.body);
    show('outra');
    expect(document.activeElement).toBe(document.body);
  });

  test.each([REVIEW_AREAS.PDF, REVIEW_AREAS.EPUB])('%s: o foco vai para a área única', (area) => {
    show(area);
    expect(document.activeElement).toBe(root.querySelector('#fileArea'));
    expect(root.querySelector('#filesStatus').textContent).toBe('');
  });

  test.each([REVIEW_AREAS.NOTEBOOKS, REVIEW_AREAS.NOTEBOOKS_PDF, REVIEW_AREAS.NOTEBOOKS_EPUB])(
    '%s sem Caderno aberto: a área única, com o pedido do Caderno',
    (area) => {
      show(area);
      expect(document.activeElement).toBe(root.querySelector('#fileArea'));
      expect(root.querySelector('#filesStatus').textContent).toBe(OPEN_NOTEBOOK);
    }
  );

  test('com um Caderno aberto, "Revisar Caderno" leva ao card "Cadernos abertos"', () => {
    const notebook = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'Lição', idioma: 'en-US', itens: ['cat'] },
      { titulo: 'Caderno', hoje: new Date(2026, 11, 1) }
    );
    registerNotebookFile(notebookEntry(notebook, 'caderno.json'), new File([''], 'caderno.json'));
    show(REVIEW_AREAS.NOTEBOOKS_EPUB);
    const card = root.querySelector('#openNotebooksCard');
    expect(document.activeElement).toBe(card);
    expect(card.getAttribute('aria-labelledby')).toBe('openNotebooksTitle');
  });
});

describe('arquivos escolhidos na tela inicial (E13)', () => {
  function showWith(area, files, extra) {
    location.hash = `#/revisar?area=${area}`;
    document.body.innerHTML = '<main id="app"></main>';
    root = document.getElementById('app');
    const screen = new ReviewScreen({ files, ...extra });
    mountScreen(screen, root);
    return screen;
  }

  test('"Abrir Caderno": o JSON do Caderno abre no card "Cadernos abertos"', async () => {
    const notebook = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'Lição', idioma: 'en-US', itens: ['cat'] },
      { titulo: 'Caderno da tela inicial', hoje: new Date(2026, 11, 1) }
    );
    const file = new File([JSON.stringify(notebook)], 'caderno.json', {
      type: 'application/json',
    });
    const screen = showWith(REVIEW_AREAS.NOTEBOOKS, [file]);
    await screen.opening;
    const card = root.querySelector('#openNotebooksCard');
    expect(card.textContent).toContain('Caderno da tela inicial');
    expect(document.activeElement).toBe(card);
  });

  test('"Abrir arquivo" TXT: o material avulso vai para a lista, como hoje', async () => {
    const file = new File(['zzqalpha zzqbeta.'], 'nota.txt', { type: 'text/plain' });
    const screen = showWith(REVIEW_AREAS.PDF, [file]);
    await screen.opening;
    expect(root.querySelector('#materialsArea').textContent).toContain('nota');
    expect(root.querySelector('#openNotebooksCard')).toBeNull();
    expect(document.activeElement).toBe(root.querySelector('#fileArea'));
  });

  test('um arquivo de fora escolhido sozinho vai para o visualizador; dois, para a lista', async () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    const screen = new ReviewScreen();
    mountScreen(screen, root);
    const open = vi.spyOn(screen, 'open').mockResolvedValue();
    const input = root.querySelector('#filesInput');
    const pick = (files) => {
      Object.defineProperty(input, 'files', { configurable: true, value: files });
      input.dispatchEvent(new Event('change'));
    };
    const [a, b] = ['a.txt', 'b.txt'].map((name) => new File(['Oi.'], name));
    pick([a]);
    expect(navigations).toEqual([{ route: 'arquivo', params: { file: a, from: 'revisar' } }]);
    expect(open).not.toHaveBeenCalled();
    pick([a, b]);
    expect(open).toHaveBeenCalledOnce();
    finishReturn('', root);
  });

  test('um EPUB: o do app abre aqui mesmo; o de fora, no visualizador; a escolha nova vale', async () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    const screen = new ReviewScreen();
    mountScreen(screen, root);
    const open = vi.spyOn(screen, 'open').mockResolvedValue();
    const input = root.querySelector('#filesInput');
    const pick = (file) => {
      Object.defineProperty(input, 'files', { configurable: true, value: [file] });
      input.dispatchEvent(new Event('change'));
    };
    const pkg = createPackage({ tipo: 'palavras', titulo: 'A', idioma: 'en-US', itens: ['sun'] });
    const chapters = { 'a.xhtml': chapter('<p>Hello.</p>') };
    const own = new File(
      [epubFile(chapters, { meta: `<meta>${encodePackage(pkg)}</meta>` })],
      'a.epub'
    );
    const other = new File([epubFile(chapters)], 'b.epub');
    pick(own);
    expect(root.querySelector('#filesStatus').textContent).toContain('a.epub');
    await vi.waitFor(() => expect(open).toHaveBeenCalledWith([own]));
    expect(root.querySelector('#filesStatus').textContent).toBe('');
    expect(navigations).toEqual([]);
    pick(own);
    pick(other);
    await vi.waitFor(() => expect(navigations).toHaveLength(1));
    expect(navigations[0]).toEqual({ route: 'arquivo', params: { file: other, from: 'revisar' } });
    expect(open).toHaveBeenCalledOnce();
    finishReturn('', root);
  });

  test('um Caderno aberto pelo cartão "Ler" leva o foco aos Cadernos abertos', async () => {
    const notebook = createNotebookFromMaterial(
      { tipo: TYPES.WORDS, titulo: 'A', idioma: 'en-US', itens: ['sun'] },
      { titulo: 'Veio do Ler', hoje: new Date(2026, 11, 1) }
    );
    const file = new File([JSON.stringify(notebook)], 'c.json');
    const screen = showWith(REVIEW_AREAS.PDF, [file]);
    await screen.opening;
    expect(document.activeElement).toBe(root.querySelector('#openNotebooksCard'));
  });

  test('os arquivos de qualquer formato abrem juntos, na ordem', async () => {
    const open = vi.spyOn(ReviewScreen.prototype, 'open').mockResolvedValue();
    const files = [new File(['{}'], 'c.json'), new File(['x'], 'c.epub')];
    const screen = showWith(REVIEW_AREAS.NOTEBOOKS, files);
    await screen.opening;
    expect(open.mock.calls).toEqual([[files]]);
    open.mockRestore();
  });

  test('sem arquivos (endereço direto), a tela não abre nada', () => {
    const open = vi.spyOn(ReviewScreen.prototype, 'open');
    const screen = showWith(REVIEW_AREAS.PDF);
    expect(screen.opening).toBeUndefined();
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });
});

describe('organização da tela (Prompt 6, parte 1)', () => {
  const $ = (selector) => root.querySelector(selector);
  const notebookFile = (title = 'Viagem') => {
    const notebook = createNotebookFromMaterial(
      { tipo: TYPES.WORDS, titulo: 'Aula', idioma: 'en-US', itens: ['sun'] },
      { titulo: title, hoje: new Date(2026, 10, 1) }
    );
    return new File([JSON.stringify(notebook)], `${title}.json`);
  };
  const before = (a, b) =>
    Boolean($(a).compareDocumentPosition($(b)) & Node.DOCUMENT_POSITION_FOLLOWING);

  /** Escolhe os arquivos pela área, como a pessoa. */
  async function choose(files) {
    const input = $('#filesInput');
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change'));
  }

  test('sem Caderno: "Abrir arquivo", com a área no topo e uma só', () => {
    show();
    expect($('#reviewIntro').hidden).toBe(false);
    expect($('#reviewIntro h1').textContent).toBe('Abrir arquivo');
    expect(root.querySelectorAll('.file-area')).toHaveLength(1);
    expect($('#openAnotherTitle').hidden).toBe(true);
    expect($('#scannedHelp').hidden).toBe(false);
    expect(before('#openFileCard', '#materialsArea')).toBe(true);
    expect($('.back-link a').getAttribute('href')).toBe('#/');
  });

  test('o Caderno aberto pela área sobe, recebe o foco, e a área vira "Abrir outro arquivo"', async () => {
    show();
    const titles = vi.fn();
    document.addEventListener(SCREEN_TITLE_EVENT, titles);
    await choose([notebookFile()]);
    await vi.waitFor(() => expect(document.activeElement).toBe($('#openNotebooksCard')));
    document.removeEventListener(SCREEN_TITLE_EVENT, titles);
    expect(titles).toHaveBeenCalled();
    expect($('#openNotebooksTitle').textContent).toBe('Cadernos abertos (1)');
    expect(root.querySelectorAll('h1:not([hidden] h1)')).toHaveLength(1);
    expect($('#openAnotherTitle').hidden).toBe(false);
    expect($('#scannedHelp').hidden).toBe(true);
    expect($('#fileArea').classList).toContain('file-area--compact');
    expect(before('#materialsArea', '#openFileCard')).toBe(true);

    $('#btnClearNotebooks').click();
    expect(document.activeElement).toBe($('#fileArea'));
    expect($('#reviewIntro').hidden).toBe(false);
    expect($('#fileArea').classList).not.toContain('file-area--compact');
    expect(before('#openFileCard', '#materialsArea')).toBe(true);
  });

  test('um arquivo avulso não tira o foco da área', async () => {
    show(REVIEW_AREAS.PDF);
    await choose(['a.txt', 'b.txt'].map((name) => new File(['zzqalpha zzqbeta.'], name)));
    await vi.waitFor(() => expect(root.querySelectorAll('li.material')).toHaveLength(2));
    expect(document.activeElement).toBe($('#fileArea'));
    expect(before('#openFileCard', '#materialsArea')).toBe(true);
  });

  test('sair da tela enquanto o arquivo abre não mexe no foco da outra', async () => {
    const screen = new ReviewScreen();
    mountScreen(screen, root);
    let finish;
    vi.spyOn(screen, 'open').mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const showNotebooks = vi.spyOn(screen, 'showNotebooks');
    await choose([notebookFile()]);
    root.replaceChildren();
    finish(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(showNotebooks).not.toHaveBeenCalled();
  });

  test('no cartão: estudar, conteúdos, editar e baixar, nesta ordem, e nada se perde', async () => {
    show();
    await choose([notebookFile()]);
    await vi.waitFor(() => expect($('li.material--notebook')).not.toBeNull());
    const order = [
      '[data-review-queue]',
      '[data-notebook-calendar-open]',
      '[data-study-calendar]',
      '[data-notebook-lessons]',
      '[data-new-lesson]',
      '[data-edit-notebook]',
      '[data-notebook-notes]',
      '[data-notebook-download]',
      '#fileArea',
    ];
    for (const [i, selector] of order.slice(1).entries()) {
      expect(before(order[i], selector), `${order[i]} antes de ${selector}`).toBe(true);
    }
    expect($('[data-review-queue]').classList).toContain('btn--primary');
    expect($('[data-notebook-panel]').classList).toContain('notebook-group--study');
  });
});
