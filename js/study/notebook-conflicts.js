/**
 * Cópias do mesmo Caderno (Estabilização 09, Decisão 88): comparar duas cópias por conteúdo e
 * por campo e montar o Caderno combinado com as escolhas da pessoa.
 *
 * As cópias se chamam A (a que já estava aberta) e B (a que chegou depois). A base é a de
 * maior `versaoConteudo`; no empate, A. Cada diferença começa com a base, e o que só existe
 * numa cópia começa incluído: aplicar sem mexer em nada não perde conteúdo.
 *
 * Os conteúdos e as notas se pareiam pelo `id`. "Manter os dois" guarda a cópia de A com o
 * `id` dela e a de B inteira, com um `id` novo; os links das notas que vieram de B passam a
 * apontar para os ids novos. A revisão e as traduções acompanham o texto quando os itens das
 * duas cópias são diferentes: o progresso de cada item segue a ordem dos itens, então nunca se
 * combina com o texto da outra cópia.
 *
 * Funções puras: nenhuma altera os Cadernos recebidos. Nada é salvo no navegador.
 */

import { generateId } from '../core/utils.js';
import { LINK_STATES, noteLinks, remapLinks, resolveLink } from './internal-links.js';
import { notebookNotes, validateNotebook } from './notebook.js';

/** Lados da escolha: a cópia A, a cópia B ou as duas (conteúdos e notas). */
export const SIDES = Object.freeze({ A: 'a', B: 'b', BOTH: 'ambos' });

/** Grupos de campos de um conteúdo, na ordem da tela. */
export const LESSON_GROUPS = Object.freeze({
  TITLE: 'titulo',
  TEXT: 'texto',
  METADATA: 'metadados',
  TAGS: 'etiquetas',
  FIELDS: 'campos',
  TRANSLATION: 'traducoes',
  NOTE: 'nota',
  REVIEW: 'revisao',
  OTHER: 'outros',
});

/** Campos do Caderno que a pessoa escolhe, na ordem da tela. */
export const NOTEBOOK_FIELDS = Object.freeze([
  'titulo',
  'criador',
  'tipo',
  'idioma',
  'imagemCapa',
  'revisao',
  'notasAtivas',
]);

/** Grupos que acompanham o texto quando os itens das duas cópias são diferentes. */
const FOLLOW_TEXT = new Set([LESSON_GROUPS.REVIEW, LESSON_GROUPS.TRANSLATION]);

/** Campos do conteúdo (`sessoes[i]`) e o grupo de cada um; o que não está aqui é "outros". */
const LESSON_KEYS = {
  id: null,
  conteudo: null,
  titulo: LESSON_GROUPS.TITLE,
  modo: LESSON_GROUPS.TEXT,
  tipo: LESSON_GROUPS.METADATA,
  dataCriacao: LESSON_GROUPS.METADATA,
  horaCriacao: LESSON_GROUPS.METADATA,
  etiquetas: LESSON_GROUPS.TAGS,
  campos: LESSON_GROUPS.FIELDS,
  notaConteudo: LESSON_GROUPS.NOTE,
  dataRevisao: LESSON_GROUPS.REVIEW,
  etapaRevisao: LESSON_GROUPS.REVIEW,
  estudar: LESSON_GROUPS.REVIEW,
};

/** Campos do pacote (`conteudo`) e o grupo de cada um; o que não está aqui é o texto. */
const CONTENT_KEYS = {
  titulo: LESSON_GROUPS.TITLE,
  id: LESSON_GROUPS.METADATA,
  idioma: LESSON_GROUPS.METADATA,
  idiomaOrigem: LESSON_GROUPS.METADATA,
  idiomaDestino: LESSON_GROUPS.METADATA,
  idiomaInterface: LESSON_GROUPS.METADATA,
  criadoEm: LESSON_GROUPS.METADATA,
  preferenciasEstudo: LESSON_GROUPS.METADATA,
  traducao: LESSON_GROUPS.TRANSLATION,
  traducaoAlinhada: LESSON_GROUPS.TRANSLATION,
  progresso: LESSON_GROUPS.REVIEW,
  marcacoesTexto: LESSON_GROUPS.REVIEW,
};

