/**
 * Leitura de arquivos EPUB para estudo e revisão, separada do importador de PDF.
 *
 * Ordem de interpretação (a mesma do PDF):
 * 1. pacote de dados embutido no OPF (EPUBs gerados pelo app) — fidelidade total;
 * 2. texto dos capítulos, na ordem de leitura (EPUBs de outras fontes), tratado como
 *    texto para ouvir, estudar frases ou extrair palavras.
 *
 * Todo o processamento acontece no navegador.
 */

import { LANGUAGES } from '../config.js';
import { readFileBytes } from '../core/dom.js';
import { decodePackage, validatePackage } from '../contracts/package.js';
import {
  extension,
  ImportError,
  ORIGINS,
  openNotebookEntry,
  notebookEntryWithoutMarker,
  parseText,
} from '../files/importer.js';
import { readNotebookMarker } from '../study/notebook-copy.js';
import { combineLanguages, detectLanguage } from '../text/language.js';
import { getFflate } from '../files/compression.js';
import { EPUB_MIME_TYPE } from './exporter.js';

const NS_DC = 'http://purl.org/dc/elements/1.1/';
const NS_OPF = 'http://www.idpf.org/2007/opf';
const NS_OPS = 'http://www.idpf.org/2007/ops';
const TEXTUAL = /\.(xml|opf|ncx|x?html?)$/i;
/** Cópia do JSON no EPUB do Caderno completo (P10), ao lado do OPF. */
const NOTEBOOK_COPY = 'caderno.json';
const IGNORED = new Set(['head', 'script', 'style', 'template', 'svg', 'math', 'rt', 'rp']);
const BLOCKS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'body',
  'dd',
  'div',
  'dl',
  'dt',
  'figcaption',
  'figure',
  'footer',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'td',
  'th',
  'tr',
  'ul',
]);

/** Arquivo EPUB, pela extensão ou pelo tipo informado pelo navegador. */
export function isEpubFile(file) {
  return extension(file?.name) === 'epub' || file?.type === EPUB_MIME_TYPE;
}

export function parseXml(content, type) {
  const doc = new DOMParser().parseFromString(content, type);
  return doc.getElementsByTagName('parsererror').length ? null : doc;
}

