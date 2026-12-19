import { isoDate } from '../core/utils.js';
import { escape, normalize } from './recovery-labels.js';

// --- Datas ---------------------------------------------------------------------------

const DATE_STYLES = {
  curta: { day: 'numeric', month: 'short', year: 'numeric' },
  extenso: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
};
const datesCache = new Map();

/** Expressão de uma data no idioma e no estilo do gerador, montada com `formatToParts`. */
function modelData(language, style) {
  const key = `${language}|${style}`;
  if (datesCache.has(key)) return datesCache.get(key);
  const format = new Intl.DateTimeFormat(language, DATE_STYLES[style]);
  const parts = (date) => format.formatToParts(date);
  // Os nomes dos meses e dos dias da semana, como aparecem dentro de uma data completa.
  const months = Array.from(
    { length: 12 },
    (_, m) => parts(new Date(2026, m, 15)).find((p) => p.type === 'month').value
  );
  const week = Array.from(
    { length: 7 },
    (_, d) => parts(new Date(2026, 1, 1 + d)).find((p) => p.type === 'weekday')?.value || ''
  );
  const order = [];
  const source = parts(new Date(2026, 10, 22))
    .map((part) => {
      if (part.type === 'literal') {
        // Só colapsa os espaços (sem aparar): " de " continua com os espaços.
        return escape(part.value.replace(/[\u00A0\u2007\u202F\s]+/g, ' ')).replace(/ /g, '\\s*');
      }
      order.push(part.type);
      if (part.type === 'day') return '(\\d{1,2})';
      if (part.type === 'year') return '(\\d{4})';
      if (part.type === 'month') {
        return months.every((m) => /^\d+$/.test(m))
          ? '(\\d{1,2})'
          : `(${[...months]
              .sort((a, b) => b.length - a.length)
              .map((m) => escape(normalize(m)))
              .join('|')})`;
      }
      if (part.type === 'weekday') return `(${week.map((d) => escape(normalize(d))).join('|')})`;
      return '(.+?)';
    })
    .join('');
  const model = { regex: new RegExp(source, 'iu'), order, months: months.map(normalize) };
  datesCache.set(key, model);
  return model;
}

/**
 * Lê uma data escrita pelo gerador (`formatShortDate` ou `formatLongDate`).
 * @param {string} text
 * @param {string} language idioma da interface do arquivo
 * @param {'curta'|'extenso'} [style]
 * @returns {string|null} `AAAA-MM-DD`
 */
export function parseLocalDate(text, language, style = 'curta') {
  const { regex, order, months } = modelData(language, style);
  const match = normalize(text).match(regex);
  if (!match) return null;
  const values = Object.fromEntries(order.map((type, i) => [type, match[i + 1]]));
  const year = Number(values.year);
  const monthText = normalize(values.month);
  const month = /^\d+$/.test(monthText)
    ? Number(monthText)
    : months.findIndex((m) => m.toLowerCase() === monthText.toLowerCase()) + 1;
  const day = Number(values.day);
  const date = new Date(year, month - 1, day);
  if (!month || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return isoDate(date);
}
