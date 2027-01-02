/**
 * Sessão de erros (Prompt 4b, parte 2; Decisões 100k, 100p e 108): uma prática curta, com fim, que
 * mistura os itens marcados "Revisar", os de conteúdos vencidos e alguns já sabidos, de todos os
 * Cadernos abertos.
 *
 * O vencimento sai da fila do dia (`dailyQueue`, sobre `reviewCalendar`), e a elegibilidade, de
 * `inReview`: não há outra regra aqui. A marca é gravada por `applyItemMark`
 * (`open-notebooks.js`), sem mudar etapa, data nem dia de estudo.
 *
 * Funções puras, sem DOM: nenhuma altera o que recebe. O sorteio pode ser trocado nos testes.
 */

import { REVIEW_MODES, TYPES } from '../config.js';
import { shuffle as shuffleList, unique } from '../core/utils.js';
import { splitForReading } from '../text/extract.js';
import { dailyQueue } from './daily-queue.js';
import { itemRecords } from './notebook-items.js';
import { ITEM_LEVELS } from './notebook-manage.js';
import { lessonType } from './notebook-types.js';
import { writtenTranslation } from './passage-translations.js';
import { inReview, reviewMode } from './review-mode.js';

/** Quantidades oferecidas. */
export const SESSION_SIZES = Object.freeze([5, 10, 20]);
export const DEFAULT_SESSION_SIZE = 10;

/** Por que o item entrou na sessão. */
export const SESSION_GROUPS = Object.freeze({ REVIEW: 'review', DUE: 'due', KNOWN: 'known' });

/** Parte da sessão de "Revisar" e de já sabidos; o resto é dos conteúdos vencidos. */
const REVIEW_SHARE = 0.5;
const KNOWN_SHARE = 0.2;

/**
 * O grupo de um item de Palavras ou Frases. Sem marca, ele só conta como sabido se o conteúdo já
 * passou da primeira etapa da escada; o intervalo fixo não usa a etapa.
 */
function itemGroup(level, { due, firm }) {
  if (level === ITEM_LEVELS.REVIEW) return SESSION_GROUPS.REVIEW;
  if (due) return SESSION_GROUPS.DUE;
  return level === ITEM_LEVELS.UNDERSTOOD || firm ? SESSION_GROUPS.KNOWN : null;
}

/** Os trechos de um Texto marcados "Revisar". */
function passageItems(content) {
  const passages = splitForReading(content.texto, { idioma: content.idioma });
  return (content.marcacoesTexto ?? []).map((index) => ({
    group: SESSION_GROUPS.REVIEW,
    index,
    text: passages[index].texto,
    answers: [writtenTranslation(content.traducaoAlinhada?.[index])].filter(Boolean),
    context: '',
    note: '',
  }));
}

/** Os itens de uma lista, com o grupo de cada um. */
const listItems = (content, state) =>
  itemRecords(content)
    .map((record, index) => ({
      group: itemGroup(record.progresso?.nivel, state),
      index,
      text: record.item,
      answers: unique([record.significados, record.traducao].filter(Boolean)),
      context: record.contextos,
      note: record.notas,
    }))
    .filter((item) => item.group);

/**
 * Os itens que podem entrar, por grupo, na ordem dos Cadernos e dos conteúdos.
 * @param {object[]} entries os Cadernos abertos com os dados (`openNotebookEntries`)
 * @param {{hoje: Date}} options
 * @returns {{review: object[], due: object[], known: object[]}}
 */
export function sessionPool(entries, { hoje: today }) {
  const dueLessons = new Set(
    dailyQueue(entries, { hoje: today, limit: null }).now.map(
      ({ notebookId, id }) => `${notebookId}/${id}`
    )
  );
  const pool = { review: [], due: [], known: [] };
  for (const { caderno: notebook } of entries.filter((entry) => !entry.conflict)) {
    const ladder = reviewMode(notebook).modo === REVIEW_MODES.LADDER;
    notebook.sessoes.forEach((lesson, i) => {
      if (!inReview(notebook, lesson)) return;
      const content = lesson.conteudo;
      const items =
        lesson.modo === TYPES.TEXT
          ? passageItems(content)
          : listItems(content, {
              due: dueLessons.has(`${notebook.id}/${lesson.id}`),
              firm: ladder && lesson.etapaRevisao > 0,
            });
      for (const item of items) {
        pool[item.group].push({
          notebookId: notebook.id,
          notebookTitle: notebook.titulo,
          lessonId: lesson.id,
          number: i + 1,
          lessonTitle: lesson.titulo,
          tipo: lessonType(lesson),
          idioma: content.idioma,
          ...item,
        });
      }
    });
  }
  return pool;
}

/**
 * Quantos itens de cada grupo entram: metade "Revisar", 30% de vencidos e 20% de sabidos. As
 * vagas que sobram vão para "Revisar", depois para os vencidos e, por fim, para os sabidos. Só
 * com itens já sabidos, não há sessão.
 * @param {{review: object[], due: object[], known: object[]}} pool de `sessionPool`
 * @param {number} size
 * @returns {{review: number, due: number, known: number}}
 */
export function sessionMix(pool, size) {
  const mix = { review: 0, due: 0, known: 0 };
  if (!pool.review.length && !pool.due.length) return mix;
  const review = Math.ceil(size * REVIEW_SHARE);
  const known = Math.floor(size * KNOWN_SHARE);
  const shares = { review, due: size - review - known, known };
  let room = size;
  const take = (group, most) => {
    const n = Math.min(most, room, pool[group].length - mix[group]);
    mix[group] += n;
    room -= n;
  };
  const groups = Object.values(SESSION_GROUPS);
  for (const group of groups) take(group, shares[group]);
  for (const group of groups) take(group, room);
  return mix;
}

/**
 * Os itens de uma sessão, sorteados em cada grupo e misturados. Cada item aparece uma vez.
 * @param {object[]} entries
 * @param {{hoje: Date, size?: number, shuffle?: (list: object[]) => object[]}} options
 */
export function errorSession(
  entries,
  { hoje: today, size = DEFAULT_SESSION_SIZE, shuffle = shuffleList }
) {
  const pool = sessionPool(entries, { hoje: today });
  const mix = sessionMix(pool, size);
  return shuffle(
    Object.values(SESSION_GROUPS).flatMap((group) => shuffle(pool[group]).slice(0, mix[group]))
  );
}
