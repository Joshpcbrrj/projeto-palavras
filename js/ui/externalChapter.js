/**
 * Desenho de um capítulo de um EPUB de fora do app (Prompt 5), para o visualizador de arquivos.
 *
 * O capítulo é lido pelo `DOMParser` (que não executa nada) e reconstruído com a lista de elementos
 * do Gerenciar (`ALLOWED_ELEMENTS`). Um bloco de texto fora dela (`blockquote`, `article`, `pre`…)
 * vira um bloco simples, para o texto não sumir; `script`, `style`, formulários, quadros e SVG saem
 * com o conteúdo. Nenhum estilo, classe, `id` ou endereço do livro passa: uma classe do livro
 * pegaria o estilo do app. As imagens são só as de dentro do arquivo, como `data:`.
 */

import { anchorOf, chapterBody } from '../epub/importer.js';
import { ALLOWED_ELEMENTS, IMAGE_TYPES, dataUrl } from './epubViewer.js';

const EXTERNAL_IMAGES = { ...IMAGE_TYPES, gif: 'image/gif' };
const ATTRIBUTES = ['title', 'alt', 'colspan', 'rowspan', 'scope'];
/** Blocos de texto que viram `div`; um elemento de linha desconhecido vira `span`. */
const BLOCKS = new Set(
  'address article aside blockquote center dd details dl dt figcaption figure footer header hgroup main pre summary'.split(
    ' '
  )
);
/** Saem com o conteúdo. O sumário interno (`nav`) também fica fora do texto extraído. */
const DROPPED = new Set(
  'applet audio base button canvas datalist embed form frame frameset head iframe input link math meta nav noscript object script select style svg template textarea title video'.split(
    ' '
  )
);

/** O nome do elemento na página. Os títulos descem dois níveis: o h1 e o h2 são da tela. */
function pageName(name) {
  const [, level] = name.match(/^h([1-6])$/) ?? [];
  if (level) return `h${Math.min(6, Number(level) + 2)}`;
  if (ALLOWED_ELEMENTS.has(name)) return name;
  return BLOCKS.has(name) ? 'div' : 'span';
}

/**
 * @param {string} content o XHTML do capítulo
 * @param {object} options
 * @param {(address: string) => Uint8Array|null} options.image bytes de uma imagem do arquivo
 * @param {Set<string>} [options.anchors] âncoras em que o arquivo se divide
 * @param {Set<string|null>} [options.wanted] os pedaços mostrados; null é o começo do arquivo
 * @returns {{idioma: string, conteudo: DocumentFragment}}
 */
export function cleanExternalChapter(
  content,
  { image, anchors = new Set(), wanted = new Set([null]) }
) {
  const body = chapterBody(content);
  const found = new Set();
  let shown = wanted.has(null);

  /** Uma âncora do sumário começa outro pedaço do arquivo. */
  function enter(node) {
    const anchor = anchorOf(node, anchors);
    if (anchor === undefined || found.has(anchor)) return;
    found.add(anchor);
    shown = wanted.has(anchor);
  }

  function clean(node) {
    if (node.nodeType === 3) return shown ? document.createTextNode(node.nodeValue) : null;
    if (node.nodeType !== 1) return null;
    const name = node.localName.toLowerCase();
    if (DROPPED.has(name)) return null;
    enter(node);
    const startsShown = shown;
    const element = document.createElement(pageName(name));
    if (name === 'pre') element.className = 'file-page__pre';
    for (const attribute of ATTRIBUTES) {
      if (node.hasAttribute(attribute))
        element.setAttribute(attribute, node.getAttribute(attribute));
    }
    const language = node.getAttribute('lang') || node.getAttribute('xml:lang');
    if (language) element.lang = language;
    if (name === 'img') {
      const address = node.getAttribute('src') || '';
      const mime = EXTERNAL_IMAGES[address.split('.').pop().toLowerCase()];
      const bytes = shown && mime && image(address);
      if (!bytes) return null;
      element.src = dataUrl(bytes, mime);
    }
    element.append(...cleanChildren(node));
    return startsShown || element.hasChildNodes() ? element : null;
  }
  const cleanChildren = (node) => [...node.childNodes].map(clean).filter(Boolean);

  const root = body.ownerDocument.documentElement;
  enter(body);
  const conteudo = document.createDocumentFragment();
  conteudo.append(...cleanChildren(body));
  return { idioma: root.getAttribute('lang') || root.getAttribute('xml:lang') || '', conteudo };
}
