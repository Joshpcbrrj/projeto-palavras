/**
 * Testes da Nota de cada conteúdo (Prompt 3, parte 2b) na recuperação, comuns ao PDF
 * (`content-note-pdf.test.js`, no Node) e ao EPUB (`content-note-epub.test.js`, no jsdom).
 */
import { expect, test } from 'vitest';
import { TYPES } from '../../js/config.js';
import { parseMarkdown } from '../../js/core/markdown.js';
import { translate } from '../../js/services/i18n.js';
import { MAX_NOTES, MAX_NOTE_SIZE, appendLesson, notebookNotes } from '../../js/study/notebook.js';
import { LOSSES, buildRecoveredNotebook } from '../../js/study/notebook-recovery.js';
import { RECOVERY_TODAY, fullNotebook } from './notebook-recovery.js';
import { LONG, plain } from './recovery-text-labels.js';

/** Todos os elementos do Markdown simples, com "Nota", "NOTA 1" e "Tradução" no corpo. */
export const RICH = [
  '# Nota',
  'Levar **avental** e *toalha*.\nOutra linha.',
  '- barro\n- torno',
  '3. três\n4. quatro',
  '- [ ] comprar\n- [x] pagar',
  '## Tradução (Português (Brasil))',
  'NOTA 1',
  '### Fonte: caderno',
  'Fim.',
].join('\n\n');

/** O Caderno de referência com a Nota dada em alguns conteúdos (pelo número). */
export const withContentNotes = (notes, notebook = fullNotebook()) => ({
  ...notebook,
  sessoes: notebook.sessoes.map((lesson, i) =>
    notes[i + 1] ? { ...lesson, notaConteudo: notes[i + 1] } : lesson
  ),
});

export const generalNote = (id, markdown = 'Geral.') => ({
  id,
  titulo: `Geral ${id}`,
  markdown,
  dataCriacao: '2026-12-04',
  dataEdicao: '2026-12-04',
  edicoes: 0,
});

/** Texto a mais no fim, para a pessoa escrever "Nota" no texto e na tradução. */
const withText = (texto, traducao, notaConteudo) =>
  appendLesson(
    fullNotebook(),
    {
      ...(notaConteudo ? { notaConteudo } : {}),
      conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', titulo: 'Avisos', texto, traducao },
    },
    { hoje: RECOVERY_TODAY }
  );

export const loss = (text, values) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replace(`{${key}}`, String(value)),
    translate(text, 'pt-BR')
  );

