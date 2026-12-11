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
const TEXTUAIS = /\.(xml|opf|ncx|x?html?)$/i;
/** Cópia do JSON no EPUB do Caderno completo (P10), ao lado do OPF. */
const COPIA_CADERNO = 'caderno.json';
const IGNORADOS = new Set(['head', 'script', 'style', 'template', 'svg', 'math', 'rt', 'rp']);
const BLOCOS = new Set([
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

function extensao(nome) {
  return String(nome || '')
    .toLowerCase()
    .split('.')
    .pop();
}

/** Arquivo EPUB, pela extensão ou pelo tipo informado pelo navegador. */
export function isEpubFile(arquivo) {
  return extensao(arquivo?.name) === 'epub' || arquivo?.type === EPUB_MIME_TYPE;
}

function lerXml(conteudo, tipo) {
  const doc = new DOMParser().parseFromString(conteudo, tipo);
  return doc.getElementsByTagName('parsererror').length ? null : doc;
}

/** Caminho de um recurso relativo ao arquivo que o referencia (resolve `./` e `../`). */
export function resolvePath(base, relativo) {
  const semFragmento = String(relativo).split('#')[0];
  let decodificado = semFragmento;
  try {
    decodificado = decodeURIComponent(semFragmento);
  } catch {
    // Mantém o caminho original quando o escape é inválido.
  }
  const partes = base.split('/').slice(0, -1);
  for (const parte of decodificado.split('/')) {
    if (parte === '..') partes.pop();
    else if (parte && parte !== '.') partes.push(parte);
  }
  return partes.join('/');
}

/** Texto visível de um nó, com quebras de linha entre blocos (parágrafos, títulos, itens). */
function textoDoNo(no) {
  if (no.nodeType === 3) return no.nodeValue.replace(/\s+/g, ' ');
  if (no.nodeType !== 1) return '';
  const nome = no.localName.toLowerCase();
  if (IGNORADOS.has(nome)) return '';
  if (nome === 'br') return '\n';
  if (nome === 'pre') return `\n${no.textContent}\n`;
  const interno = [...no.childNodes].map(textoDoNo).join('');
  return BLOCOS.has(nome) ? `\n${interno}\n` : interno;
}

function limparLinhas(texto) {
  return texto
    .split('\n')
    .map((linha) => linha.replace(/[ \t\u00A0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Corpo de um capítulo XHTML (com alternativa para HTML não estrito). */
function corpoDoCapitulo(conteudo) {
  const doc =
    lerXml(conteudo, 'application/xhtml+xml') ||
    new DOMParser().parseFromString(conteudo, 'text/html');
  return doc.getElementsByTagName('body')[0] || doc.documentElement;
}

/** Texto de um capítulo XHTML. */
export function extractChapterText(conteudo) {
  const corpo = corpoDoCapitulo(conteudo);
  // O sumário interno (nav epub:type="toc") repete os títulos: fica de fora.
  for (const nav of [...corpo.getElementsByTagName('nav')]) nav.remove();
  return limparLinhas(textoDoNo(corpo));
}

/** Texto fora de links que um capítulo pode ter e ainda ser considerado só sumário. */
const LIMITE_SUMARIO = 200;

/**
 * Título de um capítulo que é inteiro um sumário (tem links e, fora deles, só um
 * título curto), ou `null` quando o capítulo tem texto próprio. Assim, um sumário no
 * meio de um capítulo com texto nunca faz o texto sumir.
 */
function tituloDeSumario(conteudo) {
  const corpo = corpoDoCapitulo(conteudo);
  const links = [...corpo.getElementsByTagName('a')];
  if (!links.length) return null;
  for (const link of links) link.remove();
  const fora = corpo.textContent.replace(/\s+/g, ' ').trim();
  return fora.replace(/\s/g, '').length <= LIMITE_SUMARIO ? fora : null;
}

/** O capítulo inteiro é um sumário. */
export function isTocOnly(conteudo) {
  return tituloDeSumario(conteudo) !== null;
}

/**
 * Arquivos que o próprio EPUB aponta como sumário: `guide` (EPUB 2, comum em livros
 * convertidos de MOBI) e `landmarks` do documento de navegação (EPUB 3).
 */
function alvosDeSumario(docOpf, caminhoOpf, itens, arquivos) {
  const alvos = new Set();
  for (const ref of docOpf.getElementsByTagName('reference')) {
    if ((ref.getAttribute('type') || '').toLowerCase() === 'toc') {
      alvos.add(resolvePath(caminhoOpf, ref.getAttribute('href') || ''));
    }
  }
  for (const item of itens.filter(ehNavegacao)) {
    const caminhoNav = resolvePath(caminhoOpf, item.getAttribute('href'));
    const doc = arquivos[caminhoNav] && lerXml(arquivos[caminhoNav], 'application/xhtml+xml');
    for (const a of doc ? doc.getElementsByTagName('a') : []) {
      const tipo = a.getAttributeNS(NS_OPS, 'type') || '';
      if (/\btoc\b/.test(tipo)) alvos.add(resolvePath(caminhoNav, a.getAttribute('href') || ''));
    }
  }
  return alvos;
}

const ehNavegacao = (item) => /\bnav\b/.test(item.getAttribute('properties') || '');

/** Código de idioma do app correspondente ao `dc:language` (ex.: "en" → "en-US"). */
export function epubLanguage(codigo) {
  const valor = String(codigo || '')
    .trim()
    .replace(/_/g, '-');
  if (!valor) return '';
  const exato = Object.keys(LANGUAGES).find((chave) => chave.toLowerCase() === valor.toLowerCase());
  if (exato) return exato;
  const base = valor.split(/[-_]/)[0].toLowerCase();
  return Object.keys(LANGUAGES).find((chave) => chave.split('-')[0] === base) || '';
}

function descompactar(bytes, nomeArquivo, unzipSync) {
  try {
    return unzipSync(bytes, {
      filter: (arquivo) =>
        TEXTUAIS.test(arquivo.name) ||
        arquivo.name === 'mimetype' ||
        arquivo.name.split('/').pop() === COPIA_CADERNO,
    });
  } catch {
    throw new ImportError(`Não foi possível abrir "${nomeArquivo}". O EPUB pode estar corrompido.`);
  }
}

/**
 * Abre um EPUB e devolve o material (ou a entrada do Caderno). Assíncrona por causa da
 * soma de verificação do Caderno completo (`crypto.subtle`).
 * @param {Uint8Array} bytes
 * @param {string} nomeArquivo
 * @param {object} opcoes
 * @param {Function} opcoes.unzipSync função `unzipSync` do fflate
 * @returns {Promise<object>}
 */
export async function parseEpub(bytes, nomeArquivo, { unzipSync }) {
  const binarios = descompactar(bytes, nomeArquivo, unzipSync);
  const decodificador = new TextDecoder();
  const arquivos = Object.fromEntries(
    Object.entries(binarios)
      .filter(([caminho]) => !caminho.endsWith(`/${COPIA_CADERNO}`))
      .map(([caminho, dados]) => [caminho, decodificador.decode(dados)])
  );
  const invalido = () =>
    new ImportError(`"${nomeArquivo}" não é um EPUB válido (estrutura não reconhecida).`);

  const container = arquivos['META-INF/container.xml'];
  const docContainer = container && lerXml(container, 'application/xml');
  const caminhoOpf = docContainer?.getElementsByTagName('rootfile')[0]?.getAttribute('full-path');
  const opf = caminhoOpf && arquivos[caminhoOpf];
  if (!opf) throw invalido();

  // Caderno de Estudos: marcador próprio, verificado antes do pacote de material. No
  // completo, a cópia é o arquivo caderno.json, conferido byte a byte pela soma.
  const marcador = readNotebookMarker(opf);
  if (marcador) {
    const json = binarios[resolvePath(caminhoOpf, COPIA_CADERNO)] || null;
    return openNotebookEntry(marcador, nomeArquivo, { json });
  }

  // 1. Pacote embutido pelo app: o mesmo dado que o PDF guarda nas propriedades.
  const pacote = decodePackage(opf);
  if (pacote) return { ...pacote, nomeArquivo, origem: ORIGINS.PACOTE };

  const docOpf = lerXml(opf, 'application/xml');
  if (!docOpf) throw invalido();
  if (/EncryptedData/.test(arquivos['META-INF/encryption.xml'] || '')) {
    throw new ImportError(
      `"${nomeArquivo}" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.`
    );
  }

  // 2. Texto dos capítulos, na ordem de leitura (spine).
  const manifesto = new Map(
    [...docOpf.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  const sumarios = alvosDeSumario(docOpf, caminhoOpf, [...manifesto.values()], arquivos);
  const caminhos = [...docOpf.getElementsByTagName('itemref')]
    .map((ref) => manifesto.get(ref.getAttribute('idref')))
    .filter((item) => item && !ehNavegacao(item))
    .map((item) => resolvePath(caminhoOpf, item.getAttribute('href')))
    .filter((caminho) => arquivos[caminho]);
  // Sumário que é um capítulo comum da leitura só repete títulos e fica de fora: o
  // apontado pelo próprio EPUB e cópias dele (só links, com o mesmo título), que a
  // conversão de MOBI às vezes deixa.
  const titulos = new Set(
    caminhos
      .filter((caminho) => sumarios.has(caminho))
      .map((caminho) => tituloDeSumario(arquivos[caminho]))
      .filter((titulo) => titulo !== null)
  );
  const capitulos = caminhos
    .filter((caminho) => {
      if (!sumarios.has(caminho) && !titulos.size) return true;
      const titulo = tituloDeSumario(arquivos[caminho]);
      return titulo === null || !(sumarios.has(caminho) || titulos.has(titulo));
    })
    .map((caminho) => arquivos[caminho]);
  const texto = capitulos.map(extractChapterText).filter(Boolean).join('\n\n');
  if (!texto.trim()) {
    throw new ImportError(`"${nomeArquivo}" não tem texto legível (pode conter só imagens).`);
  }
  const semMarcador = notebookEntryWithoutMarker(texto, nomeArquivo);
  if (semMarcador) return semMarcador;

  const material = parseText(texto, nomeArquivo);
  if (material.origem !== ORIGINS.TEXTO_LIVRE) return material;
  const titulo = docOpf.getElementsByTagNameNS(NS_DC, 'title')[0]?.textContent.trim();
  // O idioma declarado pode estar errado (ex.: "en" em livro em português convertido
  // pelo Calibre): quando o texto mostra claramente outro idioma, vale o do texto.
  const idioma = combineLanguages(
    epubLanguage(docOpf.getElementsByTagNameNS(NS_DC, 'language')[0]?.textContent),
    detectLanguage(texto)
  );
  const ajustado = validatePackage({
    ...material,
    ...(titulo ? { titulo } : {}),
    ...(idioma ? { idioma, idiomaOrigem: idioma } : {}),
  });
  return { ...ajustado, nomeArquivo, origem: ORIGINS.TEXTO_LIVRE };
}

/**
 * Lê um arquivo EPUB selecionado pela pessoa.
 * @param {File} arquivo
 * @param {object} [opcoes]
 * @param {Function} [opcoes.carregarZip] injetável para testes
 * @returns {Promise<object[]>} lista com o material (mesmo formato de `lerArquivo`)
 */
export async function readEpubFile(arquivo, { carregarZip = getFflate } = {}) {
  const nome = arquivo.name || 'arquivo';
  if (!isEpubFile(arquivo)) {
    throw new ImportError(
      `"${nome}" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.`
    );
  }
  const [buffer, { unzipSync }] = await Promise.all([readFileBytes(arquivo), carregarZip()]);
  return [await parseEpub(new Uint8Array(buffer), nome, { unzipSync })];
}
