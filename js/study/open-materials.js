/**
 * Materiais avulsos abertos na tela Revisar: a fila de hoje, os itens fracos e vencidos e a
 * combinação de arquivos do mesmo tipo e idioma.
 *
 * Funções puras: nenhuma altera os materiais recebidos. Todas recebem a data `hoje`.
 */

import { TYPES } from '../config.js';
import { unique } from '../core/utils.js';
import { ITEM_FIELDS, reviewStatus } from '../contracts/package.js';
import { extractSentences, extractWords } from '../text/extract.js';

/** Situações de revisão que pedem estudo agora. */
const DUE = ['hoje', 'atrasada'];

/** A data de revisão está para hoje ou atrasada. */
const due = (reviewOn, today) =>
  Boolean(reviewOn) && DUE.includes(reviewStatus({ revisarEm: reviewOn }, today).state);

/** Itens marcados "Revisar" (nível 'fraca') no progresso do material. */
export const weakItems = (material) =>
  (material.itens || []).filter((_, index) => material.progresso?.[index]?.nivel === 'fraca');

/** Itens com a revisão para hoje ou atrasada no progresso do material. */
export const dueItems = (material, { hoje: today = new Date() } = {}) =>
  (material.itens || []).filter((_, index) => due(material.progresso?.[index]?.revisarEm, today));

/**
 * Fila "Para hoje nesta visita": os materiais com a revisão (do material ou de algum item)
 * para hoje ou atrasada, da data mais antiga para a mais nova.
 * @returns {{material: object, indice: number, data: string, status: object}[]}
 */
export function todayQueue(materials, { hoje: today = new Date() } = {}) {
  return materials
    .map((material, index) => {
      const itemDates = (material.progresso || [])
        .filter(Boolean)
        .map((item) => item.revisarEm)
        .filter(Boolean);
      const date = [material.revisao?.revisarEm, ...itemDates].filter(Boolean).sort()[0];
      const status = date ? reviewStatus({ revisarEm: date }, today) : null;
      return { material, indice: index, data: date, status };
    })
    .filter((item) => DUE.includes(item.status?.state))
    .sort((a, b) => a.data.localeCompare(b.data));
}

/** Materiais do grupo de combinação: mesmo tipo e mesmo idioma (a pronúncia depende dele). */
export const groupMaterials = (materials, type, language) =>
  materials.filter((m) => m.tipo === type && m.idioma === language);

/** Itens únicos do grupo, na ordem em que aparecem. */
export const combinedItems = (materials, type, language) =>
  unique(groupMaterials(materials, type, language).flatMap((m) => m.itens));

/**
 * Grupos que podem ser combinados: listas (não Texto) do mesmo tipo e idioma em mais de um
 * arquivo, com os itens únicos.
 * @returns {{tipo: string, idioma: string, arquivos: number, itens: string[]}[]}
 */
export function combinableGroups(materials) {
  const groups = new Map();
  for (const m of materials) {
    if (m.tipo === TYPES.TEXT) continue;
    const key = `${m.tipo}|${m.idioma}`;
    if (!groups.has(key)) groups.set(key, { tipo: m.tipo, idioma: m.idioma, arquivos: 0 });
    groups.get(key).arquivos++;
  }
  return [...groups.values()]
    .filter((c) => c.arquivos > 1)
    .map((c) => ({ ...c, itens: combinedItems(materials, c.tipo, c.idioma) }));
}

/** Contextos do grupo (só Palavras): o primeiro contexto encontrado de cada item. */
export function combinedContexts(materials, type, language, items) {
  if (type !== TYPES.WORDS) return undefined;
  const byItem = new Map();
  for (const material of groupMaterials(materials, type, language)) {
    material.itens.forEach((item, index) => {
      if (material.contextos?.[index] && !byItem.has(item)) {
        byItem.set(item, material.contextos[index]);
      }
    });
  }
  return items.map((item) => byItem.get(item) || '');
}

/** Prioridade do progresso ao combinar: o item fraco e a revisão mais próxima vêm antes. */
const priority = (registration) =>
  `${registration.nivel === 'fraca' ? '0' : '1'}|${registration.revisarEm || '9999-99-99'}`;

/**
 * Significados, notas e progresso do grupo: o primeiro valor de cada item; no progresso, o
 * registro de maior prioridade.
 */
export function combinedMetadata(materials, type, language, items) {
  const fields = ['significados', 'notas', 'progresso'];
  // O valor de um item sem dado vem da lista única dos campos por item (Prompt 24).
  const empty = Object.fromEntries(ITEM_FIELDS.map((entry) => [entry.field, entry.empty]));
  const maps = Object.fromEntries(fields.map((field) => [field, new Map()]));
  for (const material of groupMaterials(materials, type, language)) {
    material.itens.forEach((item, index) => {
      for (const field of fields) {
        const value = material[field]?.[index];
        if (!value) continue;
        const current = maps[field].get(item);
        if (!current || (field === 'progresso' && priority(value) < priority(current))) {
          maps[field].set(item, value);
        }
      }
    });
  }
  return Object.fromEntries(
    fields.map((field) => [field, items.map((item) => maps[field].get(item) || empty[field])])
  );
}

/**
 * Palavras ou frases de um material de texto, para estudar.
 * @param {{texto: string, idioma?: string}} material
 * @param {string} type um de `TYPES` (Palavras ou Frases)
 * @param {{skipCommonWords?: boolean}} [options] só nas palavras
 */
export function textStudyItems(material, type, { skipCommonWords = false } = {}) {
  const options = { idioma: material.idioma };
  return type === TYPES.SENTENCES
    ? extractSentences(material.texto, options)
    : extractWords(material.texto, { ...options, ignorarComuns: skipCommonWords });
}

/**
 * Parâmetros da tela de estudo para estudar parte dos itens de um material, com o contexto,
 * o significado, a nota e o progresso de cada um.
 */
export function studyParams(material, items) {
  const indices = items.map((item) => material.itens.indexOf(item));
  return {
    itens: items,
    contextos: indices.map((index) => material.contextos?.[index] || ''),
    significados: indices.map((index) => material.significados?.[index] || ''),
    notas: indices.map((index) => material.notas?.[index] || ''),
    progresso: indices.map((index) => material.progresso?.[index] || null),
    material,
  };
}
