/**
 * Refazer o Caderno a partir dos conteúdos: o texto da pessoa igual a um texto fixo do app não
 * some, e a nota refeita que passou do limite volta inteira.
 *
 * - A legenda "REVISAR: itens destacados…" e a descrição da tradução ("Os parágrafos e
 *   títulos…") só saem no lugar em que o gerador as escreve; o mesmo texto escrito pela pessoa
 *   no conteúdo ou na tradução continua sendo dela (aqui o EPUB; o PDF no arquivo `-pdf`).
 * - Refeita, uma nota pode passar de 10.000 caracteres (escapes e títulos dos links). Antes
 *   ela era cortada sem aviso; agora o resto vai para notas "(continuação)" logo depois
 *   (`splitNoteBlocks`), sem quebra nova e no limite de notas do Caderno.
 */
import * as fflate from 'fflate';
import { describe, expect, test } from 'vitest';
import { parseMarkdown, toMarkdown } from '../js/core/markdown.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { extractNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { translate } from '../js/services/i18n.js';
import { MAX_NOTES, MAX_NOTE_SIZE, notebookNotes } from '../js/study/notebook.js';
import { LOSSES, buildRecoveredNotebook } from '../js/study/notebook-recovery.js';
import { splitNoteBlocks } from '../js/study/recovery-note-split.js';
import { RECOVERY_TODAY } from './helpers/notebook-recovery.js';
import { plain, recoveryTextTests, withLongNote } from './helpers/recovery-text-labels.js';

const epubOf = (notebook) =>
  extractNotebookFromEpub(
    fflate.unzipSync(
      generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY }).bytes
    )
  );

describe('EPUB', () => recoveryTextTests(epubOf));

/** Quebras de linha e de parágrafo de uma parte. */
const breaks = (blocks) => (toMarkdown(blocks).match(/\n/g) ?? []).length;

