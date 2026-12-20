/**
 * Cópias do mesmo Caderno nos Cadernos abertos (Estabilização 09, F06): duas cópias diferentes
 * da mesma versão entram em conflito nas duas ordens, sem trocar a cópia mostrada; cópias
 * idênticas só entram na lista; a pessoa continua com uma cópia ou aplica a combinação, e a
 * versão nova sai uma vez por download, a partir da base.
 */
import { describe, expect, test } from 'vitest';
import { fullNotebook } from './helpers/notebook-recovery.js';
import { validateNotebook } from '../js/study/notebook.js';
import {
  SIDES,
  compareNotebooks,
  defaultChoices,
  mergeNotebooks,
} from '../js/study/notebook-conflicts.js';
import {
  applyCombinedCopies,
  comparableFiles,
  compareVersions,
  copiesToCompare,
  downloadVersion,
  emptyOpenNotebooksState,
  keepConflictSide,
  markDownloaded,
  registerOpenNotebook,
  showsEditedBadge,
} from '../js/study/open-notebooks.js';

const today = new Date(2026, 11, 12, 10, 0);
const base = validateNotebook({ ...structuredClone(fullNotebook()), id: 'c1' });
const withTitle = (titulo, extra = {}) => ({ ...structuredClone(base), titulo, ...extra });
const file = (caderno, fileName, arquivo = 'json') => ({
  formato: 'caderno',
  id: caderno.id,
  caderno,
  fileName,
  arquivo,
  identificacao: null,
});
const light = (fileName, versaoConteudo, arquivo = 'leve') => ({
  formato: 'caderno',
  id: 'c1',
  caderno: null,
  fileName,
  arquivo,
  identificacao: { id: 'c1', versaoConteudo, data: '2026-12-05' },
});
const register = (...inputs) =>
  inputs.reduce(
    (state, input) => registerOpenNotebook(state, input, { hoje: today }),
    emptyOpenNotebooksState()
  );

const A = file(withTitle('Título A'), 'a.json');
const B = file(withTitle('Título B'), 'b.json');

