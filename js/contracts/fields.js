import { FIELD_FORMATS, LESSON_FIELDS, LESSON_TYPE_CATALOG } from '../config.js';
import { isoDate, parseDate } from '../core/utils.js';

export const MAX_FIELD_LENGTH = 200;
/**
 * Limite de uma nota: as notas gerais do Caderno (E02) e a Nota de cada conteúdo (Prompt 3,
 * parte 2b), contado como `String.length`.
 */
export const MAX_NOTE_SIZE = 10000;
export const YEAR_LIMITS = Object.freeze({ min: 1, max: 9999 });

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

/**
 * Tipo do conteúdo avulso (Prompt 3, 1b; Decisões 81a e 83f): um tipo do catálogo cujo modo é o
 * `tipo` do pacote. Fora disso, o campo é descartado e vale o modo, como antes.
 */
export function validateContentType(type, mode) {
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
export function validateContentFields(fields) {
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

/**
 * O corpo e a Nota de um conteúdo como os arquivos os guardam: as quebras de linha em `\n`, sem as
 * linhas vazias do começo nem os espaços do fim. O recuo da primeira linha fica: numa cifra, ele põe
 * o acorde sobre a sílaba; na Nota, é Markdown.
 */
export const contentBodyText = (value) =>
  String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/^(?:[^\S\n]*\n)+/, '')
    .trimEnd();

export const contentNoteText = contentBodyText;

/**
 * Nota do conteúdo avulso (`notaConteudo`, Prompt 3, parte 2b). Como nos `campos`, um valor
 * inválido (outro tipo, vazio ou acima do limite) é descartado sozinho, nunca cortado, e o
 * arquivo abre. Ao escrever, o app recusa a Nota grande demais antes de chegar aqui.
 */
export function validateContentNote(value) {
  const note = typeof value === 'string' ? contentNoteText(value) : '';
  return note && note.length <= MAX_NOTE_SIZE ? note : null;
}

/** A data existe no calendário (2026-02-30 não existe). */
const validDate = (text) => isoDate(parseDate(text) ?? new Date(NaN)) === text;
