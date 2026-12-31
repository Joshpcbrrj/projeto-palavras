/**
 * Leitura de arquivos para revisão: PDF, TXT, MD e JSON.
 *
 * Ordem de interpretação:
 * 0. Caderno de Estudos (marcador próprio no PDF, `formato: 'caderno'` no JSON);
 * 1. pacote de dados embutido (PDFs/JSON gerados pela versão 3) — fidelidade total;
 * 2. formatos das versões anteriores (lista numerada, texto personalizado);
 * 3. texto livre (tratado como um texto para leitura/estudo).
 */

import { isShnFile, readShnFile } from '../files/shn-importer.js';
import {
  extension,
  ImportError,
  ORIGINS,
  notebookEntry,
  createMaterial,
  openNotebookEntry,
  notebookEntryWithoutMarker,
  parseText,
  subtitleMaterial,
} from '../files/importer.js';
import { TYPES } from '../config.js';
import { decodePackage, defaultTitle, validatePackage } from '../contracts/package.js';
import { createCharacterMaps } from './character-maps.js';
import { getPdfJs } from './libs.js';
import { readFileBytes, readFileText } from '../core/dom.js';
import { extractSubtitleText } from '../text/subtitles.js';
import { NOTEBOOK_FORMAT, validateNotebook } from '../study/notebook.js';
import { readNotebookMarker } from '../study/notebook-copy.js';

/** Agrupa os fragmentos de uma página em linhas, pela posição vertical. */
function pageLines(items) {
  const lines = [];
  let lastY = null;
  let line = '';
  let lineY = null;
  const close = () => {
    if (line.trim()) lines.push({ texto: line.trim(), y: lineY });
    line = '';
  };
  for (const item of items) {
    if (typeof item.str !== 'string') continue;
    const y = Math.round(item.transform[5]);
    if (lastY !== null && Math.abs(y - lastY) > 3) {
      close();
      line = item.str;
      lineY = y;
    } else {
      if (!line) lineY = y;
      line += (line && item.str && !line.endsWith(' ') ? ' ' : '') + item.str;
    }
    if (item.hasEOL) close();
    lastY = y;
  }
  close();
  return lines;
}

/** Linha com espaço entre todas as letras ("O h o m e m e m o c i o n a l"). */
export function isSpacedLine(text) {
  const parts = text.trim().split(/\s+/);
  return parts.length >= 6 && parts.filter((p) => [...p].length === 1).length >= parts.length * 0.8;
}

const withoutSpaces = (text) => text.replace(/\s+/g, '');

/** Texto sem espaços, com a posição de cada caractere no texto original. */
function indexWithoutSpaces(text) {
  let compact = '';
  const positions = [];
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) continue;
    compact += text[i];
    positions.push(i);
  }
  return { compact, positions };
}

/**
 * Instruções de desenho de texto do pdf.js (`OPS.showText`, `showSpacedText`,
 * `nextLineShowText` e `nextLineSetSpacingShowText`). Os números são os mesmos desde o
 * pdf.js 2 (conferidos contra a biblioteca em tests/importer.test.js).
 */
const TEXT_OPERATORS = new Set([44, 45, 46, 47]);

/** Glifo de uma instrução de texto: o caractere, ou nada para os ajustes de posição. */
const glyphText = (glyph) => (typeof glyph?.unicode === 'string' ? glyph.unicode : '');

/**
 * Texto desenhado na página, na ordem das instruções: cada instrução de texto vira um
 * trecho, com os espaços que o próprio PDF escreve entre as palavras.
 */
async function drawnText(page) {
  // Sem as anotações (`annotationMode: 0`): só o conteúdo da própria página.
  const { fnArray, argsArray } = await page.getOperatorList({ annotationMode: 0 });
  const passages = [];
  fnArray.forEach((operator, index) => {
    if (!TEXT_OPERATORS.has(operator)) return;
    const glyphs = argsArray[index]?.find(Array.isArray) ?? [];
    passages.push(glyphs.map(glyphText).join(''));
  });
  return passages.join(' ');
}

/**
 * Corrige linhas espaçadas letra a letra. Em PDFs que posicionam cada letra com
 * espaçamento, a camada de texto do pdf.js separa as letras ("O h o m e m") e apaga a
 * diferença entre letras e palavras. Para essas linhas, lê o texto das instruções de
 * desenho da página (`getOperatorList`), onde o espaço entre as palavras continua sendo
 * um caractere (uma instrução pode juntar várias linhas), procura nele a mesma sequência
 * de letras, na ordem da página, e aproveita só os espaços. As letras nunca mudam, e as
 * demais linhas ficam como estão. Sem a mesma sequência, a linha também fica como está.
 */