const lessonGroupOf = (key) => (key in LESSON_KEYS ? LESSON_KEYS[key] : LESSON_GROUPS.OTHER);
const contentGroupOf = (key) => CONTENT_KEYS[key] ?? LESSON_GROUPS.TEXT;

/** JSON com as chaves em ordem: dois objetos iguais dão o mesmo texto em qualquer ordem. */
export function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** Duas cópias com os mesmos dados (a ordem das chaves não conta). */
export const sameNotebookData = (a, b) => stableJson(a) === stableJson(b);

/** Os campos de um grupo do conteúdo: os do próprio conteúdo e os do pacote. */
function groupPart(lesson, group) {
  const top = Object.fromEntries(
    Object.entries(lesson).filter(([key]) => lessonGroupOf(key) === group)
  );
  const content = Object.fromEntries(
    Object.entries(lesson.conteudo).filter(([key]) => contentGroupOf(key) === group)
  );
  return { top, content };
}

const sameGroup = (a, b, group) =>
  stableJson(groupPart(a, group)) === stableJson(groupPart(b, group));

/** Base da comparação: a de maior versão; no empate, A. */
export const baseSide = (a, b) => (b.versaoConteudo > a.versaoConteudo ? SIDES.B : SIDES.A);

const otherSide = (side) => (side === SIDES.A ? SIDES.B : SIDES.A);

/** Número (a partir de 1) e título de cada item de uma lista, pelo id. */
const indexById = (list) => new Map(list.map((item, i) => [item.id, { item, numero: i + 1 }]));

/** O que só existe numa cópia: o número e o título, para a tela. */
const onlyIn = (list, otherIds) =>
  list
    .map((item, i) => ({ id: item.id, numero: i + 1, titulo: item.titulo, modo: item.modo }))
    .filter((item) => !otherIds.has(item.id));

/**
 * Compara duas cópias do mesmo Caderno por campo.
 * @param {object} a a cópia A (a que já estava aberta, com as edições pendentes)
 * @param {object} b a cópia B
 * @returns {{base: string, notebook: {field: string, a: *, b: *}[],
 *   lessons: {id: string, numeroA: number, numeroB: number, a: object, b: object,
 *   groups: string[], textDiffers: boolean}[],
 *   notes: {id: string, numeroA: number, numeroB: number, a: object, b: object}[],
 *   onlyA: {lessons: object[], notes: object[]}, onlyB: {lessons: object[], notes: object[]},
 *   identical: number, differs: boolean}}
 */
export function compareNotebooks(a, b) {
  const notebook = NOTEBOOK_FIELDS.filter(
    (field) => stableJson(a[field]) !== stableJson(b[field])
  ).map((field) => ({ field, a: a[field], b: b[field] }));
  const lessonsB = indexById(b.sessoes);
  const lessons = [];
  let identical = 0;
  a.sessoes.forEach((lessonA, i) => {
    const pair = lessonsB.get(lessonA.id);
    if (!pair) return;
    const groups = Object.values(LESSON_GROUPS).filter(
      (group) => !sameGroup(lessonA, pair.item, group)
    );
    if (!groups.length) {
      identical += 1;
      return;
    }
    lessons.push({
      id: lessonA.id,
      numeroA: i + 1,
      numeroB: pair.numero,
      a: lessonA,
      b: pair.item,
      groups,
      textDiffers: groups.includes(LESSON_GROUPS.TEXT),
    });
  });
  const notesA = notebookNotes(a);
  const notesB = indexById(notebookNotes(b));
  const notes = notesA.flatMap((noteA, i) => {
    const pair = notesB.get(noteA.id);
    return pair && stableJson(noteA) !== stableJson(pair.item)
      ? [{ id: noteA.id, numeroA: i + 1, numeroB: pair.numero, a: noteA, b: pair.item }]
      : [];
  });
  const idsA = {
    lessons: new Set(a.sessoes.map((l) => l.id)),
    notes: new Set(notesA.map((n) => n.id)),
  };
  const idsB = { lessons: new Set(lessonsB.keys()), notes: new Set(notesB.keys()) };
  const onlyA = { lessons: onlyIn(a.sessoes, idsB.lessons), notes: onlyIn(notesA, idsB.notes) };
  const onlyB = {
    lessons: onlyIn(b.sessoes, idsA.lessons),
    notes: onlyIn(notebookNotes(b), idsA.notes),
  };
  const differs =
    notebook.length > 0 ||
    lessons.length > 0 ||
    notes.length > 0 ||
    [onlyA, onlyB].some((only) => only.lessons.length > 0 || only.notes.length > 0);
  return { base: baseSide(a, b), notebook, lessons, notes, onlyA, onlyB, identical, differs };
}

