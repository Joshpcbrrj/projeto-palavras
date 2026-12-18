/**
 * Refazer o JSON do Caderno a partir das lições (Prompt 11, P10b, Decisão 11).
 *
 * O JSON refaz o Caderno (geração normal). Quando a cópia embutida quebrou e a pessoa não
 * tem mais o JSON, o Caderno refaz o JSON a partir do que está visível nas lições: é uma
 * recuperação parcial, que mostra o que se perdeu e pede confirmação.
 *
 * Este módulo é comum aos dois formatos e não depende do DOM nem do pdf.js:
 * - os rótulos de cada idioma da interface, iguais aos que o gerador escreve
 *   (`recoveryLabels`), e a detecção do idioma pelos rótulos encontrados;
 * - a leitura das datas localizadas, curtas e por extenso (`parseLocalDate`);
 * - a leitura das linhas de cada item ("Contexto: …", "Nível de dificuldade: Fraca");
 * - a montagem do Caderno a partir do que os leitores extraíram
 *   (`buildRecoveredNotebook`), com `recuperadoEm`, validado como qualquer JSON, e a lista
 *   exata do que se perdeu.
 *
 * Os leitores de cada formato ficam em `js/epub/notebook-recovery.js` (XHTML dos capítulos)
 * e `js/pdf/notebook-recovery.js` (texto das páginas, pelo pdf.js). Sem OCR.
 */

import {
  APP,
  REVIEW_STEPS,
  REVIEW_MODES,
  REVIEW_INTERVAL_DAYS,
  LANGUAGES,
  BASE_LANGUAGES,
  UI_LANGUAGES,
  TYPES,
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
  baseLanguage,
  languageVariants,
} from '../config.js';
import {
  MAX_FIELD_LENGTH,
  MAX_TAGS,
  MAX_TAG_LENGTH,
  MIXED_MARK,
  TAGS_LABEL,
  TAG_SEPARATOR,
  TITLE_LABEL,
  TYPE_LABEL,
  YEAR_LIMITS,
  tagKey,
} from './notebook-types.js';
import { REPEATED_TEXTS } from './notebook-repeated.js';
import { isoDate, generateId } from '../core/utils.js';
import {
  NOTES_TEXTS,
  OUT_OF_STUDY_MARK,
  REVIEW_MODE_LABEL,
  REVIEW_MODE_TEXTS,
} from './notebook-content.js';
import { toMarkdown } from '../core/markdown.js';
import { refreshLinks, resolvedTitle } from './internal-links.js';
import { translate } from '../services/i18n.js';
import { createPackage } from '../pdf/format.js';
import { splitForReading } from '../text/extract.js';
import { detectLanguage } from '../text/language.js';
import {
  NOTEBOOK_FORMAT,
  MAX_STUDY_DAYS,
  MAX_NOTES,
  MAX_NOTE_SIZE,
  NOTEBOOK_VERSION,
  recordBrokenCopy,
  validateNotebook,
} from './notebook.js';

/** Idiomas da interface em que o PDF desenha os rótulos como imagem: sem recuperação pelo PDF. */
export const UI_LANGUAGES_WITHOUT_PDF_RECOVERY = Object.freeze(['ja-JP', 'zh-CN', 'ru-RU']);
/** Idiomas de material que o PDF desenha como imagem: as lições perdem o conteúdo no PDF. */
export const PDF_IMAGE_MATERIALS = Object.freeze(['ja-JP', 'ko-KR', 'zh-CN', 'ru-RU']);

export const RECOVERY_MESSAGES = Object.freeze({
  interfaceSemTexto:
    'Este PDF foi gerado com a interface em japonês, chinês ou russo: os rótulos saem como imagem, e não dá para refazer o JSON por ele. Use o EPUB do Caderno ou o JSON.',
  semTexto:
    'Este PDF não tem texto selecionável (pode ser digitalizado ou só imagem). Não dá para refazer o JSON por ele. Use o EPUB do Caderno ou o JSON.',
  semLicoes:
    'Nenhum conteúdo deste PDF pôde ser recuperado: o texto foi desenhado como imagem (japonês, coreano, chinês ou russo). Use o EPUB do Caderno ou o JSON.',
  naoReconhecido:
    'Não foi possível reconhecer os conteúdos deste arquivo. Ele pode ter sido muito alterado fora do app. Use o EPUB do Caderno ou o JSON.',
});

