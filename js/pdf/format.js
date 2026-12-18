/**
 * Formato de dados embutido nos PDFs (e arquivos JSON) gerados pelo app.
 *
 * Todo PDF exportado guarda, nas propriedades do documento (campo "Keywords"),
 * um pacote com os dados exatos do estudo. Assim o app consegue reabrir o
 * arquivo com fidelidade total — sem depender da extração de texto do PDF,
 * que pode quebrar linhas, acentos ou a ordem dos itens.
 *
 * Pacote (versão 3):
 * {
 *   app: 'aprendendo-palavras', versao: 3, id, tipo: 'palavras'|'frases'|'texto',
 *   titulo, idioma (compatibilidade), idiomaOrigem, idiomaDestino, idiomaInterface, criadoEm,
 *   itens?: string[], texto?: string[],
 *   traducao?: string (textos) | string[] (palavras/frases, na ordem dos itens),
 *   traducaoAlinhada?: string[] (texto, uma tradução por trecho de leitura),
 *   contextos?: string[] (palavras, na ordem dos itens),
 *   favoritos?: boolean[] (opcional, na ordem dos itens),
 *   incluirFavoritos?: boolean (opcional, controla a seção visual de favoritos no PDF),
 *   marcacoesTexto?: number[] (índices de trechos do texto marcados para revisar),
 *   significados?: string[] (opcional, na ordem dos itens),
 *   notas?: string[] (opcional, na ordem dos itens),
 *   progresso?: { revisadoEm, revisarEm, nivel }[] (opcional, na ordem dos itens),
 *   preferenciasEstudo?: object (opcional; controles validados para retomar o material),
 *   tipoConteudo?: string (opcional; o tipo do catálogo do conteúdo avulso, Prompt 3 1b),
 *   campos?: object (opcional; os campos do tipo, com as regras da lição do Caderno),
 *   revisao: { etapa, intervaloDias, revisarEm: 'AAAA-MM-DD', historico: string[] }
 * }
 */

import {
  APP,
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  REVIEW_STEPS,
  LANGUAGES,
  DEFAULT_TARGET_LANGUAGE,
  DEFAULT_UI_LANGUAGE,
  DEFAULT_LANGUAGE,
  UI_LANGUAGES,
  LEVELS,
  MAX_PAUSE,
  MIN_PAUSE,
  TYPES,
  SPEECH_RATE,
} from '../config.js';
import { isoDate, daysBetween, generateId, parseDate, addDays } from '../core/utils.js';
import { splitForReading } from '../text/extract.js';
import { MAX_FIELD_LENGTH, YEAR_LIMITS } from '../study/notebook-types.js';

export const PACKAGE_VERSION = 3;
export const MARKER = `${APP.id}:v${PACKAGE_VERSION}:`;

/**
 * Campos por item das listas (Palavras e Frases): listas paralelas a `itens`, na mesma ordem,
 * com o valor de um item sem dado. É a lista única (Prompt 24): editar, remover, mover e
 * combinar itens percorrem só esta lista (`js/study/notebook-items.js`), e um campo novo por
 * item entra aqui. `contextos` só vale em Palavras (o validador descarta nos outros modos).
 */
export const ITEM_FIELDS = Object.freeze([
  Object.freeze({ field: 'traducao', empty: '' }),
  Object.freeze({ field: 'contextos', empty: '' }),
  Object.freeze({ field: 'significados', empty: '' }),
  Object.freeze({ field: 'notas', empty: '' }),
  Object.freeze({ field: 'progresso', empty: null }),
  Object.freeze({ field: 'favoritos', empty: false }),
]);

const VALID_TYPES = new Set(Object.values(TYPES));
const VALID_STUDY_MODES = new Set([
  'leitura',
  'shadowing',
  'flashcards',
  'escuta-ativa',
  'ditado',
  'quiz',
]);
const VALID_REPETITION_PAUSES = new Set([0, 450, 1000, 2000]);