async function fixSpacedLines(page, lines) {
  if (!lines.some((line) => isSpacedLine(line.texto))) return lines;
  const flowing = await drawnText(page);
  const { compact, positions } = indexWithoutSpaces(flowing);
  let cursor = 0;
  return lines.map((line) => {
    if (!isSpacedLine(line.texto)) return line;
    const letters = withoutSpaces(line.texto);
    let start = compact.indexOf(letters, cursor);
    if (start < 0) start = compact.indexOf(letters);
    if (start < 0) return line;
    cursor = start + letters.length;
    const passage = flowing.slice(positions[start], positions[cursor - 1] + 1);
    return { ...line, texto: passage.replace(/\s+/g, ' ').trim() };
  });
}

/** Para uma leitura cancelada. O `throwIfAborted` só existe a partir do Chrome 100. */
export function stopIfAborted(signal) {
  if (signal?.aborted) throw signal.reason;
}

/**
 * Texto de cada página de um PDF, agrupando os fragmentos por linha (posição vertical).
 * @param {object} pdf documento do pdf.js
 * @param {{onPage?: (page: number, total: number) => void, signal?: AbortSignal}} [options]
 * @returns {Promise<string[]>} cada linha termina em `\n`
 */
async function extractPdfPages(pdf, { onPage, signal } = {}) {
  const pages = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    stopIfAborted(signal);
    const page = await pdf.getPage(number);
    const content = await page.getTextContent();
    const lines = await fixSpacedLines(page, pageLines(content.items));
    pages.push(lines.map((line) => `${line.texto}\n`).join(''));
    onPage?.(number, pdf.numPages);
  }
  stopIfAborted(signal);
  return pages;
}

const joinPages = (pages) => pages.map((page) => `${page}\n`).join('');

/** O texto de um PDF inteiro, com uma linha em branco entre as páginas. */
export const extractPdfText = async (pdf) => joinPages(await extractPdfPages(pdf));

/** Interpreta JSON exportado pelo app (v3) ou pelo analisador antigo. */
export function parseJson(content, fileName) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    throw new ImportError(`"${fileName}" não é um JSON válido.`);
  }

  if (data?.formato === NOTEBOOK_FORMAT) return [notebookEntry(validateNotebook(data), fileName)];

  const list = Array.isArray(data?.materiais) ? data.materiais : [data];
  const materials = list
    .map((item) => validatePackage(item))
    .filter(Boolean)
    .map((p) => ({ ...p, fileName, origin: ORIGINS.PACKAGE }));
  if (materials.length) return materials;

  // Formato do antigo "Verificar estudo": { itens: [...], studyType }
  if (Array.isArray(data?.itens)) {
    const type = data.studyType === TYPES.SENTENCES ? TYPES.SENTENCES : TYPES.WORDS;
    const material = createMaterial(
      { tipo: type, titulo: defaultTitle(type), itens: data.itens },
      { fileName, origin: ORIGINS.LEGACY }
    );
    if (material) return [material];
  }

  if (data?.fullData || data?.progresso) {
    throw new ImportError(
      `"${fileName}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.`
    );
  }
  throw new ImportError(`"${fileName}" não tem um formato reconhecido.`);
}

/**
 * Abre os bytes de um PDF, com a biblioteca do app ou a dos testes. `maps` diz se faltou alguma
 * tabela de caracteres.
 */
async function openPdf(binaryData, fileName, pdfjsLib) {
  const lib = pdfjsLib || (await getPdfJs());
  const maps = createCharacterMaps();
  try {
    // `isEvalSupported: false` impede o pdf.js de gerar código a partir das fontes do
    // arquivo (CVE-2024-4367, que afeta a 2.16), e o XFA fica desligado. A CSP já bloqueia
    // `eval`: é uma terceira barreira, para PDFs de qualquer origem.
    const pdf = await lib.getDocument({
      data: binaryData,
      verbosity: 0,
      isEvalSupported: false,
      enableXfa: false,
      CMapReaderFactory: maps.Reader,
    }).promise;
    return { pdf, maps };
  } catch {
    throw new ImportError(`Não foi possível abrir "${fileName}". O PDF pode estar corrompido.`);
  }
}

/** O que o app guarda nas propriedades: o marcador do Caderno ou o pacote do material. */
async function embeddedData(pdf) {
  const { info } = await pdf.getMetadata().catch(() => ({ info: {} }));
  // Caderno de Estudos: marcador próprio, verificado antes do pacote de material.
  const marker = readNotebookMarker(info?.Keywords);
  return {
    marker,
    pkg: marker ? null : decodePackage(info?.Keywords) || decodePackage(info?.Subject),
  };
}

