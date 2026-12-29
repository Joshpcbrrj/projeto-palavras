/**
 * Painel de estudo do Caderno (fase P9b): cálculos puros sobre o histórico de estudo e
 * as datas de revisão das lições.
 *
 * Todas as funções recebem um Caderno já validado (`validateNotebook`) e, quando dependem
 * do dia, a data `hoje`, para serem testáveis. No PDF e no EPUB, `hoje` é a data de
 * geração do arquivo; no app, a data do aparelho. Nada é salvo no site: a sequência
 * existe só dentro do arquivo que a pessoa baixa.
 *
 * `reviewSummary` classifica as revisões de um Caderno (atrasadas, para hoje e futuras): o
 * card, o sumário com datas (`reviewMarks`, P9c) e o Gerenciar a reutilizam. O calendário e
 * as filas partem de `reviewCalendar` (`review-calendar.js`). `studyCalendar` (P9c) monta as
 * últimas semanas a partir de `diasEstudo`.
 */

import { isoDate, parseDate, addDays } from '../core/utils.js';
import { isKeepsake, reviewLessons } from './review-mode.js';

/** Textos do status do Caderno (traduzidos na hora de exibir). */
export const NOTEBOOK_STATUS = Object.freeze({
  estudouComAtrasadas: 'Dia de estudo adicionado, mas revisões em atraso',
  estudouComHoje: 'Dia de estudo adicionado, mas revisões para hoje',
  estudouSemPendentes: 'Dia de estudo adicionado e zero conteúdos para revisar',
  semEstudoComAtrasadas: 'Sem estudo hoje e com revisões em atraso',
  semEstudoComHoje: 'Sem estudo hoje e com revisões para hoje',
  semEstudoSemPendentes: 'Sem estudo hoje e zero conteúdos para revisar',
  recordacao: 'Caderno de recordação: sem revisões programadas',
});

/** Eventos que registram um dia de estudo e podem deixar revisões pendentes. */
export const STUDY_EVENTS = Object.freeze({
  licaoNova: 'licaoNova',
  licaoEditada: 'licaoEditada',
});

const PENDING_NOTICES = {
  [STUDY_EVENTS.licaoNova]: {
    um: 'Conteúdo novo adicionado, mas falta revisar 1 conteúdo',
    varios: 'Conteúdo novo adicionado, mas falta revisar {n} conteúdos',
  },
  [STUDY_EVENTS.licaoEditada]: {
    um: 'Conteúdo editado, mas falta revisar 1 conteúdo',
    varios: 'Conteúdo editado, mas falta revisar {n} conteúdos',
  },
};

const previousDay = (day) => isoDate(addDays(parseDate(day), -1));

/** Dias de estudo até `hoje` (um dia futuro, de relógio adiantado, não conta na sequência). */
const daysUntil = (notebook, today) => {
  const limit = isoDate(today);
  return notebook.diasEstudo.filter((day) => day <= limit);
};

/** Tamanho do trecho de dias consecutivos que termina no índice `fim`. */
function passageUntil(days, end) {
  let size = 1;
  for (let i = end; i > 0 && previousDay(days[i]) === days[i - 1]; i--) size++;
  return size;
}

/**
 * Sequência atual: dias consecutivos de estudo terminando hoje ou ontem. Um dia inteiro
 * sem estudo (anteontem como último dia) zera a sequência.
 * @returns {number}
 */
export function currentStreak(notebook, { hoje: today = new Date() } = {}) {
  const days = daysUntil(notebook, today);
  const last = days.at(-1);
  const day = isoDate(today);
  if (!last || (last !== day && last !== previousDay(day))) return 0;
  return passageUntil(days, days.length - 1);
}

/** Maior sequência de dias consecutivos de estudo do histórico. */
export function longestStreak(notebook) {
  const days = notebook.diasEstudo;
  let longest = 0;
  let current = 0;
  days.forEach((day, i) => {
    current = i > 0 && previousDay(day) === days[i - 1] ? current + 1 : 1;
    longest = Math.max(longest, current);
  });
  return longest;
}

/** Total de dias de estudo guardados no histórico. */
export function totalStudyDays(notebook) {
  return notebook.diasEstudo.length;
}

/**
 * Com a sequência zerada, a data do último dia de estudo, para o aviso
 * "Estudo interrompido em <data>". Com a sequência ativa, `null`.
 * @returns {string|null} `AAAA-MM-DD`
 */
export function streakBrokenOn(notebook, { hoje: today = new Date() } = {}) {
  if (currentStreak(notebook, { hoje: today })) return null;
  return daysUntil(notebook, today).at(-1) ?? null;
}

