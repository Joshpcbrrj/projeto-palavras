/** "Usar o trecho" do visualizador (Prompt 5, parte 2): estudar, criar um conteúdo e copiar. */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as fflate from 'fflate';
import './helpers/pdfjs.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { setNavigator } from '../js/core/nav.js';
import { FileViewerScreen } from '../js/screens/FileViewerScreen.js';
import { clearMaterials, openMaterialsList } from '../js/screens/review/state.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { finishReturn, openInViewer } from '../js/ui/fileViewerLink.js';
import { clearNotebooks, openCreatedNotebook } from '../js/ui/openNotebooks.js';
import { toast } from '../js/ui/toast.js';
import { chapter, epubFile, pdfFile } from './helpers/external-files.js';

vi.mock('../js/pdf/libs.js', () => ({ getPdfJs: async () => pdfjsLib }));
vi.mock('../js/files/compression.js', async (original) => ({
  ...(await original()),
  getFflate: async () => fflate,
}));

let root, screen, navigations;
const $ = (selector) => root.querySelector(selector);
const file = (content, name) => new File([content], name);
const clean = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const dialog = () => document.querySelector('dialog');
const CHORDS = '      G       C\nO sol entrou\n\n\n   D7    G\nE  acordou\n';
const SRT = [1, 2, 3]
  .map((n) => `${n}\n00:00:0${n},000 --> 00:00:0${n},500\nHello number ${n}.\n`)
  .join('\n');

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.querySelector('#app');
  navigations = [];
  setNavigator((route, params) => navigations.push({ route, params }));
});
afterEach(() => {
  screen?.unmount();
  finishReturn('', document.body);
  clearMaterials();
  clearNotebooks();
  delete navigator.clipboard;
  vi.restoreAllMocks();
});
async function show(content, name, from) {
  screen = new FileViewerScreen({ file: file(content, name), from });
  screen.build(root);
  await screen.loading;
}
const check = (index, on) => {
  const box = $(`[data-select="${index}"]`);
  box.checked = on;
  box.dispatchEvent(new Event('change', { bubbles: true }));
};
function select(start, from, end, to) {
  const range = document.createRange();
  range.setStart(start, from);
  range.setEnd(end, to);
  const selection = document.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  document.dispatchEvent(new Event('selectionchange'));
}
const clipboard = (writeText) =>
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
const openNotebook = (tipo, licao) =>
  openCreatedNotebook(
    createWrittenNotebook({
      titulo: tipo,
      idioma: 'pt-BR',
      tipo,
      licao: { tipo: licao, texto: 'x' },
    })
  );

describe('estudar o trecho', () => {
  test('só as falas escolhidas, com o trecho no título', async () => {
    await show(SRT, 'filme.srt');
    check(0, false);
    $('[data-study="frases"]').click();
    expect(navigations.at(-1).params.itens).toEqual(['Hello number 2', 'Hello number 3']);
    expect(openMaterialsList()).toMatchObject([
      { titulo: 'filme — falas 2 a 3', texto: 'Hello number 2.\nHello number 3.', tipo: 'texto' },
    ]);
  });

  test('nada selecionado estuda o arquivo inteiro (D1)', async () => {
    await show(SRT, 'filme.srt');
    $('[data-select-all]').click();
    $('[data-study="texto"]').click();
    expect(navigations.at(-1).params.material).toBe(screen.opened.material);
  });

  test('na tela que abriu, só o trecho entra no campo', async () => {
    openInViewer({ route: 'texto', draft: { titulo: '', texto: 'antigo' } });
    await show('Um.\n\nDois.', 'nota.txt', 'texto');
    check(0, false);
    $('[data-study="texto"]').click();
    expect(navigations.at(-1).params.draft).toMatchObject({
      texto: 'Dois.',
      titulo: 'nota — parágrafo 2',
    });
  });

  test('uma parte só com caracteres invisíveis avisa, sem erro', async () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    await show('Um texto.\n\n\u200b\n\nFim.', 'a.txt');
    $('[data-select-all]').click();
    check(1, true);
    $('[data-study="texto"]').click();
    expect(aviso).toHaveBeenCalledWith('Nada encontrado neste texto.');
    expect(navigations).toEqual([]);
  });

  test('um capítulo só com imagem avisa, em todos os destinos', async () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const book = epubFile(
      { 'a.xhtml': chapter('<p>Text.</p>'), 'b.xhtml': chapter('<img src="x.png" alt=""/>') },
      { nav: '<li><a href="a.xhtml">A</a></li><li><a href="b.xhtml">B</a></li>' }
    );
    await show(book, 'livro.epub');
    check(0, false);
    for (const button of ['[data-study="texto"]', '[data-new-content]', '[data-copy]']) {
      $(button).click();
    }
    expect(aviso).toHaveBeenCalledTimes(3);
    expect(navigations).toEqual([]);
  });
});