/** O PDF foi gerado pelo app? Lê só as propriedades, sem o texto. */
export async function isAppPdf(binaryData, pdfjsLib) {
  const { pdf } = await openPdf(binaryData, '', pdfjsLib);
  try {
    const { marker, pkg } = await embeddedData(pdf);
    return Boolean(marker || pkg);
  } finally {
    pdf.destroy?.();
  }
}

/**
 * Lê um PDF uma vez. O de fora do app volta também com o texto das páginas e o documento aberto,
 * que quem chamou fecha (`pdf.destroy()`); nos outros casos, e num erro, ele já sai fechado.
 * @param {Uint8Array} binaryData
 * @param {string} fileName
 * @param {{pdfjsLib?: object, loadZip?: Function, onPage?: Function, signal?: AbortSignal}} [options]
 * @returns {Promise<{material: object, pdf?: object, pages?: string[]}>}
 */
export async function readPdf(binaryData, fileName, { pdfjsLib, loadZip, onPage, signal } = {}) {
  const { pdf, maps } = await openPdf(binaryData, fileName, pdfjsLib);
  let external = false;
  try {
    stopIfAborted(signal);
    const { marker, pkg } = await embeddedData(pdf);
    if (marker) return { material: await openNotebookEntry(marker, fileName, { loadZip }) };
    if (pkg) return { material: { ...pkg, fileName, origin: ORIGINS.PACKAGE } };

    const pages = await extractPdfPages(pdf, { onPage, signal });
    // Mesmo com outros trechos legíveis: o material sairia com partes faltando, sem aviso. Não é um
    // `ImportError`: o defeito é da conexão, e não do arquivo (o "Verificar arquivo" os separa).
    if (maps.failed) {
      throw new Error(
        `Não foi possível baixar a tabela de caracteres para ler "${fileName}". Verifique sua conexão e abra o arquivo de novo.`
      );
    }
    const text = joinPages(pages);
    if (!text.trim()) {
      throw new ImportError(
        `"${fileName}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).`
      );
    }
    const material = notebookEntryWithoutMarker(text, fileName) || parseText(text, fileName);
    external = material.origin === ORIGINS.FREE_TEXT;
    return external ? { material, pdf, pages } : { material };
  } finally {
    if (!external) pdf.destroy?.();
  }
}

/**
 * Abre um PDF e devolve o material (ou a entrada do Caderno).
 * @param {Uint8Array} binaryData
 * @param {string} fileName
 * @param {object} [pdfjsLib] injetável para testes
 * @param {{loadZip?: Function}} [options] fflate, para a cópia do Caderno completo
 */
export async function parsePdf(binaryData, fileName, pdfjsLib, { loadZip } = {}) {
  const { material, pdf } = await readPdf(binaryData, fileName, { pdfjsLib, loadZip });
  pdf?.destroy?.();
  return material;
}

/** Arquivo de áudio (ex.: o MP3 do kit de estudo, que fica na mesma pasta do PDF). */
export function isAudioFile(file) {
  return (
    /^audio\//.test(file?.type || '') ||
    ['mp3', 'wav', 'm4a', 'ogg', 'aac'].includes(extension(file?.name))
  );
}

/**
 * Lê um arquivo selecionado pelo usuário.
 * @param {File} file
 * @param {{loadZip?: Function}} [options] carregador do fflate (injetável para testes)
 * @returns {Promise<object[]>} lista de materiais (um arquivo JSON pode conter vários)
 */
export async function readFile(file, { loadZip } = {}) {
  const name = file.name || 'arquivo';
  const ext = extension(name);

  if (ext === 'pdf' || file.type === 'application/pdf') {
    const buffer = await readFileBytes(file);
    return [await parsePdf(new Uint8Array(buffer), name)];
  }
  if (ext === 'json') {
    return parseJson(await readFileText(file), name);
  }
  // Antes dos formatos de texto: um `.shn` pode chegar com outra extensão.
  if (await isShnFile(file)) return readShnFile(file, { loadZip });
  if (['srt', 'vtt'].includes(ext)) {
    const text = extractSubtitleText(await readFileText(file));
    return [subtitleMaterial(text, name)];
  }
  if (['txt', 'md', 'text', 'markdown'].includes(ext) || file.type.startsWith('text/')) {
    return [parseText(await readFileText(file), name)];
  }
  throw new ImportError(
    `Formato não suportado: "${name}". Use PDF, TXT, MD, SRT, VTT, SHN ou JSON.`
  );
}

export {
  ORIGINS,
  ImportError,
  NOTEBOOK_FILES,
  notebookEntry,
  openNotebookEntry,
  notebookEntryWithoutMarker,
  parseText,
} from '../files/importer.js';
