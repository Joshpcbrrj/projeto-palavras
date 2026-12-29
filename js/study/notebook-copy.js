/**
 * Cópia do Caderno dentro do PDF e do EPUB (fase P10, Decisão 11).
 *
 * O JSON é o arquivo principal do Caderno. O PDF e o EPUB saem de um de dois jeitos:
 * - **leve** (recomendado, baixado junto com o JSON): sem a cópia dos dados, só com a
 *   identificação (id do Caderno, `versaoConteudo` e data de geração), para o app
 *   reconhecer o arquivo e pedir o JSON correspondente;
 * - **completo** (só o Caderno): com a cópia do JSON compactada e a soma de verificação
 *   SHA-256 do JSON. No PDF, a cópia vai compactada (deflate) e em base64 nas propriedades;
 *   no EPUB, vai como arquivo `OEBPS/caderno.json`, que o próprio ZIP compacta.
 *
 * O marcador fica nas propriedades do PDF (Keywords) e no OPF do EPUB (`ap:caderno`):
 *
 *   aprendendo-palavras:caderno:v1:leve:<id>:<versaoConteudo>:<AAAA-MM-DD>
 *   aprendendo-palavras:caderno:v1:completo:<id>:<versaoConteudo>:<AAAA-MM-DD>:<sha256>[:<base64>]
 *
 * A identificação também sai como texto visível no painel de estudo (`identificationText`),
 * só com caracteres latinos, para continuar texto no PDF em qualquer idioma da interface.
 * Sem compatibilidade com outras versões: um marcador de outra versão é recusado.
 * Formato descrito em `docs/FORMATO-CADERNO.md`.
 */

import { APP } from '../config.js';
import { isoDate } from '../core/utils.js';
import {
  NotebookError,
  NOTEBOOK_MESSAGES,
  MAX_NOTEBOOK_SIZE,
  NOTEBOOK_VERSION,
  compactNotebookJson,
  validateNotebook,
} from './notebook.js';

export const NOTEBOOK_MODES = Object.freeze({ LIGHT: 'leve', FULL: 'completo' });

/** Início do marcador do Caderno. Diferente do marcador dos materiais avulsos. */
export const NOTEBOOK_MARKER = `${APP.id}:caderno:v${NOTEBOOK_VERSION}:`;
const ANY_VERSION_MARKER = new RegExp(String.raw`${APP.id}:caderno:v(\d+):([A-Za-z0-9+/=:._-]*)`);
const MARKER_CONTENT =
  /^(leve|completo):([A-Za-z0-9._-]{1,100}):([1-9]\d{0,8}):(\d{4}-\d{2}-\d{2})(?::([0-9a-f]{64})(?::([A-Za-z0-9+/=]*))?)?$/;

/**
 * Identificação visível no painel do PDF e do EPUB (Prompt 10). Sem rótulo traduzido e só
 * com caracteres latinos:
 * `aprendendo-palavras · <id> · v<versão> · <AAAA-MM-DD> · <leve|completo>`.
 * O Prompt 11 usa este texto para reconhecer um Caderno cuja cópia embutida se perdeu: o
 * modo diz se havia cópia (completo) ou não (leve). Sem o modo, conta como completo.
 */
export const VISIBLE_ID = new RegExp(
  String.raw`${APP.id} · ([A-Za-z0-9._-]{1,100}) · v([1-9]\d{0,8}) · (\d{4}-\d{2}-\d{2})(?: · (leve|completo))?`
);

const fail = (key) => {
  throw new NotebookError(NOTEBOOK_MESSAGES[key], key);
};

/** Motivos de abertura que indicam a cópia do JSON quebrada (Prompt 11). */
export const BROKEN_COPY_REASONS = Object.freeze(['copiaAlterada', 'copiaAusente']);

/** Identificação do Caderno num arquivo gerado em `hoje`. */
export function notebookIdentification(notebook, today = new Date()) {
  return { id: notebook.id, versaoConteudo: notebook.versaoConteudo, data: isoDate(today) };
}