describe('novo conteúdo', () => {
  test('sem reconhecer o idioma do arquivo, ele não é informado ao editor', async () => {
    await show('G       C\nLá lá', 'cifra.txt');
    $('[data-new-content]').click();
    expect(navigations.at(-1).params.trecho.idioma).toBe('');
  });

  test('uma legenda em português abre o editor em português', async () => {
    const line = 'Você não sabe o que aconteceu ontem, mas eu vou contar para você agora. '.repeat(
      3
    );
    await show(`1\n00:00:01,000 --> 00:00:02,000\n${line}\n`, 'filme.srt');
    screen.createContent('anotacao');
    expect(navigations.at(-1).params.trecho.idioma).toBe('pt-BR');
  });

  test('os nomes do EPUB em várias linhas ficam numa só, e só o autor é autor', async () => {
    const meta = `<dc:creator id="a">Machado\n  de\n  Assis</dc:creator>
      <dc:creator xmlns:opf="http://www.idpf.org/2007/opf" opf:role="ill">Ilustradora</dc:creator>
      <dc:creator id="t">Tradutor</dc:creator><meta refines="#t" property="role">trl</meta>
      <meta refines="#a" property="role"> aut </meta>`;
    await show(epubFile({ 'a.xhtml': chapter('<p>Text.</p>') }, { meta }), 'a.epub');
    expect(screen.opened.info.author).toBe('Machado de Assis');
  });

  test('uma cifra sugere Letra e chega ao editor com os espaços iguais', async () => {
    await show(CHORDS, 'cifra.txt');
    expect(clean($('[data-destinations]'))).toContain('Há acordes sobre a letra.');
    $('[data-new-content="letra"]').click();
    expect(navigations).toEqual([
      {
        route: 'conteudo/letra',
        params: { trecho: expect.objectContaining({ titulo: 'cifra', texto: CHORDS, campos: {} }) },
      },
    ]);
  });

  test('um capítulo de EPUB sugere Trecho, com o autor, o livro e o capítulo', async () => {
    const book = epubFile(
      { 'a.xhtml': chapter('<p>First.</p>'), 'b.xhtml': chapter('<p>Second.</p>') },
      {
        nav: '<li><a href="a.xhtml">One</a></li><li><a href="b.xhtml">Two</a></li>',
        meta: '<dc:creator> Ana </dc:creator><dc:creator>Bia</dc:creator><dc:creator/>',
      }
    );
    await show(book, 'livro.epub');
    check(0, false);
    $('[data-new-content="trecho"]').click();
    expect(navigations.at(-1).params.trecho).toMatchObject({
      titulo: 'The Book — Two',
      texto: 'Second.',
      idioma: 'en-US',
      campos: { autor: 'Ana, Bia', livro: 'The Book', capitulo: 'Two' },
    });
  });

  test('um EPUB sem título nem autor não preenche o livro: o nome do arquivo não vale', async () => {
    const opf =
      '<package xmlns="http://www.idpf.org/2007/opf"><metadata/><manifest><item id="a" href="a.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/></spine></package>';
    const files = { 'a.xhtml': chapter('<p>Text.</p>') };
    await show(epubFile(files, { extra: { 'OPS/book.opf': opf } }), 'meu.epub');
    $('[data-new-content]').click();
    expect(navigations.at(-1).params.trecho).toMatchObject({ titulo: 'meu', campos: {} });
  });

  test('um PDF informa o autor, o título e as páginas; sem Caderno, sugere o estudo (D2)', async () => {
    const info = { title: 'Violão', author: 'Ana' };
    await show(pdfFile([['Page one'], ['Page two']], { info }), 'v.pdf');
    expect($('[data-new-content]')).toBeNull();
    expect($('#fileStudyTitle').parentElement.querySelector('[data-suggested]')).not.toBeNull();
    check(0, false);
    $('[data-other-type]').click();
    dialog().querySelector('select').value = 'trecho';
    dialog()
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() => expect(navigations).toHaveLength(1));
    expect(navigations[0]).toMatchObject({
      route: 'conteudo/trecho',
      params: { trecho: { campos: { autor: 'Ana', livro: 'Violão', paginas: '2' } } },
    });
  });

  test('um PDF sem dados legíveis abre sem eles', async () => {
    const getDocument = pdfjsLib.getDocument;
    const spy = vi.fn((options) => {
      const task = getDocument(options);
      const promise = task.promise.then((pdf) => {
        pdf.getMetadata = async () => Promise.reject(new Error('quebrado'));
        return pdf;
      });
      return { promise };
    });
    const { readExternalFile } = await import('../js/services/external-file.js');
    const opened = await readExternalFile(file(pdfFile([['Page one']]), 'v.pdf'), {
      loadPdfJs: async () => ({ ...pdfjsLib, getDocument: spy }),
    });
    expect(opened.info).toEqual({ title: '', author: '', language: '' });
    opened.close();
  });

  test('o Caderno aberto muda a sugestão, e desistir da escolha do tipo não sai', async () => {
    openNotebook('poesia', 'poema');
    await show('Um verso.', 'a.txt');
    expect(clean($('[data-new-content="poema"]'))).toBe('Novo conteúdo de Poema');
    expect(clean($('[data-destinations]'))).toContain('Combina com o Caderno aberto.');
    $('[data-other-type]').click();
    expect(dialog().querySelector('select').value).toBe('poema');
    dialog().querySelector('[data-close]').click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(navigations).toEqual([]);
  });

  test('um texto não salvo na origem pergunta antes; desistir fica no visualizador', async () => {
    openInViewer({ route: 'texto', draft: { texto: 'meu', pending: true } });
    await show(CHORDS, 'cifra.txt', 'texto');
    navigations.length = 0;
    const reply = async (value) => {
      $('[data-new-content]').click();
      await vi.waitFor(() => expect(dialog()).not.toBeNull());
      dialog().returnValue = value;
      dialog().dispatchEvent(new Event('close'));
      await new Promise((resolve) => setTimeout(resolve));
    };
    await reply('nao');
    expect(navigations).toEqual([]);
    await reply('sim');
    expect(navigations.map(({ route }) => route)).toEqual(['conteudo/letra']);
  });
});