describe('conflito entre cópias da mesma versão', () => {
  test('nas duas ordens, a cópia já aberta continua e o conflito guarda a outra', () => {
    const ab = register(A, B).notebooks[0];
    const ba = register(B, A).notebooks[0];
    expect(ab.caderno.titulo).toBe('Título A');
    expect(ab.conflict.a).toMatchObject({
      fileName: 'a.json',
      versaoConteudo: base.versaoConteudo,
    });
    expect(ab.conflict.b).toMatchObject({ fileName: 'b.json', caderno: B.caderno });
    expect(ba.caderno.titulo).toBe('Título B');
    expect(ba.conflict.b.caderno).toBe(A.caderno);
    expect(ab.arquivos.map((f) => f.fileName)).toEqual(['a.json', 'b.json']);
    // A comparação de versões continua sem diferença de versão.
    expect(compareVersions(ab)).toBeNull();
  });

  test('cópias idênticas não entram em conflito', () => {
    const entry = register(A, file(structuredClone(A.caderno), 'a (1).json')).notebooks[0];
    expect(entry.conflict).toBeUndefined();
    expect(entry.arquivos).toHaveLength(2);
  });

  test('reabrir o arquivo de A com edições pendentes não é conflito', () => {
    const state = register(A);
    const pending = {
      ...state.notebooks[0],
      caderno: { ...A.caderno, ultimaRevisao: '2026-12-11' },
      origin: A.caderno,
      pendingDownload: true,
    };
    const entry = registerOpenNotebook({ ...state, notebooks: [pending] }, A).notebooks[0];
    expect(entry.conflict).toBeUndefined();
    expect(entry.caderno.ultimaRevisao).toBe('2026-12-11');
  });

  test('a cópia igual ao Caderno de agora (já com as mudanças) não é conflito', () => {
    const state = register(A);
    const changed = { ...A.caderno, ultimaRevisao: '2026-12-11' };
    const entry = { ...state.notebooks[0], caderno: changed };
    const next = registerOpenNotebook({ ...state, notebooks: [entry] }, file(changed, 'c.json'));
    expect(next.notebooks[0].conflict).toBeUndefined();
  });

  test('com edições pendentes, B entra em conflito com o Caderno de agora', () => {
    const state = register(A);
    const pending = {
      ...state.notebooks[0],
      caderno: { ...A.caderno, ultimaRevisao: '2026-12-11' },
      pendingDownload: true,
    };
    const entry = registerOpenNotebook({ ...state, notebooks: [pending] }, B).notebooks[0];
    expect(entry.conflict.b.fileName).toBe('b.json');
    expect(entry.pendingDownload).toBe(true);
    expect(copiesToCompare(entry).a.caderno.ultimaRevisao).toBe('2026-12-11');
  });

  test('nomes iguais: as duas cópias ficam guardadas', () => {
    const same = file(withTitle('Outra'), 'a.json');
    const entry = register(A, same).notebooks[0];
    expect(entry.conflict.a.caderno).toBe(A.caderno);
    expect(entry.conflict.b.caderno).toBe(same.caderno);
    expect(entry.arquivos).toHaveLength(1);
    const keptA = keepConflictSide(entry, SIDES.A);
    expect(keptA.arquivos).toEqual([
      { fileName: 'a.json', arquivo: 'json', versaoConteudo: base.versaoConteudo },
    ]);
    expect(keptA.copies['a.json']).toBe(A.caderno);
    const keptB = keepConflictSide(entry, SIDES.B);
    expect(keptB.caderno).toBe(same.caderno);
    expect(keptB.arquivos).toHaveLength(1);
  });

  test('com o conflito aberto: arquivo igual ou de outra versão só entra na lista', () => {
    const newer = file(withTitle('Nova', { versaoConteudo: base.versaoConteudo + 1 }), 'n.json');
    const entry = register(A, B, file(structuredClone(B.caderno), 'b2.json'), newer).notebooks[0];
    expect(entry.conflict.b.fileName).toBe('b.json');
    expect(entry.caderno.titulo).toBe('Título A');
    expect(entry.arquivos.map((f) => f.fileName)).toEqual([
      'a.json',
      'b.json',
      'b2.json',
      'n.json',
    ]);
    expect(entry.copies['n.json']).toBe(newer.caderno);
  });

  test('com o conflito aberto, outra cópia diferente passa a ser a B', () => {
    const C = file(withTitle('Título C'), 'c.json');
    const entry = register(A, B, C).notebooks[0];
    expect(entry.conflict.a.fileName).toBe('a.json');
    expect(entry.conflict.b.fileName).toBe('c.json');
  });

  test('leve e quebrado que chegam durante o conflito entram em A', () => {
    const entry = register(A, B, light('c.pdf', base.versaoConteudo), light('q.pdf', 1, 'quebrado'))
      .notebooks[0];
    expect(entry.conflict).toBeDefined();
    expect(entry.arquivos.map((f) => f.fileName)).toContain('q.pdf');
    expect(entry.caderno.copiaQuebradaEm).toBe('2026-12-12');
  });

  test('o leve que aguardava o JSON entra com o conflito', () => {
    const state = register(A, light('q.pdf', 1, 'quebrado'));
    // Um segundo Caderno leve do mesmo id fica aguardando até o próximo JSON.
    const waiting = { ...state, lightOnes: [light('l.pdf', 2)] };
    const entry = registerOpenNotebook(waiting, B, { hoje: today }).notebooks[0];
    expect(entry.arquivos.map((f) => f.fileName)).toEqual(['a.json', 'q.pdf', 'l.pdf', 'b.json']);
    expect(entry.caderno.copiaQuebradaEm).toBe('2026-12-12');
  });

  test('com outro Caderno aberto, só o do mesmo id entra em conflito', () => {
    const other = file({ ...structuredClone(base), id: 'outro' }, 'outro.json');
    const state = register(other, A, B);
    expect(state.notebooks.map((c) => Boolean(c.conflict))).toEqual([false, true]);
  });

  test('um Caderno registrado sem os dados dos arquivos compara com o Caderno de agora', () => {
    const { copies: _copies, ...entry } = register(A).notebooks[0];
    const next = registerOpenNotebook({ notebooks: [entry], lightOnes: [] }, B);
    expect(next.notebooks[0].conflict.a.caderno).toBe(A.caderno);
  });

  test('não altera o estado recebido', () => {
    const initial = register(A);
    const copy = structuredClone(initial);
    registerOpenNotebook(initial, B);
    expect(initial).toEqual(copy);
  });
});

describe('keepConflictSide', () => {
  test('com A, B sai da memória e as edições pendentes continuam', () => {
    const state = register(A);
    const pending = { ...state.notebooks[0], pendingDownload: true, reviewed: new Map() };
    const entry = registerOpenNotebook({ ...state, notebooks: [pending] }, B).notebooks[0];
    const kept = keepConflictSide(entry, SIDES.A);
    expect(kept.conflict).toBeUndefined();
    expect(kept.pendingDownload).toBe(true);
    expect(kept.arquivos.map((f) => f.fileName)).toEqual(['a.json']);
    expect(Object.keys(kept.copies)).toEqual(['a.json']);
  });

  test('com B, o Caderno passa a ser o arquivo B, sem as marcas de A', () => {
    const state = register(A);
    const pending = { ...state.notebooks[0], pendingDownload: true, edited: true };
    const entry = registerOpenNotebook({ ...state, notebooks: [pending] }, B).notebooks[0];
    const kept = keepConflictSide(entry, SIDES.B, { hoje: today });
    expect(kept.caderno).toBe(B.caderno);
    expect(kept.fileName).toBe('b.json');
    expect(kept.pendingDownload).toBeUndefined();
    expect(kept.edited).toBeUndefined();
    expect(kept.arquivos.map((f) => f.fileName)).toEqual(['b.json']);
    expect(Object.keys(kept.copies)).toEqual(['b.json']);
  });

  test('com B e um arquivo quebrado aberto, B ganha o registro da quebra', () => {
    const entry = register(A, light('q.pdf', 1, 'quebrado'), B).notebooks[0];
    const kept = keepConflictSide(entry, SIDES.B);
    expect(kept.caderno.copiaQuebradaEm).toBeDefined();
  });
});

