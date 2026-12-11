/**
 * Leitura de arquivos para revisão: PDF, TXT, MD e JSON.
 *
 * Ordem de interpretação:
 * 0. Caderno de Estudos (marcador próprio no PDF, `formato: 'caderno'` no JSON);
 * 1. pacote de dados embutido (PDFs/JSON gerados pela versão 3) — fidelidade total;
 * 2. formatos das versões anteriores (lista numerada, texto personalizado);
 * 3. texto livre (tratado como um texto para leitura/estudo).
 */

import { APP, TYPES } from '../config.js';
import { decodePackage, defaultTitle, validatePackage } from './format.js';
import { parseLegacy } from './legacy.js';
import { getPdfJs } from './libs.js';
import { normalizeText } from '../text/extract.js';
import { detectLanguage } from '../text/language.js';
import { readFileBytes, readFileText } from '../core/dom.js';
import { extractSubtitleText } from '../text/subtitles.js';
import { NotebookError, NOTEBOOK_FORMAT, validateNotebook } from '../study/notebook.js';
import {
  NOTEBOOK_MODES,
  BROKEN_COPY_REASONS,
  openNotebookCopy,
  readVisibleIdentification,
  readNotebookMarker,
} from '../study/notebook-copy.js';
import { getFflate } from '../epub/libs.js';

export const ORIGINS = Object.freeze({
  PACKAGE: 'pacote',
  LEGACY: 'legado',
  FREE_TEXT: 'texto-livre',
});

export class ImportError extends Error {}

/**
 * De onde veio um Caderno aberto: o JSON, um Caderno leve, um Caderno completo (P10) ou um
 * Caderno com a cópia do JSON quebrada (Prompt 11: convertido ou editado fora do app).
 */
export const NOTEBOOK_FILES = Object.freeze({
  JSON: 'json',
  LIGHT: NOTEBOOK_MODES.LIGHT,
  FULL: NOTEBOOK_MODES.FULL,
  BROKEN: 'quebrado',
});

/**
 * Entrada da lista de arquivos abertos que representa um Caderno de Estudos.
 * O Caderno leve e o Caderno com a cópia quebrada chegam sem os dados (`caderno: null`), só
 * com a identificação, e esperam o JSON correspondente (ou outro Caderno íntegro).
 * @param {object|null} notebook
 * @param {string} fileName
 * @param {{arquivo?: string, identificacao?: object, motivo?: string}} [options] `motivo`
 *   (só na cópia quebrada): `copiaAlterada` ou `copiaAusente`
 */
export function notebookEntry(
  notebook,
  fileName,
  { arquivo: file = NOTEBOOK_FILES.JSON, identificacao: identification = null, motivo: reason } = {}
) {
  return {
    formato: NOTEBOOK_FORMAT,
    id: notebook ? notebook.id : identification.id,
    caderno: notebook,
    fileName,
    arquivo: file,
    identificacao: identification,
    ...(reason ? { motivo: reason } : {}),
  };
}

/** Entrada de um Caderno com a cópia do JSON quebrada (Prompt 11). */
const brokenEntry = (fileName, identification, reason) =>
  notebookEntry(null, fileName, {
    arquivo: NOTEBOOK_FILES.BROKEN,
    identificacao: identification,
    motivo: reason,
  });

/**
 * Abre o Caderno a partir do marcador lido (PDF ou EPUB). O fflate só é carregado quando a
 * cópia está compactada no marcador (PDF completo). Soma diferente ou cópia ausente não
 * recusam o arquivo: viram a entrada da cópia quebrada, que pede o JSON (Prompt 11).
 */
export async function openNotebookEntry(marker, fileName, { json, loadZip = getFflate } = {}) {
  try {
    const inflateSync = marker.data ? (await loadZip()).inflateSync : undefined;
    const {
      modo: mode,
      identificacao: identification,
      caderno: notebook,
    } = await openNotebookCopy(marker, {
      json,
      inflateSync,
    });
    return notebookEntry(notebook, fileName, { arquivo: mode, identificacao: identification });
  } catch (error) {
    if (error instanceof NotebookError && BROKEN_COPY_REASONS.includes(error.motivo)) {
      return brokenEntry(fileName, marker.identificacao, error.motivo);
    }
    throw error;
  }
}

/**
 * Um arquivo sem marcador, mas com a identificação visível do Caderno no texto, perdeu o
 * marcador (foi impresso como PDF, convertido ou editado fora do app). Pelo modo visível:
 * o leve continua leve (não havia cópia a perder) e o completo é a cópia quebrada.
 * @returns {object|null} a entrada do Caderno, ou null se o texto não tiver a identificação
 */
export function notebookEntryWithoutMarker(text, fileName) {
  const visible = readVisibleIdentification(text);
  if (!visible) return null;
  if (visible.modo === NOTEBOOK_MODES.LIGHT) {
    return notebookEntry(null, fileName, {
      arquivo: NOTEBOOK_FILES.LIGHT,
      identificacao: visible.identificacao,
    });
  }
  return brokenEntry(fileName, visible.identificacao, 'copiaAusente');
}