/** Erro da recuperação, com a mensagem pronta e a chave em `motivo`. */
export class RecoveryError extends Error {
  constructor(reason) {
    super(RECOVERY_MESSAGES[reason]);
    this.name = 'RecoveryError';
    this.motivo = reason;
  }
}

/**
 * O que nunca aparece na página e por isso não volta (Decisão 11). A lista vale para os dois
 * formatos; as perdas de cada arquivo (lições desenhadas como imagem, dias anteriores ao
 * calendário, capa no PDF) são acrescentadas na montagem.
 */
export const ALWAYS_LOST = Object.freeze([
  'A hora de criação de cada conteúdo (fica 00:00).',
  'As preferências de estudo e de áudio de cada conteúdo (modo, velocidade, repetições e pausas).',
  'O nível do material (iniciante, intermediário ou fluente).',
  'As marcas de favorito dos conteúdos que não mostram a seção "Minhas palavras importantes".',
  'O idioma da tradução dos conteúdos sem tradução.',
  'As linhas em branco e os espaços extras dos textos.',
  'Os identificadores internos dos conteúdos (o app cria outros).',
  'Os campos guardados de outros tipos de conteúdo (a página mostra só os do tipo atual).',
]);

/** Perdas que dependem do arquivo, com os valores entre chaves. */
export const LOSSES = Object.freeze({
  pdfCover: 'A imagem de capa (o PDF não guarda a imagem num formato que o app reabra).',
  pdfSignals: 'Aspas curvas, travessões e reticências, que o PDF troca por sinais simples.',
  dias: 'Dias de estudo anteriores ao calendário: o Caderno tinha {total}; foram recuperados {n}.',
  imageLesson: 'Conteúdo {n}: o texto foi desenhado como imagem e não pôde ser lido.',
  unreadLesson:
    'Conteúdo {n}: o texto não pôde ser lido (o arquivo pode ter sido convertido ou editado fora do app).',
  imageItems: 'Conteúdo {n}: {itens} itens desenhados como imagem.',
  lessonTitle: 'Conteúdo {n}: o título foi desenhado como imagem.',
  notebookTitle: 'O título do Caderno foi desenhado como imagem.',
  lessonTranslation: 'Conteúdo {n}: a tradução foi desenhada como imagem.',
  markedParagraphs:
    'Conteúdo {n}: a divisão em parágrafos em volta dos trechos marcados "Revisar" (eles e os vizinhos viram um só parágrafo).',
  reviewMode: 'O modo de revisão do Caderno não pôde ser lido (fica a escada).',
  outOfStudy:
    'As marcas "Fora do estudo" do sumário não puderam ser lidas (todos os conteúdos ficam no estudo).',
  noteImages:
    'Nota {n}: {blocos} bloco(s) com escrita fora do alfabeto latino, desenhado(s) como imagem no PDF, não puderam ser lidos.',
  notesHidden:
    'A seção de notas estava desligada: as {n} notas guardadas não aparecem nas páginas e não voltam.',
  noteUnread: 'Nota {n}: não pôde ser lida.',
  noteEdits: 'Nota {n}: a data da última edição e o número de edições não puderam ser lidos.',
  noteLink: 'Nota {n}: o link para "{destino}" virou texto (o destino não foi recuperado).',
  notebookType: 'O tipo do Caderno não pôde ser lido (fica Idiomas).',
  lessonFieldsImage:
    'Conteúdo {n}: campos ou etiquetas com escrita fora do alfabeto latino, desenhados como imagem no PDF, não puderam ser lidos.',
});

const t = (text, language) => translate(text, language);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Texto com os espaços normalizados (inclusive os sem quebra), para comparar. */
export const normalize = (text) =>
  String(text ?? '')
    .replace(/[\u00A0\u2007\u202F\s]+/g, ' ')
    .trim();
const uppercase = (text) => normalize(text).toUpperCase();

const labelsCache = new Map();

