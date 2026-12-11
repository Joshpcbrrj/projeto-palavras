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
import { decodePackage, validatePackage } from '../pdf/format.js';
import {
  ImportError,
  ORIGINS,
  openNotebookEntry,
  notebookEntryWithoutMarker,
  parseText,
} from '../pdf/importer.js';
import { readNotebookMarker } from '../study/notebook-copy.js';
import { combineLanguages, detectLanguage } from '../text/language.js';
import { getFflate } from './libs.js';
import { EPUB_MIME_TYPE } from './exporter.js';

const NS_DC = 'http://purl.org/dc/elements/1.1/';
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

function extension(name) {
  return String(name || '')
    .toLowerCase()
    .split('.')
    .pop();
}

/** Arquivo EPUB, pela extensão ou pelo tipo informado pelo navegador. */
export function isEpubFile(file) {
  return extension(file?.name) === 'epub' || file?.type === EPUB_MIME_TYPE;
}

function parseXml(content, type) {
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

/** Texto visível de um nó, com quebras de linha entre blocos (parágrafos, títulos, itens). */
function nodeText(node) {
  if (node.nodeType === 3) return node.nodeValue.replace(/\s+/g, ' ');
  if (node.nodeType !== 1) return '';
  const name = node.localName.toLowerCase();
  if (IGNORED.has(name)) return '';
  if (name === 'br') return '\n';
  if (name === 'pre') return `\n${node.textContent}\n`;
  const inner = [...node.childNodes].map(nodeText).join('');
  return BLOCKS.has(name) ? `\n${inner}\n` : inner;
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
function chapterBody(content) {
  const doc =
    parseXml(content, 'application/xhtml+xml') ||
    new DOMParser().parseFromString(content, 'text/html');
  return doc.getElementsByTagName('body')[0] || doc.documentElement;
}

/** Texto de um capítulo XHTML. */
export function extractChapterText(content) {
  const body = chapterBody(content);
  // O sumário interno (nav epub:type="toc") repete os títulos: fica de fora.
  for (const nav of [...body.getElementsByTagName('nav')]) nav.remove();
  return cleanLines(nodeText(body));
}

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

/**
 * Abre um EPUB e devolve o material (ou a entrada do Caderno). Assíncrona por causa da
 * soma de verificação do Caderno completo (`crypto.subtle`).
 * @param {Uint8Array} bytes
 * @param {string} fileName
 * @param {object} options
 * @param {Function} options.unzipSync função `unzipSync` do fflate
 * @returns {Promise<object>}
 */
export async function parseEpub(bytes, fileName, { unzipSync }) {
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

  // Caderno de Estudos: marcador próprio, verificado antes do pacote de material. No
  // completo, a cópia é o arquivo caderno.json, conferido byte a byte pela soma.
  const marker = readNotebookMarker(opf);
  if (marker) {
    const json = binaries[resolvePath(opfPath, NOTEBOOK_COPY)] || null;
    return openNotebookEntry(marker, fileName, { json });
  }

  // 1. Pacote embutido pelo app: o mesmo dado que o PDF guarda nas propriedades.
  const pkg = decodePackage(opf);
  if (pkg) return { ...pkg, fileName, origin: ORIGINS.PACKAGE };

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
  const chapters = paths
    .filter((path) => {
      if (!tocs.has(path) && !titles.size) return true;
      const title = tocTitle(files[path]);
      return title === null || !(tocs.has(path) || titles.has(title));
    })
    .map((path) => files[path]);
  const text = chapters.map(extractChapterText).filter(Boolean).join('\n\n');
  if (!text.trim()) {
    throw new ImportError(`"${fileName}" não tem texto legível (pode conter só imagens).`);
  }
  const withoutMarker = notebookEntryWithoutMarker(text, fileName);
  if (withoutMarker) return withoutMarker;

  const material = parseText(text, fileName);
  if (material.origin !== ORIGINS.FREE_TEXT) return material;
  const title = opfDoc.getElementsByTagNameNS(NS_DC, 'title')[0]?.textContent.trim();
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
  return { ...adjusted, fileName, origin: ORIGINS.FREE_TEXT };
}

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
