/**
 * Sessão do Gerenciar Caderno (Prompt 25): alterações pendentes, "Desfazer", o que já foi
 * baixado, a versão do download e as páginas do PDF gerado.
 */
import { describe, expect, test } from 'vitest';
import { NOTEBOOK_TYPE_CATALOG, REVIEW_MODES, TYPES } from '../js/config.js';
import { notebookType } from '../js/study/notebook-types.js';
import {
  createNotebookFromMaterial,
  appendLessonFromMaterial,
} from '../js/study/notebook-material.js';
import {
  ITEM_LEVELS,
  MAX_HISTORY,
  moveLesson,
  removeLesson,
  setItemLevel,
} from '../js/study/notebook-manage.js';
import {
  CHANGE_TEXTS,
  applyChange,
  canUndoChange,
  chosenReviewMode,
  currentNotebook,
  describeChange,
  hasPendingChanges,
  levelChangeKey,
  lessonItems,
  lessonStartPage,
  locatePage,
  locateSection,
  sectionStarts,
  markSaved,
  notebookEditChange,
  startManage,
  undoChange,
  versionForDownload,
} from '../js/study/manage-session.js';
import { translate } from '../js/services/i18n.js';

const DAY1 = new Date(2026, 11, 1, 9, 0);
const DAY2 = new Date(2026, 11, 2, 9, 0);
const TODAY = new Date(2026, 11, 11, 12, 0);

function notebook() {
  let result = createNotebookFromMaterial(
    {
      tipo: TYPES.WORDS,
      titulo: 'Cozinha',
      idioma: 'en-US',
      itens: ['water', 'bread', 'milk'],
      progresso: [
        null,
        { revisadoEm: '2026-12-01', revisarEm: '2026-12-02', nivel: 'fraca' },
        null,
      ],
    },
    { titulo: 'Caderno', hoje: DAY1 }
  );
  result = appendLessonFromMaterial(
    result,
    { tipo: TYPES.TEXT, titulo: 'Texto', idioma: 'en-US', texto: 'First line.\n\nSecond line.' },
    { hoje: DAY2 }
  );
  return result;
}

describe('descrições das alterações', () => {
  test('os valores entram nos marcadores; marcador sem valor fica como está', () => {
    expect(describeChange('apagarLicao', { n: 2 })).toBe('Conteúdo 2 apagado');
    expect(describeChange('moverLicao', { n: 3, total: 1 })).toBe(
      'Conteúdo 3 movido para a posição 1'
    );
    expect(describeChange('dataRevisao', { n: 1 })).toBe('Conteúdo 1: revisão em {data}');
    expect(describeChange('modoRevisao')).toBe('Modo de revisão: {t}');
  });

  test('cada descrição é traduzida pelo modelo do catálogo nos idiomas da interface', () => {
    const samples = {
      apagarLicao: { n: 2 },
      moverLicao: { n: 2, total: 1 },
      dataRevisao: { n: 1, data: '2026-12-20' },
      estudar: { n: 1 },
      naoEstudar: { n: 1 },
      apagarPagina: { n: 1, total: 2 },
      apagarSecao: { n: 1, total: 2 },
      entendiUm: { n: 1 },
      entendiVarios: { n: 1, total: 3 },
      revisarUm: { n: 1 },
      revisarVarios: { n: 1, total: 3 },
      modoRevisao: { t: 'A cada 5 dias' },
      renomear: { titulo: 'Inglês — Trabalho' },
      editarCaderno: { titulo: 'Receitas', tipo: 'Misto' },
    };
    expect(Object.keys(samples).sort()).toEqual(Object.keys(CHANGE_TEXTS).sort());
    for (const [key, values] of Object.entries(samples)) {
      const text = describeChange(key, values);
      const english = translate(text, 'en-US');
      expect(english, text).not.toBe(text);
      for (const value of Object.values(values).filter((v) => typeof v === 'number')) {
        expect(english).toContain(String(value));
      }
    }
    expect(translate(describeChange('modoRevisao', { t: 'A cada 5 dias' }), 'en-US')).toBe(
      'Review mode: Every 5 days'
    );
    // O título é da pessoa: fica como está, mesmo que coincida com um texto do catálogo.
    expect(translate(describeChange('renomear', { titulo: 'Inglês' }), 'en-US')).toBe(
      'Notebook renamed: Inglês'
    );
  });
});