/** Caminho de um recurso relativo ao arquivo que o referencia (resolve `./` e `../`). */
export function resolvePath(base, relative) {
  const withoutFragment = String(relative).split('#')[0];
  let decoded = withoutFragment;
  try {
    decoded = decodeURIComponent(withoutFragment);
  } catch {
    // Mantém o caminho original quando o escape é inválido.
  }
  const parts = base.split('/').slice(0, -1);
  for (const part of decoded.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/');
}

/** Separa os pedaços de um capítulo. O XML e o HTML não aceitam este caractere no texto. */
const PIECE_MARK = '\0';

/**
 * Texto visível de um nó, com quebras de linha entre blocos (parágrafos, títulos, itens).
 * @param {Node} node
 * @param {(element: Element) => boolean} startsPiece um pedaço novo começa neste elemento?
 */
function nodeText(node, startsPiece) {
  if (node.nodeType === 3) return node.nodeValue.replace(/\s+/g, ' ');
  if (node.nodeType !== 1) return '';
  const name = node.localName.toLowerCase();
  if (IGNORED.has(name)) return '';
  const mark = startsPiece(node) ? PIECE_MARK : '';
  if (name === 'br') return `${mark}\n`;
  if (name === 'pre') return `${mark}\n${node.textContent}\n`;
  const inner = [...node.childNodes].map((child) => nodeText(child, startsPiece)).join('');
  return mark + (BLOCKS.has(name) ? `\n${inner}\n` : inner);
}

function cleanLines(text) {
  return text
    .split('\n')
    .map((line) => line.replace(/[ \t\u00A0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Corpo de um capítulo XHTML (com alternativa para HTML não estrito). */
export function chapterBody(content) {
  const doc =
    parseXml(content, 'application/xhtml+xml') ||
    new DOMParser().parseFromString(content, 'text/html');
  return doc.getElementsByTagName('body')[0] || doc.documentElement;
}

/** Nome de um elemento como destino de um link (`id` ou, nos livros antigos, `<a name>`). */
export const anchorOf = (element, anchors) =>
  [element.getAttribute('id'), element.getAttribute('name')].find((name) => anchors.has(name));

/**
 * O texto de um capítulo XHTML, dividido nas âncoras pedidas. O primeiro pedaço, sem âncora, é o
 * que vem antes delas; uma âncora que não existe não tem pedaço.
 * @param {string} content
 * @param {Set<string>} [anchors]
 * @returns {{anchor: string|null, text: string, image: boolean}[]} `image`: o pedaço tem imagem
 */
export function chapterPieces(content, anchors = new Set()) {
  const body = chapterBody(content);
  // O sumário interno (nav epub:type="toc") repete os títulos: fica de fora.
  for (const nav of [...body.getElementsByTagName('nav')]) nav.remove();
  const found = [null];
  const images = new Set();
  const raw = nodeText(body, (element) => {
    const anchor = anchorOf(element, anchors);
    const starts = anchor !== undefined && !found.includes(anchor);
    if (starts) found.push(anchor);
    if (element.localName.toLowerCase() === 'img') images.add(found.at(-1));
    return starts;
  });
  return raw.split(PIECE_MARK).map((text, i) => ({
    anchor: found[i],
    text: cleanLines(text),
    image: images.has(found[i]),
  }));
}

/** Texto de um capítulo XHTML. */
export const extractChapterText = (content) => chapterPieces(content)[0].text;

/** Texto fora de links que um capítulo pode ter e ainda ser considerado só sumário. */
const TOC_LIMIT = 200;

/**
 * Título de um capítulo que é inteiro um sumário (tem links e, fora deles, só um
 * título curto), ou `null` quando o capítulo tem texto próprio. Assim, um sumário no
 * meio de um capítulo com texto nunca faz o texto sumir.
 */
function tocTitle(content) {
  const body = chapterBody(content);
  const links = [...body.getElementsByTagName('a')];
  if (!links.length) return null;
  for (const link of links) link.remove();
  const outside = body.textContent.replace(/\s+/g, ' ').trim();
  return outside.replace(/\s/g, '').length <= TOC_LIMIT ? outside : null;
}

/** O capítulo inteiro é um sumário. */
export function isTocOnly(content) {
  return tocTitle(content) !== null;
}

/**
 * Arquivos que o próprio EPUB aponta como sumário: `guide` (EPUB 2, comum em livros
 * convertidos de MOBI) e `landmarks` do documento de navegação (EPUB 3).
 */
function tocTargets(opfDoc, opfPath, items, files) {
  const targets = new Set();
  for (const ref of opfDoc.getElementsByTagName('reference')) {
    if ((ref.getAttribute('type') || '').toLowerCase() === 'toc') {
      targets.add(resolvePath(opfPath, ref.getAttribute('href') || ''));
    }
  }
  for (const item of items.filter(isNavigation)) {
    const navPath = resolvePath(opfPath, item.getAttribute('href'));
    const doc = files[navPath] && parseXml(files[navPath], 'application/xhtml+xml');
    for (const a of doc ? doc.getElementsByTagName('a') : []) {
      const type = a.getAttributeNS(NS_OPS, 'type') || '';
      if (/\btoc\b/.test(type)) targets.add(resolvePath(navPath, a.getAttribute('href') || ''));
    }
  }
  return targets;
}

const isNavigation = (item) => /\bnav\b/.test(item.getAttribute('properties') || '');

/** Código de idioma do app correspondente ao `dc:language` (ex.: "en" → "en-US"). */
export function epubLanguage(code) {
  const value = String(code || '')
    .trim()
    .replace(/_/g, '-');
  if (!value) return '';
  const exact = Object.keys(LANGUAGES).find((key) => key.toLowerCase() === value.toLowerCase());
  if (exact) return exact;
  const base = value.split(/[-_]/)[0].toLowerCase();
  return Object.keys(LANGUAGES).find((key) => key.split('-')[0] === base) || '';
}

function decompress(bytes, fileName, unzipSync) {
  try {
    return unzipSync(bytes, {
      filter: (file) =>
        TEXTUAL.test(file.name) ||
        file.name === 'mimetype' ||
        file.name.split('/').pop() === NOTEBOOK_COPY,
    });
  } catch {
    throw new ImportError(`Não foi possível abrir "${fileName}". O EPUB pode estar corrompido.`);
  }
}

/** Os arquivos de texto do pacote, o caminho e o conteúdo do OPF, e o erro de estrutura. */
function openPackage(bytes, fileName, unzipSync) {
  const binaries = decompress(bytes, fileName, unzipSync);
  const decoder = new TextDecoder();
  const files = Object.fromEntries(
    Object.entries(binaries)
      .filter(([path]) => !path.endsWith(`/${NOTEBOOK_COPY}`))
      .map(([path, data]) => [path, decoder.decode(data)])
  );
  const invalid = () =>
    new ImportError(`"${fileName}" não é um EPUB válido (estrutura não reconhecida).`);

  const container = files['META-INF/container.xml'];
  const containerDoc = container && parseXml(container, 'application/xml');
  const opfPath = containerDoc?.getElementsByTagName('rootfile')[0]?.getAttribute('full-path');
  const opf = opfPath && files[opfPath];
  if (!opf) throw invalid();
  return { binaries, files, opfPath, opf, invalid };
}

/** O EPUB foi gerado pelo app? Olha só o marcador e o pacote do OPF. */
export function isAppEpub(bytes, { unzipSync }) {
  const { opf } = openPackage(bytes, '', unzipSync);
  return Boolean(readNotebookMarker(opf) || decodePackage(opf));
}

const oneLine = (text) => (text ?? '').replace(/\s+/g, ' ').trim();

/** Quem o livro diz que é autor: sem o papel ou com o de autor. Ilustrador e tradutor ficam fora. */
function epubAuthor(opfDoc) {
  const roles = new Map(
    [...opfDoc.getElementsByTagName('meta')]
      .filter((meta) => meta.getAttribute('property') === 'role')
      .map((meta) => [meta.getAttribute('refines'), oneLine(meta.textContent)])
  );
  return [...opfDoc.getElementsByTagNameNS(NS_DC, 'creator')]
    .filter((creator) => {
      const role =
        creator.getAttributeNS(NS_OPF, 'role') || roles.get(`#${creator.getAttribute('id')}`);
      return !role || role === 'aut';
    })
    .map((creator) => oneLine(creator.textContent))
    .filter(Boolean)
    .join(', ');
}

/**
 * Lê um EPUB uma vez. Assíncrona por causa da soma de verificação do Caderno completo
 * (`crypto.subtle`). O de fora do app volta também com o que o visualizador usa (`source`, para o
 * `openBook` de `book.js`).
 * @param {Uint8Array} bytes
 * @param {string} fileName
 * @param {object} options
 * @param {Function} options.unzipSync função `unzipSync` do fflate
 * @returns {Promise<{material: object, source?: object}>}
 */
export async function readEpub(bytes, fileName, { unzipSync }) {
  const { binaries, files, opfPath, opf, invalid } = openPackage(bytes, fileName, unzipSync);

  // Caderno de Estudos: marcador próprio, verificado antes do pacote de material. No
  // completo, a cópia é o arquivo caderno.json, conferido byte a byte pela soma.
  const marker = readNotebookMarker(opf);
  if (marker) {
    const json = binaries[resolvePath(opfPath, NOTEBOOK_COPY)] || null;
    return { material: await openNotebookEntry(marker, fileName, { json }) };
  }

  // 1. Pacote embutido pelo app: o mesmo dado que o PDF guarda nas propriedades.
  const pkg = decodePackage(opf);
  if (pkg) return { material: { ...pkg, fileName, origin: ORIGINS.PACKAGE } };

  const opfDoc = parseXml(opf, 'application/xml');
  if (!opfDoc) throw invalid();
  if (/EncryptedData/.test(files['META-INF/encryption.xml'] || '')) {
    throw new ImportError(
      `"${fileName}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.`
    );
  }

  // 2. Texto dos capítulos, na ordem de leitura (spine).
  const manifest = new Map(
    [...opfDoc.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  const tocs = tocTargets(opfDoc, opfPath, [...manifest.values()], files);
  const paths = [...opfDoc.getElementsByTagName('itemref')]
    .map((ref) => manifest.get(ref.getAttribute('idref')))
    .filter((item) => item && !isNavigation(item))
    .map((item) => resolvePath(opfPath, item.getAttribute('href')))
    .filter((path) => files[path]);
  // Sumário que é um capítulo comum da leitura só repete títulos e fica de fora: o
  // apontado pelo próprio EPUB e cópias dele (só links, com o mesmo título), que a
  // conversão de MOBI às vezes deixa.
  const titles = new Set(
    paths
      .filter((path) => tocs.has(path))
      .map((path) => tocTitle(files[path]))
      .filter((title) => title !== null)
  );
  const chapters = paths.filter((path) => {
    if (!tocs.has(path) && !titles.size) return true;
    const title = tocTitle(files[path]);
    return title === null || !(tocs.has(path) || titles.has(title));
  });
  const text = chapters
    .map((path) => extractChapterText(files[path]))
    .filter(Boolean)
    .join('\n\n');
  if (!text.trim()) {
    throw new ImportError(`"${fileName}" não tem texto legível (pode conter só imagens).`);
  }
  const withoutMarker = notebookEntryWithoutMarker(text, fileName);
  if (withoutMarker) return { material: withoutMarker };

  const material = parseText(text, fileName);
  if (material.origin !== ORIGINS.FREE_TEXT) return { material };
  const title = oneLine(opfDoc.getElementsByTagNameNS(NS_DC, 'title')[0]?.textContent);
  // O idioma declarado pode estar errado (ex.: "en" em livro em português convertido
  // pelo Calibre): quando o texto mostra claramente outro idioma, vale o do texto.
  const language = combineLanguages(
    epubLanguage(opfDoc.getElementsByTagNameNS(NS_DC, 'language')[0]?.textContent),
    detectLanguage(text)
  );
  const adjusted = validatePackage({
    ...material,
    ...(title ? { titulo: title } : {}),
    ...(language ? { idioma: language, idiomaOrigem: language } : {}),
  });
  // Uma imagem só é descompactada quando o capítulo dela aparece.
  const extract = (path) => unzipSync(bytes, { filter: (file) => file.name === path })[path];
  return {
    material: { ...adjusted, fileName, origin: ORIGINS.FREE_TEXT },
    info: { title, author: epubAuthor(opfDoc), language },
    source: { files, opfPath, items: [...manifest.values()], chapters, extract },
  };
}

/**
 * Abre um EPUB e devolve o material (ou a entrada do Caderno).
 * @param {Uint8Array} bytes
 * @param {string} fileName
 * @param {{unzipSync: Function}} options
 * @returns {Promise<object>}
 */
export const parseEpub = async (bytes, fileName, options) =>
  (await readEpub(bytes, fileName, options)).material;

/**
 * Lê um arquivo EPUB selecionado pela pessoa.
 * @param {File} file
 * @param {object} [options]
 * @param {Function} [options.carregarZip] injetável para testes
 * @returns {Promise<object[]>} lista com o material (mesmo formato de `readFile`)
 */
export async function readEpubFile(file, { loadZip = getFflate } = {}) {
  const name = file.name || 'arquivo';
  if (!isEpubFile(file)) {
    throw new ImportError(
      `"${name}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.`
    );
  }
  const [buffer, { unzipSync }] = await Promise.all([readFileBytes(file), loadZip()]);
  return [await parseEpub(new Uint8Array(buffer), name, { unzipSync })];
}