function validateStudyPreferences(preferences) {
  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) return null;
  const valid = {};
  if (VALID_STUDY_MODES.has(preferences.modo)) valid.modo = preferences.modo;
  if (
    Number.isInteger(preferences.repeticoes) &&
    preferences.repeticoes >= 1 &&
    preferences.repeticoes <= 3
  ) {
    valid.repeticoes = preferences.repeticoes;
  }
  if (VALID_REPETITION_PAUSES.has(preferences.repetitionPauseMs)) {
    valid.repetitionPauseMs = preferences.repetitionPauseMs;
  }
  if (
    Number.isFinite(preferences.pauseBetweenItemsSeconds) &&
    preferences.pauseBetweenItemsSeconds >= MIN_PAUSE &&
    preferences.pauseBetweenItemsSeconds <= MAX_PAUSE
  ) {
    valid.pauseBetweenItemsSeconds = preferences.pauseBetweenItemsSeconds;
  }
  if (
    Number.isFinite(preferences.velocidade) &&
    preferences.velocidade >= SPEECH_RATE.min &&
    preferences.velocidade <= SPEECH_RATE.max
  ) {
    valid.velocidade = preferences.velocidade;
  }
  if (
    Array.isArray(preferences.ladderSpeeds) &&
    preferences.ladderSpeeds.length === 3 &&
    preferences.ladderSpeeds.every(
      (speed) => Number.isFinite(speed) && speed >= SPEECH_RATE.min && speed <= SPEECH_RATE.max
    )
  ) {
    valid.ladderSpeeds = [...preferences.ladderSpeeds];
  }
  for (const field of ['audioAutomatico', 'repetirFrase']) {
    if (typeof preferences[field] === 'boolean') valid[field] = preferences[field];
  }
  if (
    Number.isInteger(preferences.pauseBetweenSentencesMs) &&
    [0, 1000, 2500, 5000].includes(preferences.pauseBetweenSentencesMs)
  ) {
    valid.pauseBetweenSentencesMs = preferences.pauseBetweenSentencesMs;
  }
  if (['palavra-significado', 'significado-palavra'].includes(preferences.quizDirection)) {
    valid.quizDirection = preferences.quizDirection;
  }
  return Object.keys(valid).length ? valid : null;
}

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

/**
 * Tipo do conteúdo avulso (Prompt 3, 1b; Decisões 81a e 83f): um tipo do catálogo cujo modo é o
 * `tipo` do pacote. Fora disso, o campo é descartado e vale o modo, como antes.
 */
function validateContentType(type, mode) {
  return typeof type === 'string' &&
    Object.hasOwn(LESSON_TYPE_CATALOG, type) &&
    LESSON_TYPE_CATALOG[type].modo === mode &&
    type !== mode
    ? type
    : null;
}

/**
 * Campos do conteúdo avulso, com as regras da lição do Caderno (`validateFields`): texto de 1 a
 * 200 caracteres, ano inteiro de 1 a 9999 e data `AAAA-MM-DD` válida. Ao contrário do Caderno,
 * um campo inválido é descartado sozinho e o arquivo abre (Decisão 83f). Saem na ordem do
 * catálogo.
 */
function validateContentFields(fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return null;
  const result = {};
  for (const [key, field] of Object.entries(LESSON_FIELDS)) {
    if (!Object.hasOwn(fields, key)) continue;
    const value = fields[key];
    if (field.formato === FIELD_FORMATS.YEAR) {
      if (Number.isInteger(value) && value >= YEAR_LIMITS.min && value <= YEAR_LIMITS.max) {
        result[key] = value;
      }
    } else if (field.formato === FIELD_FORMATS.DATE) {
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && validDate(value)) {
        result[key] = value;
      }
    } else {
      const clean = typeof value === 'string' ? value.trim() : '';
      if (clean && clean.length <= MAX_FIELD_LENGTH) result[key] = clean;
    }
  }
  return Object.keys(result).length ? result : null;
}

/** A data existe no calendário (2026-02-30 não existe). */
const validDate = (text) => isoDate(parseDate(text) ?? new Date(NaN)) === text;

