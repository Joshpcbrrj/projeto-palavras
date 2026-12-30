/**
 * Leitura do "Verificar arquivo" (12.2; Prompt 4c, parte 3): usa os leitores e validadores de
 * sempre e devolve o que o arquivo é, sem abrir nem mudar nenhum Caderno da visita. O PDF e o
 * EPUB sem os dados são lidos por inteiro, para a contagem ser a do Caderno que volta.
 */

import { SHN_VERSION, ShnError } from '../contracts/shn.js';
import { readFileText } from '../core/dom.js';
import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { ImportError, NOTEBOOK_FILES, ORIGINS, extension } from '../files/importer.js';
import { isShnFile, readShnFile } from '../files/shn-importer.js';
import { parseJson, readFile } from '../pdf/importer.js';
import { FILE_KINDS_CHECKED as KINDS } from '../study/file-check.js';
import { NOTEBOOK_FORMAT, NOTEBOOK_VERSION, NotebookError } from '../study/notebook.js';
import { RecoveryError } from '../study/notebook-recovery.js';
import { PROGRESS_FORMAT, ProgressError, readProgressFile } from '../study/progress.js';
import { rebuildNotebook } from './notebook-recovery.js';

/** Recusas do próprio arquivo. O resto (uma biblioteca que não carregou) é falha da conferência. */
const REFUSALS = [ImportError, NotebookError, ProgressError, ShnError];
const isOneOf = (error, types) => types.some((type) => error instanceof type);

async function formatOf(file) {
  if (isEpubFile(file)) return 'epub';
  const ext = extension(file.name);
  if (ext === 'pdf' || file.type === 'application/pdf') return 'pdf';
  if (ext === 'json') return 'json';
  return (await isShnFile(file)) ? 'shn' : null;
}

/** O Marcador é um JSON com o formato próprio; um JSON inválido fica com o leitor de sempre. */
function isBookmark(text) {
  try {
    return JSON.parse(text)?.formato === PROGRESS_FORMAT;
  } catch {
    return false;
  }
}

async function readEntries(file, format) {
  if (format === 'epub') return readEpubFile(file);
  if (format === 'pdf') return readFile(file);
  if (format === 'shn') return readShnFile(file);
  const text = await readFileText(file);
  if (!isBookmark(text)) return parseJson(text, file.name);
  const { material } = await readProgressFile(file);
  return [{ bookmark: true, titulo: material.titulo }];
}

/** O PDF ou EPUB sem os dados do Caderno: a recuperação inteira, ou o motivo de não dar. */
async function readOnly(entry, file, { idioma: language, hoje: today }) {
  const broken = entry.arquivo === NOTEBOOK_FILES.BROKEN;
  const outcome = { kind: KINDS.READ_ONLY, identification: entry.identificacao, broken };
  try {
    const recovery = await rebuildNotebook(file, {
      brokenCopy: broken,
      idioma: language,
      hoje: today,
    });
    return { ...outcome, recovery };
  } catch (error) {
    if (isOneOf(error, [RecoveryError, NotebookError])) return { ...outcome, error };
    throw error;
  }
}

/**
 * Confere um arquivo escolhido pela pessoa.
 * @param {File} file
 * @param {{idioma?: string, hoje?: Date}} [options] `idioma`: o da lista de perdas
 * @returns {Promise<object>} `kind` (`FILE_KINDS_CHECKED`), `format`, `fileName` e os dados do
 *   tipo, para `fileReport`
 * @throws {Error} a conferência não pôde ser feita (por exemplo, sem conexão)
 */
export async function checkFile(file, { idioma: language, hoje: today = new Date() } = {}) {
  const format = await formatOf(file);
  const outcome = (kind, data = {}) => ({ kind, format, fileName: file.name, ...data });
  if (!format) return outcome(KINDS.FOREIGN);
  let entries;
  try {
    entries = await readEntries(file, format);
  } catch (error) {
    if (isOneOf(error, REFUSALS)) return outcome(KINDS.REFUSED, { error });
    throw error;
  }
  const [first] = entries;
  if (first.bookmark) return outcome(KINDS.BOOKMARK, { title: first.titulo });
  if (first.formato === NOTEBOOK_FORMAT) {
    if (!first.caderno) {
      return outcome(null, await readOnly(first, file, { idioma: language, hoje: today }));
    }
    return outcome(KINDS.NOTEBOOK, {
      notebook: first.caderno,
      formatVersion: format === 'shn' ? SHN_VERSION : NOTEBOOK_VERSION,
    });
  }
  if (first.origin === ORIGINS.FREE_TEXT) return outcome(KINDS.FOREIGN);
  return outcome(KINDS.CONTENT, {
    titles: entries.map((entry) => entry.titulo),
    // "Abrir conteúdo salvo" aceita só um pacote; os outros abrem na tela Revisar.
    editable: entries.length === 1 && first.origin === ORIGINS.PACKAGE,
  });
}
