/**
 * Progresso de uma sessão de estudo em arquivo JSON (fase P1 do plano).
 *
 * A pessoa baixa o arquivo e o abre em outra visita para continuar de onde parou.
 * O site não guarda o arquivo. O material vai no mesmo pacote do PDF e do EPUB
 * (`js/pdf/format.js`); este módulo só acrescenta o estado da sessão, que não
 * existe no PDF. Formato descrito em `docs/FORMATO-PROGRESSO.md`.
 *
 * Sem compatibilidade com outras versões: um arquivo com `versao` diferente da
 * atual é recusado, sem migração.
 */

import { APP, TYPES } from '../config.js';
import { fileTimestamp, slug } from '../core/utils.js';
import { PACKAGE_VERSION, createPackage, validatePackage } from '../pdf/format.js';
import { splitForReading } from '../text/extract.js';

export const PROGRESS_FORMAT = 'progresso';
export const PROGRESS_VERSION = 1;
/** Limite do arquivo: 5 MB. Um progresso comum tem poucos kB. */
export const MAX_PROGRESS_SIZE = 5 * 1024 * 1024;
export const MAX_CAPTURED_WORDS = 1000;
const MAXIMO_TEXTO_CAPTURA = 500;
const MARCACOES_ESCUTA = new Set(['entendi', 'revisar']);

export const PROGRESS_MESSAGES = Object.freeze({
  grande: 'O arquivo de progresso é grande demais (limite de 5 MB).',
  json: 'O arquivo não é um JSON válido.',
  outroArquivo: 'Este arquivo não é um progresso salvo pelo Aprendendo Palavras.',
  versao: 'Este progresso foi salvo por outra versão do app e não pode ser aberto.',
  corrompido: 'O arquivo de progresso está incompleto ou corrompido.',
});

/** Erro de leitura com uma mensagem pronta para a pessoa. */
export class ProgressError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroProgresso';
  }
}

const falhar = (chave) => {
  throw new ProgressError(PROGRESS_MESSAGES[chave]);
};

const ehObjeto = (valor) => Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);
const ehIndice = (valor, total) => Number.isInteger(valor) && valor >= 0 && valor < total;

/** Nome do arquivo: `progresso_<título>_<AAAA-MM-DD>_<HHhMM>.json`, como o do PDF. */
export function progressFileName(pacote, data = new Date()) {
  return `progresso_${slug(pacote.titulo, 30)}_${fileTimestamp(data)}.json`;
}

/**
 * Monta o arquivo de progresso.
 * @param {object} opcoes
 * @param {object} opcoes.dados campos de `criarPacote` (os mesmos da exportação PDF/EPUB)
 * @param {object} [opcoes.sessao] estado da sessão (ver `docs/FORMATO-PROGRESSO.md`)
 * @param {Date} [opcoes.agora]
 */
export function createProgress({ dados, sessao = {}, agora = new Date() }) {
  const material = createPackage(dados);
  if (!material) throw new Error('Não há material para salvar.');
  const progresso = {
    app: APP.id,
    formato: PROGRESS_FORMAT,
    versao: PROGRESS_VERSION,
    geradoEm: agora.toISOString(),
    material,
    sessao: validarSessao(limparIndefinidos(sessao), material),
  };
  return progresso;
}

/** Serializa o progresso para download. */
export function serializeProgress(progresso) {
  return JSON.stringify(progresso, null, 2);
}

function limparIndefinidos(objeto) {
  return Object.fromEntries(Object.entries(objeto || {}).filter(([, v]) => v !== undefined));
}

/**
 * Lê e valida um arquivo de progresso. Ordem: tamanho, JSON, identificação, versão,
 * campos obrigatórios e tipos, material e sessão.
 * @param {string} texto conteúdo do arquivo
 * @returns {{app: string, formato: string, versao: number, geradoEm: string, material: object, sessao: object}}
 * @throws {ErroProgresso}
 */
export function parseProgress(texto) {
  if (typeof texto !== 'string') falhar('corrompido');
  if (new TextEncoder().encode(texto).length > MAX_PROGRESS_SIZE) falhar('grande');

  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    falhar('json');
  }
  if (!ehObjeto(dados) || dados.app !== APP.id || dados.formato !== PROGRESS_FORMAT) {
    falhar('outroArquivo');
  }
  if (dados.versao !== PROGRESS_VERSION) falhar('versao');
  if (
    typeof dados.geradoEm !== 'string' ||
    Number.isNaN(Date.parse(dados.geradoEm)) ||
    !ehObjeto(dados.material) ||
    !ehObjeto(dados.sessao)
  ) {
    falhar('corrompido');
  }
  if (dados.material.app !== APP.id || !Object.values(TYPES).includes(dados.material.tipo)) {
    falhar('corrompido');
  }
  if (dados.material.versao !== PACKAGE_VERSION) falhar('versao');
  const material = validatePackage(dados.material);
  if (!material) falhar('corrompido');

  return {
    app: APP.id,
    formato: PROGRESS_FORMAT,
    versao: PROGRESS_VERSION,
    geradoEm: dados.geradoEm,
    material,
    sessao: validarSessao(dados.sessao, material),
  };
}

