/**
 * Lição escrita no app e Caderno criado na tela inicial (E11, Decisão 71): as funções puras de
 * js/study/written-lesson.js.
 */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { NOTEBOOK_MESSAGES, NotebookError, validateNotebook } from '../js/study/notebook.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  WRITTEN_MESSAGES,
  appendWrittenLesson,
  createWrittenNotebook,
  writtenItems,
  writtenLesson,
  writtenLessonTitle,
} from '../js/study/written-lesson.js';
import { MUSIC_TODAY, musicNotebook } from './helpers/music-notebook.js';

const TODAY = new Date(2026, 11, 12, 10, 0);
const LATER = new Date(2026, 11, 14, 9, 0);

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return null;
}
const expectError = (fn, key, messages = NOTEBOOK_MESSAGES) => {
  const error = errorOf(fn);
  expect(error).toBeInstanceOf(NotebookError);
  expect(error.motivo).toBe(key);
  expect(error.message).toBe(messages[key]);
  return error;
};

describe('itens e título da lição escrita', () => {
  test('um item por linha, sem as linhas vazias, os espaços das pontas e as repetições', () => {
    expect(writtenItems(' look up \n\n  give in\r\nlook up\n')).toEqual(['look up', 'give in']);
    expect(writtenItems('   \n')).toEqual([]);
  });

  test('título: o escrito; sem ele, a primeira linha (até 80 caracteres)', () => {
    expect(writtenLessonTitle(' Minha nota ', 'x')).toBe('Minha nota');
    expect(writtenLessonTitle('', '\n  Primeira   linha  \nsegunda')).toBe('Primeira linha');
    const long = 'a'.repeat(100);
    expect(writtenLessonTitle(undefined, long)).toBe('a'.repeat(80));
  });
});

describe('lição escrita', () => {
  test('Palavras: um pacote do modo Palavras, sem o campo tipo', () => {
    const lesson = writtenLesson({ tipo: 'palavras', idioma: 'en-GB', texto: 'look up\ngive in' });
    expect(lesson).toEqual({
      titulo: 'look up',
      conteudo: {
        tipo: TYPES.WORDS,
        titulo: 'look up',
        idioma: 'en-GB',
        idiomaOrigem: 'en-GB',
        itens: ['look up', 'give in'],
        revisao: null,
      },
    });
  });

  test('Frases: um item por linha', () => {
    const lesson = writtenLesson({
      tipo: 'frases',
      titulo: 'Do dia',
      idioma: 'es-ES',
      texto: 'Hola, ¿qué tal?\nMuy bien.',
    });
    expect(lesson.conteudo).toMatchObject({
      tipo: TYPES.SENTENCES,
      itens: ['Hola, ¿qué tal?', 'Muy bien.'],
    });
    expect(lesson.titulo).toBe('Do dia');
  });

  test('tipos de texto: o texto inteiro, com o tipo, os campos e as etiquetas', () => {
    const lesson = writtenLesson({
      tipo: 'letra',
      idioma: 'pt-BR',
      texto: 'Linha um\nLinha dois',
      campos: { artista: 'X' },
      etiquetas: ['mpb'],
    });
    expect(lesson).toMatchObject({
      tipo: 'letra',
      campos: { artista: 'X' },
      etiquetas: ['mpb'],
      conteudo: { tipo: TYPES.TEXT, texto: 'Linha um\nLinha dois' },
    });
  });

  test('sem conteúdo: recusada', () => {
    expectError(
      () => writtenLesson({ tipo: 'anotacao', idioma: 'pt-BR', texto: '  ' }),
      'vazia',
      WRITTEN_MESSAGES
    );
    expectError(
      () => writtenLesson({ tipo: 'palavras', idioma: 'pt-BR', texto: '\n\n' }),
      'vazia',
      WRITTEN_MESSAGES
    );
  });

  test('sem o texto (undefined): recusada, nos dois modos', () => {
    expect(writtenItems(undefined)).toEqual([]);
    for (const tipo of ['palavras', 'anotacao']) {
      expectError(() => writtenLesson({ tipo, idioma: 'pt-BR' }), 'vazia', WRITTEN_MESSAGES);
    }
  });

  test('tipo fora do catálogo: recusado', () => {
    expectError(() => writtenLesson({ tipo: 'cifra', idioma: 'pt-BR', texto: 'x' }), 'tipo');
  });
});