describe('descrições do Gerenciar (Prompt 2, Q4)', () => {
  test('a chave do nível muda com "Entendi" ou "Revisar" e com um item ou vários', () => {
    expect(levelChangeKey(ITEM_LEVELS.UNDERSTOOD, 1)).toBe('entendiUm');
    expect(levelChangeKey(ITEM_LEVELS.UNDERSTOOD, 3)).toBe('entendiVarios');
    expect(levelChangeKey(ITEM_LEVELS.REVIEW, 1)).toBe('revisarUm');
    expect(levelChangeKey(ITEM_LEVELS.REVIEW, 2)).toBe('revisarVarios');
  });

  test('o "Editar Caderno" sem mudança não gera alteração', () => {
    const current = notebook();
    expect(notebookEditChange(current, null)).toBeNull();
    expect(notebookEditChange(current, { ...current })).toBeNull();
  });

  test('só o título mudou: "renomeado"; outra mudança: "editado", com o tipo', () => {
    const current = notebook();
    expect(notebookEditChange(current, { ...current, titulo: 'Casa' })).toBe(
      'Caderno renomeado: Casa'
    );
    const edited = { ...current, titulo: 'Casa', criador: 'Ana' };
    const type = NOTEBOOK_TYPE_CATALOG[notebookType(edited)].nome;
    expect(notebookEditChange(current, edited)).toBe(`Caderno editado: Casa · tipo ${type}`);
  });
});

describe('sessão do Gerenciar', () => {
  test('começa com o Caderno enviado, sem alterações nem pendência', () => {
    const original = notebook();
    const session = startManage(original);
    expect(currentNotebook(session)).toBe(original);
    expect(session.origin).toBe(original);
    expect(session.changes).toEqual([]);
    expect(canUndoChange(session)).toBe(false);
    expect(hasPendingChanges(session)).toBe(false);
    expect(Object.isFrozen(session)).toBe(true);
  });

  test('cada alteração entra na lista e no histórico; desfazer tira a última', () => {
    const original = notebook();
    let session = startManage(original);
    const moved = moveLesson(original, original.sessoes[1].id, 0);
    session = applyChange(session, moved, 'um');
    const removed = removeLesson(moved, moved.sessoes[1].id);
    session = applyChange(session, removed, 'dois');
    expect(session.changes).toEqual(['um', 'dois']);
    expect(currentNotebook(session)).toBe(removed);
    expect(hasPendingChanges(session)).toBe(true);

    session = undoChange(session);
    expect(session.changes).toEqual(['um']);
    expect(currentNotebook(session)).toBe(moved);
    session = undoChange(session);
    expect(currentNotebook(session)).toBe(original);
    expect(hasPendingChanges(session)).toBe(false);
    expect(undoChange(session)).toBe(session);
  });

  test('a lista guarda as mesmas alterações que o histórico (até MAX_HISTORY)', () => {
    const original = notebook();
    let session = startManage(original);
    let current = original;
    for (let i = 0; i < MAX_HISTORY + 5; i++) {
      current = setItemLevel(current, current.sessoes[0].id, [0], i % 2 ? 'forte' : 'fraca');
      session = applyChange(session, current, `alteração ${i}`);
    }
    expect(session.changes).toHaveLength(MAX_HISTORY);
    expect(session.history.past).toHaveLength(MAX_HISTORY);
    expect(session.changes[0]).toBe('alteração 5');
  });

  test('baixar o JSON tira a pendência; uma alteração nova a traz de volta', () => {
    const original = notebook();
    const moved = moveLesson(original, original.sessoes[1].id, 0);
    let session = markSaved(applyChange(startManage(original), moved, 'um'));
    expect(hasPendingChanges(session)).toBe(false);
    session = applyChange(session, removeLesson(moved, moved.sessoes[0].id), 'dois');
    expect(hasPendingChanges(session)).toBe(true);
    // Desfazer até o Caderno baixado também tira a pendência.
    session = undoChange(session);
    expect(hasPendingChanges(session)).toBe(false);
  });

  test('a versão do download soma 1 à do enviado, uma vez, em qualquer número de downloads', () => {
    const original = notebook();
    let session = startManage(original);
    session = applyChange(session, moveLesson(original, original.sessoes[1].id, 0), 'um');
    const first = versionForDownload(session, { hoje: TODAY });
    const second = versionForDownload(session, { hoje: TODAY });
    expect(first.versaoConteudo).toBe(original.versaoConteudo + 1);
    expect(second.versaoConteudo).toBe(original.versaoConteudo + 1);
    expect(first.dataAtualizacao).toBe('2026-12-11');
    expect(versionForDownload(startManage(original)).versaoConteudo).toBe(
      original.versaoConteudo + 1
    );
  });
});

