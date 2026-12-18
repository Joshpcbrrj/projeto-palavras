/**
 * Palavras e frases repetidas entre lições do Caderno (fase P5f, Decisões 19 e 22).
 *
 * Cada lição é independente e nenhuma palavra é retirada: a palavra ou a frase que já está
 * numa lição mais antiga do mesmo modo ganha uma marca (outra cor, o aviso "Palavra já
 * estudada na Lição X" e um link para essa lição), no app, no PDF e no EPUB.
 *
 * - Mesma palavra: `itemKey` (Decisão 19), sem outra comparação.
 * - Só entre lições do mesmo modo (Palavras com Palavras, Frases com Frases); Texto fica fora.
 * - Só entre lições do mesmo idioma-base (Decisões 22 e 64): "water" numa lição em en-US e
 *   numa em en-GB conta como repetida; fora do tipo Idiomas, cada lição tem o próprio idioma,
 *   e "casa" em português e em espanhol não se repetem.
 * - A lição de origem é a mais antiga (menor `dataCriacao` e `horaCriacao`; no empate, a que
 *   vem antes no Caderno). Ela pode aparecer depois na ordem do Caderno, e a primeira
 *   ocorrência não leva marca.
 *
 * A marca é calculada na hora, a cada vez que o app mostra ou gera o Caderno: o formato do
 * Caderno não muda. Se a lição de origem for apagada, o cálculo seguinte aponta para a
 * próxima mais antiga. Funções puras.
 */

import { TYPES, baseLanguage } from '../config.js';
import { translate } from '../services/i18n.js';
import { itemKey } from './notebook-edit.js';

/** Textos das marcas (traduzidos pelo catálogo, nos 8 idiomas). */
export const REPEATED_TEXTS = Object.freeze({
  [TYPES.WORDS]: 'Palavra já estudada no Conteúdo {n}',
  [TYPES.SENTENCES]: 'Frase já estudada no Conteúdo {n}',
  summary: Object.freeze({
    [TYPES.WORDS]: Object.freeze({
      one: '1 palavra deste conteúdo já foi estudada em outro conteúdo.',
      many: '{n} palavras deste conteúdo já foram estudadas em outros conteúdos.',
    }),
    [TYPES.SENTENCES]: Object.freeze({
      one: '1 frase deste conteúdo já foi estudada em outro conteúdo.',
      many: '{n} frases deste conteúdo já foram estudadas em outros conteúdos.',
    }),
  }),
});

/** Chave de um item: o modo, o idioma-base da lição e o item (`itemKey`). */
const repeatKey = (lesson, item) =>
  `${lesson.modo}|${baseLanguage(lesson.conteudo.idioma)}|${itemKey(item)}`;

/** Momento de criação da lição, comparável como texto (`AAAA-MM-DDTHH:MM`). */
const createdAt = (lesson) => `${lesson.dataCriacao}T${lesson.horaCriacao}`;

/**
 * Itens repetidos de cada lição do Caderno.
 * @param {object} notebook Caderno validado
 * @returns {Map<string, {indice: number, item: string, origem: {id: string, numero: number}}[]>}
 *   `id` da lição → os itens dela que já estão numa lição mais antiga, na ordem da lição
 *   (lista vazia quando não há nenhum). `origem.numero` é a posição da lição de origem no
 *   Caderno, a partir de 1.
 */
export function repeatedWords(notebook) {
  const lessons = notebook.sessoes.map((lesson, position) => ({ lesson, position }));
  const oldestFirst = [...lessons].sort((a, b) => {
    const [first, second] = [createdAt(a.lesson), createdAt(b.lesson)];
    if (first !== second) return first < second ? -1 : 1;
    return a.position - b.position;
  });

  const firstSeen = new Map();
  for (const { lesson, position } of oldestFirst) {
    if (lesson.modo === TYPES.TEXT) continue;
    for (const item of lesson.conteudo.itens) {
      const key = repeatKey(lesson, item);
      if (!firstSeen.has(key)) firstSeen.set(key, { id: lesson.id, numero: position + 1 });
    }
  }

  return new Map(
    lessons.map(({ lesson }) => [
      lesson.id,
      lesson.modo === TYPES.TEXT
        ? []
        : lesson.conteudo.itens.flatMap((item, index) => {
            const origin = firstSeen.get(repeatKey(lesson, item));
            return origin.id === lesson.id ? [] : [{ indice: index, item, origem: origin }];
          }),
    ])
  );
}

/**
 * Aviso de um item repetido no idioma da interface: "Palavra já estudada na Lição 2".
 * @param {string} mode modo da lição (`palavras` ou `frases`)
 * @param {number} number número da lição de origem
 * @param {string} uiLanguage
 */
export function repeatedNotice(mode, number, uiLanguage) {
  return translate(REPEATED_TEXTS[mode].replace('{n}', String(number)), uiLanguage);
}

/**
 * Resumo das repetidas de uma lição, para a versão nova ao incrementar (Prompt 12): o aviso
 * "N palavras desta lição já foram estudadas em outras lições" (em português, traduzido pela
 * tela) e cada item com o número da lição de origem. Sem repetidas, null.
 * @param {object} notebook Caderno validado
 * @param {string} lessonId
 * @returns {null | {aviso: string, itens: {item: string, origem: {id: string, numero: number}}[]}}
 */
export function lessonRepeatedSummary(notebook, lessonId) {
  const lesson = notebook.sessoes.find((session) => session.id === lessonId);
  const repeated = lesson ? repeatedWords(notebook).get(lessonId) : [];
  if (!repeated.length) return null;
  const texts = REPEATED_TEXTS.summary[lesson.modo];
  return {
    aviso: repeated.length === 1 ? texts.one : texts.many.replace('{n}', String(repeated.length)),
    itens: repeated.map(({ item, origem }) => ({ item, origem })),
  };
}
