/**
 * Exportação de materiais de estudo em PDF, num só lugar para todas as telas:
 * monta o pacote, acrescenta a tradução para o português (no fim do arquivo),
 * gera o arquivo para download, sem armazenar dados do material no navegador.
 */

import { DEFAULT_TARGET_LANGUAGE, TYPES } from '../config.js';
import { getTranslator, translateItems, translateText } from '../pdf/translate.js';
import { createPackage } from '../pdf/format.js';
import { exportPdf, pdfFileName } from '../pdf/exporter.js';
import { settings } from './settings.js';

export const NO_TRANSLATOR_NOTICE =
  'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.';
export const NO_TRANSLATOR_NOTICE_EPUB =
  'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.';

const AVISOS_SEM_TRADUTOR = { PDF: NO_TRANSLATOR_NOTICE, EPUB: NO_TRANSLATOR_NOTICE_EPUB };

const emPortugues = (idioma) => String(idioma || '').startsWith('pt');
const mesmoIdioma = (a, b) => String(a || '').split('-')[0] === String(b || '').split('-')[0];

/**
 * Acrescenta a tradução ao pacote. Traduções já conhecidas (de um PDF reaberto ou
 * de listas combinadas) são reaproveitadas: só o que falta é traduzido.
 * Nunca falha: se não der para traduzir, devolve o pacote como veio e um aviso.
 * @param {object} pacote
 * @param {object} [opcoes]
 * @param {Map<string, string>} [opcoes.conhecidas] item → tradução já existente
 * @returns {Promise<{pacote: object, aviso: string}>}
 */
export async function addTranslation(
  pacote,
  {
    conhecidas = new Map(),
    idiomaDestino = settings.get('idiomaDestino'),
    api,
    signal,
    formato = 'PDF',
  } = {}
) {
  const idiomaOrigem = pacote.idiomaOrigem || pacote.idioma;
  const mesmoDestino = mesmoIdioma(pacote.idiomaDestino || DEFAULT_TARGET_LANGUAGE, idiomaDestino);
  const pacoteAtual =
    createPackage({
      ...pacote,
      idiomaOrigem,
      idiomaDestino,
      ...(!mesmoDestino ? { traducao: undefined } : {}),
    }) || pacote;
  if (mesmoIdioma(idiomaOrigem, idiomaDestino)) {
    return {
      pacote: createPackage({ ...pacoteAtual, traducao: undefined }) || pacoteAtual,
      aviso: '',
    };
  }
  if (
    pacoteAtual.tipo === TYPES.TEXTO ? pacoteAtual.traducao : pacoteAtual.traducao?.every(Boolean)
  ) {
    return { pacote: pacoteAtual, aviso: '' };
  }
  const faltando =
    pacoteAtual.tipo === TYPES.TEXTO
      ? []
      : pacoteAtual.itens.filter((item) => !conhecidas.get(item));
  try {
    let traducao;
    if (pacoteAtual.tipo !== TYPES.TEXTO && !faltando.length) {
      traducao = pacoteAtual.itens.map((item) => conhecidas.get(item));
    } else {
      const tradutor = await getTranslator({ idioma: idiomaOrigem, idiomaDestino, api });
      if (!tradutor) return { pacote: pacoteAtual, aviso: AVISOS_SEM_TRADUTOR[formato] };
      if (pacoteAtual.tipo === TYPES.TEXTO) {
        traducao = await translateText(pacoteAtual.texto, tradutor, { signal });
      } else {
        const novas = await translateItems(faltando, tradutor, { signal });
        const mapa = new Map(conhecidas);
        faltando.forEach((item, k) => mapa.set(item, novas[k]));
        traducao = pacoteAtual.itens.map((item) => mapa.get(item) || '');
      }
    }
    return { pacote: createPackage({ ...pacoteAtual, traducao }) || pacoteAtual, aviso: '' };
  } catch (erro) {
    if (erro?.name === 'AbortError') throw erro;
    console.error(erro);
    return {
      pacote: pacoteAtual,
      aviso: `Não foi possível traduzir (${erro?.message || 'erro desconhecido'}). O ${formato} saiu sem a tradução.`,
    };
  }
}

/** Traduções de um ou mais materiais, por item (para reaproveitar ao exportar de novo). */
export function knownTranslations(...materiais) {
  const mapa = new Map();
  const idiomaDestino = settings.get('idiomaDestino');
  for (const m of materiais) {
    if (!m || !Array.isArray(m.traducao)) continue;
    if (!mesmoIdioma(m.idiomaDestino || DEFAULT_TARGET_LANGUAGE, idiomaDestino)) continue;
    m.itens.forEach((item, k) => m.traducao[k] && mapa.set(item, m.traducao[k]));
  }
  return mapa;
}

/** Nome-base comum ao PDF e ao MP3 do kit de estudo (sem extensão). */
export function kitBaseName(dados, data = new Date()) {
  return pdfFileName(dados, data).replace(/\.pdf$/, '');
}

/**
 * Monta o pacote de um material para exportação (PDF ou EPUB): normaliza os dados,
 * define os idiomas e acrescenta ou remove a tradução conforme a preferência.
 * É a origem de dados comum a todos os formatos exportados.
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes] ver exportarMaterialPdf; `formato` ajusta o texto dos avisos
 * @returns {Promise<{pacote: object, aviso: string}>}
 */
export async function prepareExportPackage(
  dados,
  {
    traduzir = settings.get('incluirTraducao'),
    idiomaDestino = settings.get('idiomaDestino'),
    conhecidas,
    api,
    aoEtapa,
    signal,
    formato = 'PDF',
  } = {}
) {
  let pacote = createPackage(dados);
  if (!pacote) throw new Error('Não há conteúdo para exportar.');
  pacote =
    createPackage({
      ...pacote,
      idiomaOrigem: pacote.idiomaOrigem || pacote.idioma,
      idiomaDestino,
    }) || pacote;
  let aviso = '';
  if (traduzir) {
    if (!emPortugues(pacote.idioma)) aoEtapa?.('Traduzindo…');
    ({ pacote, aviso } = await addTranslation(pacote, {
      conhecidas,
      idiomaDestino,
      api,
      signal,
      formato,
    }));
  } else if (pacote.traducao) {
    pacote = createPackage({ ...pacote, traducao: undefined });
  }
  return { pacote, aviso };
}

/**
 * Gera e baixa o PDF de um material.
 * @param {object} dados campos de criarPacote ({ tipo, titulo, idioma, itens|texto, revisao, ... })
 * @param {object} [opcoes]
 * @param {boolean} [opcoes.traduzir] incluir a tradução no fim (padrão: preferência salva)
 * @param {Map<string, string>} [opcoes.conhecidas] traduções já existentes, por item
 * @param {string} [opcoes.nomeArquivo]
 * @param {(etapa: string) => void} [opcoes.aoEtapa]
 * @returns {Promise<{pacote: object, nome: string, aviso: string}>}
 */
export async function exportMaterialPdf(dados, { nomeArquivo, aoEtapa, ...opcoes } = {}) {
  const { pacote, aviso } = await prepareExportPackage(dados, { ...opcoes, aoEtapa });
  aoEtapa?.('Gerando PDF…');
  const nome = await exportPdf(pacote, { nomeArquivo });
  return { pacote, nome, aviso };
}
