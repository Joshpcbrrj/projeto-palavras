/**
 * Nome do Caderno e dos arquivos baixados (E10, Decisão 70). Funções puras, sem tela.
 *
 * - O arquivo baixado depois de revisar, gerenciar ou incrementar um Caderno aberto sai com o
 *   nome do arquivo aberto (sem a extensão e sem o sufixo de cópia que o navegador acrescenta,
 *   como " (1)"), para a pessoa reconhecer e substituir o arquivo que já tem.
 * - O Caderno novo, ou renomeado no app, sai como `caderno_<título>` (`notebookBaseName`), sem
 *   data nem hora.
 *
 * O nome do arquivo aberto é dado da sessão da tela, nunca do JSON do Caderno. Ele só vale
 * quando termina em `.json`, `.pdf` ou `.epub`: alguns seletores de arquivo do celular dão um
 * nome genérico, sem extensão, e aí o nome cai em `caderno_<título>`, como num nome com
 * caracteres que o sistema recusa.
 */

import { notebookBaseName } from './notebook-content.js';
import { renameNotebook } from './notebook-manage.js';

/** Textos do "Renomear" (traduzidos pelo catálogo, nos 8 idiomas). */
export const RENAME_TEXTS = Object.freeze({
  botao: 'Renomear',
  rotulo: 'Renomear · {titulo}',
  titulo: 'Renomear Caderno',
  campo: 'Título do Caderno',
  ajuda: 'Depois de renomear, os arquivos baixados passam a se chamar caderno_<título>.',
  feito: 'Caderno renomeado.',
});

/** Tamanho máximo do nome aberto aproveitado (sem a extensão). */
export const MAX_OPENED_NAME = 200;

const OPENED = /^(.*)\.(?:json|pdf|epub)$/i;
const COPY_SUFFIX = /\s*\(\d+\)$/;
// eslint-disable-next-line no-control-regex
const INVALID = /[<>:"/\\|?*\u0000-\u001f]/;
const RESERVED = /^(?:con|prn|aux|nul|com\d|lpt\d)$/i;

/**
 * Nome-base aproveitável do arquivo aberto, ou null: sem a extensão do Caderno, sem o sufixo de
 * cópia e sem os pontos e espaços do fim (que o Windows tira). Recusa o nome vazio, longo,
 * reservado, com caractere que o sistema não aceita ou sem a extensão do Caderno.
 * @param {string} [fileName]
 * @returns {string|null}
 */
export function openedBaseName(fileName) {
  const match = typeof fileName === 'string' && fileName.trim().match(OPENED);
  if (!match) return null;
  const name = match[1]
    .replace(COPY_SUFFIX, '')
    .replace(/[.\s]+$/, '')
    .trim();
  if (!name || name.length > MAX_OPENED_NAME || INVALID.test(name) || RESERVED.test(name)) {
    return null;
  }
  return name;
}

/**
 * Nome-base dos arquivos de um download (o mesmo no JSON, no PDF, no EPUB e no ZIP): o do
 * arquivo aberto, se a pessoa não renomeou o Caderno no app; senão, `caderno_<título>`.
 * @param {object} notebook a versão baixada
 * @param {{openedName?: string, renamed?: boolean}} [options]
 */
export function downloadBaseName(notebook, { openedName, renamed = false } = {}) {
  return (!renamed && openedBaseName(openedName)) || notebookBaseName(notebook);
}

/**
 * Nome do arquivo aberto de um Caderno (entrada de `registerOpenNotebook`). O JSON é o arquivo
 * principal (Decisão 11): quando o Caderno mostrado veio de um PDF ou EPUB completo e o JSON
 * da mesma versão também foi aberto, vale o nome do JSON.
 * @param {{fileName: string, arquivo: string, arquivos?: object[]}} openEntry
 */
export function openedFileName(openEntry) {
  if (openEntry.arquivo === 'json') return openEntry.fileName;
  const files = openEntry.arquivos || [];
  const shown = files.find((file) => file.fileName === openEntry.fileName);
  const json = [...files]
    .reverse()
    .find((file) => file.arquivo === 'json' && file.versaoConteudo === shown?.versaoConteudo);
  return json?.fileName ?? openEntry.fileName;
}

/** O título do Caderno é outro que o do arquivo enviado (o Gerenciar desfaz e volta). */
export const isRenamed = (notebook, original) => notebook.titulo !== original.titulo;

/**
 * Entrada do Caderno aberto depois de renomear no card (Decisão 70c): o Caderno novo, a origem
 * (base da versão nova do download, como na revisão e nas notas), a marca de renomeado (o
 * próximo download sai como `caderno_<título>`) e o download pendente. Não conta como dia de
 * estudo nem muda a versão em memória. Com o mesmo título, a mesma entrada.
 * @param {{caderno: object, origin?: object}} openEntry
 * @param {string} title
 * @throws {NotebookError} título vazio ou com mais de 200 caracteres
 */
export function applyOpenRename(openEntry, title) {
  const notebook = renameNotebook(openEntry.caderno, title);
  if (notebook.titulo === openEntry.caderno.titulo) return openEntry;
  return {
    ...openEntry,
    caderno: notebook,
    origin: openEntry.origin ?? openEntry.caderno,
    renamed: true,
    pendingDownload: true,
  };
}
