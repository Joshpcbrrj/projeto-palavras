/**
 * Marcas dos itens no EPUB do Caderno (Prompt 26): só com `marcarItens` (o visualizador do
 * Gerenciar Caderno), cada item leva o índice dele, e as seções do visualizador são as páginas
 * do PDF (mapa de páginas com os mesmos parâmetros). O EPUB baixado sai sem as marcas.
 */
import { jsPDF } from 'jspdf';
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { buildNotebookEpubFiles } from '../js/epub/notebook.js';
import { notebookPageMap } from '../js/pdf/notebook.js';
import { textParagraphs } from '../js/text/extract.js';
import { sectionStarts } from '../js/study/manage-session.js';
import { validateNotebook } from '../js/study/notebook.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';

const DAY = new Date(2026, 11, 1, 9, 0);
const WORDS = Array.from({ length: 150 }, (_, i) => `word${String(i).padStart(3, '0')}`);
const LONG_TEXT = Array.from(
  { length: 60 },
  (_, i) => `Paragraph ${i} has a few words to fill the line of the page.`
).join('\n\n');

function makeNotebook() {
  let notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Palavras', idioma: 'en-US', itens: WORDS },
    { titulo: 'Caderno', hoje: DAY }
  );
  const lessons = [
    { tipo: TYPES.TEXT, titulo: 'Texto longo', idioma: 'en-US', texto: LONG_TEXT },
    {
      tipo: TYPES.TEXT,
      titulo: 'Marcado',
      idioma: 'en-US',
      texto: 'Title\nOne. Two.\n\nThree.',
      marcacoesTexto: [1],
    },
    {
      tipo: TYPES.TEXT,
      titulo: 'Alinhado',
      idioma: 'en-US',
      texto: 'Hello there. How are you?\n\nFine.',
      traducaoAlinhada: ['Olá.', 'Tudo bem?', 'Bem.'],
    },
  ];
  for (const material of lessons) {
    notebook = appendLessonFromMaterial(notebook, material, { hoje: DAY });
  }
  return notebook;
}

/**
 * O mesmo Caderno com tipos (E03): linhas de campos e etiquetas no início das lições, que
 * empurram os itens no PDF; o visualizador do Gerenciar continua nos itens certos.
 */
function typedNotebook() {
  const base = makeNotebook();
  const tags = Array.from({ length: 20 }, (_, i) => `etiqueta ${i}`.padEnd(40, '.'));
  return validateNotebook({
    ...base,
    tipo: 'livro',
    sessoes: base.sessoes.map((lesson) =>
      lesson.modo === TYPES.TEXT
        ? {
            ...lesson,
            tipo: 'trecho',
            etiquetas: tags,
            campos: { autor: 'Autora', livro: 'Livro', ano: 1999, capitulo: '3', paginas: '10-12' },
          }
        : { ...lesson, etiquetas: tags }
    ),
  });
}

const parse = (xhtml) => new DOMParser().parseFromString(xhtml, 'application/xhtml+xml');
const marks = (doc, name) =>
  [...doc.querySelectorAll(`[data-${name}]`)].map((el) => Number(el.getAttribute(`data-${name}`)));

describe('marcas dos itens no EPUB do Caderno', () => {
  test('o EPUB baixado (padrão) sai sem marcas', () => {
    const { arquivos: files } = buildNotebookEpubFiles(makeNotebook(), { hoje: DAY });
    for (const content of Object.values(files)) {
      if (typeof content === 'string') expect(content).not.toMatch(/data-(item|paragrafo)/);
    }
  });

  test('Palavras: cada item; Texto: o primeiro elemento de cada parágrafo', () => {
    const notebook = makeNotebook();
    const { arquivos: files } = buildNotebookEpubFiles(notebook, {
      hoje: DAY,
      marcarItens: true,
    });
    const chapter = (n) => parse(files[`OEBPS/sessao-${n}.xhtml`]);
    expect(marks(chapter(1), 'item')).toEqual(WORDS.map((_, i) => i));
    const paragraphs = (n) =>
      textParagraphs(notebook.sessoes[n - 1].conteudo.texto).map((_, i) => i);
    expect(marks(chapter(2), 'paragrafo')).toEqual(paragraphs(2));
    // Texto com trechos "Revisar": o parágrafo 1 vira dois elementos; a marca vai no primeiro.
    const marked = chapter(3);
    expect(marks(marked, 'paragrafo')).toEqual([0, 1, 2]);
    const first = marked.querySelector('[data-paragrafo="1"]');
    expect(first.className).toBe('revisar');
    expect(first.textContent).toBe('REVISAROne.');
    expect(first.nextElementSibling.textContent).toBe('Two.');
    expect(first.nextElementSibling.hasAttribute('data-paragrafo')).toBe(false);
    // Texto alinhado: um bloco por trecho; a marca vai no primeiro trecho de cada parágrafo.
    const aligned = chapter(4);
    expect(marks(aligned, 'paragrafo')).toEqual([0, 1]);
    expect(aligned.querySelectorAll('.par')).toHaveLength(3);
  });

  test.each([
    ['sem tipos', makeNotebook],
    ['com tipos, campos e etiquetas (E03)', typedNotebook],
  ])('as seções do visualizador são as páginas do PDF, com os mesmos itens: %s', (_, make) => {
    const notebook = make();
    const map = notebookPageMap(notebook, { jsPDF, rasterize: null, idiomaInterface: 'pt-BR' });
    const { arquivos: files } = buildNotebookEpubFiles(notebook, {
      hoje: DAY,
      idiomaInterface: 'pt-BR',
      marcarItens: true,
    });
    for (const entry of map) {
      const doc = parse(files[`OEBPS/sessao-${entry.numero}.xhtml`]);
      const name = notebook.sessoes[entry.numero - 1].modo === TYPES.TEXT ? 'paragrafo' : 'item';
      const present = new Set(marks(doc, name));
      // Cada item do mapa tem a sua marca no capítulo, e cada seção começa num item dela.
      for (const page of entry.paginas) {
        for (const item of page.itens) expect(present.has(item)).toBe(true);
      }
      const starts = sectionStarts(entry.paginas);
      for (const { pagina, item } of starts) {
        expect(entry.paginas[pagina - 1].itens).toContain(item);
      }
    }
    // O Caderno grande tem lições com mais de uma seção.
    expect(map[0].paginas.length).toBeGreaterThan(1);
    expect(map[1].paginas.length).toBeGreaterThan(1);
  });
});