/** Chave da escolha de incluir o que só existe numa cópia. */
export const onlyKey = (side, kind, id) => `${side}:${kind}:${id}`;

/**
 * Escolhas iniciais: cada diferença com a base e tudo o que só existe numa cópia incluído.
 * @param {ReturnType<typeof compareNotebooks>} comparison
 * @returns {{notebook: object, lessons: object, notes: object, include: object}}
 */
export function defaultChoices(comparison) {
  const { base } = comparison;
  const include = {};
  for (const [side, only] of [
    [SIDES.A, comparison.onlyA],
    [SIDES.B, comparison.onlyB],
  ]) {
    for (const lesson of only.lessons) include[onlyKey(side, 'licao', lesson.id)] = true;
    for (const note of only.notes) include[onlyKey(side, 'nota', note.id)] = true;
  }
  return {
    notebook: Object.fromEntries(comparison.notebook.map(({ field }) => [field, base])),
    lessons: Object.fromEntries(
      comparison.lessons.map(({ id, groups }) => [
        id,
        { both: false, groups: Object.fromEntries(groups.map((group) => [group, base])) },
      ])
    ),
    notes: Object.fromEntries(comparison.notes.map(({ id }) => [id, base])),
    include,
  };
}

/**
 * Lado que vale para um grupo do conteúdo: o escolhido, ou o do texto quando os itens das duas
 * cópias são diferentes e o grupo acompanha o texto (revisão e traduções).
 * @param {{textDiffers: boolean}} lesson entrada de `compareNotebooks().lessons`
 * @param {{groups: object}} choice escolha do conteúdo
 * @param {string} group
 */
export function effectiveSide(lesson, choice, group) {
  if (lesson.textDiffers && FOLLOW_TEXT.has(group)) return choice.groups[LESSON_GROUPS.TEXT];
  return choice.groups[group];
}

/** O grupo acompanha o texto escolhido (a tela explica e não deixa escolher à parte). */
export const followsText = (lesson, group) => lesson.textDiffers && FOLLOW_TEXT.has(group);

/** Conteúdo montado com cada grupo do lado escolhido, com o id e a ordem dos campos de A. */
function composeLesson(lesson, choice) {
  const sides = { [SIDES.A]: lesson.a, [SIDES.B]: lesson.b };
  const sideOf = (group) =>
    lesson.groups.includes(group) ? effectiveSide(lesson, choice, group) : SIDES.A;
  const top = { id: lesson.id };
  const content = {};
  for (const group of Object.values(LESSON_GROUPS)) {
    const part = groupPart(sides[sideOf(group)], group);
    Object.assign(top, part.top);
    Object.assign(content, part.content);
  }
  return { ...top, conteudo: content };
}

/** Um id que não está em uso nas duas cópias nem no resultado. */
function freshId(used, newId) {
  let id = newId();
  while (used.has(id)) id = newId();
  used.add(id);
  return id;
}

/**
 * Junta duas listas pareadas pelo id: a ordem da base, com o que só existe na outra cópia logo
 * depois do item que vinha antes dele nela (sem nenhum antes, no começo).
 * @param {object[]} baseList
 * @param {object[]} otherList
 * @param {(item: object) => object[]} fromBase os itens do resultado para um item da base
 * @param {(item: object) => boolean} includeOther incluir um item que só existe na outra cópia
 */
