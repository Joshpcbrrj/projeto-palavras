/**
 * Progresso de uma sessão de estudo em arquivo JSON (fase P1 do plano).
 *
 * A pessoa baixa o arquivo e o abre em outra visita para continuar de onde parou.
 * O site não guarda o arquivo. O material vai no mesmo pacote do PDF e do EPUB
 * (`js/contracts/package.js`); este módulo só acrescenta o estado da sessão, que não
 * existe no PDF. Formato descrito em `docs/FORMATO-PROGRESSO.md`.
 *
 * Sem compatibilidade com outras versões: um arquivo com `versao` diferente da
 * atual é recusado, sem migração.
 */

import { APP, TYPES } from '../config.js';
import { fileTimestamp, slug } from '../core/utils.js';
import { PACKAGE_VERSION, createPackage, validatePackage } from '../contracts/package.js';
import { splitForReading } from '../text/extract.js';

export const PROGRESS_FORMAT = 'progresso';
export const PROGRESS_VERSION = 1;
/** Limite do arquivo: 5 MB. Um progresso comum tem poucos kB. */
export const MAX_PROGRESS_SIZE = 5 * 1024 * 1024;
export const MAX_CAPTURED_WORDS = 1000;
const MAX_CAPTURE_TEXT = 500;
const LISTENING_MARKS = new Set(['entendi', 'revisar']);

/**
 * Ajuda do Marcador na primeira vez em cada tela (Decisão 77): a interface chama o progresso
 * salvo de "Marcador", e a ajuda diz que ele é o arquivo `.json` do progresso.
 */
export const BOOKMARK_HELP =
  'O Marcador é o arquivo .json do seu progresso: abra-o para voltar de onde parou.';

export const PROGRESS_MESSAGES = Object.freeze({
  grande: 'O Marcador é grande demais (limite de 5 MB).',
  json: 'O arquivo não é um JSON válido.',
  outroArquivo: 'Este arquivo não é um Marcador do Aprendendo Palavras.',
  versao: 'Este Marcador foi salvo por outra versão do app e não pode ser aberto.',
  corrompido: 'O Marcador está incompleto ou corrompido.',
});

/** Erro de leitura com uma mensagem pronta para a pessoa. */
export class ProgressError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ProgressError';
  }
}

const fail = (key) => {
  throw new ProgressError(PROGRESS_MESSAGES[key]);
};

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isIndex = (value, total) => Number.isInteger(value) && value >= 0 && value < total;

/**
 * Nome do arquivo: `marcador_<título>_<AAAA-MM-DD>_<HHhMM>.json`, como o do PDF. A interface
 * chama o progresso salvo de "Marcador" (Decisões 77 e 83k); o formato não muda.
 */
export function progressFileName(pkg, date = new Date()) {
  return `marcador_${slug(pkg.titulo, 30)}_${fileTimestamp(date)}.json`;
}

/**
 * Monta o arquivo de progresso.
 * @param {object} options
 * @param {object} options.dados campos de `createPackage` (os mesmos da exportação PDF/EPUB)
 * @param {object} [options.sessao] estado da sessão (ver `docs/FORMATO-PROGRESSO.md`)
 * @param {Date} [options.agora]
 */
export function createProgress({ data, sessao: session = {}, now = new Date() }) {
  const material = createPackage(data);
  if (!material) throw new Error('Não há material para salvar.');
  const progress = {
    app: APP.id,
    formato: PROGRESS_FORMAT,
    versao: PROGRESS_VERSION,
    geradoEm: now.toISOString(),
    material,
    sessao: validateSession(dropUndefined(session), material),
  };
  return progress;
}

/** Serializa o progresso para download. */
export function serializeProgress(progress) {
  return JSON.stringify(progress, null, 2);
}

function dropUndefined(obj) {
  return Object.fromEntries(Object.entries(obj || {}).filter(([, v]) => v !== undefined));
}

/**
 * Lê e valida um arquivo de progresso. Ordem: tamanho, JSON, identificação, versão,
 * campos obrigatórios e tipos, material e sessão.
 * @param {string} text conteúdo do arquivo
 * @returns {{app: string, formato: string, versao: number, geradoEm: string, material: object, sessao: object}}
 * @throws {ProgressError}
 */
