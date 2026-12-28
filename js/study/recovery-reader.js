import {
  REVIEW_MODES,
  REVIEW_INTERVAL_DAYS,
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  baseLanguage,
} from '../config.js';
import {
  MAX_FIELD_LENGTH,
  MAX_TAGS,
  MAX_TAG_LENGTH,
  TAG_SEPARATOR,
  YEAR_LIMITS,
  tagKey,
} from './notebook-types.js';
import { normalize, uppercase } from './recovery-labels.js';
import { parseLocalDate } from './recovery-dates.js';

/**
 * Etiqueta do início de um conteúdo, ou null. A antiga traz o tipo (E03): "LIÇÃO 3 · PALAVRAS" →
 * `{ number: 3, modo: 'palavras', tipo: 'palavras' }`, com o modo do catálogo. A nova (Decisão
 * 81c) só o número: "CONTEÚDO 3" → `{ number: 3, modo: null, tipo: null, novo: true }`, e o tipo
 * vem da linha "Tipo: …" depois do título (`readContentType`).
 */
export function readLessonTag(text, labels) {
  const line = uppercase(text);
  const current = line.match(labels.conteudo);
  if (current) return { number: Number(current[1]), modo: null, tipo: null, novo: true };
  const match = line.match(labels.licao);
  if (!match) return null;
  const type = labels.modes.get(match[2]);
  return { number: Number(match[1]), modo: LESSON_TYPE_CATALOG[type].modo, tipo: type };
}

/**
 * Título do conteúdo na etiqueta nova: "Título: Help" → "Help". Sem o rótulo (a etiqueta antiga
 * ou o rótulo perdido), o texto como veio.
 */
export function readContentTitle(text, labels) {
  return labeledValue(text, labels.campos.titulo) ?? text;
}

/**
 * Linha "Tipo: Diário" do conteúdo na etiqueta nova → `{ tipo, modo }`; um nome que não está no
 * catálogo dá `{ tipo: null, modo: null }` (o conteúdo não é lido). Outra linha: null.
 */
export function readContentType(line, labels) {
  const value = labeledValue(line, labels.campos.tipo);
  if (value === null) return null;
  const type = labels.modes.get(uppercase(value));
  return type ? { tipo: type, modo: LESSON_TYPE_CATALOG[type].modo } : { tipo: null, modo: null };
}

// --- Tipos, campos e etiquetas (E03) ---------------------------------------------------

/** Tipo do Caderno pelo valor da linha "Tipo: …" ("Música" ou "Música · Misto"), ou null. */
export function readNotebookType(value, labels) {
  const [name] = normalize(value).split(TAG_SEPARATOR);
  return labels.notebookTypes.get(name) ?? null;
}

/**
 * Uma linha do início da lição: um campo do tipo da lição ("Artista: The Beatles") ou as
 * etiquetas ("Etiquetas: a · b"). O valor é null quando a linha tem o rótulo e não tem o valor
 * (desenhado como imagem no PDF) ou quando o ano não é um número de 1 a 9999. Outra linha:
 * null (o início da lição acabou).
 * @returns {{campo: string, valor: string|number|null}|{etiquetas: string[]|null}|null}
 */
export function readLessonExtra(line, lessonType, labels) {
  for (const key of LESSON_TYPE_CATALOG[lessonType]?.campos ?? []) {
    const value = labeledValue(line, labels.fields[key]);
    if (value === null) continue;
    const format = LESSON_FIELDS[key].formato;
    if (format === FIELD_FORMATS.DATE) {
      // A data aparece no livro como `AAAA-MM-DD` (Prompt 3, D5); outra coisa é perda.
      return { campo: key, valor: isFieldDate(value) ? value : null };
    }
    if (format !== FIELD_FORMATS.YEAR) {
      return { campo: key, valor: value ? value.slice(0, MAX_FIELD_LENGTH) : null };
    }
    const year = /^\d{1,4}$/.test(value) ? Number(value) : 0;
    const valid = year >= YEAR_LIMITS.min && year <= YEAR_LIMITS.max;
    return { campo: key, valor: valid ? year : null };
  }
  const tags = labeledValue(line, labels.tags);
  if (tags === null) return null;
  const list = validTags(
    tags
      .split(TAG_SEPARATOR)
      .map((tag) => tag.trim())
      .filter(Boolean)
  );
  return { etiquetas: list.length ? list : null };
}