function joinLists(baseList, otherList, fromBase, includeOther) {
  const baseIds = new Set(baseList.map((item) => item.id));
  const result = baseList.flatMap(fromBase);
  otherList.forEach((item, i) => {
    if (baseIds.has(item.id) || !includeOther(item)) return;
    let position = 0;
    for (let k = i - 1; k >= 0; k -= 1) {
      const found = result.findIndex((entry) => entry.id === otherList[k].id);
      if (found >= 0) {
        position = found + 1;
        break;
      }
    }
    result.splice(position, 0, item);
  });
  return result;
}

/** Dias de estudo das duas cópias, em ordem e sem repetir. */
const joinStudyDays = (a, b) => [...new Set([...a.diasEstudo, ...b.diasEstudo])].sort();

/** A data mais recente (ou `null`). */
const latest = (x, y) => (x && y ? (x > y ? x : y) : x || y);

/**
 * Monta o Caderno combinado com as escolhas e o resumo para a tela, sem alterar as cópias.
 * @param {object} a cópia A
 * @param {object} b cópia B
 * @param {ReturnType<typeof defaultChoices>} choices
 * @param {{comparison?: object, newId?: () => string}} [options] `newId`: gerador dos ids de
 *   "Manter os dois" (injetável nos testes)
 * @returns {{caderno: object|null, error: Error|null, summary: object}} `caderno` validado
 *   (`validateNotebook`), com a versão e a data da base; com erro, `null` e o erro
 */