/**
 * Rótulos de antes da troca de "Lição" por "Conteúdo" (Decisão 81c): a recuperação lê os
 * arquivos baixados antes dela até o Prompt 33, que tira esta leitura.
 */
export const LEGACY_LABELS = Object.freeze({
  licao: 'Lição {n}',
  repetidos: Object.freeze(['Palavra já estudada na Lição {n}', 'Frase já estudada na Lição {n}']),
});

/** Rótulo de cada conteúdo no livro e no sumário ("CONTEÚDO N", "Conteúdo N · …"). */
export const CONTENT_LABEL = 'Conteúdo {n}';

/**
 * Rótulos de um idioma da interface, iguais aos que o PDF e o EPUB escrevem.
 * @param {string} language código de `UI_LANGUAGES`
 */
export function recoveryLabels(language) {
  if (labelsCache.has(language)) return labelsCache.get(language);
  // Tipos de lição (E03): a etiqueta mostra o nome do tipo; nos tipos de hoje, o do modo.
  const modes = Object.entries(LESSON_TYPE_CATALOG).map(([type, entry]) => [
    uppercase(t(entry.nome, language)),
    type,
  ]);
  const numbered = (text, transform) =>
    escape(transform(t(text.replace('{n}', '999'), language))).replace('999', '(\\d+)');
  const legacy = numbered(LEGACY_LABELS.licao, uppercase);
  const current = numbered(CONTENT_LABEL, uppercase);
  const interval = escape(normalize(t(REVIEW_MODE_TEXTS.varios, language))).replace(
    '\\{n\\}',
    '(\\d+)'
  );
  const labels = {
    idioma: language,
    // Etiqueta antiga, com o tipo: "LIÇÃO N · PALAVRAS".
    licao: new RegExp(`^${legacy} · (${modes.map(([name]) => escape(name)).join('|')})$`, 'u'),
    // Etiqueta nova, só com o número: "CONTEÚDO N"; o tipo vem na linha "Tipo: …".
    conteudo: new RegExp(`^${current}$`, 'u'),
    // Entrada do sumário (E01): "Conteúdo N · Tipo · título" (ou "Lição N · …"), em maiúsculas.
    tocLesson: new RegExp(`^(?:${legacy}|${current}) · `, 'u'),
    outOfStudy: uppercase(t(OUT_OF_STUDY_MARK, language)),
    // Notas (E02): a etiqueta "NOTA N", o rótulo dos links e os campos da linha de datas.
    notaTag: new RegExp(`^${numbered('Nota {n}', uppercase)}$`, 'u'),
    noteLink: new RegExp(
      `^(?:${numbered(LEGACY_LABELS.licao, normalize)}|${numbered(CONTENT_LABEL, normalize)}|${numbered('Nota {n}', normalize)}) · (.+)$`,
      'u'
    ),
    notas: {
      secao: normalize(t(NOTES_TEXTS.secao, language)),
      criadaEm: normalize(t(NOTES_TEXTS.criadaEm, language)),
      ultimaEdicao: normalize(t(NOTES_TEXTS.ultimaEdicao, language)),
      edicoes: normalize(t(NOTES_TEXTS.edicoes, language)),
      desligada: new RegExp(
        `^${escape(normalize(t(NOTES_TEXTS.desligada, language))).replace('\\{n\\}', '(\\d+)')}$`,
        'u'
      ),
    },
    reviewModes: {
      fixed: new Map([
        [normalize(t(REVIEW_MODE_TEXTS[REVIEW_MODES.LADDER], language)), { modo: 'escada' }],
        [normalize(t(REVIEW_MODE_TEXTS[REVIEW_MODES.NONE], language)), { modo: 'nenhum' }],
        [normalize(t(REVIEW_MODE_TEXTS.umDia, language)), { modo: 'intervalo', dias: 1 }],
      ]),
      interval: new RegExp(`^${interval}$`, 'iu'),
    },
    modes: new Map(modes),
    // Tipos de Caderno, a marca "Misto", os campos das lições e as etiquetas (E03).
    notebookTypes: new Map(
      Object.entries(NOTEBOOK_TYPE_CATALOG).map(([type, entry]) => [
        normalize(t(entry.nome, language)),
        type,
      ])
    ),
    mixed: normalize(t(MIXED_MARK, language)),
    fields: Object.fromEntries(
      Object.entries(LESSON_FIELDS).map(([key, field]) => [key, normalize(t(field.nome, language))])
    ),
    tags: normalize(t(TAGS_LABEL, language)),
    caderno: uppercase(t('Caderno de Estudos', language)),
    painel: normalize(t('Painel de estudo', language)),
    calendario: normalize(t('Calendário de estudo', language)),
    sumario: normalize(t('Sumário', language)),
    favoritos: normalize(t('Minhas palavras importantes', language)),
    traducao: normalize(t('Tradução', language)),
    original: normalize(t('Original', language)),
    revisar: uppercase(t('Revisar', language)),
    fraca: normalize(t('Fraca', language)),
    forte: normalize(t('Forte', language)),
    caption: normalize(
      `${uppercase(t('Revisar', language))}: ${t('itens destacados precisam de atenção na próxima revisão.', language)}`
    ),
    itemAlert: normalize(
      `${uppercase(t('Revisar', language))}: ${t('este item precisa de mais prática.', language)}`
    ),
    noReview: normalize(t('Nenhuma revisão concluída no app', language)),
    // Aviso das palavras repetidas (P5f): calculado na hora, não é campo do item.
    repeated: new RegExp(
      `^(?:${[
        ...LEGACY_LABELS.repetidos,
        REPEATED_TEXTS[TYPES.WORDS],
        REPEATED_TEXTS[TYPES.SENTENCES],
      ]
        .map((text) => numbered(text, normalize).replace('(\\d+)', '\\d+'))
        .join('|')})$`,
      'u'
    ),
    period: new RegExp(
      `^${escape(normalize(t('Período: de {inicio} a {fim}', language)))
        .replace('\\{inicio\\}', '(.+?)')
        .replace('\\{fim\\}', '(.+)')}$`,
      'u'
    ),
    translationDescriptions: [
      normalize(t('Os números seguem a mesma ordem da lista original.', language)),
      normalize(t('Os parágrafos e títulos estão na mesma ordem do texto original.', language)),
    ],
    campos: Object.fromEntries(
      [
        ['criadoEm', 'Criado em'],
        ['criadoPor', 'Criado por'],
        ['idioma', 'Idioma'],
        ['atualizadoEm', 'Atualizado em'],
        ['versao', 'Versão do conteúdo'],
        ['revisarEm', 'Revisar em'],
        ['etapa', 'Etapa'],
        ['intervalo', 'Intervalo'],
        ['contexto', 'Contexto'],
        ['significado', 'Significado'],
        ['nota', 'Nota'],
        ['ultimaRevisao', 'Última revisão'],
        ['nivel', 'Nível de dificuldade'],
        ['ultimaRevisaoApp', 'Última revisão no app'],
        ['totalDias', 'Total de dias de estudo'],
        ['modoRevisao', REVIEW_MODE_LABEL],
        ['fonte', 'Fonte'],
        ['licenca', 'Licença'],
        ['notas', NOTES_TEXTS.secao],
        ['tipo', TYPE_LABEL],
        ['titulo', TITLE_LABEL],
      ].map(([key, text]) => [key, normalize(t(text, language))])
    ),
    languages: Object.keys(LANGUAGES).map((code) => [
      normalize(t(LANGUAGES[code].nome, language)),
      code,
    ]),
    baseLanguages: Object.keys(BASE_LANGUAGES).map((code) => [
      normalize(t(BASE_LANGUAGES[code].nome, language)),
      code,
    ]),
  };
  labelsCache.set(language, labels);
  return labels;
}

