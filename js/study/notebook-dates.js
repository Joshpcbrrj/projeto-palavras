import { REVIEW_STEPS } from '../config.js';
import { isoDate, parseDate, addDays } from '../core/utils.js';
import { fail } from './notebook-errors.js';

/**
 * Limite do histórico `diasEstudo` (cerca de 10 anos de estudo diário). Ao passar dele,
 * o dia mais antigo sai: o total e o recorde passam a contar só os dias guardados.
 */
export const MAX_STUDY_DAYS = 3650;
const VALID_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Lê uma data em texto estrito `AAAA-MM-DD`. Retorna null se inválida. */
export function parseDateText(value) {
  if (typeof value !== 'string' || !VALID_DATE.test(value)) return null;
  return parseDate(value);
}

function requireDate(value) {
  const date =
    value instanceof Date ? (Number.isNaN(value.getTime()) ? null : value) : parseDateText(value);
  if (!date) fail('data');
  return date;
}

/** Hora local `HH:MM` de uma data. */
export function localTime(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Data de hoje (`Date` válido) em `AAAA-MM-DD`; recusa datas inválidas. */
export function todayIso(today) {
  return isoDate(requireDate(today));
}

/**
 * Acrescenta um dia ao histórico, sem repetir e mantendo a ordem. Acima do limite,
 * descarta os dias mais antigos.
 */
export function addDay(studyDays, day) {
  if (studyDays.includes(day)) return [...studyDays];
  return [...studyDays, day].sort().slice(-MAX_STUDY_DAYS);
}

/** Valida `diasEstudo`: de 1 a 3650 datas válidas, em ordem crescente e sem repetição. */
export function validateStudyDays(studyDays) {
  if (!Array.isArray(studyDays) || !studyDays.length || studyDays.length > MAX_STUDY_DAYS) {
    fail('diasEstudo');
  }
  studyDays.forEach((day, i) => {
    if (!parseDateText(day) || (i > 0 && day <= studyDays[i - 1])) fail('diasEstudo');
  });
  return [...studyDays];
}

export function requireStep(step) {
  if (!Number.isInteger(step) || step < 0 || step >= REVIEW_STEPS.length) fail('etapa');
  return step;
}

/**
 * Próxima revisão de uma sessão, calculada a partir da data da revisão realizada.
 * Acerto avança uma etapa (no último intervalo, permanece nele). Erro volta à etapa 0,
 * com revisão em 1 dia.
 * @param {number} currentStep índice em `REVIEW_STEPS`
 * @param {boolean} gotRight
 * @param {string|Date} dataRevisao data em que a revisão foi feita (`AAAA-MM-DD`)
 * @returns {{etapaRevisao: number, dataRevisao: string}}
 * @throws {NotebookError}
 */
export function computeNextReview(currentStep, gotRight, dataRevisao) {
  requireStep(currentStep);
  if (typeof gotRight !== 'boolean') fail('acertou');
  const base = requireDate(dataRevisao);
  const reviewStep = gotRight ? Math.min(currentStep + 1, REVIEW_STEPS.length - 1) : 0;
  return {
    etapaRevisao: reviewStep,
    dataRevisao: isoDate(addDays(base, REVIEW_STEPS[reviewStep])),
  };
}