export function mergeNotebooks(
  a,
  b,
  choices,
  { comparison = compareNotebooks(a, b), newId = generateId } = {}
) {
  const sides = { [SIDES.A]: a, [SIDES.B]: b };
  const base = comparison.base;
  const other = otherSide(base);
  const used = new Set(
    [a, b].flatMap((notebook) =>
      [...notebook.sessoes, ...notebookNotes(notebook)].map((item) => item.id)
    )
  );
  const counts = { fromA: 0, fromB: 0, both: 0 };
  const lessonPairs = new Map(comparison.lessons.map((lesson) => [lesson.id, lesson]));
  const lessonIds = new Map();
  const otherLessons = new Map(sides[other].sessoes.map((lesson) => [lesson.id, lesson]));
  for (const lesson of comparison.lessons) {
    const choice = choices.lessons[lesson.id];
    if (choice.both) {
      counts.both += 1;
      continue;
    }
    for (const group of lesson.groups) {
      if (effectiveSide(lesson, choice, group) === SIDES.A) counts.fromA += 1;
      else counts.fromB += 1;
    }
  }
  // De que cópia veio cada nota (e a Nota de cada conteúdo), para refazer os links e avisar os
  // quebrados.
  const fromSide = new Map();
  const from = (item, side) => {
    fromSide.set(item, side);
    return item;
  };
  const lessonFromBase = (item) => {
    if (!otherLessons.has(item.id)) {
      return choices.include[onlyKey(base, 'licao', item.id)] === false ? [] : [from(item, base)];
    }
    const pair = lessonPairs.get(item.id);
    if (!pair) return [from(item, base)];
    const choice = choices.lessons[item.id];
    if (!choice.both) {
      const side = pair.groups.includes(LESSON_GROUPS.NOTE)
        ? effectiveSide(pair, choice, LESSON_GROUPS.NOTE)
        : base;
      return [from(composeLesson(pair, choice), side)];
    }
    const copyId = freshId(used, newId);
    lessonIds.set(item.id, copyId);
    return [from(pair.a, SIDES.A), from({ ...pair.b, id: copyId }, SIDES.B)];
  };
  const joinedLessons = joinLists(
    sides[base].sessoes,
    sides[other].sessoes,
    lessonFromBase,
    (item) => {
      const included = choices.include[onlyKey(other, 'licao', item.id)] !== false;
      if (included) from(item, other);
      return included;
    }
  );

  const notePairs = new Map(comparison.notes.map((note) => [note.id, note]));
  const noteIds = new Map();
  const otherNotes = new Map(notebookNotes(sides[other]).map((note) => [note.id, note]));
  const noteFromBase = (item) => {
    if (!otherNotes.has(item.id)) {
      return choices.include[onlyKey(base, 'nota', item.id)] === false ? [] : [from(item, base)];
    }
    const pair = notePairs.get(item.id);
    if (!pair) return [from(item, base)];
    const side = choices.notes[item.id];
    if (side === SIDES.BOTH) {
      counts.both += 1;
      const copy = { ...pair.b, id: freshId(used, newId) };
      noteIds.set(item.id, copy.id);
      return [from(pair.a, SIDES.A), from(copy, SIDES.B)];
    }
    counts[side === SIDES.A ? 'fromA' : 'fromB'] += 1;
    return [from(pair[side], side)];
  };
  const joinedNotes = joinLists(
    notebookNotes(sides[base]),
    notebookNotes(sides[other]),
    noteFromBase,
    (item) => {
      const included = choices.include[onlyKey(other, 'nota', item.id)] !== false;
      if (included) from(item, other);
      return included;
    }
  );
  const remap = { licao: lessonIds, nota: noteIds };
  const withNewIds = (field) => (item) => {
    if (fromSide.get(item) !== SIDES.B || !item[field]) return item;
    const markdown = remapLinks(item[field], remap);
    return markdown === item[field] ? item : { ...item, [field]: markdown };
  };
  const notes = joinedNotes.map(withNewIds('markdown'));
  const sessions = joinedLessons.map(withNewIds('notaConteudo'));

  const merged = { ...sides[base] };
  for (const { field } of comparison.notebook) {
    const value = sides[choices.notebook[field]][field];
    if (value === undefined) delete merged[field];
    else merged[field] = value;
  }
  merged.dataCriacao = a.dataCriacao < b.dataCriacao ? a.dataCriacao : b.dataCriacao;
  merged.ultimaRevisao = latest(a.ultimaRevisao, b.ultimaRevisao);
  merged.diasEstudo = joinStudyDays(a, b);
  merged.sessoes = sessions;
  if (notes.length || 'notas' in a || 'notas' in b) merged.notas = notes;
  else delete merged.notas;

  // Links que passam a não apontar para nada (o destino ficou de fora). Um link já quebrado
  // na cópia de onde a nota veio não entra; o remapeado para um id novo resolve no resultado.
  const brokenIn = (joined, field) => (item, i) => {
    const source = sides[fromSide.get(joined[i])];
    return noteLinks(item[field] ?? '')
      .filter(
        (link) =>
          resolveLink(merged, link).estado === LINK_STATES.BROKEN &&
          resolveLink(source, link).estado !== LINK_STATES.BROKEN
      )
      .map((link) => ({ nota: item.titulo, texto: link.texto }));
  };
  const brokenLinks = [
    ...sessions.flatMap(brokenIn(joinedLessons, 'notaConteudo')),
    ...notes.flatMap(brokenIn(joinedNotes, 'markdown')),
  ];
  let caderno = null;
  let error = null;
  try {
    caderno = validateNotebook(merged);
  } catch (failure) {
    error = failure;
  }
  const onlyIncluded = (side, only) =>
    only.lessons.filter((l) => choices.include[onlyKey(side, 'licao', l.id)] !== false).length;
  return {
    caderno,
    error,
    summary: {
      lessons: sessions.length,
      identical: comparison.identical,
      withChoices: comparison.lessons.length,
      onlyA: onlyIncluded(SIDES.A, comparison.onlyA),
      onlyB: onlyIncluded(SIDES.B, comparison.onlyB),
      ...counts,
      fromA:
        counts.fromA +
        comparison.notebook.filter(({ field }) => choices.notebook[field] === SIDES.A).length,
      fromB:
        counts.fromB +
        comparison.notebook.filter(({ field }) => choices.notebook[field] === SIDES.B).length,
      notes: notes.length,
      studyDays: merged.diasEstudo.length,
      version: sides[base].versaoConteudo + 1,
      brokenLinks,
    },
  };
}