/**
 * Idioma da interface de um arquivo, pelos rótulos que aparecem no texto: o que reconhece
 * mais cabeçalhos de lição e a etiqueta da capa. Só considera os `candidatos`.
 * @param {string[]} lines
 * @param {string[]} [candidates]
 * @returns {string|null}
 */
export function detectUiLanguage(lines, candidates = Object.keys(UI_LANGUAGES)) {
  const normalized = lines.map(uppercase);
  let best = null;
  let points = 0;
  for (const language of candidates) {
    const r = recoveryLabels(language);
    const total = normalized.reduce(
      (checksum, line) =>
        checksum +
        (r.licao.test(line) || r.conteudo.test(line) ? 2 : 0) +
        (line === r.caderno ? 1 : 0),
      0
    );
    if (total > points) [best, points] = [language, total];
  }
  return best;
}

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

// --- Montagem ------------------------------------------------------------------------

const format = (text, values, language) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replace(`{${key}}`, String(value)),
    t(text, language)
  );

/** Marcações "Revisar" de um texto refeito: o índice de cada trecho marcado. */
function markedIndices(text, language, marked) {
  if (!marked.length) return [];
  const targets = new Set(marked.map(normalize));
  return splitForReading(text, { idioma: language }).flatMap((passage, index) =>
    targets.has(normalize(text.slice(passage.inicio, passage.fim))) ? [index] : []
  );
}

