/**
 * Cópias do mesmo Caderno (Estabilização 09, Decisão 88): comparar por campo e montar o
 * Caderno combinado com as escolhas, nas duas ordens, sem alterar as cópias.
 */
import { describe, expect, test } from 'vitest';
import { fullNotebook } from './helpers/notebook-recovery.js';
import { validateNotebook } from '../js/study/notebook.js';
import {
  LESSON_GROUPS,
  SIDES,
  baseSide,
  compareNotebooks,
  defaultChoices,
  effectiveSide,
  followsText,
  mergeNotebooks,
  onlyKey,
  sameNotebookData,
  stableJson,
} from '../js/study/notebook-conflicts.js';
import { noteLinks, remapLinks } from '../js/study/internal-links.js';

const clone = (value) => structuredClone(value);

/** Caderno com ids fixos (l1 a l5) e duas notas com links para os conteúdos. */
function baseNotebook() {
  const c = clone(fullNotebook());
  c.sessoes.forEach((lesson, i) => {
    lesson.id = `l${i + 1}`;
  });
  c.notas = [
    {
      id: 'n1',
      titulo: 'Diário',
      markdown: 'Ver [a estação](#licao:l1 "Conteúdo 1 · Na estação") e [a viagem](#licao:l5).',
      dataCriacao: '2026-12-01',
      dataEdicao: '2026-12-01',
      edicoes: 0,
    },
    {
      id: 'n2',
      titulo: 'Planos',
      markdown: 'Ir para [o diário](#nota:n1 "Nota 1 · Diário").',
      dataCriacao: '2026-12-02',
      dataEdicao: '2026-12-02',
      edicoes: 0,
    },
  ];
  return validateNotebook(c);
}

const lesson = (notebook, id) => notebook.sessoes.find((l) => l.id === id);
let counter = 0;
const newId = () => `novo-${++counter}`;
const merge = (a, b, choices, comparison = compareNotebooks(a, b)) =>
  mergeNotebooks(a, b, choices ?? defaultChoices(comparison), { comparison, newId });