/** Data de um campo lida da página: `AAAA-MM-DD` e uma data real. */
function isFieldDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day;
}

/** Aplica uma linha lida por `readLessonExtra` à lição extraída. */
export function applyLessonExtra(lesson, extra) {
  if (extra.campo) {
    if (extra.valor === null) lesson.extrasLost = true;
    else lesson.campos = { ...lesson.campos, [extra.campo]: extra.valor };
    return;
  }
  if (extra.etiquetas === null) lesson.extrasLost = true;
  else lesson.etiquetas = extra.etiquetas;
}

/** Etiquetas lidas que o validador aceita: sem repetidas, até 40 caracteres, no máximo 20. */
function validTags(tags) {
  const seen = new Set();
  return tags
    .filter((tag) => {
      const key = tagKey(tag);
      if (tag.length > MAX_TAG_LENGTH || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_TAGS);
}

/** Valor de uma linha "Rótulo: valor" (o rótulo comparado sem diferenciar maiúsculas). */
export function labeledValue(line, label) {
  const text = normalize(line);
  const prefix = `${label}:`;
  if (text.slice(0, prefix.length).toUpperCase() !== prefix.toUpperCase()) return null;
  return text.slice(prefix.length).trim();
}

/** Código do idioma pelo nome escrito no idioma da interface ("Inglês (EUA)" → en-US). */
export function languageByName(name, labels) {
  const target = normalize(name);
  return labels.languages.find(([text]) => text === target)?.[1] || null;
}

/**
 * Idioma-base do Caderno pelo nome da capa ("Inglês" → en, Decisão 22). Um nome de variante
 * ("Inglês (EUA)") também vale e dá a base dela.
 */
export function baseLanguageByName(name, labels) {
  const target = normalize(name);
  const base = labels.baseLanguages.find(([text]) => text === target)?.[1];
  if (base) return base;
  const variant = languageByName(name, labels);
  return variant ? baseLanguage(variant) : null;
}

// --- Modo de revisão e "Fora do estudo" (E01) -----------------------------------------

/**
 * Modo de revisão pelo valor da linha "Modo de revisão: …" do painel ("Escada", "Sem
 * revisão", "A cada N dias"). Sem leitura (ou N fora de 1 a 360), null.
 * @returns {{modo: string, dias?: number}|null}
 */
export function readReviewMode(value, labels) {
  const text = normalize(value);
  const fixed = labels.reviewModes.fixed.get(text);
  if (fixed) return { ...fixed };
  const days = Number(text.match(labels.reviewModes.interval)?.[1]);
  const { min, max } = REVIEW_INTERVAL_DAYS;
  return Number.isInteger(days) && days >= min && days <= max
    ? { modo: REVIEW_MODES.INTERVAL, dias: days }
    : null;
}

/**
 * Números das lições com a marca "Fora do estudo" no sumário. Cada entrada começa com
 * "Lição N · "; a marca é a última parte da entrada (EPUB) ou uma linha própria logo depois
 * dela (PDF). Sem nenhuma entrada de lição, o sumário não foi lido: null.
 * @param {string[]} lines linhas do sumário, na ordem
 * @returns {number[]|null}
 */
export function readOutOfStudy(lines, labels) {
  const numbers = new Set();
  let current = null;
  for (const raw of lines) {
    const line = uppercase(raw);
    const entry = line.match(labels.tocLesson);
    if (entry) current = Number(entry[1] ?? entry[2]);
    if (current === null) continue;
    if (line === labels.outOfStudy || line.endsWith(` ${labels.outOfStudy}`)) {
      numbers.add(current);
    }
  }
  return current === null ? null : [...numbers];
}

// --- Notas (E02) -----------------------------------------------------------------------

/** "NOTA 3" → 3, ou null. */
export function readNoteTag(text, labels) {
  const match = uppercase(text).match(labels.notaTag);
  return match ? Number(match[1]) : null;
}

/**
 * Rótulo de um link de nota ("Lição 3 · Yesterday", "Nota 2 · Diário") → o destino, o número e
 * o título lidos, ou null.
 * @returns {{destino: 'licao'|'nota', numero: number, titulo: string}|null}
 */
export function readNoteLink(text, labels) {
  const match = normalize(text).match(labels.noteLink);
  if (!match) return null;
  const lesson = match[1] ?? match[2];
  return lesson
    ? { destino: 'licao', numero: Number(lesson), titulo: match[4] }
    : { destino: 'nota', numero: Number(match[3]), titulo: match[4] };
}

/** Texto de um link com o rótulo no fim ("a letra (Lição 2 · Help!)") → o texto e o link. */
export function splitNoteLink(text, labels) {
  const match = normalize(text).match(/^(.*?) ?\((.+)\)$/u);
  const link = match && readNoteLink(match[2], labels);
  return link ? { texto: match[1], link } : null;
}

/** Linha "Criada em: … · Última edição: … · Edições: N" de uma nota. */
export function readNoteMeta(text, labels) {
  const meta = { dataCriacao: null, dataEdicao: null, edicoes: null };
  for (const part of normalize(text).split(' · ')) {
    const created = labeledValue(part, labels.notas.criadaEm);
    const edited = labeledValue(part, labels.notas.ultimaEdicao);
    const edits = labeledValue(part, labels.notas.edicoes);
    if (created !== null) meta.dataCriacao = parseLocalDate(created, labels.idioma);
    else if (edited !== null) meta.dataEdicao = parseLocalDate(edited, labels.idioma);
    else if (edits !== null && /^\d+$/.test(edits)) meta.edicoes = Number(edits);
  }
  return meta;
}

/** Valor da linha "Notas" do painel: o total de notas guardadas da seção desligada, ou null. */
export function readHiddenNotes(value, labels) {
  const match = normalize(value).match(labels.notas.desligada);
  return match ? Number(match[1]) : null;
}

// --- Itens ---------------------------------------------------------------------------

/**
 * Lê as linhas de detalhe de um item (contexto, significado, nota e o resumo do progresso)
 * e devolve os campos. Linhas que não começam com um rótulo continuam a linha anterior (o
 * PDF quebra linhas longas).
 * @param {string[]} lines
 * @param {object} labels
 */
export function readItemDetails(lines, labels) {
  const { campos: fields, idioma: language } = labels;
  const item = {
    contexto: '',
    significado: '',
    nota: '',
    revisadoEm: '',
    revisarEm: '',
    nivel: '',
  };
  let last = null;
  for (const raw of lines) {
    const line = normalize(raw);
    if (!line || line === labels.itemAlert || labels.repeated.test(line)) {
      last = null;
      continue;
    }
    let read = false;
    for (const field of ['contexto', 'significado', 'nota']) {
      const value = labeledValue(line, fields[field]);
      if (value !== null) {
        item[field] = value;
        last = field;
        read = true;
        break;
      }
    }
    if (read) continue;
    const parts = line.split(' · ');
    const summary = parts.map((part) => ({
      revisadoEm: labeledValue(part, fields.ultimaRevisao),
      revisarEm: labeledValue(part, fields.revisarEm),
      nivel: labeledValue(part, fields.nivel),
    }));
    if (summary.every((r) => r.revisadoEm !== null || r.revisarEm !== null || r.nivel !== null)) {
      for (const r of summary) {
        if (r.revisadoEm !== null) item.revisadoEm = parseLocalDate(r.revisadoEm, language) || '';
        if (r.revisarEm !== null) item.revisarEm = parseLocalDate(r.revisarEm, language) || '';
        if (r.nivel !== null) {
          item.nivel = r.nivel === labels.fraca ? 'fraca' : r.nivel === labels.forte ? 'forte' : '';
        }
      }
      last = null;
      continue;
    }
    if (last) item[last] = `${item[last]} ${line}`;
  }
  return item;
}

/** Fonte da lição ("Fonte: nome — "título" — Licença X" e o endereço). */
export function readSource(lines, labels) {
  const [first, ...rest] = lines.map(normalize);
  const value = labeledValue(first || '', labels.campos.fonte);
  if (value === null) return null;
  // O PDF troca o travessão por hífen (`toLatin1`).
  const parts = value.split(value.includes(' — ') ? ' — ' : ' - ');
  const source = { nome: parts[0], titulo: '', licenca: '', url: '' };
  for (const part of parts.slice(1)) {
    const license = part.startsWith(`${labels.campos.licenca} `)
      ? part.slice(labels.campos.licenca.length + 1)
      : null;
    if (license !== null) source.licenca = license;
    else source.titulo = part.replace(/^"|"$/g, '');
  }
  source.url =
    rest
      .join('')
      .replace(/\s+/g, '')
      .match(/^https:\/\/\S+$/)?.[0] || '';
  return source;
}

/** Cada conteúdo reconhecido tem suas próprias listas, mesmo antes de ler o corpo. */
export function recoveredLesson(tag) {
  return {
    number: tag.number,
    modo: tag.modo,
    tipo: tag.tipo,
    novo: Boolean(tag.novo),
    titulo: '',
    dataCriacao: null,
    dataRevisao: null,
    etapa: '',
    idiomaOrigem: null,
    itens: null,
    blocks: [],
    aligned: [],
    favoritos: null,
    fonte: null,
    traducao: null,
    // A Nota do conteúdo (Prompt 3, parte 2b): `{ blocos, imagens }`, só quando está na página.
    nota: null,
  };
}

/** Estrutura intermediária comum aos dois leitores, antes de validar o Caderno. */
export function recoveryDraft(format, uiLanguage, identification) {
  return {
    formato: format,
    idiomaInterface: uiLanguage,
    identificacao: identification,
    titulo: '',
    idioma: null,
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    calendarDays: [],
    reviewMode: null,
    outOfStudy: null,
    tipoCaderno: null,
    imagemCapa: null,
    licoes: [],
    losses: [],
  };
}

/** Datas curtas na capa e por extenso no painel. Preserva o primeiro valor válido. */
export function readCoverField(extracted, line, r) {
  const uiLanguage = extracted.idiomaInterface;
  const field = (name) => labeledValue(line, r.campos[name]);
  if (field('criadoPor') !== null) extracted.criador = field('criadoPor');
  else if (field('idioma') !== null) extracted.idioma ||= baseLanguageByName(field('idioma'), r);
  else if (field('criadoEm') !== null) {
    extracted.dataCriacao ||=
      parseLocalDate(field('criadoEm'), uiLanguage) ||
      parseLocalDate(field('criadoEm'), uiLanguage, 'extenso');
  } else if (field('ultimaRevisaoApp') !== null) {
    extracted.ultimaRevisao = parseLocalDate(field('ultimaRevisaoApp'), uiLanguage, 'extenso');
  } else if (field('totalDias') !== null) {
    extracted.totalDias = Number(field('totalDias')) || 0;
  } else if (field('modoRevisao') !== null) {
    extracted.reviewMode ||= readReviewMode(field('modoRevisao'), r);
  } else if (field('tipo') !== null) {
    extracted.tipoCaderno ||= readNotebookType(field('tipo'), r);
  } else if (field('notas') !== null) {
    extracted.notasDesligadas = readHiddenNotes(field('notas'), r);
  }
}