/**
 * Junta os blocos de um texto em parágrafos. Um trecho marcado "Revisar" foi destacado do
 * meio do seu parágrafo, então ele e os blocos vizinhos voltam a formar um só parágrafo.
 */
function textParagraphs(blocks) {
  const paragraphs = [];
  let join = false;
  for (const block of blocks) {
    const text = normalize(block.texto);
    if (!text) continue;
    if (paragraphs.length && (block.revisar || join)) {
      paragraphs[paragraphs.length - 1] += ` ${text}`;
    } else {
      paragraphs.push(text);
    }
    join = Boolean(block.revisar);
  }
  return paragraphs;
}

/** Conteúdo (pacote) de uma lição extraída. */
function lessonPackage(
  lesson,
  { idiomaCaderno: notebookLanguage, idiomaInterface: uiLanguage, porLicao: perLesson }
) {
  // A variante vem do cabeçalho "Idioma: …" (ou do xml:lang do EPUB); sem ela, a detecção no
  // texto. No tipo Idiomas, precisa ter a base do Caderno (Decisão 22): senão, vale a
  // primeira variante dela. Nos outros tipos, cada lição tem o próprio idioma (Decisão 64).
  const read =
    lesson.idiomaOrigem ||
    detectLanguage(
      (lesson.itens || []).map((i) => i.texto).join(' ') ||
        (lesson.blocks || lesson.aligned || []).map((b) => b.texto || b.original).join(' ')
    );
  const fits = perLesson ? LANGUAGES[read] : read && baseLanguage(read) === notebookLanguage;
  const sourceLanguage = fits ? read : languageVariants(notebookLanguage)[0];
  const base = {
    tipo: lesson.modo,
    titulo: lesson.titulo,
    idioma: sourceLanguage,
    idiomaOrigem: sourceLanguage,
    idiomaDestino: lesson.traducao?.idioma || undefined,
    idiomaInterface: uiLanguage,
    revisao: null,
    ...(lesson.fonte ? { fonte: lesson.fonte } : {}),
  };
  if (lesson.modo === TYPES.TEXT) {
    if (lesson.aligned?.length) {
      const text = lesson.aligned.map((pair) => normalize(pair.original)).join(' ');
      return createPackage({
        ...base,
        texto: text,
        traducaoAlinhada: lesson.aligned.map((pair) => normalize(pair.traducao)),
        marcacoesTexto: lesson.aligned.flatMap((pair, i) => (pair.revisar ? [i] : [])),
      });
    }
    const text = textParagraphs(lesson.blocks || []).join('\n');
    const marked = (lesson.blocks || []).filter((b) => b.revisar).map((b) => b.texto);
    return createPackage({
      ...base,
      texto: text,
      marcacoesTexto: markedIndices(text, sourceLanguage, marked),
      ...(lesson.traducao?.blocks
        ? { traducao: textParagraphs(lesson.traducao.blocks).join('\n') }
        : {}),
    });
  }
  const items = lesson.itens || [];
  const column = (field) => items.map((item) => item[field] || '');
  const favorites = new Set((lesson.favoritos || []).map(normalize));
  return createPackage({
    ...base,
    itens: column('texto'),
    contextos: lesson.modo === TYPES.WORDS ? column('contexto') : undefined,
    significados: column('significado'),
    notas: column('nota'),
    progresso: items.map((item) =>
      item.revisadoEm || item.revisarEm || item.nivel
        ? { revisadoEm: item.revisadoEm, revisarEm: item.revisarEm, nivel: item.nivel }
        : null
    ),
    ...(lesson.favoritos
      ? {
          incluirFavoritos: true,
          favoritos: items.map((item) => favorites.has(normalize(item.texto))),
        }
      : {}),
    ...(lesson.traducao?.itens && lesson.traducao.itens.length === items.length
      ? { traducao: lesson.traducao.itens.map((item) => (item === '—' ? '' : item)) }
      : {}),
  });
}

