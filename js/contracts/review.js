import { REVIEW_STEPS } from '../config.js';
import { isoDate, daysBetween, parseDate, addDays } from '../core/utils.js';

/** Cria a informação de revisão para uma etapa (0 = primeiro estudo). */
export function createReview({
  etapa: step = 0,
  intervaloDias: intervalDays,
  revisarEm: reviewOn,
  historico: history = [],
  hoje: today = new Date(),
} = {}) {
  const validStep = Math.max(0, Math.min(Number(step) || 0, REVIEW_STEPS.length - 1));
  const interval = Number(intervalDays) > 0 ? Math.round(intervalDays) : REVIEW_STEPS[validStep];
  const date = parseDate(reviewOn) || addDays(today, interval);
  return {
    etapa: validStep,
    intervaloDias: interval,
    revisarEm: isoDate(date),
    historico: history.filter(Boolean).slice(-20),
  };
}

/**
 * Calcula a próxima revisão depois de concluir uma revisão hoje.
 * Avança uma etapa no calendário de revisão espaçada.
 */
export function nextReview(currentReview, today = new Date()) {
  if (!currentReview) return createReview({ hoje: today });
  const step = Math.min((currentReview.etapa ?? 0) + 1, REVIEW_STEPS.length - 1);
  return createReview({
    etapa: step,
    historico: [...(currentReview.historico || []), isoDate(today)],
    hoje: today,
  });
}

/**
 * Situação de uma revisão em relação a hoje.
 * @returns {{situacao: 'sem-data'|'futura'|'hoje'|'atrasada', dias: number, texto: string}}
 */
export function reviewStatus(review, today = new Date()) {
  const date = parseDate(review?.revisarEm);
  if (!date) return { state: 'sem-data', dias: 0, texto: 'Sem data de revisão' };
  const days = daysBetween(today, date);
  if (days > 0) {
    return {
      state: 'futura',
      dias: days,
      texto: days === 1 ? 'Revisar amanhã' : `Revisar em ${days} dias`,
    };
  }

  if (days === 0) return { state: 'hoje', dias: 0, texto: 'Revisar hoje' };
  const delay = -days;
  return {
    state: 'atrasada',
    dias: delay,
    texto: delay === 1 ? 'Revisão atrasada há 1 dia' : `Revisão atrasada há ${delay} dias`,
  };
}
