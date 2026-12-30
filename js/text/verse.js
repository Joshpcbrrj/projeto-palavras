/**
 * Como desenhar o corpo de um texto no PDF e no EPUB, pelo tipo do conteúdo (Decisão 113).
 *
 * Num texto corrido, a linha curta sem ponto final é um título de seção (`looksLikeTitle`).
 * Numa letra, num poema, num roteiro, numa receita, numa anotação ou num diário, quase toda
 * linha é assim, e nenhuma é título. A Letra com linhas de acordes é uma cifra: sai em fonte
 * de largura fixa, com os espaços, para cada acorde ficar sobre a sílaba dele.
 */

const UNTITLED_TYPES = new Set(['letra', 'poema', 'roteiro', 'receita', 'anotacao', 'diario']);

const CHORD =
  /^[A-G][#b♯♭]?(?:maj|min|dim|aug|sus|add|alt|m|M|[°ºø+\-#b♯♭]|\d|\([^()\s]*\))*(?:\/(?:[A-G][#b♯♭]?|\d+))?$/u;
/** Barras de compasso, traços e repetições ("|", "-", "%", "2x", "(x2)"). */
const CHORD_SEPARATOR = /^(?:[|:/%.\-–—]+|\(?(?:\d+x|x\d+)\)?)$/iu;
/** "A", "Em", "Ab" ou "Am": acordes que também são palavras. */
const AMBIGUOUS_CHORD = /^[A-G]b?m?$/;
const TAB_COLUMNS = 8;

const withoutBrackets = (token) => /^[[(](.+)[\])]$/u.exec(token)?.[1] ?? token;

/** Os acordes da linha, ou uma lista vazia quando ela tem qualquer outra coisa. */
function lineChords(line) {
  const chords = [];
  for (const token of String(line).split(/\s+/).filter(Boolean)) {
    if (CHORD_SEPARATOR.test(token)) continue;
    const chord = withoutBrackets(token);
    if (!CHORD.test(chord)) return [];
    chords.push(chord);
  }
  return chords;
}

/** O tipo do conteúdo tem títulos de seção? Sem tipo (o Texto de Idiomas), sim. */
export const hasSectionTitles = (type) => !UNTITLED_TYPES.has(type);

/** A linha só tem acordes (e barras ou repetições)? */
export const isChordLine = (line) => lineChords(line).length > 0;

/**
 * O texto tem acordes? Pede uma linha que não possa ser um verso: um acorde sozinho que não
 * seja também uma palavra, ou dois ou mais que não sejam só letras soltas ("A B C").
 */
export function hasChords(text) {
  return String(text ?? '')
    .split(/\r\n?|\n/)
    .some((line) => {
      const chords = lineChords(line);
      if (chords.some((chord) => !AMBIGUOUS_CHORD.test(chord))) return true;
      if (chords.length < 2) return false;
      return chords.some((chord) => chord.length > 1) || /\S\s{2,}\S/.test(line);
    });
}

/**
 * O desenho do texto.
 * @param {string} text
 * @param {string} [type] tipo do conteúdo no catálogo (`LESSON_TYPES`)
 * @returns {{titulos: boolean, cifra: boolean}}
 */
export const textLayout = (text, type) => ({
  titulos: hasSectionTitles(type),
  cifra: type === 'letra' && hasChords(text),
});

/** Troca cada tabulação por espaços até a próxima coluna de 8, igual no PDF e no EPUB. */
export function expandTabs(line) {
  let output = '';
  for (const char of line) {
    output += char === '\t' ? ' '.repeat(TAB_COLUMNS - (output.length % TAB_COLUMNS)) : char;
  }
  return output;
}
