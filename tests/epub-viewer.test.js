/**
 * Visualizador do EPUB do Caderno (Prompt 26): o capítulo é desenhado na página a partir do
 * XHTML limpo (nada do arquivo é executado), com o estilo restrito ao visualizador, navegação
 * pelos links do sumário, as marcas das seções e a leitura da seleção de texto.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';

const { TYPES } = await import('../js/config.js');
const { buildNotebookEpubFiles } = await import('../js/epub/notebook.js');
const { createNotebookFromMaterial, appendLessonFromMaterial } =
  await import('../js/study/notebook-material.js');
const { ALLOWED_ELEMENTS, cleanChapter, createEpubViewer, epubChapters, scopeStylesheet } =
  await import('../js/ui/epubViewer.js');

const DAY = new Date(2026, 11, 1, 9, 0);

function makeFiles() {
  let notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Palavras', idioma: 'en-US', itens: ['cat', 'dog', 'bird'] },
    { titulo: 'Meu Caderno', hoje: DAY }
  );
  notebook = appendLessonFromMaterial(
    notebook,
    { tipo: TYPES.TEXT, titulo: 'Texto', idioma: 'en-US', texto: 'One.\n\nTwo.\nThree.' },
    { hoje: DAY }
  );
  return buildNotebookEpubFiles(notebook, { hoje: DAY, marcarItens: true }).arquivos;
}

const chapter = (body, extra = '') => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">
<head><meta charset="utf-8"/><title>Capítulo</title>${extra}</head>
<body>${body}</body>
</html>`;

const html = (fragment) => {
  const div = document.createElement('div');
  div.append(fragment);
  return div.innerHTML;
};

afterEach(() => {
  document.body.innerHTML = '';
  delete globalThis.hacked;
});

describe('scopeStylesheet', () => {
  test('cada seletor ganha o escopo; body vira o próprio escopo; regras com @ saem', () => {
    const css = `body { margin: 0; }
h1, .item p { color: red; }
@media print { p { color: blue; } }
html { font-size: 1em; }`;
    expect(scopeStylesheet(css, '.epub-page')).toBe(
      [
        '.epub-page { margin: 0; }',
        '.epub-page h1, .epub-page .item p { color: red; }',
        '.epub-page { font-size: 1em; }',
      ].join('\n')
    );
  });
});

describe('cleanChapter', () => {
  test('scripts, estilos, quadros, formulários, atributos on*, style e id ficam de fora', () => {
    const files = {};
    const xhtml = chapter(
      `<section id="s" epub:type="chapter" onclick="globalThis.hacked = 1">
<script>globalThis.hacked = 2</script><style>p { color: red }</style>
<p class="item" style="color: red" data-item="0" title="t">cat <img src="x" onerror="globalThis.hacked = 3"/></p>
<iframe src="https://example.com"></iframe><object data="x"></object>
<form action="https://example.com"><input name="a"/></form>
<svg xmlns="http://www.w3.org/2000/svg"><script>globalThis.hacked = 4</script></svg>
</section>`,
      '<script>globalThis.hacked = 5</script>'
    );
    const { titulo, idioma, conteudo } = cleanChapter(xhtml, files);
    document.body.append(conteudo);
    expect(titulo).toBe('Capítulo');
    expect(idioma).toBe('en');
    const out = document.body.innerHTML;
    expect(out).not.toMatch(/script|style=|onclick|onerror|iframe|object|form|input|svg|id=/);
    expect(document.querySelector('p.item').dataset.item).toBe('0');
    expect(document.querySelector('p.item').title).toBe('t');
    // A imagem que não é do pacote sai.
    expect(document.querySelector('img')).toBeNull();
    expect(globalThis.hacked).toBeUndefined();
    expect(ALLOWED_ELEMENTS.has('script')).toBe(false);
  });

  test('links: o capítulo do pacote vira navegação sem endereço; o externo fica só texto', () => {
    const files = { 'OEBPS/sessao-1.xhtml': '' };
    const { conteudo } = cleanChapter(
      chapter(
        '<p><a href="sessao-1.xhtml#x">Lição 1</a> <a href="https://example.com">site</a> <a href="sessao-9.xhtml">não existe</a> <a>vazio</a></p>'
      ),
      files
    );
    const links = [...conteudo.querySelectorAll('a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual([null, null, null, null]);
    expect(links[0].dataset.chapter).toBe('sessao-1.xhtml');
    expect(links[0].getAttribute('role')).toBe('link');
    expect(links[0].tabIndex).toBe(0);
    expect(links.slice(1).every((a) => !a.dataset.chapter)).toBe(true);
  });

  test('a imagem do pacote vira data:, com o tipo pela extensão', () => {
    const files = {
      'OEBPS/capa.png': new Uint8Array([137, 80, 78, 71]),
      'OEBPS/capa.gif': new Uint8Array([1]),
      'OEBPS/texto.png': 'não é imagem',
    };
    const { conteudo } = cleanChapter(
      chapter('<img src="capa.png" alt="Capa"/><img src="capa.gif" alt=""/><img src="texto.png"/>'),
      files
    );
    const images = [...conteudo.querySelectorAll('img')];
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute('src')).toBe('data:image/png;base64,iVBORw==');
    expect(images[0].alt).toBe('Capa');
  });

  test('XHTML inválido não desenha nada; sem título e sem idioma, vazio', () => {
    expect(html(cleanChapter('<html><body><p>aberto</body>', {}).conteudo)).toBe('');
    const bare = cleanChapter(
      '<html xmlns="http://www.w3.org/1999/xhtml"><body><p>ok</p><!-- nota --></body></html>',
      {}
    );
    expect(bare.titulo).toBe('');
    expect(bare.idioma).toBe('');
    expect(html(bare.conteudo)).toBe('<p>ok</p>');
  });
});

describe('epubChapters', () => {
  test('na ordem do spine, com o título e a lição de cada capítulo', () => {
    const chapters = epubChapters(makeFiles());
    expect(chapters.map((c) => c.arquivo)).toEqual([
      'capa.xhtml',
      'painel.xhtml',
      'nav.xhtml',
      'sessao-1.xhtml',
      'sessao-2.xhtml',
    ]);
    expect(chapters.map((c) => c.licao)).toEqual([null, null, null, 1, 2]);
    expect(chapters[0].titulo).toBe('Meu Caderno');
    expect(chapters[2].titulo).toBe('Sumário');
    expect(chapters[3].titulo).toBe('Palavras');
  });

  test('capítulo sem título usa o nome do arquivo', () => {
    const files = {
      'OEBPS/content.opf':
        '<package xmlns="http://www.idpf.org/2007/opf"><manifest><item id="a" href="a.xhtml"/></manifest><spine><itemref idref="a"/></spine></package>',
      'OEBPS/a.xhtml': '<html xmlns="http://www.w3.org/1999/xhtml"><body/></html>',
    };
    expect(epubChapters(files)).toEqual([{ arquivo: 'a.xhtml', titulo: 'a.xhtml', licao: null }]);
  });
});

describe('createEpubViewer', () => {
  function setup(options = {}) {
    document.body.innerHTML = '<div id="page"></div><p id="outside">fora</p>';
    const page = document.getElementById('page');
    const viewer = createEpubViewer(page, options);
    return { page, viewer };
  }

  test('desenha os capítulos, com as marcas das seções antes do primeiro item de cada uma', () => {
    const { page, viewer } = setup({ sectionLabel: (n) => `Seção ${n}` });
    expect(viewer.chapters).toEqual([]);
    expect(viewer.current).toBeNull();
    const chapters = viewer.load(makeFiles());
    expect(viewer.chapters).toBe(chapters);
    expect(viewer.show('nada.xhtml')).toBe(false);

    expect(
      viewer.show('sessao-1.xhtml', {
        starts: [
          { pagina: 1, item: 0 },
          { pagina: 2, item: 2 },
          { pagina: 3, item: 9 },
        ],
      })
    ).toBe(true);
    expect(viewer.current.licao).toBe(1);
    expect(page.getAttribute('lang')).toBe('en-US');
    const marks = [...page.querySelectorAll('[data-section]')];
    expect(marks.map((m) => m.textContent)).toEqual(['Seção 1', 'Seção 2']);
    // Na lista, a marca fica dentro do item, no começo: o <ol> continua só com <li>.
    expect(marks[0].parentElement.dataset.item).toBe('0');
    expect(marks[0].parentElement.firstElementChild).toBe(marks[0]);
    expect(marks[1].parentElement.dataset.item).toBe('2');
    for (const list of page.querySelectorAll('ol, ul')) {
      expect([...list.children].every((child) => child.tagName === 'LI')).toBe(true);
    }

    viewer.show('sessao-2.xhtml', { starts: [{ pagina: 1, item: 0 }] });
    expect(page.querySelector('[data-section="1"]').nextElementSibling.dataset.paragrafo).toBe('0');
    expect(page.querySelectorAll('[data-paragrafo]')).toHaveLength(3);

    // Sem marca, sem rolagem.
    expect(viewer.scrollToSection(5)).toBe(false);
    const scroll = vi.fn();
    page.querySelector('[data-section="1"]').scrollIntoView = scroll;
    expect(viewer.scrollToSection(1)).toBe(true);
    expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' });

    // Sem o rótulo, o número.
    const plain = setup();
    plain.viewer.load(makeFiles());
    plain.viewer.show('sessao-1.xhtml', { starts: [{ pagina: 1, item: 0 }] });
    expect(plain.page.querySelector('[data-section]').textContent).toBe('1');
  });

  test('os links do sumário trocam de capítulo, por clique e por Enter; os externos não', () => {
    const onNavigate = vi.fn();
    const { page, viewer } = setup({ onNavigate });
    viewer.load(makeFiles());
    viewer.show('nav.xhtml');
    const link = page.querySelector('[data-chapter="sessao-2.xhtml"]');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.querySelector('span').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(onNavigate).toHaveBeenCalledWith('sessao-2.xhtml');

    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    page.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(onNavigate).toHaveBeenCalledTimes(2);

    viewer.show('capa.xhtml');
    const site = page.querySelector('a:not([data-chapter])');
    const external = new MouseEvent('click', { bubbles: true, cancelable: true });
    site.dispatchEvent(external);
    expect(external.defaultPrevented).toBe(true);
    const text = new MouseEvent('click', { bubbles: true, cancelable: true });
    page.querySelector('h1').dispatchEvent(text);
    expect(text.defaultPrevented).toBe(false);
    expect(onNavigate).toHaveBeenCalledTimes(2);

    // Sem o ouvinte, o clique no link não faz nada além de não sair da página.
    const quiet = setup();
    quiet.viewer.load(makeFiles());
    quiet.viewer.show('nav.xhtml');
    quiet.page.querySelector('[data-chapter]').click();
  });

  test('a seleção de texto é lida só dentro do capítulo', () => {
    const { page, viewer } = setup();
    viewer.load(makeFiles());
    viewer.show('sessao-1.xhtml');
    const selection = document.getSelection();
    selection.removeAllRanges();
    expect(viewer.selectedText()).toBe('');

    const range = document.createRange();
    range.selectNodeContents(page.querySelector('[data-item="1"] .item'));
    selection.addRange(range);
    expect(viewer.selectedText()).toBe('dog');

    selection.removeAllRanges();
    const outside = document.createRange();
    outside.selectNodeContents(document.getElementById('outside'));
    selection.addRange(outside);
    expect(viewer.selectedText()).toBe('');

    vi.spyOn(document, 'getSelection').mockReturnValue(null);
    expect(viewer.selectedText()).toBe('');
  });

  test('destroy limpa a página e para de ouvir os cliques', () => {
    const onNavigate = vi.fn();
    const { page, viewer } = setup({ onNavigate });
    viewer.load(makeFiles());
    viewer.show('nav.xhtml');
    const link = page.querySelector('[data-chapter]');
    viewer.destroy();
    expect(page.children).toHaveLength(0);
    expect(viewer.current).toBeNull();
    expect(viewer.chapters).toEqual([]);
    page.append(link);
    link.click();
    expect(onNavigate).not.toHaveBeenCalled();
  });
});
