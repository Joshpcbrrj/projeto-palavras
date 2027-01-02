/**
 * Cadernos abertos (P10): o Caderno leve espera o JSON do mesmo id, em qualquer ordem, e os
 * arquivos do mesmo Caderno ficam registrados com a versão de cada um.
 */
import { describe, expect, test } from 'vitest';
import { consumeBrokenCopyNotice } from '../js/study/notebook.js';
import { todayReviewsMessage, notebookStatus } from '../js/study/notebook-study.js';
import {
  emptyOpenNotebooksState,
  markDownloaded,
  rebuiltFileName,
  registerRebuiltNotebook,
  registerOpenNotebook,
  openNotebookSummary,
  downloadVersion,
} from '../js/study/open-notebooks.js';

const notebook = { id: 'c1', versaoConteudo: 3 };
const json = {
  formato: 'caderno',
  id: 'c1',
  caderno: notebook,
  fileName: 'c.json',
  arquivo: 'json',
};
const light = (fileName = 'c.pdf', contentVersion = 3) => ({
  formato: 'caderno',
  id: 'c1',
  caderno: null,
  fileName,
  arquivo: 'leve',
  identificacao: { id: 'c1', versaoConteudo: contentVersion, data: '2026-12-05' },
});

const register = (...inputs) => inputs.reduce(registerOpenNotebook, emptyOpenNotebooksState());

describe('registerOpenNotebook', () => {
  test('Caderno leve sozinho fica aguardando o JSON', () => {
    const state = register(light());
    expect(state.notebooks).toEqual([]);
    expect(state.lightOnes).toEqual([light()]);
  });

  test('o mesmo Caderno leve aberto de novo não se repete; outro arquivo leve se soma', () => {
    expect(register(light(), light()).lightOnes).toHaveLength(1);
    expect(register(light(), light('c.epub')).lightOnes).toHaveLength(2);
  });

  test('JSON depois do leve: o leve deixa de aguardar e entra nos arquivos do Caderno', () => {
    const state = register(light('c.pdf', 2), json);
    expect(state.lightOnes).toEqual([]);
    expect(state.notebooks).toHaveLength(1);
    expect(state.notebooks[0].arquivos).toEqual([
      { fileName: 'c.pdf', arquivo: 'leve', versaoConteudo: 2 },
      { fileName: 'c.json', arquivo: 'json', versaoConteudo: 3 },
    ]);
  });

  test('leve depois do JSON: não aguarda, entra nos arquivos do Caderno aberto', () => {
    const state = register(json, light());
    expect(state.lightOnes).toEqual([]);
    expect(state.notebooks[0].caderno).toBe(notebook);
    expect(state.notebooks[0].arquivos.map((a) => a.fileName)).toEqual(['c.json', 'c.pdf']);
  });

  test('abrir o mesmo Caderno de novo substitui o anterior e guarda os arquivos', () => {
    const full = { ...json, fileName: 'c-completo.pdf', arquivo: 'completo' };
    const state = register(json, full, { ...json });
    expect(state.notebooks).toHaveLength(1);
    expect(state.notebooks[0].fileName).toBe('c.json');
    expect(state.notebooks[0].arquivos.map((a) => a.fileName)).toEqual([
      'c-completo.pdf',
      'c.json',
    ]);
  });

  test('não altera o estado recebido', () => {
    const initial = register(light());
    const copy = structuredClone(initial);
    registerOpenNotebook(initial, json);
    expect(initial).toEqual(copy);
  });
});

describe('openNotebookSummary', () => {
  const day = (year, month, d) => new Date(year, month - 1, d, 12, 0);
  const notebookWithLessons = {
    diasEstudo: ['2026-12-08', '2026-12-09', '2026-12-10'],
    sessoes: [
      { id: 's1', modo: 'palavras', dataRevisao: '2026-12-12' },
      { id: 's2', modo: 'texto', dataRevisao: '2026-12-09' },
    ],
  };

  test('conta as lições, acha a revisão mais próxima e calcula com a data de hoje', () => {
    const summary = openNotebookSummary(notebookWithLessons, { hoje: day(2026, 12, 10) });
    expect(summary).toEqual({
      licoes: 2,
      nextReview: '2026-12-09',
      todayReviews: todayReviewsMessage(notebookWithLessons, { hoje: day(2026, 12, 10) }),
      streak: 3,
      longest: 3,
      status: notebookStatus(notebookWithLessons, { hoje: day(2026, 12, 10) }),
      tipo: 'idiomas',
      typeName: 'Idiomas',
      mixed: false,
    });
  });

  test('a sequência depende de hoje; o recorde, não', () => {
    const summary = openNotebookSummary(notebookWithLessons, { hoje: day(2026, 12, 20) });
    expect(summary.streak).toBe(0);
    expect(summary.longest).toBe(3);
  });
});