/**
 * Classifica a data de revisão de uma lição em relação a `hoje`.
 * @returns {'atrasada'|'hoje'|'futura'}
 */
export function classifyReview(dataRevisao, { hoje: today = new Date() } = {}) {
  const day = isoDate(today);
  if (dataRevisao < day) return 'atrasada';
  return dataRevisao === day ? 'hoje' : 'futura';
}

/**
 * Situação das revisões: lições atrasadas (revisão antes de hoje), para hoje (igual) e
 * futuras (depois), na ordem do Caderno, e a próxima revisão: a data mais próxima entre
 * todas as lições na revisão, atrasadas e de hoje incluídas (Prompt 20). Só entram as lições
 * que estão na revisão (`reviewLessons`, E01): no Caderno de recordação, tudo vazio e
 * `nextReview` `null`.
 * @returns {{atrasadas: object[], forToday: object[], futuras: object[], nextReview: string|null}}
 *   as listas trazem as próprias lições do Caderno
 */
export function reviewSummary(notebook, { hoje: today = new Date() } = {}) {
  const groups = { atrasada: [], hoje: [], futura: [] };
  const lessons = reviewLessons(notebook);
  for (const session of lessons) {
    groups[classifyReview(session.dataRevisao, { hoje: today })].push(session);
  }
  const nextReview = lessons.map((s) => s.dataRevisao).sort()[0] ?? null;
  return {
    overdue: groups.atrasada,
    forToday: groups.hoje,
    future: groups.futura,
    nextReview,
  };
}

/** Número de lições atrasadas ou para hoje. */
export function pendingReviews(notebook, { hoje: today = new Date() } = {}) {
  const { overdue, forToday } = reviewSummary(notebook, { hoje: today });
  return overdue.length + forToday.length;
}

/** Se `hoje` está registrado como dia de estudo. */
export function studiedToday(notebook, { hoje: today = new Date() } = {}) {
  return notebook.diasEstudo.includes(isoDate(today));
}

/** Marcas de uma lição no sumário (P9c). */
export const REVIEW_MARKS = Object.freeze({
  atrasada: 'atrasada',
  hoje: 'hoje',
  pendente: 'pendente',
  foraDoEstudo: 'foraDoEstudo',
});

/**
 * Marcas de cada lição no sumário, na data `hoje`: `atrasada` ou `hoje`, pela
 * classificação de `reviewSummary`, e `pendente` nas atrasadas ou de hoje quando há
 * dia de estudo registrado hoje sem revisão concluída hoje (o dia veio de uma lição nova
 * ou editada). Lições futuras ficam sem marca. A lição desmarcada (`estudar: false`, E01)
 * leva só `foraDoEstudo`, em qualquer modo, para a recuperação ler o campo de volta.
 * @returns {Map<string, string[]>} id da lição → marcas, na ordem de exibição
 */
export function reviewMarks(notebook, { hoje: today = new Date() } = {}) {
  const { overdue, forToday } = reviewSummary(notebook, { hoje: today });
  const pending =
    studiedToday(notebook, { hoje: today }) && notebook.ultimaRevisao !== isoDate(today);
  const withPending = (mark) => (pending ? [mark, REVIEW_MARKS.pendente] : [mark]);
  const marks = new Map(
    notebook.sessoes.map((session) => [
      session.id,
      session.estudar === false ? [REVIEW_MARKS.foraDoEstudo] : [],
    ])
  );
  for (const session of overdue) marks.set(session.id, withPending(REVIEW_MARKS.atrasada));
  for (const session of forToday) marks.set(session.id, withPending(REVIEW_MARKS.hoje));
  return marks;
}

/** Semanas do calendário de estudo no PDF, no EPUB e no app. */
export const CALENDAR_WEEKS = 12;

/**
 * Primeiro dia da semana de cada idioma da interface (0 = domingo, 1 = segunda-feira).
 * Tabela fixa porque `Intl.Locale#weekInfo` não existe em todos os navegadores.
 */
export const FIRST_WEEKDAY = Object.freeze({
  'pt-BR': 0,
  'en-US': 0,
  'ja-JP': 0,
  'es-ES': 1,
  'fr-FR': 1,
  'zh-CN': 1,
  'ru-RU': 1,
  'it-IT': 1,
});

