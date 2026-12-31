import { APP, TYPES } from '../config.js';
import { decodePackage, defaultTitle, validatePackage } from '../contracts/package.js';
import { parseLegacy } from './legacy.js';
import { normalizeText } from '../text/extract.js';
import { detectLanguage } from '../text/language.js';
import { NotebookError, NOTEBOOK_FORMAT } from '../study/notebook.js';
import {
  NOTEBOOK_MODES,
  BROKEN_COPY_REASONS,
  openNotebookCopy,
  readVisibleIdentification,
} from '../study/notebook-copy.js';
import { getFflate } from './compression.js';

export const ORIGINS = Object.freeze({
  PACKAGE: 'pacote',
  LEGACY: 'legado',
  FREE_TEXT: 'texto-livre',
});

export class ImportError extends Error {}

/**
 * De onde veio um Caderno aberto: o `.shn`, o JSON, um Caderno leve, um Caderno completo (P10) ou um
 * Caderno com a cópia do JSON quebrada (Prompt 11: convertido ou editado fora do app).
 */
export const NOTEBOOK_FILES = Object.freeze({
  SHN: 'shn',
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

export function extension(name) {
  return String(name || '')
    .toLowerCase()
    .split('.')
    .pop();
}

export function fileTitle(name) {
  return String(name || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+\d{4}-\d{2}-\d{2}.*$/, '')
    .trim();
}

/** Monta um material (pacote + informações da origem) a partir de dados parciais. */
export function createMaterial(data, { fileName, origin }) {
  const pkg = validatePackage({ app: APP.id, ...data });
  if (!pkg) return null;
  return { ...pkg, fileName, origin };
}

/** Material de uma legenda SRT ou VTT, com o texto das falas já extraído. */
export const subtitleMaterial = (text, fileName) =>
  createMaterial(
    {
      tipo: TYPES.TEXT,
      titulo: fileTitle(fileName),
      texto: text,
      // Como no texto livre: o idioma vem das falas (sem certeza, o padrão).
      idioma: detectLanguage(text) || undefined,
    },
    { fileName, origin: ORIGINS.FREE_TEXT }
  );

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