/** @param {(notebook: object, options?: object) => Promise<object>|object} read */
export function contentNoteRecoveryTests(read) {
  const recover = async (notebook) =>
    buildRecoveredNotebook(await read(notebook), { hoje: RECOVERY_TODAY });
  const notesOf = (notebook) => notebook.sessoes.map((lesson) => lesson.notaConteudo);

  test('volta igual em Palavras, Frases, Texto com tradução e lado a lado', async () => {
    const original = withContentNotes({ 1: RICH, 2: 'Só uma linha.', 3: RICH, 4: RICH });
    const { caderno, losses } = await recover(original);
    expect(notesOf(caderno)).toEqual([RICH, 'Só uma linha.', RICH, RICH, undefined]);
    // O corpo, os favoritos, a tradução e a fonte continuam como sem a Nota.
    const without = (await recover(fullNotebook())).caderno;
    caderno.sessoes.forEach((lesson, i) => {
      const { id: _a, criadoEm: _b, ...body } = lesson.conteudo;
      const { id: _c, criadoEm: _d, ...same } = without.sessoes[i].conteudo;
      expect(body).toEqual(same);
      expect(lesson.conteudo).not.toHaveProperty('notaConteudo');
    });
    expect(losses.filter((text) => text.includes('Nota'))).toEqual([]);
  });

  test('"Nota" escrito pela pessoa no texto e na tradução não vira o campo', async () => {
    const text = 'Nota\n\nFirst line here.\n\nNota\n\nLast line here.';
    const plainOne = await recover(withText(text, text));
    const lesson = plainOne.caderno.sessoes.at(-1);
    expect(lesson).not.toHaveProperty('notaConteudo');
    expect(lesson.conteudo.texto.match(/Nota/g)).toHaveLength(2);
    expect(lesson.conteudo.traducao.match(/Nota/g)).toHaveLength(2);
    const noted = await recover(withText(text, text, 'A de verdade.'));
    expect(noted.caderno.sessoes.at(-1).notaConteudo).toBe('A de verdade.');
    expect(noted.caderno.sessoes.at(-1).conteudo.traducao).toBe(lesson.conteudo.traducao);
  });

  test('os links apontam para os conteúdos e as notas refeitos', async () => {
    const base = fullNotebook();
    const original = {
      ...withContentNotes(
        {
          1: `Ver [a viagem](#licao:${base.sessoes[2].id}) e [a geral](#nota:n1), e [nada](#licao:x).`,
        },
        base
      ),
      notas: [generalNote('n1')],
    };
    const { caderno } = await recover(original);
    expect(caderno.sessoes[0].notaConteudo).toBe(
      `Ver [a viagem](#licao:${caderno.sessoes[2].id} "Conteúdo 3 · Uma viagem") e ` +
        `[a geral](#nota:${caderno.notas[0].id} "Nota 1 · Geral n1"), e nada.`
    );
    expect(caderno.notas).toHaveLength(1);
  });

  test('refeita longa demais, continua numa nota geral, com o aviso', async () => {
    const { caderno, losses } = await recover({
      ...withContentNotes({ 2: LONG }),
      notas: [generalNote('n1')],
    });
    const notes = notebookNotes(caderno);
    expect(notes.map((n) => n.titulo)).toEqual(['Geral n1', 'Cumprimentos (continuação)']);
    const parts = [caderno.sessoes[1].notaConteudo, notes[1].markdown];
    for (const part of parts) expect(part.length).toBeLessThanOrEqual(MAX_NOTE_SIZE);
    // O corte é entre duas palavras: só o espaço entre elas sai, no fim da primeira parte.
    expect(parts.map((part) => plain(parseMarkdown(part))).join(' ')).toBe(
      plain(parseMarkdown(LONG))
    );
    expect(losses).toContain(loss(LOSSES.contentNoteSplit, { n: 2, partes: 1 }));
  });

  test('com 200 notas no Caderno, avisa que o fim não coube', async () => {
    const extracted = await read(withContentNotes({ 2: LONG }));
    extracted.notas = Array.from({ length: MAX_NOTES }, (_, i) => ({
      number: i + 1,
      titulo: `N${i + 1}`,
      dataCriacao: '2026-12-04',
      dataEdicao: '2026-12-04',
      edicoes: 0,
      blocos: [],
    }));
    const { caderno, losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(caderno.notas).toHaveLength(MAX_NOTES);
    expect(caderno.sessoes[1].notaConteudo.length).toBeLessThanOrEqual(MAX_NOTE_SIZE);
    expect(losses).toContain(loss(LOSSES.contentNoteCut, { n: 2, max: MAX_NOTES }));
  });

  test('o link para um conteúdo que não voltou vira texto, com o aviso', async () => {
    const base = fullNotebook();
    const extracted = await read(
      withContentNotes({ 1: `Ver [a viagem](#licao:${base.sessoes[2].id}).` }, base)
    );
    extracted.licoes = extracted.licoes.filter((lesson) => lesson.number !== 3);
    const { caderno, losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(caderno.sessoes[0].notaConteudo).toBe('Ver a viagem.');
    expect(losses).toContain(
      loss(LOSSES.contentNoteLink, { n: 1, destino: 'Conteúdo 3 · Uma viagem' })
    );
  });

  test('a Nota de um conteúdo que não voltou, ou que ficou vazia, entra nas perdas', async () => {
    const extracted = await read(withContentNotes({ 1: 'Um.', 2: 'Dois.' }));
    extracted.licoes[0].lost = 'naoLida';
    extracted.licoes[1].nota.blocos = [];
    const { caderno, losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(caderno.sessoes[0]).not.toHaveProperty('notaConteudo');
    expect(losses).toContain(loss(LOSSES.contentNoteLost, { n: 1 }));
    expect(losses).toContain(loss(LOSSES.contentNoteLost, { n: 2 }));
  });

  test('a Nota de um conteúdo que voltou sem nenhum item também entra nas perdas', async () => {
    const extracted = await read(withContentNotes({ 1: 'Um.' }));
    extracted.licoes[0].itens = [];
    const { caderno, losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(caderno.sessoes).toHaveLength(4);
    expect(losses).toContain(loss(LOSSES.unreadLesson, { n: 1 }));
    expect(losses).toContain(loss(LOSSES.contentNoteLost, { n: 1 }));
  });
}