describe('stableJson e sameNotebookData', () => {
  test('a ordem das chaves não conta, e os campos indefinidos ficam de fora', () => {
    expect(stableJson({ b: 1, a: [1, { d: 2, c: undefined }] })).toBe('{"a":[1,{"d":2}],"b":1}');
    expect(sameNotebookData({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    expect(sameNotebookData({ a: 1 }, { a: 2 })).toBe(false);
  });
});

describe('noteLinks e remapLinks', () => {
  test('lista os links e troca só o id, com ou sem título', () => {
    const markdown = 'A [x](#licao:l1 "Conteúdo 1 · X"), \\[y](#licao:l1) e [z](#nota:n1).';
    expect(noteLinks(markdown)).toEqual([
      { texto: 'x', destino: 'licao', id: 'l1', titulo: 'Conteúdo 1 · X' },
      { texto: 'z', destino: 'nota', id: 'n1', titulo: '' },
    ]);
    const ids = { licao: new Map([['l1', 'l9']]), nota: new Map([['n1', 'n9']]) };
    expect(remapLinks(markdown, ids)).toBe(
      'A [x](#licao:l9 "Conteúdo 1 · X"), \\[y](#licao:l1) e [z](#nota:n9).'
    );
    expect(remapLinks(markdown, { licao: new Map(), nota: new Map() })).toBe(markdown);
  });
});

describe('compareNotebooks', () => {
  test('cópias idênticas não têm diferença', () => {
    const a = baseNotebook();
    const comparison = compareNotebooks(a, clone(a));
    expect(comparison.differs).toBe(false);
    expect(comparison.identical).toBe(5);
    expect(comparison.base).toBe(SIDES.A);
  });

  test('a base é a maior versão; no empate, A', () => {
    const a = baseNotebook();
    expect(baseSide(a, { ...a, versaoConteudo: a.versaoConteudo + 1 })).toBe(SIDES.B);
    expect(baseSide({ ...a, versaoConteudo: 9 }, a)).toBe(SIDES.A);
    expect(baseSide(a, a)).toBe(SIDES.A);
  });

  test('separa as diferenças por grupo de campos e o que só existe numa cópia', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.titulo = 'Inglês (viagem)';
    delete b.criador;
    const l1 = lesson(b, 'l1');
    l1.titulo = 'Na estação de trem';
    l1.conteudo.titulo = 'Na estação de trem';
    l1.etiquetas = ['viagem'];
    l1.campos = { nivel: 'A1' };
    l1.dataRevisao = '2026-12-20';
    l1.tipo = 'palavras';
    l1.extra = 'futuro';
    const l2 = lesson(b, 'l2');
    l2.conteudo.itens = [...l2.conteudo.itens, 'Good night.'];
    l2.conteudo.progresso = [...l2.conteudo.progresso, null];
    l2.conteudo.significados = [...l2.conteudo.significados, ''];
    l2.conteudo.notas = [...l2.conteudo.notas, ''];
    lesson(b, 'l3').conteudo.traducao = 'Outra tradução.';
    b.sessoes = b.sessoes.filter((l) => l.id !== 'l4');
    b.sessoes.push({ ...clone(lesson(a, 'l5')), id: 'l6', titulo: 'Só em B' });
    b.notas[1].markdown = 'Mudou.';
    b.notas.push({ ...b.notas[0], id: 'n3', titulo: 'Só em B' });

    const comparison = compareNotebooks(a, b);
    expect(comparison.differs).toBe(true);
    expect(comparison.notebook).toEqual([
      { field: 'titulo', a: a.titulo, b: 'Inglês (viagem)' },
      { field: 'criador', a: 'Ana', b: undefined },
    ]);
    const [first, second, third] = comparison.lessons;
    expect(first).toMatchObject({ id: 'l1', numeroA: 1, numeroB: 1, textDiffers: false });
    expect(first.groups).toEqual([
      LESSON_GROUPS.TITLE,
      LESSON_GROUPS.METADATA,
      LESSON_GROUPS.TAGS,
      LESSON_GROUPS.FIELDS,
      LESSON_GROUPS.REVIEW,
      LESSON_GROUPS.OTHER,
    ]);
    expect(second).toMatchObject({ id: 'l2', textDiffers: true });
    expect(second.groups).toEqual([LESSON_GROUPS.TEXT, LESSON_GROUPS.REVIEW]);
    expect(third.groups).toEqual([LESSON_GROUPS.TRANSLATION]);
    expect(comparison.identical).toBe(1);
    expect(comparison.notes.map((n) => n.id)).toEqual(['n2']);
    expect(comparison.onlyA).toEqual({
      lessons: [{ id: 'l4', numero: 4, titulo: lesson(a, 'l4').titulo, modo: 'texto' }],
      notes: [],
    });
    expect(comparison.onlyB.lessons.map((l) => l.id)).toEqual(['l6']);
    expect(comparison.onlyB.notes).toEqual([
      { id: 'n3', numero: 3, titulo: 'Só em B', modo: undefined },
    ]);
  });

  test('um Caderno sem notas compara com outro com notas', () => {
    const a = baseNotebook();
    const b = clone(a);
    delete b.notas;
    const comparison = compareNotebooks(b, a);
    expect(comparison.onlyB.notes.map((n) => n.id)).toEqual(['n1', 'n2']);
    expect(comparison.notes).toEqual([]);
  });
});

describe('defaultChoices, effectiveSide e followsText', () => {
  test('tudo começa com a base e o exclusivo incluído; revisão acompanha o texto diferente', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.versaoConteudo += 1;
    b.titulo = 'Outro';
    const l2 = lesson(b, 'l2');
    l2.conteudo.itens = ['Hi.', 'Bye.'];
    l2.dataRevisao = '2026-12-30';
    b.notas[0].titulo = 'Diário 2';
    b.sessoes.push({ ...clone(lesson(a, 'l5')), id: 'l6' });
    b.notas.push({ ...b.notas[0], id: 'n3' });
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    expect(comparison.base).toBe(SIDES.B);
    expect(choices.notebook).toEqual({ titulo: SIDES.B });
    expect(choices.lessons.l2).toEqual({
      both: false,
      groups: { [LESSON_GROUPS.TEXT]: SIDES.B, [LESSON_GROUPS.REVIEW]: SIDES.B },
    });
    expect(choices.notes).toEqual({ n1: SIDES.B });
    expect(choices.include).toEqual({
      [onlyKey(SIDES.B, 'licao', 'l6')]: true,
      [onlyKey(SIDES.B, 'nota', 'n3')]: true,
    });
    const [entry] = comparison.lessons;
    const choice = { both: false, groups: { texto: SIDES.A, revisao: SIDES.B } };
    expect(followsText(entry, LESSON_GROUPS.REVIEW)).toBe(true);
    expect(followsText(entry, LESSON_GROUPS.TITLE)).toBe(false);
    expect(effectiveSide(entry, choice, LESSON_GROUPS.REVIEW)).toBe(SIDES.A);
    expect(effectiveSide({ ...entry, textDiffers: false }, choice, LESSON_GROUPS.REVIEW)).toBe(
      SIDES.B
    );
  });
});

describe('mergeNotebooks', () => {
  test('cópias idênticas: o resultado é a cópia, sem perder nada', () => {
    const a = baseNotebook();
    const { caderno, error, summary } = merge(a, clone(a));
    expect(error).toBeNull();
    expect(caderno).toEqual(a);
    expect(summary).toMatchObject({ lessons: 5, identical: 5, withChoices: 0, notes: 2 });
    expect(summary.version).toBe(a.versaoConteudo + 1);
  });

  test('sem mexer nas escolhas, nada se perde e os dias de estudo se juntam', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.diasEstudo = ['2026-11-20', ...b.diasEstudo, '2026-12-09'];
    b.dataCriacao = '2026-11-20';
    b.ultimaRevisao = '2026-12-09';
    lesson(b, 'l1').titulo = 'Mudou';
    b.sessoes = b.sessoes.filter((l) => l.id !== 'l3');
    b.sessoes.splice(1, 0, { ...clone(lesson(a, 'l5')), id: 'l7', titulo: 'Novo de B' });
    const { caderno, summary } = merge(a, b);
    expect(caderno.sessoes.map((l) => l.id)).toEqual(['l1', 'l7', 'l2', 'l3', 'l4', 'l5']);
    expect(lesson(caderno, 'l1').titulo).toBe(lesson(a, 'l1').titulo);
    expect(caderno.diasEstudo).toEqual([...new Set([...b.diasEstudo, ...a.diasEstudo])].sort());
    expect(caderno.dataCriacao).toBe('2026-11-20');
    expect(caderno.ultimaRevisao).toBe('2026-12-09');
    expect(summary).toMatchObject({ onlyA: 1, onlyB: 1, fromA: 1, fromB: 0, lessons: 6 });
    // As cópias não mudam.
    expect(a.sessoes).toHaveLength(5);
    expect(b.sessoes).toHaveLength(5);
  });

  test('a ordem inversa com as mesmas escolhas dá o mesmo Caderno', () => {
    const a = baseNotebook();
    const b = clone(a);
    lesson(b, 'l1').titulo = 'Título de B';
    b.sessoes.push({ ...clone(lesson(a, 'l5')), id: 'l8' });
    const ab = compareNotebooks(a, b);
    const choicesAB = defaultChoices(ab);
    choicesAB.lessons.l1.groups.titulo = SIDES.B;
    const ba = compareNotebooks(b, a);
    const choicesBA = defaultChoices(ba);
    choicesBA.lessons.l1.groups.titulo = SIDES.A;
    expect(merge(b, a, choicesBA, ba).caderno).toEqual(merge(a, b, choicesAB, ab).caderno);
  });

  test('escolhas mistas por campo; a revisão acompanha o texto escolhido', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.titulo = 'Título de B';
    delete b.criador;
    const l1 = lesson(b, 'l1');
    l1.etiquetas = ['b'];
    l1.dataRevisao = '2026-12-31';
    l1.conteudo.itens = ['ticket', 'train', 'platform'];
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.notebook.titulo = SIDES.B;
    choices.notebook.criador = SIDES.B;
    choices.lessons.l1.groups.etiquetas = SIDES.B;
    choices.lessons.l1.groups.revisao = SIDES.B; // ignorada: o texto é de A
    const { caderno, summary } = merge(a, b, choices, comparison);
    expect(caderno.titulo).toBe('Título de B');
    expect(caderno.criador).toBeUndefined();
    const result = lesson(caderno, 'l1');
    expect(result.etiquetas).toEqual(['b']);
    expect(result.conteudo.itens).toEqual(lesson(a, 'l1').conteudo.itens);
    expect(result.dataRevisao).toBe(lesson(a, 'l1').dataRevisao);
    expect(summary.fromB).toBe(3);
    expect(summary.fromA).toBe(2);

    choices.lessons.l1.groups.texto = SIDES.B;
    const withB = lesson(merge(a, b, choices, comparison).caderno, 'l1');
    expect(withB.conteudo.itens).toEqual(['ticket', 'train', 'platform']);
    expect(withB.dataRevisao).toBe('2026-12-31');
  });

  test('"Manter os dois" dá ids novos à cópia de B e refaz os links das notas de B', () => {
    const a = baseNotebook();
    const b = clone(a);
    lesson(b, 'l1').titulo = 'Estação (B)';
    b.notas[0].titulo = 'Diário (B)';
    b.notas.push({
      id: 'n3',
      titulo: 'Notas de B',
      markdown: 'Ver [a estação](#licao:l1 "Conteúdo 1 · Estação (B)") e [o diário](#nota:n1).',
      dataCriacao: '2026-12-03',
      dataEdicao: '2026-12-03',
      edicoes: 0,
    });
    // O primeiro id gerado já existe: o seguinte é usado.
    const ids = ['l2', 'copia-l1', 'copia-n1'];
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.lessons.l1.both = true;
    choices.notes.n1 = SIDES.BOTH;
    const { caderno, summary, error } = mergeNotebooks(a, b, choices, {
      comparison,
      newId: () => ids.shift(),
    });
    expect(error).toBeNull();
    expect(caderno.sessoes.map((l) => l.id)).toEqual(['l1', 'copia-l1', 'l2', 'l3', 'l4', 'l5']);
    expect(lesson(caderno, 'l1').titulo).toBe(lesson(a, 'l1').titulo);
    expect(lesson(caderno, 'copia-l1').titulo).toBe('Estação (B)');
    expect(caderno.notas.map((n) => n.id)).toEqual(['n1', 'copia-n1', 'n2', 'n3']);
    expect(caderno.notas[1].markdown).toBe(
      b.notas[0].markdown.replace('#licao:l1', '#licao:copia-l1')
    );
    expect(caderno.notas[3].markdown).toBe(
      'Ver [a estação](#licao:copia-l1 "Conteúdo 1 · Estação (B)") e [o diário](#nota:copia-n1).'
    );
    // As notas de A continuam apontando para os ids de A.
    expect(caderno.notas[0].markdown).toBe(a.notas[0].markdown);
    expect(summary.both).toBe(2);
    expect(summary.brokenLinks).toEqual([]);
  });

  test('escolher a nota de A ou de B', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.notas[1].markdown = 'De B.';
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    expect(merge(a, b, choices, comparison).caderno.notas[1].markdown).toBe(a.notas[1].markdown);
    choices.notes.n2 = SIDES.B;
    const { caderno, summary } = merge(a, b, choices, comparison);
    expect(caderno.notas[1].markdown).toBe('De B.');
    expect(summary.fromB).toBe(1);
  });

  test('deixar de fora o que só existe numa cópia avisa os links que vão quebrar', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.sessoes = b.sessoes.filter((l) => l.id !== 'l1');
    b.notas.push({ ...b.notas[1], id: 'n4', titulo: 'Só em B' });
    a.notas.push({ ...a.notas[1], id: 'n5', titulo: 'Só em A' });
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.include[onlyKey(SIDES.A, 'licao', 'l1')] = false;
    choices.include[onlyKey(SIDES.A, 'nota', 'n5')] = false;
    choices.include[onlyKey(SIDES.B, 'nota', 'n4')] = false;
    const { caderno, summary } = merge(a, b, choices, comparison);
    expect(caderno.sessoes.map((l) => l.id)).toEqual(['l2', 'l3', 'l4', 'l5']);
    expect(caderno.notas.map((n) => n.id)).toEqual(['n1', 'n2']);
    expect(summary.onlyA).toBe(0);
    expect(summary.brokenLinks).toEqual([{ nota: 'Diário', texto: 'a estação' }]);
  });

  test('um link já quebrado na cópia de origem não entra no aviso', () => {
    const a = baseNotebook();
    a.notas[1].markdown = 'Para [nada](#licao:sumiu).';
    const b = clone(a);
    lesson(b, 'l2').titulo = 'Outro';
    expect(merge(a, b).summary.brokenLinks).toEqual([]);
  });

  test('o exclusivo da outra cópia sem nada antes dele entra no começo', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.sessoes.unshift({ ...clone(lesson(a, 'l5')), id: 'l0' });
    delete b.notas;
    const { caderno } = merge(a, b);
    expect(caderno.sessoes[0].id).toBe('l0');
    expect(caderno.notas).toHaveLength(2);
  });

  test('sem notas nas duas cópias, o resultado também não tem o campo', () => {
    const a = baseNotebook();
    delete a.notas;
    const b = clone(a);
    lesson(b, 'l2').titulo = 'Outro';
    expect('notas' in merge(a, b).caderno).toBe(false);
  });

  test('um campo do Caderno que só existe em B passa a existir', () => {
    const a = baseNotebook();
    const b = clone(a);
    b.revisao = { modo: 'nenhum' };
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.notebook.revisao = SIDES.B;
    expect(merge(a, b, choices, comparison).caderno.revisao).toEqual({ modo: 'nenhum' });
  });

  test('a última revisão de uma só cópia é a do resultado', () => {
    const a = { ...baseNotebook(), ultimaRevisao: null };
    const b = { ...clone(a), ultimaRevisao: '2026-12-04' };
    expect(merge(a, b).caderno.ultimaRevisao).toBe('2026-12-04');
    expect(merge(b, a).caderno.ultimaRevisao).toBe('2026-12-04');
    expect(merge(a, clone(a)).caderno.ultimaRevisao).toBeNull();
    const older = { ...a, ultimaRevisao: '2026-12-01' };
    expect(merge(older, b).caderno.ultimaRevisao).toBe('2026-12-04');
  });

  test('o resultado inválido volta com o erro, sem Caderno', () => {
    const a = baseNotebook();
    const b = clone(a);
    lesson(b, 'l2').tipo = 'letra';
    lesson(b, 'l2').conteudo.itens = ['x'];
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.lessons.l2.groups.metadados = SIDES.B;
    // O tipo "letra" não combina com o modo frases do texto de A.
    const { caderno, error } = merge(a, b, choices, comparison);
    expect(caderno).toBeNull();
    expect(error.name).toBe('NotebookError');
  });

  test('com B mais nova, a base é B: a ordem de B e o exclusivo de A depois do anterior incluído', () => {
    const a = baseNotebook();
    a.dataCriacao = '2026-11-01';
    a.ultimaRevisao = '2026-12-08';
    const b = clone(a);
    b.versaoConteudo += 2;
    b.dataCriacao = '2026-11-15';
    b.ultimaRevisao = '2026-12-02';
    b.sessoes.reverse();
    b.sessoes = b.sessoes.filter((l) => l.id !== 'l2' && l.id !== 'l3');
    // Em A, l3 vem depois de l2, e l2 fica de fora: l3 entra depois de l1 (o anterior incluído).
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.include[onlyKey(SIDES.A, 'licao', 'l2')] = false;
    const { caderno, summary } = merge(a, b, choices, comparison);
    expect(caderno.sessoes.map((l) => l.id)).toEqual(['l5', 'l4', 'l1', 'l3']);
    expect(caderno.versaoConteudo).toBe(b.versaoConteudo);
    expect(caderno.dataCriacao).toBe('2026-11-01');
    expect(caderno.ultimaRevisao).toBe('2026-12-08');
    expect(summary.version).toBe(b.versaoConteudo + 1);
    expect(summary.onlyA).toBe(1);
  });

  test('o gerador padrão de ids funciona sem injeção', () => {
    const a = baseNotebook();
    const b = clone(a);
    lesson(b, 'l1').titulo = 'B';
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.lessons.l1.both = true;
    const { caderno } = mergeNotebooks(a, b, choices);
    expect(new Set(caderno.sessoes.map((l) => l.id)).size).toBe(6);
  });
});

