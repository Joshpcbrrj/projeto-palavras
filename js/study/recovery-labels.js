import {
  REVIEW_MODES,
  LANGUAGES,
  BASE_LANGUAGES,
  UI_LANGUAGES,
  TYPES,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPE_CATALOG,
} from '../config.js';
import { MIXED_MARK, TAGS_LABEL, TITLE_LABEL, TYPE_LABEL } from './notebook-types.js';
import { REPEATED_TEXTS } from './notebook-repeated.js';
import {
  NOTES_TEXTS,
  OUT_OF_STUDY_MARK,
  REVIEW_MODE_LABEL,
  REVIEW_MODE_TEXTS,
} from './notebook-content.js';
import { isLanguageReady, translate } from '../services/i18n.js';

const t = translate;
export const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Texto com os espaços normalizados (inclusive os sem quebra), para comparar. */
export const normalize = (text) =>
  String(text ?? '')
    .replace(/[\u00A0\u2007\u202F\s]+/g, ' ')
    .trim();
export const uppercase = (text) => normalize(text).toUpperCase();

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
 * Rótulos de um idioma da interface, iguais aos que o PDF e o EPUB escrevem. O idioma precisa
 * estar preparado (prepareLanguages); a recuperação prepara todos antes de ler o arquivo.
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
  // Antes do preparo do catálogo, os rótulos saem em português: não ficam guardados.
  if (isLanguageReady(language)) labelsCache.set(language, labels);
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
