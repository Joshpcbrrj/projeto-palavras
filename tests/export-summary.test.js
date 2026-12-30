// @vitest-environment node
/** Resumo de exportação (Prompt 4c, parte 2a; 12.4): o que vai em cada arquivo. */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { EXPORT_SUMMARY_TEXTS as T, exportSummary } from '../js/study/export-summary.js';
import { createNotebook } from '../js/study/notebook.js';

const base = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket'] } },
  { hoje: new Date(2026, 11, 3) }
);
const note = { id: 'n1', titulo: 'Lembrar', markdown: 'Oi' };
const withContentNote = { ...base, sessoes: [{ ...base.sessoes[0], notaConteudo: 'Nota.' }] };
const row = (notebook, key) => exportSummary(notebook).find((r) => r.key === key);

describe('exportSummary', () => {
  test('as linhas, na ordem da tela, com uma resposta por formato', () => {
    const rows = exportSummary(base);
    expect(rows.map((r) => r.key)).toEqual(['textos', 'notas', 'progresso', 'imagens', 'reabre']);
    for (const r of rows) expect(Object.keys(r.cells)).toEqual(['shn', 'json', 'read']);
  });

  test('os textos vão em todos; o progresso volta do .shn e do JSON e só se lê no PDF e no EPUB', () => {
    expect(row(base, 'textos').cells).toEqual({ shn: T.sim, json: T.sim, read: T.sim });
    expect(row(base, 'progresso').cells).toEqual({ shn: T.sim, json: T.sim, read: T.soLer });
    expect(row(base, 'reabre').cells).toEqual({ shn: T.sim, json: T.sim, read: T.refazendo });
  });

  test('sem notas e sem imagem, diz que não há', () => {
    const none = { shn: T.nenhuma, json: T.nenhuma, read: T.nenhuma };
    expect(row(base, 'notas')).toMatchObject({ count: 0, cells: none });
    expect(row(base, 'imagens')).toMatchObject({ count: 0, cells: none });
  });

  test('a capa conta como imagem: vai no .shn, no PDF e no EPUB, e no JSON é a única', () => {
    const cover = { ...base, imagemCapa: 'data:image/png;base64,AAAA' };
    expect(row(cover, 'imagens')).toMatchObject({
      count: 1,
      cells: { shn: T.sim, json: T.soCapa, read: T.sim },
    });
  });

  test('conta as notas do Caderno e as de cada conteúdo', () => {
    expect(row({ ...withContentNote, notas: [note] }, 'notas')).toMatchObject({
      count: 2,
      cells: { shn: T.sim, json: T.sim, read: T.sim },
    });
  });

  test('com a seção de notas desligada, o PDF e o EPUB levam só as dos conteúdos', () => {
    const off = { notasAtivas: false, notas: [note] };
    expect(row({ ...base, ...off }, 'notas').cells).toEqual({
      shn: T.sim,
      json: T.sim,
      read: T.nao,
    });
    expect(row({ ...withContentNote, ...off }, 'notas').cells.read).toBe(T.soConteudos);
    expect(row({ ...withContentNote, notasAtivas: false }, 'notas').cells.read).toBe(T.sim);
  });
});
