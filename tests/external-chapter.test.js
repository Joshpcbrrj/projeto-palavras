import { expect, test, vi } from 'vitest';
import { cleanExternalChapter } from '../js/ui/externalChapter.js';
import { extractChapterText } from '../js/epub/importer.js';
import { chapter } from './helpers/external-files.js';

const clean = (body, options = {}) => {
  const { conteudo, idioma } = cleanExternalChapter(chapter(body), {
    image: () => null,
    ...options,
  });
  const page = document.createElement('div');
  page.append(conteudo);
  return { page, idioma };
};
const words = (text) => text.split(/\s+/).filter(Boolean);

test('blocos fora da lista ficam como blocos simples, com o texto igual ao extraído (D2)', () => {
  const body =
    '<main><article><h1>Title</h1><blockquote><p>A quote.</p></blockquote><figure><figcaption>Legend</figcaption></figure><pre>a   b\nc</pre><dl><dt>T</dt><dd>D</dd></dl><p><cite>Book</cite> <u>x</u></p></article></main>';
  const { page, idioma } = clean(body);
  expect(words(page.innerHTML.replace(/<[^>]+>/g, ' '))).toEqual(
    words(extractChapterText(chapter(body)))
  );
  expect(page.querySelector('blockquote, article, main, figure, pre')).toBeNull();
  expect(page.querySelector('.file-page__pre').textContent).toBe('a   b\nc');
  expect(page.querySelector('h1')).toBeNull();
  expect(page.querySelector('h3').textContent).toBe('Title');
  expect(idioma).toBe('en');
});

test('script, formulário, estilo, quadro, SVG, classes e endereços não passam', () => {
  const image = vi.fn(() => null);
  const { page } = clean(
    '<nav><a href="a.xhtml">toc</a></nav><script>globalThis.hacked = 1</script><style>p{}</style><form action="https://a.b"><input/><button>go</button></form><iframe src="https://a.b"></iframe><object data="x">o</object><svg><text>s</text></svg><video src="https://a.b/v">v</video><p class="btn screen" id="app" onclick="hacked()" style="color:red" data-study="texto" title="ok">Text <a href="https://a.b" >link</a><img src="https://a.b/c.png" alt="c"/></p>',
    { image }
  );
  expect(page.innerHTML).toBe('<p title="ok">Text <a>link</a></p>');
  expect(globalThis.hacked).toBeUndefined();
});

test('uma imagem do arquivo entra como dados; um tipo desconhecido não', () => {
  const image = vi.fn(() => new Uint8Array([1, 2, 3]));
  const { page } = clean('<img src="i/a.PNG" alt="A"/><img src="b.gif"/><img src="c.svg"/><img/>', {
    image,
  });
  expect([...page.querySelectorAll('img')].map((img) => img.getAttribute('src'))).toEqual([
    'data:image/png;base64,AQID',
    'data:image/gif;base64,AQID',
  ]);
  expect(page.querySelector('img').alt).toBe('A');
});

test('um capítulo que divide o arquivo com outros mostra só o pedaço dele', () => {
  const body =
    '<p>Before</p><section id="a"><h2>A</h2><p>one</p></section><h2 id="b">B</h2><p>two</p>';
  const show = (...wanted) =>
    clean(body, { anchors: new Set(['a', 'b']), wanted: new Set(wanted) }).page.textContent;
  expect(show(null)).toBe('Before');
  expect(show('a')).toBe('Aone');
  expect(show('b')).toBe('Btwo');
  expect(show('a', 'b')).toBe('AoneBtwo');
});

test('idioma por atributo xml:lang, comentários e imagem sem endereço', () => {
  const { page } = clean('<!-- nota --><p xml:lang="fr">Bonjour</p><img alt="x"/>');
  expect(page.innerHTML).toBe('<p lang="fr">Bonjour</p>');
});

test('um XHTML quebrado ainda aparece', () => {
  const { conteudo } = cleanExternalChapter('<html><body><p>Open & broken<p>Two</body>', {
    image: () => null,
  });
  expect(conteudo.textContent).toContain('Open & broken');
});