describe('divisão da nota longa demais (splitNoteBlocks)', () => {
  test('a nota que cabe volta como está', () => {
    const blocks = parseMarkdown('# Título\n\nUm *dois* três.');
    expect(splitNoteBlocks(blocks, MAX_NOTE_SIZE)).toEqual([blocks]);
  });

  test.each([
    ['parágrafos', Array.from({ length: 30 }, (_, i) => `Parágrafo ${i} snake_case.`).join('\n\n')],
    ['uma linha só', 'snake_case e 2*3 '.repeat(60)],
    ['linhas de um parágrafo', Array.from({ length: 40 }, (_, i) => `linha_${i}`).join('\n')],
    ['lista numerada', Array.from({ length: 40 }, (_, i) => `${i + 1}. item_${i}`).join('\n')],
    ['lista de tarefas', Array.from({ length: 40 }, (_, i) => `- [x] tarefa_${i}`).join('\n')],
    ['título longo', `# ${'muito_longo '.repeat(30)}`],
    ['ênfase', `**${'negrito_e '.repeat(40)}** e *${'itálico_ '.repeat(40)}*`],
  ])('%s: as partes cabem e juntas têm o mesmo texto, sem quebra nova', (_case, markdown) => {
    const max = 200;
    const blocks = parseMarkdown(markdown);
    const parts = splitNoteBlocks(blocks, max);
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) expect(toMarkdown(part).length).toBeLessThanOrEqual(max);
    expect(parts.map(plain).join('')).toBe(plain(blocks));
    // Cada fronteira entre partes tira no máximo uma quebra; dentro delas nada é acrescentado.
    const total = parts.reduce((sum, part) => sum + breaks(part), 0);
    expect(total).toBeLessThanOrEqual(breaks(blocks));
  });

  test('a lista numerada continua do número em que parou', () => {
    const blocks = parseMarkdown(Array.from({ length: 40 }, (_, i) => `${i + 1}. item`).join('\n'));
    const parts = splitNoteBlocks(blocks, 120);
    const numbers = parts.flatMap((part) =>
      part.flatMap((b) => b.itens.map((_, i) => (b.inicio ?? 1) + i))
    );
    expect(numbers).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });

  test('a lista que começa em outro número continua dele', () => {
    const blocks = parseMarkdown(Array.from({ length: 40 }, (_, i) => `${i + 5}. item`).join('\n'));
    const numbers = splitNoteBlocks(blocks, 120).flatMap((part) =>
      part.flatMap((b) => b.itens.map((_, i) => b.inicio + i))
    );
    expect(numbers).toEqual(Array.from({ length: 40 }, (_, i) => i + 5));
  });

  test('a lista numerada sem o número inicial começa do 1', () => {
    const itens = Array.from({ length: 40 }, () => ({
      marcado: null,
      trechos: [{ texto: 'item' }],
    }));
    const numbers = splitNoteBlocks([{ tipo: 'lista', ordenada: true, itens }], 120).flatMap(
      (part) => part.flatMap((b) => b.itens.map((_, i) => b.inicio + i))
    );
    expect(numbers).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });

  test('um trecho vazio no meio da linha longa não atrapalha', () => {
    const line = [{ texto: 'a_b '.repeat(60) }, { texto: '' }, { texto: 'fim', negrito: true }];
    const blocks = [{ tipo: 'paragrafo', linhas: [line] }];
    const parts = splitNoteBlocks(blocks, 100);
    for (const part of parts) expect(toMarkdown(part).length).toBeLessThanOrEqual(100);
    expect(parts.map(plain).join('')).toBe(plain(blocks));
  });

  test('um link de texto enorme vira links menores, todos para o mesmo destino', () => {
    const link = { destino: 'nota', numero: 2, id: 'n2', titulo: 'Nota 2 · Outra' };
    const blocks = [{ tipo: 'paragrafo', linhas: [[{ texto: 'palavra_ '.repeat(400), link }]] }];
    const parts = splitNoteBlocks(blocks, 1500);
    for (const part of parts) expect(toMarkdown(part).length).toBeLessThanOrEqual(1500);
    expect(parts.map(plain).join('')).toBe(plain(blocks));
    const spans = parts.flatMap((part) => part.flatMap((b) => b.linhas.flat()));
    expect(spans.every((s) => s.link === link)).toBe(true);
  });

  test('uma palavra enorme é dividida sem perder nada', () => {
    const blocks = parseMarkdown('x'.repeat(5000));
    const parts = splitNoteBlocks(blocks, 1500);
    for (const part of parts) expect(toMarkdown(part).length).toBeLessThanOrEqual(1500);
    expect(parts.map(plain).join('')).toBe('x'.repeat(5000));
  });
});

describe('limite de notas do Caderno', () => {
  test('a continuação só usa os lugares livres; o que não cabe é citado', () => {
    const extracted = epubOf(withLongNote());
    const [note] = extracted.notas;
    extracted.notas = Array.from({ length: MAX_NOTES }, (_, i) => ({
      ...structuredClone(note),
      number: i + 1,
      ...(i ? { blocos: parseMarkdown(`Nota ${i + 1}.`) } : {}),
    }));
    const { caderno, losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    const notes = notebookNotes(caderno);
    expect(notes).toHaveLength(MAX_NOTES);
    expect(notes[1].titulo).toBe('Para lembrar');
    expect(losses).toContain(
      translate(LOSSES.noteCut, 'pt-BR').replace('{n}', '1').replace('{max}', String(MAX_NOTES))
    );
  });

  test('o título da continuação cabe nos 200 caracteres', () => {
    const notebook = withLongNote();
    notebook.notas[0].titulo = 't'.repeat(200);
    const { caderno } = buildRecoveredNotebook(epubOf(notebook), { hoje: RECOVERY_TODAY });
    const [, continuation] = notebookNotes(caderno);
    expect(continuation.titulo).toHaveLength(200);
    expect(continuation.titulo.endsWith(' (continuação)')).toBe(true);
  });
});
