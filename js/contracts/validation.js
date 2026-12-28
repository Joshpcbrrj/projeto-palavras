import {
  APP,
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
import { generateId, parseDate } from '../core/utils.js';
import { splitForReading } from '../text/extract.js';
import { validateContentType, validateContentFields, validateContentNote } from './fields.js';
import { createReview } from './review.js';

export const PACKAGE_VERSION = 3;
export const MARKER = `${APP.id}:v${PACKAGE_VERSION}:`;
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
  const contentNote = validateContentNote(data.notaConteudo);
  if (contentNote) pkg.notaConteudo = contentNote;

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