describe('páginas do PDF gerado', () => {
  const pages = [
    {
      id: 'a',
      number: 1,
      inicio: 4,
      fim: 5,
      paginas: [
        { pagina: 1, secao: 'itens', itens: [0, 1] },
        { pagina: 2, secao: 'traducao', itens: [] },
      ],
    },
    { id: 'b', number: 2, inicio: 6, fim: 6, paginas: [{ pagina: 1, secao: 'itens', itens: [0] }] },
  ];

  test('localiza a lição e a página dentro dela; capa, painel e sumário não são de lição', () => {
    expect(locatePage(pages, 1)).toBeNull();
    expect(locatePage(pages, 4)).toEqual({
      id: 'a',
      numero: 1,
      pagina: 1,
      secao: 'itens',
      itens: [0, 1],
    });
    expect(locatePage(pages, 5)).toMatchObject({ id: 'a', pagina: 2, itens: [] });
    expect(locatePage(pages, 6)).toMatchObject({ id: 'b', numero: 2, pagina: 1 });
    expect(locatePage(pages, 7)).toBeNull();
  });

  test('primeira página de cada lição', () => {
    expect(lessonStartPage(pages, 'b')).toBe(6);
    expect(lessonStartPage(pages, 'x')).toBeNull();
  });

  test('itens pelos índices: palavras com o nível e parágrafos do texto', () => {
    const c = notebook();
    expect(lessonItems(c, c.sessoes[0].id, [0, 1])).toEqual([
      { indice: 0, texto: 'water', nivel: null },
      { indice: 1, texto: 'bread', nivel: 'fraca' },
    ]);
    expect(lessonItems(c, c.sessoes[1].id, [1])).toEqual([
      { indice: 1, texto: 'Second line.', nivel: null },
    ]);
    expect(lessonItems(c, 'outra', [0])).toEqual([]);
    const withoutProgress = createNotebookFromMaterial(
      { tipo: TYPES.SENTENCES, titulo: 'F', idioma: 'en-US', itens: ['Hi.'] },
      { titulo: 'C', hoje: DAY1 }
    );
    expect(lessonItems(withoutProgress, withoutProgress.sessoes[0].id, [0])).toEqual([
      { indice: 0, texto: 'Hi.', nivel: null },
    ]);
  });
});

test('modo de revisão escolhido na tela', () => {
  expect(chosenReviewMode(REVIEW_MODES.LADDER, '7')).toEqual({ modo: 'escada' });
  expect(chosenReviewMode(REVIEW_MODES.NONE, '')).toEqual({ modo: 'nenhum' });
  expect(chosenReviewMode(REVIEW_MODES.INTERVAL, '12')).toEqual({ modo: 'intervalo', dias: 12 });
});

describe('seções do EPUB (Prompt 26)', () => {
  const map = [
    {
      id: 'a',
      numero: 1,
      paginas: [
        { pagina: 1, secao: 'itens', itens: [0, 1, 2] },
        { pagina: 2, secao: 'itens', itens: [2, 3] },
        { pagina: 3, secao: 'itens', itens: [3] },
        { pagina: 4, secao: 'traducao', itens: [] },
      ],
    },
  ];

  test('locateSection: a lição pelo número e a seção pela página do mapa', () => {
    expect(locateSection(map, 1, 2)).toEqual({
      id: 'a',
      numero: 1,
      pagina: 2,
      secao: 'itens',
      itens: [2, 3],
    });
    expect(locateSection(map, 1, 9)).toBeNull();
    expect(locateSection(map, 2, 1)).toBeNull();
  });

  test('sectionStarts: o primeiro item novo de cada seção; sem item novo, sem marca', () => {
    expect(sectionStarts(map[0].paginas)).toEqual([
      { pagina: 1, item: 0 },
      { pagina: 2, item: 3 },
    ]);
    expect(sectionStarts([])).toEqual([]);
  });
});

test('Gerenciar recebe a pendência da visita e conserva a primeira versão', () => {
  const book = { ...notebook(), versaoConteudo: 1 };
  const session = startManage(book, { pendingDownload: true, created: true });
  expect(hasPendingChanges(session)).toBe(true);
  expect(versionForDownload(session)).toBe(book);
  const saved = markSaved(session);
  expect(versionForDownload(saved)).toBe(book);
  const changed = applyChange(saved, moveLesson(book, book.sessoes[1].id, 0), 'mover');
  expect(versionForDownload(changed).versaoConteudo).toBe(book.versaoConteudo + 1);
  expect(versionForDownload(markSaved(changed)).versaoConteudo).toBe(book.versaoConteudo + 1);
  expect(hasPendingChanges(markSaved(session))).toBe(false);
});