/** Texto visível da identificação, com o modo do arquivo (ver `VISIBLE_ID`). */
export function identificationText(
  { id, versaoConteudo: contentVersion, data: date },
  mode = NOTEBOOK_MODES.LIGHT
) {
  return `${APP.id} · ${id} · v${contentVersion} · ${date} · ${mode}`;
}

/**
 * Procura a identificação visível num texto (páginas do PDF ou capítulos do EPUB).
 * Tolera o que conversores fazem com a linha: espaços a mais em volta do "·" e quebras de
 * linha no meio (o Calibre, ao passar o EPUB para PDF, chega a partir uma palavra). As
 * partes da identificação são separadas só pelo "·", então juntar as linhas não as mistura.
 * @returns {null | {identificacao: {id: string, versaoConteudo: number, data: string},
 *   modo: string}} sem o modo no texto, `completo` (havia cópia a perder)
 */
export function readVisibleIdentification(text) {
  const normalized = String(text || '')
    .replace(/\s*·\s*/g, ' · ')
    .replace(/[ \t]*\r?\n[ \t]*/g, '');
  const match = normalized.match(VISIBLE_ID);
  if (!match) return null;
  return {
    identificacao: { id: match[1], versaoConteudo: Number(match[2]), data: match[3] },
    modo: match[4] || NOTEBOOK_MODES.FULL,
  };
}