/** Aplica `change` a cada trecho dos blocos de Markdown de uma nota. */
function mapSpans(blocks, change) {
  return blocks.map((block) => {
    if (block.tipo === 'titulo') return { ...block, trechos: block.trechos.map(change) };
    if (block.tipo === 'paragrafo') {
      return { ...block, linhas: block.linhas.map((line) => line.map(change)) };
    }
    return {
      ...block,
      itens: block.itens.map((item) => ({ ...item, trechos: item.trechos.map(change) })),
    };
  });
}

/**
 * Notas lidas → notas do Caderno, com ids novos e os links apontando para as lições e notas
 * recuperadas (pelo número lido no rótulo). O link cujo destino não voltou vira texto.
 */
function recoveredNotes(read, { lessonIds, todayDate, uiLanguage, lossesLanguage, em, losses }) {
  const valid = [];
  for (const note of read) {
    const title = normalize(note.titulo).slice(0, 200);
    if (!title || !note.dataCriacao) losses.push(em(LOSSES.noteUnread, { n: note.number }));
    else valid.push({ note, title, id: generateId() });
  }
  const kept = valid.slice(0, MAX_NOTES);
  const noteIds = new Map(kept.map(({ note, id }) => [note.number, id]));
  return kept.map(({ note, title, id }) => {
    const blocks = mapSpans(note.blocos, (span) => {
      if (!span.link) return span;
      const { link, ...text } = span;
      const target = (link.destino === 'licao' ? lessonIds : noteIds).get(link.numero);
      if (target) {
        return { ...text, link: { ...link, id: target, titulo: resolvedTitle(link, uiLanguage) } };
      }
      losses.push(
        em(LOSSES.noteLink, { n: note.number, destino: resolvedTitle(link, lossesLanguage) })
      );
      return text;
    });
    if (note.imagens) losses.push(em(LOSSES.noteImages, { n: note.number, blocos: note.imagens }));
    const created = note.dataCriacao <= todayDate ? note.dataCriacao : todayDate;
    const editsRead = Boolean(note.dataEdicao) && Number.isInteger(note.edicoes);
    if (!editsRead) losses.push(em(LOSSES.noteEdits, { n: note.number }));
    const edited = note.dataEdicao && note.dataEdicao >= created ? note.dataEdicao : created;
    return {
      id,
      titulo: title,
      markdown: toMarkdown(blocks).slice(0, MAX_NOTE_SIZE),
      dataCriacao: created,
      dataEdicao: edited <= todayDate ? edited : todayDate,
      edicoes: Number.isInteger(note.edicoes) ? note.edicoes : 0,
    };
  });
}

/** Etapa (índice em `REVIEW_STEPS`) a partir de "N/6"; sem leitura, a primeira. */
function lessonStep(text) {
  const match = normalize(text).match(/^(\d+)\s*\/\s*(\d+)$/);
  const step = match ? Number(match[1]) - 1 : 0;
  return Number.isInteger(step) && step >= 0 && step < REVIEW_STEPS.length ? step : 0;
}

