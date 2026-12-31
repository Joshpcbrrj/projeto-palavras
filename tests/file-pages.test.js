import { describe, expect, test, vi } from 'vitest';
import * as fflate from 'fflate';
import { readExternalFile } from '../js/services/external-file.js';
import { createFilePages } from '../js/ui/filePages.js';
import { chapter, epubFile } from './helpers/external-files.js';

describe('páginas de um arquivo de fora', () => {
  const book = async (files, nav) => {
    const opened = await readExternalFile(new File([epubFile(files, { nav })], 'a.epub'), {
      loadZip: async () => fflate,
    });
    const pages = createFilePages(opened);
    const shown = [];
    for (const index of opened.doc.parts.keys()) {
      await pages.show(index);
      shown.push(pages.element.textContent);
    }
    return { shown, texts: opened.doc.parts.map((part) => part.text) };
  };

  test('EPUB: a âncora no próprio corpo do capítulo ou dentro de um bloco pre não esconde o texto', async () => {
    const files = {
      'a.xhtml': chapter('<p>one</p>').replace('<body>', '<body id="top">'),
      'b.xhtml': chapter('<p>two</p><pre>code <b id="in">x</b></pre><p>end</p>'),
    };
    const { shown } = await book(
      files,
      '<li><a href="a.xhtml#top">A</a></li><li><a href="b.xhtml#in">B</a></li>'
    );
    expect(shown).toEqual(['one', 'twocode xend']);
  });

  test('EPUB: dois capítulos do sumário no mesmo arquivo mostram cada um o seu', async () => {
    const files = { 'a.xhtml': chapter('<h1 id="x">A</h1><p>one</p><h1 id="y">B</h1><p>two</p>') };
    const { shown, texts } = await book(
      files,
      '<li><a href="a.xhtml#x">A</a></li><li><a href="a.xhtml#y">B</a></li>'
    );
    expect(shown).toEqual(['Aone', 'Btwo']);
    expect(texts).toEqual(['A\n\none', 'B\n\ntwo']);
  });

  test('EPUB: um capítulo feito de dois pedaços do mesmo arquivo aparece inteiro', async () => {
    const opened = {
      doc: {
        parts: [
          {
            pieces: [
              { file: 'a', anchor: null },
              { file: 'a', anchor: 'x' },
            ],
          },
        ],
      },
      book: {
        chapter: () => chapter('<p>one</p><p id="x">two</p>'),
        anchors: () => new Set(['x']),
        image: () => null,
      },
    };
    const pages = createFilePages(opened);
    await pages.show(0);
    expect(pages.element.textContent).toBe('onetwo');
  });

  test('EPUB: o capítulo inteiro, com os arquivos dele e as imagens de dentro', async () => {
    const nav = '<li><a href="a.xhtml">A</a></li><li><a href="c.xhtml">C</a></li>';
    const bytes = epubFile(
      {
        'a.xhtml': chapter('<p>one</p><img src="i.png" alt="pic"/>'),
        'b.xhtml': chapter('<p>two</p>'),
        'c.xhtml': chapter('<p>three</p>'),
        'i.png': new Uint8Array([1, 2, 3]),
      },
      { nav }
    );
    const opened = await readExternalFile(new File([bytes], 'a.epub'), {
      loadZip: async () => fflate,
    });
    const pages = createFilePages(opened);
    expect(await pages.show(0)).toBe(true);
    expect(pages.element.textContent).toBe('onetwo');
    expect(pages.element.lang).toBe('en');
    expect(pages.element.querySelector('img').src).toBe('data:image/png;base64,AQID');
    await pages.show(1);
    expect(pages.element.textContent).toBe('three');
    pages.close();
    expect(pages.element.childNodes).toHaveLength(0);
  });

  test('PDF: a página pedida; fechar não toca no documento, que é de quem o abriu', async () => {
    const calls = [];
    const pdf = {
      destroy: vi.fn(),
      getPage: async (n) => ({
        getViewport: ({ scale }) => ({ width: 200 * scale, height: 300 * scale }),
        render: () => ({ promise: Promise.resolve(), cancel() {} }),
        streamTextContent: () => calls.push(n),
      }),
    };
    class TextLayer {
      async render() {}
      cancel() {}
    }
    const pages = createFilePages({ pdf }, { loadPdfJs: async () => ({ TextLayer }) });
    pages.element.querySelector('canvas').getContext = () => ({});
    expect(await pages.show(4)).toBe(true);
    expect(calls).toEqual([5]);
    expect(pages.element.querySelector('canvas').getAttribute('aria-hidden')).toBe('true');
    pages.close();
    expect(pdf.destroy).not.toHaveBeenCalled();
    expect(await pages.show(0)).toBe(false);
  });
});
