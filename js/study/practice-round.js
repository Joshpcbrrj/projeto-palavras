/**
 * "Repetir só o que faltou", em Palavras e Frases (Decisão 126e): o que faltou na primeira
 * passada e o resumo da rodada de treino. A rodada não muda marcas, progresso nem datas.
 *
 * Funções puras: nenhuma altera os valores recebidos. As marcações (escuta ativa) e as respostas
 * (quiz e ditado: `true` certa, `false` errada ou revelada) são por índice da sessão.
 */

import { LISTENING_MARKS } from './study-result.js';

/** O que o treino não muda: aparece no resultado, durante a rodada e no fim dela. */
export const ROUND_NOTICE = 'É só um treino: as marcas e as datas de revisão não mudam.';

/**
 * Itens marcados "Revisar" ou respondidos errado, na ordem da sessão.
 * @param {{items: string[], marks: Map<number, string|null>, answers: Map<number, boolean>}} pass
 * @returns {string[]}
 */
export const missedItems = ({ items, marks, answers }) =>
  items.filter(
    (_, index) => marks.get(index) === LISTENING_MARKS.REVISAR || answers.get(index) === false
  );

/**
 * Resumo da rodada: só sai dela o item marcado "Entendi" ou respondido certo. O pulado e o que
 * ficou sem resposta continuam faltando.
 * @param {{items: string[], marks: Map<number, string|null>, answers: Map<number, boolean>}} round
 * @returns {{hits: number, total: number, left: string[]}}
 */
export function roundSummary({ items, marks, answers }) {
  const left = items.filter(
    (_, index) => marks.get(index) !== LISTENING_MARKS.UNDERSTOOD && answers.get(index) !== true
  );
  return { hits: items.length - left.length, total: items.length, left };
}

/**
 * O resumo numa frase (traduzida pelo catálogo). Na escuta ativa ninguém acerta nem erra: a
 * pessoa diz o que entendeu.
 */
export function roundMessage({ hits, total, left }, activeListening) {
  const verb = activeListening ? 'entendeu' : 'acertou';
  if (!left.length) return `Você ${verb} tudo nesta rodada.`;
  const remaining = left.length === 1 ? 'Ainda falta 1.' : `Ainda faltam ${left.length}.`;
  return `Você ${verb} ${hits} de ${total}. ${remaining}`;
}