export function parseProgress(text) {
  if (typeof text !== 'string') fail('corrompido');
  if (new TextEncoder().encode(text).length > MAX_PROGRESS_SIZE) fail('grande');

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    fail('json');
  }
  if (!isObject(data) || data.app !== APP.id || data.formato !== PROGRESS_FORMAT) {
    fail('outroArquivo');
  }
  if (data.versao !== PROGRESS_VERSION) fail('versao');
  if (
    typeof data.geradoEm !== 'string' ||
    Number.isNaN(Date.parse(data.geradoEm)) ||
    !isObject(data.material) ||
    !isObject(data.sessao)
  ) {
    fail('corrompido');
  }
  if (data.material.app !== APP.id || !Object.values(TYPES).includes(data.material.tipo)) {
    fail('corrompido');
  }
  if (data.material.versao !== PACKAGE_VERSION) fail('versao');
  const material = validatePackage(data.material);
  if (!material) fail('corrompido');

  return {
    app: APP.id,
    formato: PROGRESS_FORMAT,
    versao: PROGRESS_VERSION,
    geradoEm: data.geradoEm,
    material,
    sessao: validateSession(data.sessao, material),
  };
}

/** Lê um `File` escolhido pela pessoa, recusando arquivos grandes antes de abrir. */
export async function readProgressFile(file) {
  if (!file || typeof file.text !== 'function') fail('corrompido');
  if (file.size > MAX_PROGRESS_SIZE) fail('grande');
  return parseProgress(await file.text());
}

/**
 * Confere o estado da sessão. Campos com tipo errado ou fora dos limites recusam o
 * arquivo inteiro: nada é corrigido em silêncio.
 */
function validateSession(session, material) {
  // Quem chama já garante o objeto: `createProgress` limpa a sessão, e `parseProgress`
  // recusa o arquivo cuja sessão não é objeto.
  return material.tipo === TYPES.TEXT
    ? validateTextSession(session, material)
    : validateItemsSession(session, material);
}

function validateItemsSession(session, material) {
  const result = {};
  if (session.itens === undefined) return result;

  const available = new Set(material.itens);
  const { itens: items } = session;
  if (
    !Array.isArray(items) ||
    !items.length ||
    items.length > material.itens.length ||
    !items.every((item) => typeof item === 'string' && available.has(item))
  ) {
    fail('corrompido');
  }
  result.itens = [...items];

  const total = items.length;
  if (!isIndex(session.indiceAtual, total)) fail('corrompido');
  result.indiceAtual = session.indiceAtual;

  if (session.vistos !== undefined) {
    if (!Array.isArray(session.vistos) || !session.vistos.every((index) => isIndex(index, total))) {
      fail('corrompido');
    }
    result.vistos = [...new Set(session.vistos)].sort((a, b) => a - b);
  }
  if (session.segundosAtivos !== undefined) {
    if (!Number.isFinite(session.segundosAtivos) || session.segundosAtivos < 0) {
      fail('corrompido');
    }
    result.segundosAtivos = session.segundosAtivos;
  }
  if (session.concluida !== undefined) {
    if (typeof session.concluida !== 'boolean') fail('corrompido');
    result.concluida = session.concluida;
  }
  if (session.marcacoesEscuta !== undefined) {
    if (
      material.tipo !== TYPES.SENTENCES ||
      !Array.isArray(session.marcacoesEscuta) ||
      !session.marcacoesEscuta.every(
        (registration) =>
          isObject(registration) &&
          isIndex(registration.indice, total) &&
          LISTENING_MARKS.has(registration.marcacao)
      )
    ) {
      fail('corrompido');
    }
    result.marcacoesEscuta = session.marcacoesEscuta.map(({ indice: index, marcacao: mark }) => ({
      indice: index,
      marcacao: mark,
    }));
  }
  return result;
}

function validateTextSession(session, material) {
  const result = {};
  if (session.trechoAtual !== undefined) {
    const total = splitForReading(material.texto, { idioma: material.idioma }).length;
    if (!isIndex(session.trechoAtual, total)) fail('corrompido');
    result.trechoAtual = session.trechoAtual;
  }
  if (session.palavrasCapturadas !== undefined) {
    const captures = session.palavrasCapturadas;
    if (
      !Array.isArray(captures) ||
      captures.length > MAX_CAPTURED_WORDS ||
      !captures.every(
        (capture) =>
          isObject(capture) &&
          typeof capture.palavra === 'string' &&
          capture.palavra.trim() &&
          capture.palavra.length <= MAX_CAPTURE_TEXT &&
          typeof capture.contexto === 'string' &&
          capture.contexto.length <= MAX_CAPTURE_TEXT
      )
    ) {
      fail('corrompido');
    }
    result.palavrasCapturadas = captures.map(({ palavra: word, contexto: context }) => ({
      palavra: word.trim(),
      contexto: context,
    }));
  }
  return result;
}