describe('Caderno criado na tela inicial', () => {
  test('sem mexer nas opções: o mesmo Caderno de antes (Idiomas, escada)', () => {
    const notebook = createWrittenNotebook(
      {
        titulo: 'Inglês',
        idioma: 'en-US',
        licao: { tipo: 'palavras', texto: 'apple\nbanana' },
      },
      { hoje: TODAY }
    );
    const material = {
      tipo: TYPES.WORDS,
      idioma: 'en-US',
      titulo: 'apple',
      itens: ['apple', 'banana'],
    };
    const fromMaterial = createNotebookFromMaterial(material, { titulo: 'Inglês', hoje: TODAY });
    const strip = (c) => ({
      ...c,
      id: '',
      sessoes: c.sessoes.map((s) => ({
        ...s,
        id: '',
        conteudo: { ...s.conteudo, id: '', criadoEm: '' },
      })),
    });
    expect(strip(notebook)).toEqual(strip(fromMaterial));
    expect(notebook).not.toHaveProperty('tipo');
    expect(notebook).not.toHaveProperty('revisao');
    expect(notebook.versaoConteudo).toBe(1);
    expect(notebook.diasEstudo).toEqual(['2026-12-12']);
  });

  test.each([
    ['palavras', 'apple\nbanana', TYPES.WORDS],
    ['frases', 'I am here.\nYou are there.', TYPES.SENTENCES],
    ['texto', 'A short text.\nWith two lines.', TYPES.TEXT],
  ])('Idiomas com uma lição de %s', (type, text, mode) => {
    const notebook = createWrittenNotebook(
      { titulo: 'Inglês', idioma: 'en-GB', licao: { tipo: type, texto: text } },
      { hoje: TODAY }
    );
    expect(notebook.idioma).toBe('en');
    expect(notebook.sessoes[0].modo).toBe(mode);
    expect(notebook.sessoes[0].conteudo.idioma).toBe('en-GB');
    expect(validateNotebook(notebook)).toEqual(notebook);
  });

  test('Misto com uma anotação, sem revisão e com o criador', () => {
    const notebook = createWrittenNotebook(
      {
        titulo: ' Meu caderno ',
        criador: 'Ana',
        idioma: 'pt-BR',
        tipo: 'misto',
        revisao: { modo: 'nenhum' },
        licao: { tipo: 'anotacao', texto: 'Ideias soltas\nde hoje', etiquetas: ['diário'] },
      },
      { hoje: TODAY }
    );
    expect(notebook).toMatchObject({
      titulo: 'Meu caderno',
      criador: 'Ana',
      idioma: 'pt',
      tipo: 'misto',
      revisao: { modo: 'nenhum' },
    });
    expect(notebook.sessoes[0]).toMatchObject({
      tipo: 'anotacao',
      titulo: 'Ideias soltas',
      estudar: false,
      etiquetas: ['diário'],
    });
  });

  test('sem título do Caderno: o título da lição', () => {
    const notebook = createWrittenNotebook(
      {
        titulo: ' ',
        idioma: 'pt-BR',
        tipo: 'musica',
        licao: { tipo: 'letra', titulo: 'Asa branca', texto: 'Quando olhei a terra ardendo' },
      },
      { hoje: TODAY }
    );
    expect(notebook.titulo).toBe('Asa branca');
  });

  test('tipo de lição que o Caderno não aceita: recusado', () => {
    expectError(
      () =>
        createWrittenNotebook({
          titulo: 'I',
          idioma: 'en-US',
          licao: { tipo: 'anotacao', texto: 'nota' },
        }),
      'tipoRecusado'
    );
  });
});

describe('nova lição escrita num Caderno', () => {
  test('acrescenta no fim, com o dia de estudo e a versão + 1 (appendLesson)', () => {
    const notebook = musicNotebook();
    const result = appendWrittenLesson(
      notebook,
      { tipo: 'palavras', idioma: 'en-US', texto: 'trouble\nfar away' },
      { hoje: LATER }
    );
    expect(result.sessoes).toHaveLength(notebook.sessoes.length + 1);
    expect(result.sessoes.at(-1).conteudo.itens).toEqual(['trouble', 'far away']);
    expect(result.diasEstudo).toContain('2026-12-14');
    expect(result.versaoConteudo).toBe(notebook.versaoConteudo + 1);
  });

  test('Idiomas: outra base recusada (Decisão 22); outro tipo de lição recusado', () => {
    const languages = createWrittenNotebook(
      { titulo: 'Inglês', idioma: 'en-US', licao: { tipo: 'palavras', texto: 'a' } },
      { hoje: MUSIC_TODAY }
    );
    const error = errorOf(() =>
      appendWrittenLesson(languages, { tipo: 'palavras', idioma: 'es-ES', texto: 'hola' })
    );
    expect(error.motivo).toBe('outroIdioma');
    expectError(
      () => appendWrittenLesson(languages, { tipo: 'letra', idioma: 'en-US', texto: 'la la' }),
      'tipoRecusado'
    );
  });
});