describe('downloadVersion', () => {
  const today = new Date(2026, 11, 10, 9, 30);
  const broken = { id: 'c1', versaoConteudo: 3, avisosCopiaQuebrada: 2 };

  test('primeiro download: guarda o momento e desconta um aviso de cópia quebrada', () => {
    const moments = new Map();
    const { moments: newOnes, versao: version } = downloadVersion(
      moments,
      { id: 'c1', caderno: broken },
      { hoje: today }
    );
    expect(moments.size).toBe(0);
    expect(version).toEqual({
      hoje: today,
      origin: broken,
      caderno: consumeBrokenCopyNotice(broken),
    });
    expect(newOnes.get('c1')).toBe(version);
  });

  test('o mesmo Caderno aberto reaproveita a versão: um desconto por versão', () => {
    const { moments } = downloadVersion(new Map(), { id: 'c1', caderno: broken }, { hoje: today });
    const after = downloadVersion(moments, { id: 'c1', caderno: broken }, { hoje: new Date() });
    expect(after.moments).toBe(moments);
    expect(after.versao).toBe(moments.get('c1'));
  });

  test('Caderno aberto trocado (edição): versão nova, com o mesmo momento no mesmo dia', () => {
    const { moments } = downloadVersion(new Map(), { id: 'c1', caderno: broken }, { hoje: today });
    const edited = { ...broken, versaoConteudo: 4 };
    const at = (hoje) => downloadVersion(moments, { id: 'c1', caderno: edited }, { hoje }).versao;
    expect(at(new Date(today.getTime() + 60_000)).hoje).toBe(today);
    expect(at(today).origin).toBe(edited);
    const nextYear = new Date(2030, 0, 1);
    expect(at(nextYear).hoje).toBe(nextYear);
  });

  test('sem data, usa a de agora', () => {
    const { versao: version } = downloadVersion(new Map(), { id: 'c1', caderno: broken });
    expect(version.hoje).toBeInstanceOf(Date);
  });
});

test('rebuiltFileName troca a extensão do arquivo aberto por .shn', () => {
  expect(rebuiltFileName('Meu Caderno.pdf')).toBe('Meu Caderno.shn');
  expect(rebuiltFileName('a.b.epub')).toBe('a.b.shn');
});

describe('registerRebuiltNotebook', () => {
  const rebuilt = { ...notebook, formato: 'caderno', versaoConteudo: 4 };
  const open = (version, extra = {}) => ({
    notebooks: [
      {
        id: 'c1',
        fileName: 'a.shn',
        arquivo: 'shn',
        caderno: { id: 'c1', versaoConteudo: version },
        arquivos: [],
        ...extra,
      },
    ],
    lightOnes: [],
  });

  test('abre como .shn ainda não baixado; o download tira a marca', () => {
    const [entry] = registerRebuiltNotebook(emptyOpenNotebooksState(), rebuilt, 'a.pdf').notebooks;
    expect(entry).toMatchObject({
      fileName: 'a.shn',
      arquivo: 'shn',
      rebuilt: true,
      pendingDownload: true,
    });
    const saved = markDownloaded(entry, 'a.shn');
    expect(saved.pendingDownload).toBe(false);
    expect(saved).not.toHaveProperty('rebuilt');
  });

  test.each([
    ['mais nova', open(9)],
    ['com mudanças', open(3, { pendingDownload: true })],
  ])('a cópia aberta %s continua a mostrada, sem a marca', (_name, state) => {
    const [entry] = registerRebuiltNotebook(state, rebuilt, 'a.pdf').notebooks;
    expect(entry.caderno).toBe(state.notebooks[0].caderno);
    expect(entry).not.toHaveProperty('rebuilt');
  });
});

describe('registerOpenNotebook: dois Cadernos abertos', () => {
  test('o arquivo leve de um Caderno não mexe no outro', () => {
    const other = { ...json, id: 'c2', caderno: { id: 'c2', versaoConteudo: 1 } };
    const before = register(json, other);
    const after = registerOpenNotebook(before, light());
    expect(after.notebooks[0].arquivos.map((a) => a.fileName)).toContain('c.pdf');
    expect(after.notebooks[1]).toBe(before.notebooks[1]);
  });
});