/** Normaliza e valida um pacote. Retorna null se for inválido. */
export function validatePackage(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.app !== APP.id) return null;
  if (!VALID_TYPES.has(data.tipo)) return null;

  const sourceLanguage = LANGUAGES[data.idiomaOrigem]
    ? data.idiomaOrigem
    : LANGUAGES[data.idioma]
      ? data.idioma
      : DEFAULT_LANGUAGE;
  const pkg = {
    app: APP.id,
    versao: Number(data.versao) || PACKAGE_VERSION,
    id: typeof data.id === 'string' && data.id ? data.id : generateId(),
    tipo: data.tipo,
    titulo: String(data.titulo || defaultTitle(data.tipo)).slice(0, 200),
    idioma: sourceLanguage,
    idiomaOrigem: sourceLanguage,
    idiomaDestino: LANGUAGES[data.idiomaDestino] ? data.idiomaDestino : DEFAULT_TARGET_LANGUAGE,
    idiomaInterface: UI_LANGUAGES[data.idiomaInterface]
      ? data.idiomaInterface
      : DEFAULT_UI_LANGUAGE,
    criadoEm: typeof data.criadoEm === 'string' ? data.criadoEm : new Date().toISOString(),
    revisao: data.revisao ? createReview(data.revisao) : null,
  };
  if (typeof data.incluirFavoritos === 'boolean') {
    pkg.incluirFavoritos = data.incluirFavoritos;
  }
  const studyPreferences = validateStudyPreferences(data.preferenciasEstudo);
  if (studyPreferences) pkg.preferenciasEstudo = studyPreferences;

  const source = validateSource(data.fonte);
  if (source) pkg.fonte = source;
  if (LEVELS[data.nivel]) pkg.nivel = data.nivel;
  const contentType = validateContentType(data.tipoConteudo, pkg.tipo);
  if (contentType) pkg.tipoConteudo = contentType;
  const contentFields = validateContentFields(data.campos);
  if (contentFields) pkg.campos = contentFields;

  if (pkg.tipo === TYPES.TEXT) {
    pkg.texto = String(data.texto || '');
    if (!pkg.texto.trim()) return null;
    if (Array.isArray(data.marcacoesTexto)) {
      const totalPassages = splitForReading(pkg.texto, { idioma: pkg.idioma }).length;
      const marks = [
        ...new Set(
          data.marcacoesTexto.filter(
            (index) => Number.isInteger(index) && index >= 0 && index < totalPassages
          )
        ),
      ];
      if (marks.length) pkg.marcacoesTexto = marks;
    }
    if (typeof data.traducao === 'string' && data.traducao.trim()) {
      pkg.traducao = data.traducao.slice(0, 100000);
    }
    if (Array.isArray(data.traducaoAlinhada)) {
      const totalPassages = splitForReading(pkg.texto, { idioma: pkg.idioma }).length;
      const translations = data.traducaoAlinhada.map((line) =>
        String(line ?? '')
          .trim()
          .slice(0, 1000)
      );
      if (translations.length === totalPassages && translations.every(Boolean)) {
        pkg.traducaoAlinhada = translations;
      }
    }
  } else {
    const raw = Array.isArray(data.itens) ? data.itens.map((i) => String(i).trim()) : [];
    pkg.itens = raw.filter(Boolean);
    if (!pkg.itens.length) return null;
    // A tradução de cada item, na mesma ordem (só vale se corresponder item a item).
    if (Array.isArray(data.traducao) && data.traducao.length === raw.length) {
      const translation = raw.flatMap((item, k) =>
        item
          ? [
              String(data.traducao[k] ?? '')
                .trim()
                .slice(0, 500),
            ]
          : []
      );
      if (translation.some(Boolean)) pkg.traducao = translation;
    }
    if (pkg.tipo === TYPES.WORDS && Array.isArray(data.contextos)) {
      if (data.contextos.length === raw.length) {
        const contexts = raw.flatMap((item, k) =>
          item
            ? [
                String(data.contextos[k] ?? '')
                  .trim()
                  .slice(0, 500),
              ]
            : []
        );
        if (contexts.some(Boolean)) pkg.contextos = contexts;
      }
    }
    for (const field of ['significados', 'notas']) {
      if (Array.isArray(data[field]) && data[field].length === raw.length) {
        const values = raw.flatMap((item, k) =>
          item
            ? [
                String(data[field][k] ?? '')
                  .trim()
                  .slice(0, 1000),
              ]
            : []
        );
        if (values.some(Boolean)) pkg[field] = values;
      }
    }
    if (Array.isArray(data.progresso) && data.progresso.length === raw.length) {
      const progress = raw.flatMap((item, k) => {
        if (!item || !data.progresso[k] || typeof data.progresso[k] !== 'object')
          return item ? [null] : [];
        const registration = data.progresso[k];
        const reviewedAt =
          typeof registration.revisadoEm === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(registration.revisadoEm) &&
          parseDate(registration.revisadoEm)
            ? registration.revisadoEm
            : '';
        const reviewOn =
          typeof registration.revisarEm === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(registration.revisarEm) &&
          parseDate(registration.revisarEm)
            ? registration.revisarEm
            : '';
        const level = ['fraca', 'forte'].includes(registration.nivel) ? registration.nivel : '';
        return reviewedAt || reviewOn || level
          ? [{ revisadoEm: reviewedAt, revisarEm: reviewOn, nivel: level }]
          : [null];
      });
      if (progress.some(Boolean)) pkg.progresso = progress;
    }
    if (Array.isArray(data.favoritos) && data.favoritos.length === raw.length) {
      const favorites = raw.flatMap((item, k) => (item ? [Boolean(data.favoritos[k])] : []));
      if (favorites.some(Boolean)) pkg.favoritos = favorites;
    }
  }
  return pkg;
}

