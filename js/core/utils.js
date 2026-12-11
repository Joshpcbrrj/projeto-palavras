/**
 * Funções utilitárias puras (sem dependência de DOM).
 */

/** Embaralha uma cópia do array (Fisher–Yates). */
export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Seleciona até `maximo` itens aleatórios, preservando a lista se já couber. */
export function sample(list, max, random = Math.random) {
  if (list.length <= max) return [...list];
  return shuffle(list, random).slice(0, max);
}

/** Remove duplicados ignorando maiúsculas/minúsculas, mantendo a primeira ocorrência. */
export function unique(list) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const key = String(item).toLocaleLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Promise que resolve após `ms`, cancelável por um AbortSignal. */
export function wait(ms, signal) {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve(false);
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve(true);
    }, ms);
    function onAbort() {
      clearTimeout(id);
      resolve(false);
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function generateId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

/** Data local no formato AAAA-MM-DD (sem fuso horário). */
export function isoDate(date = new Date()) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Converte "AAAA-MM-DD" ou "DD/MM/AAAA" em Date local (meia-noite). Retorna null se inválida. */
export function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const text = String(value).trim();
  let year, month, day;
  let m = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    [, year, month, day] = m;
  } else {
    m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return null;
    [, day, month, year] = m;
  }
  const d = new Date(Number(year), Number(month) - 1, Number(day));
  if (d.getMonth() !== Number(month) - 1 || d.getDate() !== Number(day)) return null;
  return d;
}

/** Diferença em dias inteiros entre duas datas (b - a), ignorando horário. */
export function daysBetween(a, b) {
  const start = new Date(a);
  const end = new Date(b);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end - start) / 86400000);
}

export function formatDateBR(date) {
  const d = parseDate(date) || new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR');
}

export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds || 0));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  if (hours) return `${hours}h ${minutes}min`;
  if (minutes) return `${minutes}min ${seconds}s`;
  return `${seconds}s`;
}

export function fileTimestamp(date = new Date()) {
  return (
    isoDate(date) +
    '_' +
    String(date.getHours()).padStart(2, '0') +
    'h' +
    String(date.getMinutes()).padStart(2, '0')
  );
}

/** Converte um título em um trecho seguro para nome de arquivo. */
export function slug(text, max = 40) {
  return (
    String(text || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, max) || 'estudo'
  );
}

/**
 * Data curta no idioma indicado (ex.: "3 de dez. de 2026"). Aceita Date, "AAAA-MM-DD"
 * ou "DD/MM/AAAA"; usada nos rótulos do PDF e do EPUB. "—" e vazio viram "—".
 */
export function formatShortDate(date, locale = 'pt-BR') {
  return formatDate(date, locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Data por extenso, com o dia da semana, no idioma indicado (ex.: "quinta-feira, 3 de
 * dezembro de 2026"). Aceita as mesmas entradas de `formatShortDate`.
 */
export function formatLongDate(date, locale = 'pt-BR') {
  return formatDate(date, locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDate(date, locale, options) {
  if (!date || date === '—') return '—';
  let value;
  if (date instanceof Date) {
    value = date;
  } else {
    const text = String(date);
    const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    const parts = iso
      ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
      : br
        ? [Number(br[3]), Number(br[2]), Number(br[1])]
        : [];
    value = parts.length ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(text);
  }
  if (!Number.isFinite(value.getTime())) return String(date);
  return new Intl.DateTimeFormat(locale, options).format(value);
}
