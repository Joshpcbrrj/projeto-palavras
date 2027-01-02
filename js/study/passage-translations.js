/**
 * A tradução de cada trecho de um conteúdo em texto (Decisões 85 e 125): os trechos do corpo, a
 * tradução e a marcação "Revisar" que os acompanham pelo texto, e a lista guardada no pacote
 * (`traducaoAlinhada`, uma tradução por trecho).
 *
 * O "Texto com tradução" pode ser salvo antes do fim: o trecho ainda sem tradução leva
 * `PENDING_TRANSLATION` no arquivo, porque o formato só guarda a lista completa. Ao reabrir, ele volta
 * vazio. Funções puras: nenhuma altera o que recebe.
 */

import { LESSON_TYPES } from '../config.js';
import { contentBodyText } from '../contracts/fields.js';
import { splitForReading } from '../text/extract.js';

/** O que fica no arquivo no lugar da tradução que falta. */
export const PENDING_TRANSLATION = '…';

/** A marca como o arquivo a devolve: o texto do PDF a traz como três pontos. */
const PENDING_FORMS = new Set([PENDING_TRANSLATION, '...']);

/** A tradução guardada, sem a marca da que falta. */
export const writtenTranslation = (text) => (PENDING_FORMS.has(text) ? '' : (text ?? ''));

/** Chave de um trecho: o texto com os espaços juntados, para reconhecer o mesmo trecho. */
const passageKey = (text) => text.replace(/\s+/g, ' ').trim();

/**
 * Os trechos do corpo editado (D2): cada trecho que já existia (o mesmo texto, mesmo em outro
 * lugar) fica com a tradução e a marcação "Revisar" dele; o trecho novo ou alterado vem sem
 * tradução (`novo`). O que a pessoa escreveu no editor (`typed`, pela chave do trecho) vale
 * sobre a tradução antiga. Trechos iguais têm chaves diferentes, cada um com a própria tradução.
 * @param {object|undefined} original o pacote antes da edição; sem ele, tudo é novo
 * @param {string} text o corpo editado
 * @param {string} language o idioma do conteúdo
 * @param {Record<string, string>} [typed]
 * @returns {{trecho: string, chave: string, traducao: string, marcado: boolean, novo: boolean}[]}
 */
export function passageRows(original, text, language, typed = {}) {
  const queue = new Map();
  const before = original ? splitForReading(original.texto, { idioma: original.idioma }) : [];
  before.forEach((passage, index) => {
    const key = passageKey(passage.texto);
    queue.set(key, [...(queue.get(key) ?? []), index]);
  });
  const marks = new Set(original?.marcacoesTexto ?? []);
  const aligned = original?.traducaoAlinhada ?? [];
  const seen = new Map();
  return splitForReading(contentBodyText(text), { idioma: language }).map((passage) => {
    const key = passageKey(passage.texto);
    const repeated = seen.get(key) ?? 0;
    seen.set(key, repeated + 1);
    const rowKey = repeated ? `${key}\n${repeated}` : key;
    const old = queue.get(key)?.shift();
    const known = old !== undefined;
    return {
      trecho: passage.texto.trim(),
      chave: rowKey,
      // O trecho pode ser qualquer palavra, até "constructor".
      traducao: Object.hasOwn(typed, rowKey)
        ? typed[rowKey]
        : known
          ? writtenTranslation(aligned[old])
          : '',
      marcado: known && marks.has(old),
      novo: !known,
    };
  });
}

/** O pacote de onde vem a tradução antiga: a lição do Caderno ou o arquivo aberto. */
const sourcePackage = (content) => content.licao?.conteudo ?? content.pacote;

/** O Texto de Idiomas aberto de um arquivo só muda o título e a Nota (Decisão 83h). */
const isReadOnly = (content) => content.tipo === LESSON_TYPES.TEXT && Boolean(content.pacote);

/** O conteúdo tem a tradução de cada trecho: o tipo próprio ou um pacote que já a trazia. */
export const hasTranslations = (content) =>
  content.tipo === LESSON_TYPES.TRANSLATED ||
  (!isReadOnly(content) && Boolean(sourcePackage(content)?.traducaoAlinhada));

/** Os trechos do conteúdo do editor, com a tradução de cada um; sem tradução, nenhum. */
export const translationRows = (content) =>
  hasTranslations(content)
    ? passageRows(sourcePackage(content), content.texto, content.idioma, content.traducoes)
    : [];

/** Quantos trechos estão sem tradução. */
export const missingIn = (rows) => rows.filter((row) => !row.traducao.trim()).length;

/**
 * A lista para o pacote, com a marca nos trechos que faltam. Sem nenhuma tradução escrita, não há o
 * que guardar.
 * @returns {string[]|undefined}
 */
export function alignedTranslations(rows) {
  if (missingIn(rows) === rows.length) return undefined;
  return rows.map((row) => row.traducao.trim() || PENDING_TRANSLATION);
}

/** Os dois trechos têm o mesmo texto. */
const sameText = (a, b) => passageKey(a.trecho) === passageKey(b.trecho);

/** O texto do trecho sem a pontuação do fim, que muda quando ele é dividido. */
const core = (row) => passageKey(row.trecho).replace(/[\p{P}\s]+$/u, '');

/**
 * Mudar o texto do "Texto com tradução" não troca nem apaga as traduções: os trechos iguais, antes e
 * depois do ponto mudado, ficam com a deles, também quando se repetem; o único trecho corrigido leva a
 * dele, e, dividido, ela fica no maior pedaço. Para os outros vale a que já foi escrita para o trecho.
 * @param {object[]} before os trechos antes da mudança do texto
 * @param {object[]} after os trechos depois dela
 * @returns {Record<string, string>} a tradução de cada trecho de `after`, pela chave (`typed`)
 */
export function carriedTranslations(before, after) {
  const shortest = Math.min(before.length, after.length);
  let start = 0;
  while (start < shortest && sameText(before[start], after[start])) start += 1;
  let end = 0;
  while (end < shortest - start && sameText(before.at(-1 - end), after.at(-1 - end))) end += 1;

  const shift = after.length - before.length;
  const values = after.map((row, index) => {
    if (index < start) return before[index].traducao;
    return index >= after.length - end ? before[index - shift].traducao : row.traducao;
  });
  const left = before.slice(start, before.length - end);
  const fresh = after.slice(start, after.length - end);
  const [changed, ...others] = left;
  fresh.forEach((row, index) => {
    const at = left.findIndex((old) => sameText(old, row));
    if (at >= 0) values[start + index] = left.splice(at, 1)[0].traducao;
  });
  if (left.length && !others.length && changed.traducao) {
    const pieces =
      fresh.length === 1 ? fresh : fresh.filter((row) => core(changed).includes(core(row)));
    const [longest] = [...pieces].sort((a, b) => b.trecho.length - a.trecho.length);
    if (longest) values[after.indexOf(longest)] = changed.traducao;
  }
  return Object.fromEntries(after.map((row, index) => [row.chave, values[index]]));
}