/**
 * Monta o Caderno a partir do que um leitor extraiu (EPUB ou PDF), como uma nova versão
 * marcada como recuperada. As lições que não puderam ser lidas ficam de fora e entram na
 * lista do que se perdeu.
 * @param {object} extracted estrutura dos leitores (ver `js/epub/notebook-recovery.js`)
 * @param {{hoje?: Date, brokenCopy?: boolean, idioma?: string}} [options] `brokenCopy`:
 *   a recuperação veio de uma cópia quebrada, então o Caderno também ganha o registro da
 *   quebra (no Caderno leve sozinho não há cópia quebrada); `idioma`: idioma da lista de
 *   perdas (padrão: o da interface em que o arquivo foi gerado)
 * @returns {{caderno: object, perdas: string[], resumo: {licoes: number, total: number,
 *   itens: number, dias: number}}} as perdas já traduzidas
 * @throws {RecoveryError|NotebookError}
 */
export function buildRecoveredNotebook(
  extracted,
  { hoje: today = new Date(), brokenCopy = false, idioma: language } = {}
) {
  const uiLanguage = extracted.idiomaInterface;
  const lossesLanguage = language || uiLanguage;
  const em = (text, values = {}) => format(text, values, lossesLanguage);
  const losses = [...extracted.losses.map((p) => em(p.texto, p.values))];
  // Idioma-base da capa; sem ele, o da primeira lição com a variante lida; senão, inglês.
  const firstVariant = extracted.licoes.find((l) => LANGUAGES[l.idiomaOrigem])?.idiomaOrigem;
  const notebookLanguage = BASE_LANGUAGES[extracted.idioma]
    ? extracted.idioma
    : baseLanguage(firstVariant) || 'en';
  const todayDate = isoDate(today);
  // Modo de revisão (linha do painel) e lições fora do estudo (marcas do sumário), E01. Sem
  // leitura, valem os padrões (escada e estudar), e a perda fica registrada.
  const mode = extracted.reviewMode ?? null;
  const outOfStudy = extracted.outOfStudy ?? null;
  if (!mode) losses.push(em(LOSSES.reviewMode));
  if (!outOfStudy) losses.push(em(LOSSES.outOfStudy));
  // Tipo do Caderno (E03), pela linha "Tipo" da capa ou do painel; sem ela, Idiomas.
  const notebookType = extracted.tipoCaderno ?? null;
  if (!notebookType) losses.push(em(LOSSES.notebookType));
  const perLesson = Boolean(notebookType) && notebookType !== NOTEBOOK_TYPES.LANGUAGES;

  const lessons = [];
  const lessonIds = new Map();
  let items = 0;
  let images = 0;
  for (const lesson of extracted.licoes) {
    // Sem a data de criação, o cabeçalho da lição não foi reconhecido: o que vier dela não
    // é confiável.
    // Na etiqueta nova, sem a linha "Tipo: …" o modo do corpo não é conhecido.
    const lost = lesson.lost || (lesson.dataCriacao && lesson.modo ? null : 'naoLida');
    if (lost) {
      if (lost === 'imagem') images++;
      losses.push(
        em(lost === 'imagem' ? LOSSES.imageLesson : LOSSES.unreadLesson, { n: lesson.number })
      );
      continue;
    }
    if (lesson.lostItems) {
      losses.push(em(LOSSES.imageItems, { n: lesson.number, itens: lesson.lostItems }));
    }
    if (lesson.lostTranslation) losses.push(em(LOSSES.lessonTranslation, { n: lesson.number }));
    if (lesson.extrasLost) losses.push(em(LOSSES.lessonFieldsImage, { n: lesson.number }));
    if (lesson.blocks?.some((block) => block.revisar)) {
      losses.push(em(LOSSES.markedParagraphs, { n: lesson.number }));
    }
    let title = normalize(lesson.titulo);
    if (!title) {
      title = t(CONTENT_LABEL.replace('{n}', lesson.number), uiLanguage);
      losses.push(em(LOSSES.lessonTitle, { n: lesson.number }));
    }
    const content = lessonPackage(
      { ...lesson, titulo: title },
      { idiomaCaderno: notebookLanguage, idiomaInterface: uiLanguage, porLicao: perLesson }
    );
    if (!content) {
      losses.push(em(LOSSES.unreadLesson, { n: lesson.number }));
      continue;
    }
    items += content.itens?.length || 0;
    const id = generateId();
    lessonIds.set(lesson.number, id);
    lessons.push({
      id,
      modo: lesson.modo,
      titulo: title,
      dataCriacao: lesson.dataCriacao,
      horaCriacao: '00:00',
      dataRevisao: lesson.dataRevisao || todayDate,
      etapaRevisao: lessonStep(lesson.etapa),
      // Tipo, etiquetas e campos (E03): o tipo igual ao modo fica sem o campo.
      ...(lesson.tipo && lesson.tipo !== lesson.modo ? { tipo: lesson.tipo } : {}),
      // Só a marca "Fora do estudo" vira campo; sem ela, vale o padrão (estudar).
      ...(outOfStudy?.includes(lesson.number) ? { estudar: false } : {}),
      ...(lesson.etiquetas?.length ? { etiquetas: lesson.etiquetas } : {}),
      ...(lesson.campos ? { campos: lesson.campos } : {}),
      conteudo: content,
    });
  }
  if (!lessons.length) {
    // Todas desenhadas como imagem: o material era japonês, coreano, chinês ou russo.
    const allImage = images > 0 && images === extracted.licoes.length;
    throw new RecoveryError(allImage ? 'semLicoes' : 'naoReconhecido');
  }

  // Dias de estudo: os do calendário e os que o próprio Caderno garante (o dia da criação,
  // o de cada lição e o da última revisão no app sempre contam como dia de estudo).
  const days = [
    ...new Set(
      [
        ...extracted.calendarDays,
        extracted.dataCriacao,
        extracted.ultimaRevisao,
        ...lessons.map((s) => s.dataCriacao),
      ].filter((day) => day && day <= todayDate)
    ),
  ]
    .sort()
    .slice(-MAX_STUDY_DAYS);
  if (!days.length) days.push(lessons[0].dataCriacao);
  if (extracted.totalDias > days.length) {
    losses.push(em(LOSSES.dias, { total: extracted.totalDias, n: days.length }));
  }

  let title = normalize(extracted.titulo);
  if (!title) {
    title = t('Caderno de Estudos', uiLanguage);
    losses.push(em(LOSSES.notebookTitle));
  }
  const dataCriacao = extracted.dataCriacao || days[0];
  // Notas (E02): as da seção desligada não aparecem nas páginas; só a escolha volta.
  const hidden = extracted.notasDesligadas ?? null;
  if (hidden) losses.push(em(LOSSES.notesHidden, { n: hidden }));
  const notes = recoveredNotes(extracted.notas ?? [], {
    lessonIds,
    todayDate,
    uiLanguage,
    lossesLanguage,
    em,
    losses,
  });
  let notebook = validateNotebook({
    app: APP.id,
    formato: NOTEBOOK_FORMAT,
    versao: NOTEBOOK_VERSION,
    // O JSON refeito é uma nova versão do Caderno.
    versaoConteudo: extracted.identificacao.versaoConteudo + 1,
    id: extracted.identificacao.id,
    titulo: title,
    idioma: notebookLanguage,
    ...(perLesson ? { tipo: notebookType } : {}),
    ...(extracted.criador ? { criador: extracted.criador } : {}),
    ...(extracted.imagemCapa ? { imagemCapa: extracted.imagemCapa } : {}),
    ...(mode && mode.modo !== REVIEW_MODES.LADDER ? { revisao: mode } : {}),
    dataCriacao: dataCriacao <= todayDate ? dataCriacao : todayDate,
    dataAtualizacao: todayDate,
    ultimaRevisao: extracted.ultimaRevisao || null,
    diasEstudo: days.filter((day) => day >= (dataCriacao <= todayDate ? dataCriacao : days[0])),
    recuperadoEm: todayDate,
    ...(hidden !== null ? { notasAtivas: false } : {}),
    ...(notes.length ? { notas: notes } : {}),
    sessoes: lessons,
  });
  // Os números dos links podem ter mudado (lição ou nota que não voltou).
  notebook = refreshLinks(notebook, uiLanguage);
  if (brokenCopy) notebook = recordBrokenCopy(notebook, { hoje: today });

  return {
    caderno: notebook,
    losses: [...ALWAYS_LOST.map((p) => t(p, lossesLanguage)), ...losses],
    summary: {
      licoes: lessons.length,
      total: extracted.licoes.length,
      itens: items,
      dias: notebook.diasEstudo.length,
    },
  };
}