/** Fonte do conteúdo (ex.: artigo da Wikipédia), necessária para a atribuição exigida pela licença. */
function validateSource(source) {
  if (!source || typeof source !== 'object') return null;
  const url = String(source.url || '');
  if (url && !/^https:\/\//.test(url)) return null;
  const clean = {
    nome: String(source.nome || '').slice(0, 80),
    titulo: String(source.titulo || '').slice(0, 200),
    url: url.slice(0, 500),
    licenca: String(source.licenca || '').slice(0, 40),
  };
  return clean.nome || clean.url ? clean : null;
}

export function defaultTitle(type) {
  if (type === TYPES.SENTENCES) return 'Frases estudadas';
  if (type === TYPES.TEXT) return 'Texto de estudo';
  return 'Palavras estudadas';
}

/** Cria um pacote novo a partir dos dados de um estudo. */
export function createPackage({
  tipo: type,
  titulo: title,
  idioma: language,
  idiomaOrigem: sourceLanguage = language,
  idiomaDestino: targetLanguage,
  idiomaInterface: uiLanguage = DEFAULT_UI_LANGUAGE,
  itens: items,
  texto: text,
  revisao: review,
  id,
  criadoEm: createdAt,
  fonte: source,
  nivel: level,
  traducao: translation,
  traducaoAlinhada: alignedTranslation,
  contextos: contexts,
  significados: meanings,
  notas: notes,
  progresso: progress,
  favoritos: favorites,
  incluirFavoritos: includeFavorites,
  marcacoesTexto: textMarks,
  preferenciasEstudo: studyPreferences,
  tipoConteudo: contentType,
  campos: fields,
}) {
  return validatePackage({
    app: APP.id,
    versao: PACKAGE_VERSION,
    id: id || generateId(),
    tipo: type,
    titulo: title || defaultTitle(type),
    idioma: language,
    idiomaOrigem: sourceLanguage,
    idiomaDestino: targetLanguage,
    idiomaInterface: uiLanguage,
    criadoEm: createdAt || new Date().toISOString(),
    itens: items,
    texto: text,
    fonte: source,
    nivel: level,
    traducao: translation,
    traducaoAlinhada: alignedTranslation,
    contextos: contexts,
    significados: meanings,
    notas: notes,
    progresso: progress,
    favoritos: favorites,
    incluirFavoritos: includeFavorites,
    marcacoesTexto: textMarks,
    preferenciasEstudo: studyPreferences,
    tipoConteudo: contentType,
    campos: fields,
    // `null` significa "não agendar"; sem o campo, agenda a primeira revisão.
    revisao: review === undefined ? createReview() : review,
  });
}

/** Texto UTF-8 em base64 (ASCII seguro para as propriedades do PDF e o OPF do EPUB). */
export function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    binary += String.fromCharCode(...bytes.subarray(i, i + block));
  }
  return btoa(binary);
}

/** Inverso de `utf8ToBase64`. Lança erro se o base64 for inválido. */
export function base64ToUtf8(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Codifica o pacote em texto ASCII seguro para as propriedades do PDF. */
export function encodePackage(pkg) {
  return MARKER + utf8ToBase64(JSON.stringify(pkg));
}

/** Procura e decodifica um pacote dentro de um texto qualquer. Retorna null se não houver. */
export function decodePackage(text) {
  if (!text) return null;
  const content = String(text);
  const start = content.indexOf(MARKER);
  if (start === -1) return null;
  const base64 = content.slice(start + MARKER.length).match(/^[A-Za-z0-9+/=]+/)?.[0];
  if (!base64) return null;
  try {
    return validatePackage(JSON.parse(base64ToUtf8(base64)));
  } catch {
    return null;
  }
}