/**
 * Calendário das últimas semanas completas, a última com `hoje`. Cada dia diz se houve
 * estudo; os dias depois de `hoje` saem como futuros e nunca como estudados.
 * @param {object} notebook Caderno validado
 * @param {{hoje?: Date, semanas?: number, idiomaInterface?: string}} [options]
 * @returns {{inicio: string, fim: string, hoje: string, firstWeekday: number,
 *   semanas: {data: string, estudou: boolean, hoje: boolean, futuro: boolean}[][]}}
 */
export function studyCalendar(
  notebook,
  { hoje: today = new Date(), weeks = CALENDAR_WEEKS, idiomaInterface: uiLanguage } = {}
) {
  const firstWeekday = FIRST_WEEKDAY[uiLanguage] ?? 0;
  const todayIso = parseDate(isoDate(today));
  const indent = (todayIso.getDay() - firstWeekday + 7) % 7;
  const start = addDays(todayIso, -indent - 7 * (weeks - 1));
  const studied = new Set(notebook.diasEstudo);
  const todayText = isoDate(todayIso);

  const grid = Array.from({ length: weeks }, (_, s) =>
    Array.from({ length: 7 }, (__, d) => {
      const date = isoDate(addDays(start, s * 7 + d));
      const future = date > todayText;
      return {
        data: date,
        estudou: !future && studied.has(date),
        hoje: date === todayText,
        futuro: future,
      };
    })
  );
  return {
    inicio: grid[0][0].data,
    fim: grid.at(-1)[6].data,
    hoje: todayText,
    firstWeekday,
    weeks: grid,
  };
}

/**
 * Status do Caderno em `hoje`, com um dos textos de `NOTEBOOK_STATUS`: com ou sem estudo
 * no dia, e com revisões atrasadas, para hoje ou nenhuma pendente. As atrasadas têm
 * prioridade sobre as de hoje. O Caderno de recordação (E01) tem um texto só, sem cobrança.
 * @returns {string}
 */
export function notebookStatus(notebook, { hoje: today = new Date() } = {}) {
  if (isKeepsake(notebook)) return NOTEBOOK_STATUS.recordacao;
  const { overdue, forToday } = reviewSummary(notebook, { hoje: today });
  const studied = studiedToday(notebook, { hoje: today });
  if (overdue.length) {
    return studied ? NOTEBOOK_STATUS.estudouComAtrasadas : NOTEBOOK_STATUS.semEstudoComAtrasadas;
  }
  if (forToday.length) {
    return studied ? NOTEBOOK_STATUS.estudouComHoje : NOTEBOOK_STATUS.semEstudoComHoje;
  }
  return studied ? NOTEBOOK_STATUS.estudouSemPendentes : NOTEBOOK_STATUS.semEstudoSemPendentes;
}

/**
 * Aviso depois de acrescentar ou editar uma lição, quando ainda há lições atrasadas ou
 * para hoje (Prompts 12 e 13). Sem pendentes, `null`.
 * @param {object} notebook Caderno já com o dia registrado
 * @param {'licaoNova'|'licaoEditada'} event um dos `STUDY_EVENTS`
 * @returns {string|null}
 */
export function pendingReviewsNotice(notebook, event, { hoje: today = new Date() } = {}) {
  const texts = PENDING_NOTICES[event];
  if (!texts) throw new TypeError(`Evento de estudo desconhecido: ${event}`);
  const pending = pendingReviews(notebook, { hoje: today });
  if (!pending) return null;
  return pending === 1 ? texts.um : texts.varios.replace('{n}', String(pending));
}

/**
 * Mensagem ao abrir o Caderno no app: quantas lições revisar hoje, com as atrasadas
 * incluídas, ou "Hoje não tem nada para revisar". O Caderno de recordação (E01) não tem
 * mensagem: `null`.
 * @returns {string|null}
 */
export function todayReviewsMessage(notebook, { hoje: today = new Date() } = {}) {
  if (isKeepsake(notebook)) return null;
  const { overdue } = reviewSummary(notebook, { hoje: today });
  const total = pendingReviews(notebook, { hoje: today });
  if (!total) return 'Hoje não tem nada para revisar';
  if (total === 1) {
    return overdue.length
      ? 'Hoje você precisa revisar 1 conteúdo, e ele está atrasado'
      : 'Hoje você precisa revisar 1 conteúdo';
  }
  if (!overdue.length) return `Hoje você precisa revisar ${total} conteúdos`;
  return overdue.length === 1
    ? `Hoje você precisa revisar ${total} conteúdos, 1 deles atrasado`
    : `Hoje você precisa revisar ${total} conteúdos, ${overdue.length} deles atrasados`;
}