describe('copiar', () => {
  test('o trecho vai para a área de transferência como está no arquivo, com aviso', async () => {
    const writeText = vi.fn(async () => {});
    clipboard(writeText);
    const sucesso = vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
    await show(CHORDS, 'cifra.txt');
    check(1, false);
    $('[data-copy]').click();
    expect(writeText).toHaveBeenCalledWith('      G       C\nO sol entrou');
    await vi.waitFor(() => expect(sucesso).toHaveBeenCalledWith('Trecho copiado.'));
  });

  test('recusada: mostra o texto já selecionado', async () => {
    clipboard(async () => Promise.reject(new Error('negado')));
    await show('Um texto.', 'a.txt');
    $('[data-copy]').click();
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    const area = dialog().querySelector('textarea');
    expect(area.value).toBe('Um texto.');
    expect([area.selectionStart, area.selectionEnd]).toEqual([0, 9]);
    expect(document.activeElement).toBe(area);
  });
});

describe('seleção livre', () => {
  const part = (index) => $(`[data-view-part="${index}"]`).firstChild;

  test('no TXT, é o pedaço do original, com as linhas em branco e os espaços', async () => {
    await show(CHORDS, 'cifra.txt');
    select(part(0), 0, part(1), 11);
    expect(screen.text).toBe('      G       C\nO sol entrou\n\n\n   D7    G');
    // As pontas nas bordas do texto, e não dentro de uma parte.
    const view = $('[data-view]');
    select(view, 0, view, view.childNodes.length);
    expect(screen.text).toBe(CHORDS.trimEnd());
  });

  test('continua ao mudar de parte e sai ao tocar no texto ou marcar uma parte', async () => {
    await show('# Um\nabc def\n# Dois\nghi', 'aula.md');
    const pick = () => {
      const paragraph = $('[data-view] p').firstChild;
      select(paragraph, 0, paragraph, 3);
    };
    pick();
    expect(screen.text).toBe('abc');
    $('[data-step="1"]').click();
    expect(screen.excerpt().titulo).toBe('aula — Um');
    document.getSelection().removeAllRanges();
    $('[data-view]').click();
    expect(screen.free).toBe('');
    pick();
    // O clique que termina a seleção não a desfaz.
    $('[data-view]').click();
    expect(screen.free).toBe('ghi');
    check(0, false);
    expect(screen.free).toBe('');
  });

  test('só espaços ou só o vão entre as partes não vale como seleção', async () => {
    await show('Um dois.\n\nTrês.', 'a.txt');
    select(part(0), 2, part(0), 3);
    expect(screen.free).toBe('');
    const view = $('[data-view]');
    select(view, 0, view, 1);
    expect(screen.free).toBe('');
  });

  test('um triplo clique no fim termina fora do arquivo e vale o parágrafo todo', async () => {
    await show('Um dois.\n\nTrês quatro.', 'a.txt');
    const outside = document.createElement('p');
    outside.textContent = 'fora';
    $('[data-view]').after(outside);
    select(part(1), 0, outside, 0);
    expect(screen.free).toBe('Três quatro.');
    // Com texto de fora na seleção, ela não é do arquivo.
    select(part(0), 0, outside.firstChild, 2);
    expect(screen.free).toBe('Três quatro.');
    const before = document.createElement('p');
    before.textContent = 'antes';
    $('[data-view]').before(before);
    select(before.firstChild, 5, part(0), 2);
    expect(screen.free).toBe('Um');
    select(before.firstChild, 0, part(1), 4);
    expect(screen.free).toBe('Um');
    select(before.firstChild, 0, outside.firstChild, 2);
    expect(screen.free).toBe('Um');
  });

  test('o mesmo texto em outra seção leva o nome da seção nova', async () => {
    await show('# Um\nrefrão\n# Dois\nrefrão', 'aula.md');
    const pick = () => {
      const paragraph = $('[data-view] p').firstChild;
      select(paragraph, 0, paragraph, 6);
    };
    pick();
    $('[data-step="1"]').click();
    pick();
    expect(screen.excerpt().titulo).toBe('aula — Dois');
  });
});