describe('comparação manual entre versões', () => {
  const older = file(withTitle('Antiga', { versaoConteudo: 2 }), 'v2.json');
  const newer = file(withTitle('Nova', { versaoConteudo: 3 }), 'v3.json');

  test('o Caderno mostrado é o mais novo, e o outro arquivo dá para comparar', () => {
    const entry = register(older, newer, light('v3.pdf', 3)).notebooks[0];
    expect(entry.caderno.titulo).toBe('Nova');
    expect(comparableFiles(entry).map((f) => f.fileName)).toEqual(['v2.json']);
    const copies = copiesToCompare(entry, 'v2.json');
    expect(copies.a).toMatchObject({ fileName: 'v3.json', versaoConteudo: 3 });
    expect(copies.b).toMatchObject({ fileName: 'v2.json', versaoConteudo: 2 });
  });

  test('sem cópias guardadas, ou no conflito, nada para comparar', () => {
    expect(comparableFiles({ arquivos: [], caderno: base })).toEqual([]);
    expect(comparableFiles(register(A, B).notebooks[0])).toEqual([]);
  });

  test('combinar: a base é a mais nova, e a versão nova sai uma vez por download', () => {
    const entry = register(older, newer).notebooks[0];
    const copies = copiesToCompare(entry, 'v2.json');
    const comparison = compareNotebooks(copies.a.caderno, copies.b.caderno);
    expect(comparison.base).toBe(SIDES.A);
    const choices = defaultChoices(comparison);
    choices.notebook.titulo = SIDES.B;
    const { caderno } = mergeNotebooks(copies.a.caderno, copies.b.caderno, choices, {
      comparison,
    });
    const combined = applyCombinedCopies(entry, caderno, { base: comparison.base, ...copies });
    expect(combined).toMatchObject({ combined: true, pendingDownload: true, fileName: 'v3.json' });
    expect(showsEditedBadge(combined)).toBe(false);
    expect(comparableFiles(combined)).toEqual([]);
    const { versao: version } = downloadVersion(new Map(), combined, { hoje: today });
    expect(version.caderno.versaoConteudo).toBe(4);
    expect(version.caderno.titulo).toBe('Antiga');
    // Reabrir o resultado: o Caderno válido, a versão 4 mais nova que o combinado em memória.
    const reopened = validateNotebook(JSON.parse(JSON.stringify(version.caderno)));
    const after = registerOpenNotebook(
      { notebooks: [markDownloaded(combined)], lightOnes: [] },
      file(reopened, 'v4.json')
    ).notebooks[0];
    expect(after.caderno.versaoConteudo).toBe(4);
    expect(after.conflict).toBeUndefined();
  });
});

describe('applyCombinedCopies', () => {
  test('no conflito com B como base, o arquivo mostrado passa a ser o de B', () => {
    const state = register(A);
    const marked = {
      ...state.notebooks[0],
      created: true,
      edited: true,
      reviewed: new Map(),
      reviewedBefore: A.caderno,
      lessonAdded: true,
      notesChanged: true,
      renamed: true,
      notebookEdited: true,
      previousType: 'idiomas',
      combinedFiles: ['x.json'],
    };
    const entry = registerOpenNotebook({ ...state, notebooks: [marked] }, B).notebooks[0];
    const copies = copiesToCompare(entry);
    const combined = applyCombinedCopies(entry, B.caderno, { base: SIDES.B, ...copies });
    expect(combined.fileName).toBe('b.json');
    expect(combined.origin).toBe(B.caderno);
    expect(combined.combinedFiles).toEqual(['x.json', 'a.json', 'b.json']);
    for (const key of [
      'conflict',
      'created',
      'edited',
      'reviewed',
      'reviewedBefore',
      'lessonAdded',
      'notesChanged',
      'renamed',
      'notebookEdited',
      'previousType',
    ]) {
      expect(combined[key]).toBeUndefined();
    }
  });
});