describe('a Nota de cada conteúdo (Prompt 3, parte 2b)', () => {
  const withNotes = () => {
    const a = baseNotebook();
    lesson(a, 'l1').notaConteudo = 'De A.';
    const b = clone(a);
    lesson(b, 'l1').notaConteudo = 'De B: [a viagem](#licao:l5).';
    return { a, b };
  };

  test('é um grupo próprio, com a escolha de A ou de B', () => {
    const { a, b } = withNotes();
    const comparison = compareNotebooks(a, b);
    expect(comparison.lessons[0].groups).toEqual([LESSON_GROUPS.NOTE]);
    const choices = defaultChoices(comparison);
    expect(lesson(merge(a, b, choices, comparison).caderno, 'l1').notaConteudo).toBe('De A.');
    choices.lessons.l1.groups[LESSON_GROUPS.NOTE] = SIDES.B;
    expect(lesson(merge(a, b, choices, comparison).caderno, 'l1').notaConteudo).toBe(
      'De B: [a viagem](#licao:l5).'
    );
  });

  test('ao manter os dois, os links da Nota que veio de B seguem para os ids novos', () => {
    const { a, b } = withNotes();
    lesson(b, 'l5').titulo = 'Viagem (B)';
    b.sessoes.push({ ...clone(lesson(b, 'l1')), id: 'l9' });
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.lessons.l5.both = true;
    choices.lessons.l1.groups[LESSON_GROUPS.NOTE] = SIDES.B;
    const { caderno } = mergeNotebooks(a, b, choices, { comparison, newId: () => 'copia-l5' });
    expect(lesson(caderno, 'l1').notaConteudo).toBe('De B: [a viagem](#licao:copia-l5).');
    expect(lesson(caderno, 'l9').notaConteudo).toBe('De B: [a viagem](#licao:copia-l5).');
    choices.lessons.l1.both = true;
    const ids = ['copia-l1', 'copia-l5'];
    const both = mergeNotebooks(a, b, choices, { comparison, newId: () => ids.shift() }).caderno;
    expect(lesson(both, 'l1').notaConteudo).toBe('De A.');
    expect(lesson(both, 'copia-l1').notaConteudo).toBe('De B: [a viagem](#licao:copia-l5).');
  });

  test('o aviso de link quebrado inclui a Nota, com o título do conteúdo', () => {
    const { a, b } = withNotes();
    b.sessoes.push({ ...clone(lesson(b, 'l5')), id: 'l8' });
    lesson(b, 'l1').notaConteudo = 'Ver [a nova](#licao:l8) e [nada](#licao:sumiu).';
    const comparison = compareNotebooks(a, b);
    const choices = defaultChoices(comparison);
    choices.lessons.l1.groups[LESSON_GROUPS.NOTE] = SIDES.B;
    choices.include[onlyKey(SIDES.B, 'licao', 'l8')] = false;
    expect(merge(a, b, choices, comparison).summary.brokenLinks).toEqual([
      { nota: lesson(a, 'l1').titulo, texto: 'a nova' },
    ]);
  });
});