/** Lê um `File` escolhido pela pessoa, recusando arquivos grandes antes de abrir. */
export async function readProgressFile(arquivo) {
  if (!arquivo || typeof arquivo.text !== 'function') falhar('corrompido');
  if (arquivo.size > MAX_PROGRESS_SIZE) falhar('grande');
  return parseProgress(await arquivo.text());
}

/**
 * Confere o estado da sessão. Campos com tipo errado ou fora dos limites recusam o
 * arquivo inteiro: nada é corrigido em silêncio.
 */
function validarSessao(sessao, material) {
  // Quem chama já garante o objeto: `criarProgresso` limpa a sessão, e `lerProgresso`
  // recusa o arquivo cuja sessão não é objeto.
  return material.tipo === TYPES.TEXTO
    ? validarSessaoTexto(sessao, material)
    : validarSessaoItens(sessao, material);
}

function validarSessaoItens(sessao, material) {
  const resultado = {};
  if (sessao.itens === undefined) return resultado;

  const disponiveis = new Set(material.itens);
  const { itens } = sessao;
  if (
    !Array.isArray(itens) ||
    !itens.length ||
    itens.length > material.itens.length ||
    !itens.every((item) => typeof item === 'string' && disponiveis.has(item))
  ) {
    falhar('corrompido');
  }
  resultado.itens = [...itens];

  const total = itens.length;
  if (!ehIndice(sessao.indiceAtual, total)) falhar('corrompido');
  resultado.indiceAtual = sessao.indiceAtual;

  if (sessao.vistos !== undefined) {
    if (
      !Array.isArray(sessao.vistos) ||
      !sessao.vistos.every((indice) => ehIndice(indice, total))
    ) {
      falhar('corrompido');
    }
    resultado.vistos = [...new Set(sessao.vistos)].sort((a, b) => a - b);
  }
  if (sessao.segundosAtivos !== undefined) {
    if (!Number.isFinite(sessao.segundosAtivos) || sessao.segundosAtivos < 0) {
      falhar('corrompido');
    }
    resultado.segundosAtivos = sessao.segundosAtivos;
  }
  if (sessao.concluida !== undefined) {
    if (typeof sessao.concluida !== 'boolean') falhar('corrompido');
    resultado.concluida = sessao.concluida;
  }
  if (sessao.marcacoesEscuta !== undefined) {
    if (
      material.tipo !== TYPES.FRASES ||
      !Array.isArray(sessao.marcacoesEscuta) ||
      !sessao.marcacoesEscuta.every(
        (registro) =>
          ehObjeto(registro) &&
          ehIndice(registro.indice, total) &&
          MARCACOES_ESCUTA.has(registro.marcacao)
      )
    ) {
      falhar('corrompido');
    }
    resultado.marcacoesEscuta = sessao.marcacoesEscuta.map(({ indice, marcacao }) => ({
      indice,
      marcacao,
    }));
  }
  return resultado;
}

function validarSessaoTexto(sessao, material) {
  const resultado = {};
  if (sessao.trechoAtual !== undefined) {
    const total = splitForReading(material.texto, { idioma: material.idioma }).length;
    if (!ehIndice(sessao.trechoAtual, total)) falhar('corrompido');
    resultado.trechoAtual = sessao.trechoAtual;
  }
  if (sessao.palavrasCapturadas !== undefined) {
    const capturas = sessao.palavrasCapturadas;
    if (
      !Array.isArray(capturas) ||
      capturas.length > MAX_CAPTURED_WORDS ||
      !capturas.every(
        (captura) =>
          ehObjeto(captura) &&
          typeof captura.palavra === 'string' &&
          captura.palavra.trim() &&
          captura.palavra.length <= MAXIMO_TEXTO_CAPTURA &&
          typeof captura.contexto === 'string' &&
          captura.contexto.length <= MAXIMO_TEXTO_CAPTURA
      )
    ) {
      falhar('corrompido');
    }
    resultado.palavrasCapturadas = capturas.map(({ palavra, contexto }) => ({
      palavra: palavra.trim(),
      contexto,
    }));
  }
  return resultado;
}
