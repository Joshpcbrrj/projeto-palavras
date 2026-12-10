/**
 * Materiais avulsos abertos na tela Revisar: a fila de hoje, os itens fracos e vencidos e a
 * combinação de arquivos do mesmo tipo e idioma.
 *
 * Funções puras: nenhuma altera os materiais recebidos. Todas recebem a data `hoje`.
 */

import { TIPOS } from '../config.js';
import { unicos } from '../core/utils.js';
import { statusRevisao } from '../pdf/format.js';

/** Situações de revisão que pedem estudo agora. */
const VENCIDAS = ['hoje', 'atrasada'];

/** A data de revisão está para hoje ou atrasada. */
const vencida = (revisarEm, hoje) =>
  Boolean(revisarEm) && VENCIDAS.includes(statusRevisao({ revisarEm }, hoje).situacao);

/** Itens marcados "Revisar" (nível 'fraca') no progresso do material. */
export const itensFracos = (material) =>
  (material.itens || []).filter((_, indice) => material.progresso?.[indice]?.nivel === 'fraca');

/** Itens com a revisão para hoje ou atrasada no progresso do material. */
export const itensVencidos = (material, { hoje = new Date() } = {}) =>
  (material.itens || []).filter((_, indice) =>
    vencida(material.progresso?.[indice]?.revisarEm, hoje)
  );

/**
 * Fila "Para hoje nesta visita": os materiais com a revisão (do material ou de algum item)
 * para hoje ou atrasada, da data mais antiga para a mais nova.
 * @returns {{material: object, indice: number, data: string, status: object}[]}
 */
export function filaHoje(materiais, { hoje = new Date() } = {}) {
  return materiais
    .map((material, indice) => {
      const datasItens = (material.progresso || [])
        .filter(Boolean)
        .map((item) => item.revisarEm)
        .filter(Boolean);
      const data = [material.revisao?.revisarEm, ...datasItens].filter(Boolean).sort()[0];
      const status = data ? statusRevisao({ revisarEm: data }, hoje) : null;
      return { material, indice, data, status };
    })
    .filter((item) => VENCIDAS.includes(item.status?.situacao))
    .sort((a, b) => a.data.localeCompare(b.data));
}

/** Materiais do grupo de combinação: mesmo tipo e mesmo idioma (a pronúncia depende dele). */
export const materiaisDoGrupo = (materiais, tipo, idioma) =>
  materiais.filter((m) => m.tipo === tipo && m.idioma === idioma);

/** Itens únicos do grupo, na ordem em que aparecem. */
export const itensCombinados = (materiais, tipo, idioma) =>
  unicos(materiaisDoGrupo(materiais, tipo, idioma).flatMap((m) => m.itens));

/**
 * Grupos que podem ser combinados: listas (não Texto) do mesmo tipo e idioma em mais de um
 * arquivo, com os itens únicos.
 * @returns {{tipo: string, idioma: string, arquivos: number, itens: string[]}[]}
 */
export function gruposCombinaveis(materiais) {
  const grupos = new Map();
  for (const m of materiais) {
    if (m.tipo === TIPOS.TEXTO) continue;
    const chave = `${m.tipo}|${m.idioma}`;
    if (!grupos.has(chave)) grupos.set(chave, { tipo: m.tipo, idioma: m.idioma, arquivos: 0 });
    grupos.get(chave).arquivos++;
  }
  return [...grupos.values()]
    .filter((c) => c.arquivos > 1)
    .map((c) => ({ ...c, itens: itensCombinados(materiais, c.tipo, c.idioma) }));
}

/** Contextos do grupo (só Palavras): o primeiro contexto encontrado de cada item. */
export function contextosCombinados(materiais, tipo, idioma, itens) {
  if (tipo !== TIPOS.PALAVRAS) return undefined;
  const porItem = new Map();
  for (const material of materiaisDoGrupo(materiais, tipo, idioma)) {
    material.itens.forEach((item, indice) => {
      if (material.contextos?.[indice] && !porItem.has(item)) {
        porItem.set(item, material.contextos[indice]);
      }
    });
  }
  return itens.map((item) => porItem.get(item) || '');
}

/** Prioridade do progresso ao combinar: o item fraco e a revisão mais próxima vêm antes. */
const prioridade = (registro) =>
  `${registro.nivel === 'fraca' ? '0' : '1'}|${registro.revisarEm || '9999-99-99'}`;

/**
 * Significados, notas e progresso do grupo: o primeiro valor de cada item; no progresso, o
 * registro de maior prioridade.
 */
export function metadadosCombinados(materiais, tipo, idioma, itens) {
  const campos = ['significados', 'notas', 'progresso'];
  const mapas = Object.fromEntries(campos.map((campo) => [campo, new Map()]));
  for (const material of materiaisDoGrupo(materiais, tipo, idioma)) {
    material.itens.forEach((item, indice) => {
      for (const campo of campos) {
        const valor = material[campo]?.[indice];
        if (!valor) continue;
        const atual = mapas[campo].get(item);
        if (!atual || (campo === 'progresso' && prioridade(valor) < prioridade(atual))) {
          mapas[campo].set(item, valor);
        }
      }
    });
  }
  return Object.fromEntries(
    campos.map((campo) => [
      campo,
      itens.map((item) => mapas[campo].get(item) || (campo === 'progresso' ? null : '')),
    ])
  );
}

/**
 * Parâmetros da tela de estudo para estudar parte dos itens de um material, com o contexto,
 * o significado, a nota e o progresso de cada um.
 */
export function parametrosEstudo(material, itens) {
  const indices = itens.map((item) => material.itens.indexOf(item));
  return {
    itens,
    contextos: indices.map((indice) => material.contextos?.[indice] || ''),
    significados: indices.map((indice) => material.significados?.[indice] || ''),
    notas: indices.map((indice) => material.notas?.[indice] || ''),
    progresso: indices.map((indice) => material.progresso?.[indice] || null),
    material,
  };
}
