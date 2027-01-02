/**
 * Exportação de materiais de estudo em PDF, num só lugar para todas as telas:
 * monta o pacote, acrescenta a tradução para o português (no fim do arquivo),
 * gera o arquivo para download, sem armazenar dados do material no navegador.
 */

import { DEFAULT_TARGET_LANGUAGE, TYPES } from '../config.js';
import { getTranslator, translateItems, translateText } from '../pdf/translate.js';
import { createPackage } from '../contracts/package.js';
import { exportPdf, pdfFileName } from '../pdf/exporter.js';
import { settings } from './settings.js';

export const NO_TRANSLATOR_NOTICE =
  'A tradução automática não está disponível neste navegador. O PDF foi gerado sem a tradução.';
export const NO_TRANSLATOR_NOTICE_EPUB =
  'A tradução automática não está disponível neste navegador. O EPUB foi gerado sem a tradução.';

const NO_TRANSLATOR_NOTICES = { PDF: NO_TRANSLATOR_NOTICE, EPUB: NO_TRANSLATOR_NOTICE_EPUB };

const inPortuguese = (language) => String(language || '').startsWith('pt');
const sameLanguage = (a, b) => String(a || '').split('-')[0] === String(b || '').split('-')[0];

/**
 * Acrescenta a tradução ao pacote. Traduções já conhecidas (de um PDF reaberto ou
 * de listas combinadas) são reaproveitadas: só o que falta é traduzido.
 * Nunca falha: se não der para traduzir, devolve o pacote como veio e um aviso.
 * @param {object} pkg
 * @param {object} [options]
 * @param {Map<string, string>} [options.conhecidas] item → tradução já existente
 * @returns {Promise<{pacote: object, aviso: string}>}
 */
export async function addTranslation(
  pkg,
  {
    known = new Map(),
    idiomaDestino: targetLanguage = settings.get('idiomaDestino'),
    api,
    signal,
    formato: format = 'PDF',
  } = {}
) {
  const sourceLanguage = pkg.idiomaOrigem || pkg.idioma;
  const sameTarget = sameLanguage(pkg.idiomaDestino || DEFAULT_TARGET_LANGUAGE, targetLanguage);
  const currentPackage =
    createPackage({
      ...pkg,
      idiomaOrigem: sourceLanguage,
      idiomaDestino: targetLanguage,
      ...(!sameTarget ? { traducao: undefined } : {}),
    }) || pkg;
  if (sameLanguage(sourceLanguage, targetLanguage)) {
    return {
      pacote: createPackage({ ...currentPackage, traducao: undefined }) || currentPackage,
      aviso: '',
    };
  }
  if (
    currentPackage.tipo === TYPES.TEXT
      ? currentPackage.traducao
      : currentPackage.traducao?.every(Boolean)
  ) {
    return { pacote: currentPackage, aviso: '' };
  }
  const missing =
    currentPackage.tipo === TYPES.TEXT
      ? []
      : currentPackage.itens.filter((item) => !known.get(item));
  try {
    let translation;
    if (currentPackage.tipo !== TYPES.TEXT && !missing.length) {
      translation = currentPackage.itens.map((item) => known.get(item));
    } else {
      const translator = await getTranslator({
        idioma: sourceLanguage,
        idiomaDestino: targetLanguage,
        api,
      });
      if (!translator) return { pacote: currentPackage, aviso: NO_TRANSLATOR_NOTICES[format] };
      if (currentPackage.tipo === TYPES.TEXT) {
        translation = await translateText(currentPackage.texto, translator, { signal });
      } else {
        const newOnes = await translateItems(missing, translator, { signal });
        const map = new Map(known);
        missing.forEach((item, k) => map.set(item, newOnes[k]));
        translation = currentPackage.itens.map((item) => map.get(item) || '');
      }
    }
    return {
      pacote: createPackage({ ...currentPackage, traducao: translation }) || currentPackage,
      aviso: '',
    };
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    console.error(error);
    return {
      pacote: currentPackage,
      aviso: `Não foi possível traduzir (${error?.message || 'erro desconhecido'}). O ${format} saiu sem a tradução.`,
    };
  }
}

/** Traduções de um ou mais materiais, por item (para reaproveitar ao exportar de novo). */
export function knownTranslations(...materials) {
  const map = new Map();
  const targetLanguage = settings.get('idiomaDestino');
  for (const m of materials) {
    if (!m || !Array.isArray(m.traducao)) continue;
    if (!sameLanguage(m.idiomaDestino || DEFAULT_TARGET_LANGUAGE, targetLanguage)) continue;
    m.itens.forEach((item, k) => m.traducao[k] && map.set(item, m.traducao[k]));
  }
  return map;
}

/** Nome-base comum ao PDF e ao MP3 do kit de estudo (sem extensão). */
export function kitBaseName(data, date = new Date()) {
  return pdfFileName(data, date).replace(/\.pdf$/, '');
}

/**
 * Monta o pacote de um material para exportação (PDF ou EPUB): normaliza os dados,
 * define os idiomas e acrescenta ou remove a tradução conforme a preferência.
 * É a origem de dados comum a todos os formatos exportados.
 * @param {object} data campos de createPackage
 * @param {object} [options] ver exportMaterialPdf; `formato` ajusta o texto dos avisos
 * @returns {Promise<{pacote: object, aviso: string}>}
 */
export async function prepareExportPackage(
  data,
  {
    translate = settings.get('incluirTraducao'),
    idiomaDestino: targetLanguage = settings.get('idiomaDestino'),
    known,
    api,
    onStep,
    signal,
    formato: format = 'PDF',
  } = {}
) {
  let pkg = createPackage(data);
  if (!pkg) throw new Error('Não há conteúdo para exportar.');
  // A tradução que a pessoa escreveu já tem o idioma dela; a escolha das telas vale para o resto.
  const target = pkg.traducaoAlinhada ? pkg.idiomaDestino : targetLanguage;
  pkg =
    createPackage({
      ...pkg,
      idiomaOrigem: pkg.idiomaOrigem || pkg.idioma,
      idiomaDestino: target,
    }) || pkg;
  let notice = '';
  if (translate) {
    if (!inPortuguese(pkg.idioma)) onStep?.('Traduzindo…');
    ({ pacote: pkg, aviso: notice } = await addTranslation(pkg, {
      known,
      idiomaDestino: target,
      api,
      signal,
      formato: format,
    }));
  } else if (pkg.traducao) {
    pkg = createPackage({ ...pkg, traducao: undefined });
  }
  return { pacote: pkg, aviso: notice };
}

/**
 * Gera e baixa o PDF de um material.
 * @param {object} data campos de createPackage ({ tipo, titulo, idioma, itens|texto, revisao, ... })
 * @param {object} [options]
 * @param {boolean} [options.traduzir] incluir a tradução no fim (padrão: preferência salva)
 * @param {Map<string, string>} [options.conhecidas] traduções já existentes, por item
 * @param {string} [options.nomeArquivo]
 * @param {(etapa: string) => void} [options.aoEtapa]
 * @returns {Promise<{pacote: object, nome: string, aviso: string}>}
 */
export async function exportMaterialPdf(data, { fileName, onStep, ...options } = {}) {
  const { pacote: pkg, aviso: notice } = await prepareExportPackage(data, { ...options, onStep });
  onStep?.('Gerando PDF…');
  const name = await exportPdf(pkg, { fileName });
  return { pacote: pkg, nome: name, aviso: notice };
}
