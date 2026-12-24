/**
 * Refazer o JSON a partir do EPUB: o texto escrito pela pessoa (no corpo de um conteúdo ou
 * numa nota) não decide o idioma, a estrutura nem os dados do Caderno. Os rótulos do app
 * ("NOTA 1", "CONTEÚDO 2", "Criado por: …", "Período: …", "ENTRY 3") só valem no lugar em que
 * o gerador os escreve: a primeira linha do capítulo, a abertura de cada nota, a capa e o
 * painel. Os EPUBs são gerados pelo próprio app, com esse texto escrito à mão.
 */
import * as fflate from 'fflate';
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { extractNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { appendLesson } from '../js/study/notebook.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

const filesOf = (notebook) =>
  fflate.unzipSync(
    generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY }).bytes
  );
const extract = (notebook) => extractNotebookFromEpub(filesOf(notebook));

const note = (markdown, extra = {}) => ({
  id: `n${Math.random().toString(36).slice(2, 8)}`,
  titulo: 'Para lembrar',
  markdown,
  dataCriacao: '2026-12-04',
  dataEdicao: '2026-12-04',
  edicoes: 0,
  ...extra,
});
const withNotes = (notebook, ...markdowns) => ({
  ...notebook,
  notas: markdowns.map((markdown) => note(markdown)),
});

/** Caderno de referência com um conteúdo de Texto a mais, com o texto dado. */
const withText = (text, titulo = 'Escala musical') =>
  appendLesson(
    fullNotebook(),
    { conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', titulo, texto: text } },
    { hoje: RECOVERY_TODAY }
  );

const reference = extract(fullNotebook());
const numbers = (extracted) => extracted.licoes.map((l) => l.number);

describe('rótulos do app no corpo de um conteúdo', () => {
  test('um parágrafo "NOTA 1" no texto não leva o conteúdo para as notas', () => {
    const extracted = extract(withText('Nota\nNOTA 1\nÉ a unidade básica da escrita musical.'));
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(extracted.notas).toBeUndefined();
    expect(extracted.licoes[5].blocks.map((b) => b.texto)).toEqual([
      'Nota',
      'NOTA 1',
      'É a unidade básica da escrita musical.',
    ]);
  });

  test('um conteúdo chamado "Notas" com "NOTA 1" no texto continua um conteúdo', () => {
    const extracted = extract(withText('NOTA 1\nIntrodução à leitura musical.', 'Notas'));
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(extracted.licoes[5].titulo).toBe('Notas');
  });

  test('um parágrafo "CONTEÚDO 2" ou "LIÇÃO 2 · FRASES" no texto não abre outro conteúdo', () => {
    const extracted = extract(withText('Ver depois:\nCONTEÚDO 2\nLIÇÃO 2 · FRASES\nFim.'));
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(extracted.licoes[5].blocks.map((b) => b.texto)).toEqual([
      'Ver depois:',
      'CONTEÚDO 2',
      'LIÇÃO 2 · FRASES',
      'Fim.',
    ]);
  });

  test('a etiqueta como texto solto no começo do capítulo ainda abre o conteúdo', () => {
    const files = filesOf(fullNotebook());
    const path = 'OEBPS/sessao-2.xhtml';
    const text = new TextDecoder().decode(files[path]);
    const changed = text.replace(
      /<p class="etiqueta-caderno">([^<]*)<\/p>/,
      '<div class="c7">$1</div>'
    );
    expect(changed).not.toBe(text);
    files[path] = fflate.strToU8(changed);
    const extracted = extractNotebookFromEpub(files);
    expect(numbers(extracted)).toEqual(numbers(reference));
    expect(extracted.licoes[1].itens).toEqual(reference.licoes[1].itens);
  });
});

describe('rótulos do app dentro de uma nota', () => {
  test('um parágrafo "NOTA 2" no meio da nota não abre outra nota', () => {
    const extracted = extract(withNotes(fullNotebook(), 'Antes\n\nNOTA 2\n\nDepois'));
    expect(extracted.notas).toHaveLength(1);
    expect(extracted.notas[0].blocos.flatMap((b) => b.linhas.flat().map((s) => s.texto))).toEqual([
      'Antes',
      'NOTA 2',
      'Depois',
    ]);
  });

  test('"CONTEÚDO 2" numa nota não cria conteúdo', () => {
    const extracted = extract(
      withNotes(fullNotebook(), 'CONTEÚDO 2\n\nRevisar os tempos verbais.')
    );
    expect(numbers(extracted)).toEqual(numbers(reference));
  });

  test('uma lista "Criado por: …" numa nota não troca o criador nem os dados do painel', () => {
    const extracted = extract(
      withNotes(
        fullNotebook(),
        '- Criado por: Bruno\n- Total de dias de estudo: 99\n- Última revisão no app: 1 de janeiro de 2020'
      )
    );
    expect(extracted.criador).toBe('Ana');
    expect(extracted.totalDias).toBe(reference.totalDias);
    expect(extracted.ultimaRevisao).toBe(reference.ultimaRevisao);
  });

  test('uma linha "Período: …" numa nota não muda o calendário', () => {
    const extracted = extract(
      withNotes(fullNotebook(), 'Período: de 1 de jan. de 2020 a 31 de jan. de 2020')
    );
    expect(extracted.calendarDays).toEqual(reference.calendarDays);
  });

  test('só abre uma nota a etiqueta "NOTA N" seguida do título, na abertura do bloco', () => {
    const files = filesOf(withNotes(fullNotebook(), 'Primeira.', 'Segunda.'));
    const path = 'OEBPS/notas.xhtml';
    const text = new TextDecoder().decode(files[path]);
    const changed = text
      .replace('NOTA 1</p>', 'ANOTAÇÃO</p>')
      .replace(
        '</section>\n</section>',
        '<div><p>NOTA 3</p></div><div><p>NOTA 4</p><p>texto</p></div></section>\n</section>'
      );
    expect(changed).not.toBe(text);
    files[path] = fflate.strToU8(changed);
    const extracted = extractNotebookFromEpub(files);
    expect(extracted.notas.map((n) => n.number)).toEqual([2]);
  });

  test('doze linhas "ENTRY N" numa nota não mudam o idioma do arquivo', () => {
    const entries = Array.from({ length: 12 }, (_, i) => `ENTRY ${i + 1}`).join('\n\n');
    const extracted = extract(withNotes(fullNotebook(), entries));
    expect(extracted.idiomaInterface).toBe(reference.idiomaInterface);
    expect(numbers(extracted)).toEqual(numbers(reference));
  });
});