function extension(name) {
  return String(name || '')
    .toLowerCase()
    .split('.')
    .pop();
}

function fileTitle(name) {
  return String(name || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+\d{4}-\d{2}-\d{2}.*$/, '')
    .trim();
}

/** Monta um material (pacote + informações da origem) a partir de dados parciais. */
function createMaterial(data, { fileName, origin }) {
  const pkg = validatePackage({ app: APP.id, ...data });
  if (!pkg) return null;
  return { ...pkg, fileName, origin };
}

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

/**
 * Reconstrói o texto de um PDF agrupando os fragmentos por linha (posição vertical).
 * @param {object} pdf documento do pdf.js
 */
export async function extractPdfText(pdf) {
  let text = '';
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const content = await page.getTextContent();
    const lines = await fixSpacedLines(page, pageLines(content.items));
    for (const line of lines) text += line.texto + '\n';
    text += '\n';
  }
  return text;
}

/** Interpreta texto (de .txt ou extraído de PDF). */
export function parseText(text, fileName) {
  const pkg = decodePackage(text);
  if (pkg) return { ...pkg, fileName, origin: ORIGINS.PACKAGE };

  const legacy = parseLegacy(text);
  if (legacy) {
    const material = createMaterial(legacy, { fileName, origin: ORIGINS.LEGACY });
    if (material) return material;
  }

  const clean = normalizeText(text);
  if (!clean) throw new ImportError(`"${fileName}" não contém texto legível.`);
  return createMaterial(
    {
      tipo: TYPES.TEXT,
      titulo: fileTitle(fileName) || defaultTitle(TYPES.TEXT),
      texto: clean,
      // Texto de outra fonte: o idioma vem do próprio texto (sem certeza, o padrão).
      idioma: detectLanguage(clean) || undefined,
    },
    { fileName, origin: ORIGINS.FREE_TEXT }
  );
}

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
 * Abre um PDF e devolve o material (ou a entrada do Caderno).
 * @param {Uint8Array} binaryData
 * @param {string} fileName
 * @param {object} [pdfjsLib] injetável para testes
 * @param {{loadZip?: Function}} [options] fflate, para a cópia do Caderno completo
 */
export async function parsePdf(binaryData, fileName, pdfjsLib, { loadZip } = {}) {
  const lib = pdfjsLib || (await getPdfJs());
  let pdf;
  try {
    // Só precisamos do texto e das propriedades; os avisos sobre fontes não importam aqui.
    // `isEvalSupported: false` impede o pdf.js de gerar código a partir das fontes do
    // arquivo (CVE-2024-4367, que afeta a 2.16). O app não desenha páginas e a CSP já
    // bloqueia `eval`: é uma terceira barreira, para PDFs de qualquer origem.
    pdf = await lib.getDocument({ data: binaryData, verbosity: 0, isEvalSupported: false }).promise;
  } catch {
    throw new ImportError(`Não foi possível abrir "${fileName}". O PDF pode estar corrompido.`);
  }
  try {
    const { info } = await pdf.getMetadata().catch(() => ({ info: {} }));
    // Caderno de Estudos: marcador próprio, verificado antes do pacote de material.
    const marker = readNotebookMarker(info?.Keywords);
    if (marker) return await openNotebookEntry(marker, fileName, { loadZip });
    const pkg = decodePackage(info?.Keywords) || decodePackage(info?.Subject);
    if (pkg) return { ...pkg, fileName, origin: ORIGINS.PACKAGE };

    const text = await extractPdfText(pdf);
    if (!text.trim()) {
      throw new ImportError(
        `"${fileName}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).`
      );
    }
    const withoutMarker = notebookEntryWithoutMarker(text, fileName);
    if (withoutMarker) return withoutMarker;
    return parseText(text, fileName);
  } finally {
    pdf.destroy?.();
  }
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
 * @returns {Promise<object[]>} lista de materiais (um arquivo JSON pode conter vários)
 */
export async function readFile(file) {
  const name = file.name || 'arquivo';
  const ext = extension(name);

  if (ext === 'pdf' || file.type === 'application/pdf') {
    const buffer = await readFileBytes(file);
    return [await parsePdf(new Uint8Array(buffer), name)];
  }
  if (ext === 'json') {
    return parseJson(await readFileText(file), name);
  }
  if (['srt', 'vtt'].includes(ext)) {
    const text = extractSubtitleText(await readFileText(file));
    return [
      createMaterial(
        { tipo: TYPES.TEXT, titulo: fileTitle(name), texto: text },
        { fileName: name, origin: ORIGINS.FREE_TEXT }
      ),
    ];
  }
  if (['txt', 'md', 'text', 'markdown'].includes(ext) || file.type.startsWith('text/')) {
    return [parseText(await readFileText(file), name)];
  }
  throw new ImportError(`Formato não suportado: "${name}". Use PDF, TXT, MD, SRT, VTT ou JSON.`);
}
