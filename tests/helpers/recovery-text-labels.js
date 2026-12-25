/**
 * Apoio dos testes "textos fixos do app escritos pela pessoa" e "nota refeita longa demais",
 * comuns ao PDF (`notebook-recovery-text-labels-pdf.test.js`, no Node) e ao EPUB
 * (`notebook-recovery-text-labels.test.js`, no jsdom).
 */
import { expect, test } from 'vitest';
import { TYPES } from '../../js/config.js';
import { parseMarkdown, toMarkdown } from '../../js/core/markdown.js';
import { translate } from '../../js/services/i18n.js';
import { MAX_NOTE_SIZE, appendLesson, notebookNotes } from '../../js/study/notebook.js';
import { LOSSES, buildRecoveredNotebook } from '../../js/study/notebook-recovery.js';
import { RECOVERY_TODAY, fullNotebook } from './notebook-recovery.js';

const CAPTION = 'REVISAR: itens destacados precisam de atenção na próxima revisão.';
const DESCRIPTION = 'Os parágrafos e títulos estão na mesma ordem do texto original.';

/** Caderno de referência com um Texto a mais: o texto (com um trecho "Revisar") e a tradução. */
const withText = (texto, traducao) =>
  appendLesson(
    fullNotebook(),
    {
      conteudo: {
        tipo: TYPES.TEXT,
        idioma: 'en-US',
        titulo: 'Avisos',
        texto,
        marcacoesTexto: [0],
        ...(traducao ? { traducao } : {}),
      },
    },
    { hoje: RECOVERY_TODAY }
  );
const texts = (blocks) => (blocks ?? []).map((b) => b.texto);

/** Texto corrido de todos os trechos, na ordem, sem as marcas. */
export const plain = (blocks) =>
  blocks
    .flatMap((block) =>
      block.tipo === 'titulo'
        ? [block.trechos]
        : block.tipo === 'paragrafo'
          ? block.linhas
          : block.itens.map((i) => i.trechos)
    )
    .flat()
    .map((s) => s.texto)
    .join('');

/** Nota de 10.000 caracteres que cresce ao ser refeita (os escapes de `_` e `*`). */
export const LONG = 'snake_case e 2*3 '.repeat(Math.floor(MAX_NOTE_SIZE / 17)).trim();
export const withLongNote = () => ({
  ...fullNotebook(),
  notas: [
    {
      id: 'n1',
      titulo: 'Para lembrar',
      markdown: LONG,
      dataCriacao: '2026-12-04',
      dataEdicao: '2026-12-04',
      edicoes: 0,
    },
  ],
});

/**
 * Os testes comuns aos dois formatos, com o leitor dado (Caderno → o que o leitor extraiu).
 * @param {(notebook: object) => Promise<object>|object} read
 */
export function recoveryTextTests(read) {
  test('um parágrafo igual à legenda "REVISAR: …" continua no texto', async () => {
    const extracted = await read(withText(`Primeiro.\n${CAPTION}\nDepois.`));
    expect(texts(extracted.licoes.at(-1).blocks)).toEqual(['Primeiro.', CAPTION, 'Depois.']);
  });

  test('um parágrafo da tradução igual à descrição dela continua na tradução', async () => {
    const extracted = await read(withText('One.\nTwo.\nThree.', `${DESCRIPTION}\nDois.\nTrês.`));
    expect(texts(extracted.licoes.at(-1).traducao.blocks)).toEqual([DESCRIPTION, 'Dois.', 'Três.']);
  });

  test('a legenda e a descrição do próprio app continuam fora do texto', async () => {
    const extracted = await read(withText('One.\nTwo.', 'Um.\nDois.'));
    const lesson = extracted.licoes.at(-1);
    expect(texts(lesson.blocks)).toEqual(['One.', 'Two.']);
    expect(texts(lesson.traducao.blocks)).toEqual(['Um.', 'Dois.']);
  });

  test('a nota refeita longa demais volta inteira, com a continuação e a perda citada', async () => {
    expect(LONG.length).toBeLessThanOrEqual(MAX_NOTE_SIZE);
    expect(toMarkdown(parseMarkdown(LONG)).length).toBeGreaterThan(MAX_NOTE_SIZE);
    const { caderno, losses } = buildRecoveredNotebook(await read(withLongNote()), {
      hoje: RECOVERY_TODAY,
    });
    const notes = notebookNotes(caderno);
    expect(notes.map((n) => n.titulo)).toEqual(['Para lembrar', 'Para lembrar (continuação)']);
    for (const note of notes) expect(note.markdown.length).toBeLessThanOrEqual(MAX_NOTE_SIZE);
    expect(notes.map((n) => plain(parseMarkdown(n.markdown))).join('')).toBe(
      plain(parseMarkdown(LONG))
    );
    expect(losses).toContain(
      translate(LOSSES.noteSplit, 'pt-BR').replace('{n}', '1').replace('{partes}', '1')
    );
  });
}