/** Soma SHA-256 (hexadecimal) dos bytes, pelo `crypto.subtle` do navegador. */
export async function sha256Hex(bytes) {
  const summary = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(summary), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Bytes em base64, em blocos, para não estourar a pilha. */
export function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/** Inverso de `bytesToBase64`. Lança erro se o base64 for inválido. */
export function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

const markerStart = (mode, { id, versaoConteudo: contentVersion, data: date }) =>
  `${NOTEBOOK_MARKER}${mode}:${id}:${contentVersion}:${date}`;

/**
 * Cópia do Caderno leve: só a identificação. Síncrona, porque não precisa de soma.
 * @returns {{modo: string, identificacao: object, marcador: string, json: null}}
 * @throws {NotebookError}
 */
export function lightCopy(notebook, { hoje: today = new Date() } = {}) {
  const identification = notebookIdentification(validateNotebook(notebook), today);
  return {
    modo: NOTEBOOK_MODES.LIGHT,
    identificacao: identification,
    marcador: markerStart(NOTEBOOK_MODES.LIGHT, identification),
    json: null,
  };
}

/**
 * Prepara a cópia do Caderno para um formato.
 * - Leve: só a identificação, nos dois formatos.
 * - Completo no PDF: o JSON compactado com `deflateSync` (fflate) e em base64 no marcador.
 * - Completo no EPUB: o marcador leva a soma, e o JSON vai em `json`, para o arquivo
 *   `OEBPS/caderno.json` (o ZIP do EPUB já compacta).
 * @param {object} notebook
 * @param {{modo?: string, formato: 'pdf'|'epub', hoje?: Date, deflateSync?: Function}} options
 * @returns {Promise<{modo: string, identificacao: object, marcador: string, json: string|null}>}
 * @throws {NotebookError} Caderno inválido ou acima de 20 MB
 */
export async function prepareNotebookCopy(
  notebook,
  { modo: mode = NOTEBOOK_MODES.LIGHT, formato: format, hoje: today = new Date(), deflateSync } = {}
) {
  if (mode === NOTEBOOK_MODES.LIGHT) return lightCopy(notebook, { hoje: today });
  if (mode !== NOTEBOOK_MODES.FULL) throw new Error(`Modo de Caderno desconhecido: ${mode}`);
  // `compactNotebookJson` valida o Caderno, então o id e a versão já estão conferidos.
  const json = compactNotebookJson(notebook);
  const identification = notebookIdentification(notebook, today);
  const bytes = new TextEncoder().encode(json);
  const marker = `${markerStart(mode, identification)}:${await sha256Hex(bytes)}`;
  if (format === 'epub')
    return { modo: mode, identificacao: identification, marcador: marker, json };
  if (format !== 'pdf') throw new Error(`Formato desconhecido: ${format}`);
  if (typeof deflateSync !== 'function') throw new Error('A compactação (fflate) é obrigatória.');
  const compressed = bytesToBase64(deflateSync(bytes, { level: 9 }));
  return {
    modo: mode,
    identificacao: identification,
    marcador: `${marker}:${compressed}`,
    json: null,
  };
}

/**
 * Lê o marcador do Caderno num texto (propriedades do PDF ou OPF do EPUB), sem abrir a cópia.
 * @returns {null | {modo: string, identificacao: object, soma: string|null, dados: string|null}}
 *   `dados` é a cópia compactada em base64 (PDF completo); null quando não está no marcador.
 * @throws {NotebookError} marcador de outra versão ou com conteúdo inválido
 */
export function readNotebookMarker(text) {
  if (!text) return null;
  const found = String(text).match(ANY_VERSION_MARKER);
  if (!found) return null;
  if (Number(found[1]) !== NOTEBOOK_VERSION) fail('versao');
  const parts = found[2].match(MARKER_CONTENT);
  if (!parts) fail('corrompido');
  const [, mode, id, contentVersion, date, checksum, data] = parts;
  if (mode === NOTEBOOK_MODES.LIGHT && checksum) fail('corrompido');
  return {
    modo: mode,
    identificacao: { id, versaoConteudo: Number(contentVersion), data: date },
    checksum: checksum || null,
    data: data || null,
  };
}

/** Descompacta a cópia do PDF sem passar de 20 MB (um arquivo forjado não esgota a memória). */
function decompress(base64, inflateSync) {
  if (typeof inflateSync !== 'function')
    throw new Error('A descompactação (fflate) é obrigatória.');
  let bytes;
  try {
    bytes = inflateSync(base64ToBytes(base64), {
      out: new Uint8Array(MAX_NOTEBOOK_SIZE + 1),
    });
  } catch {
    fail('copiaAlterada');
  }
  if (bytes.length > MAX_NOTEBOOK_SIZE) fail('grande');
  return bytes;
}

/**
 * Abre a cópia indicada por um marcador já lido.
 * - Leve: devolve só a identificação (`caderno: null`); quem chama pede o JSON.
 * - Completo: confere a soma e a identificação e devolve o Caderno validado.
 * Soma diferente: `copiaAlterada`. Cópia ausente (inclusive sem a soma): `copiaAusente`.
 * Os dois são a cópia quebrada (`BROKEN_COPY_REASONS`), que o importador transforma
 * numa entrada própria em vez de recusar o arquivo (Prompt 11).
 * @param {object} marker resultado de `readNotebookMarker`
 * @param {{json?: Uint8Array|string|null, inflateSync?: Function}} [options] `json`: o
 *   conteúdo de `OEBPS/caderno.json` (EPUB); `inflateSync`: do fflate (PDF)
 * @returns {Promise<{modo: string, identificacao: object, caderno: object|null}>}
 * @throws {NotebookError}
 */
export async function openNotebookCopy(marker, { json = null, inflateSync } = {}) {
  const { modo: mode, identificacao: identification, checksum, data } = marker;
  if (mode === NOTEBOOK_MODES.LIGHT)
    return { modo: mode, identificacao: identification, caderno: null };
  if (!checksum) fail('copiaAusente');

  let bytes;
  if (data) bytes = decompress(data, inflateSync);
  else if (typeof json === 'string') bytes = new TextEncoder().encode(json);
  else if (json instanceof Uint8Array) bytes = json;
  else fail('copiaAusente');
  if (bytes.length > MAX_NOTEBOOK_SIZE) fail('grande');
  if ((await sha256Hex(bytes)) !== checksum) fail('copiaAlterada');

  const notebook = validateNotebook(new TextDecoder().decode(bytes));
  if (
    notebook.id !== identification.id ||
    notebook.versaoConteudo !== identification.versaoConteudo
  ) {
    fail('copiaAlterada');
  }
  return { modo: mode, identificacao: identification, caderno: notebook };
}

/**
 * Lê o marcador e abre a cópia de uma vez. Retorna null se não houver marcador de Caderno.
 * @returns {Promise<null | {modo: string, identificacao: object, caderno: object|null}>}
 * @throws {NotebookError}
 */
export async function decodeNotebook(text, options) {
  const marker = readNotebookMarker(text);
  return marker ? openNotebookCopy(marker, options) : null;
}
