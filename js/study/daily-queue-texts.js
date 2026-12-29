/**
 * Textos da fila do dia (Prompt 4b), em português (as chaves dos catálogos). A tela os desenha já
 * traduzidos, num bloco com `data-i18n-ignore`, e os refaz quando o idioma muda.
 */

import { translate } from '../services/i18n.js';
import { dayCountText, withNumber } from './review-calendar-texts.js';

export const QUEUE_TEXTS = Object.freeze({
  title: 'Fila do dia',
  start: 'Revisar a fila do dia',
  notebooks: 'Cadernos: {n}',
  limit: 'Quantos conteúdos revisar agora',
  all: 'Todos',
  now: 'Agora',
  following: 'Em seguida',
  later: 'Para depois',
  laterHelp: 'Passam do limite de agora. A data deles não muda.',
  dueToday: 'Para hoje',
  empty: 'Hoje não tem nada para revisar',
  note: 'A fila é calculada dos arquivos abertos. O que você não baixar não aparece como revisado na próxima vez.',
  recorded: 'Revisão registrada: {titulo}',
  progress: 'Concluídos: {n} de {total}',
  next: 'Próximo: {titulo}',
  reviewNext: 'Revisar o próximo',
  stop: 'Parar por aqui',
  limitDone: 'Você concluiu os {n} conteúdos que escolheu.',
  allDone: 'Você concluiu a fila de hoje.',
  save: 'Baixe os Cadernos revisados para guardar as revisões: {titulos}',
  open: 'Ir para os Cadernos abertos',
  more: 'Revisar mais {n}',
});

const t = QUEUE_TEXTS;

/** Um texto com marcadores: traduz a chave e só então põe os valores, que podem ser da pessoa. */
export const filled = (key, values, language) =>
  translate(key, language).replace(/\{(\w+)\}/g, (_marker, name) => String(values[name]));

/** "3 conteúdos, 2 atrasados · Cadernos: 2". */
export const queueSummaryText = (queue, language) =>
  `${dayCountText(queue, language)} · ${withNumber(t.notebooks, queue.notebooks, language)}`;

/** O anúncio depois de mudar o limite: "Agora: 2 conteúdos · Para depois: 1 conteúdo". */
export const queueStatusText = ({ now, later }, language) =>
  [
    [t.now, now],
    [t.later, later],
  ]
    .filter(([, items]) => items.length)
    .map(
      ([key, { length }]) =>
        `${translate(key, language)}: ${dayCountText({ total: length }, language)}`
    )
    .join(' · ');
