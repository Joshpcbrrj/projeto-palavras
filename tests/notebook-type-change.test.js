/**
 * "Editar Caderno", tipo restrito, "Tornar Misto" e "Desfazer" (E12, Decisão 73): as funções
 * puras de js/study/notebook-type-change.js.
 */
import { describe, expect, test } from 'vitest';
import { NOTEBOOK_MESSAGES, NotebookError, validateNotebook } from '../js/study/notebook.js';
import { isMixed, notebookType } from '../js/study/notebook-types.js';
import {
  changeNotebookType,
  editNotebookInfo,
  mixedUndoType,
  needsMixed,
  otherLessonTypes,
  turnMixed,
} from '../js/study/notebook-type-change.js';
import { appendWrittenLesson, createWrittenNotebook } from '../js/study/written-lesson.js';

const TODAY = new Date(2026, 11, 12, 10, 0);
const LATER = new Date(2026, 11, 14, 9, 0);

const music = () =>
  createWrittenNotebook(
    {
      titulo: 'Minhas músicas',
      idioma: 'en-US',
      tipo: 'musica',
      licao: { tipo: 'letra', texto: 'Yesterday, all my troubles' },
    },
    { hoje: TODAY }
  );
const recipe = { tipo: 'receita', idioma: 'pt-BR', texto: 'Bolo de fubá\n2 ovos' };

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return null;
}

describe('tipo restrito', () => {
  test('a lição fora da regra pede "Tornar Misto"; a aceita, não', () => {
    expect(needsMixed(music(), 'receita')).toBe(true);
    expect(needsMixed(music(), 'letra')).toBe(false);
    expect(needsMixed(music(), 'anotacao')).toBe(false);
    expect(needsMixed(turnMixed(music()), 'receita')).toBe(false);
  });

  test('outros tipos: os que o Caderno não aceita, só os do modo do corpo quando há', () => {
    expect(otherLessonTypes('musica')).toEqual([
      'poema',
      'roteiro',
      'trecho',
      'receita',
      'documentacao',
      'diario',
      'livre',
    ]);
    expect(otherLessonTypes('musica', 'palavras')).toEqual([]);
    expect(otherLessonTypes('idiomas', 'texto')).toEqual([
      'letra',
      'poema',
      'roteiro',
      'trecho',
      'receita',
      'anotacao',
      'documentacao',
      'diario',
      'livre',
    ]);
    expect(otherLessonTypes('misto')).toEqual([]);
  });
});

describe('trocar o tipo do Caderno', () => {
  test('"Tornar Misto": o tipo muda, sem versão nova e sem dia de estudo', () => {
    const notebook = music();
    const mixed = turnMixed(notebook);
    expect(mixed.tipo).toBe('misto');
    expect(mixed.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(mixed.dataAtualizacao).toBe(notebook.dataAtualizacao);
    expect(mixed.diasEstudo).toEqual(notebook.diasEstudo);
    expect(mixed.sessoes).toEqual(notebook.sessoes);
    expect(notebook.tipo).toBe('musica');
  });

  test('com "Tornar Misto", a lição de outro tipo entra e conta o dia', () => {
    const appended = appendWrittenLesson(turnMixed(music()), recipe, { hoje: LATER });
    expect(appended.sessoes.at(-1).tipo).toBe('receita');
    expect(appended.diasEstudo).toEqual(['2026-12-12', '2026-12-14']);
  });

  test('sem "Tornar Misto", a lição de outro tipo é recusada e nada muda', () => {
    const notebook = music();
    const error = errorOf(() => appendWrittenLesson(notebook, recipe, { hoje: LATER }));
    expect(error).toBeInstanceOf(NotebookError);
    expect(error.motivo).toBe('tipoRecusado');
    expect(notebook.sessoes).toHaveLength(1);
  });

  test('"Desfazer": volta ao tipo anterior e mantém a lição de outro tipo, com a marca', () => {
    const mixed = appendWrittenLesson(turnMixed(music()), recipe, { hoje: LATER });
    const undone = changeNotebookType(mixed, 'musica');
    expect(undone.tipo).toBe('musica');
    expect(undone.sessoes).toEqual(mixed.sessoes);
    expect(isMixed(undone)).toBe(true);
    expect(needsMixed(undone, 'receita')).toBe(true);
    const again = errorOf(() => appendWrittenLesson(undone, recipe, { hoje: LATER }));
    expect(again.motivo).toBe('tipoRecusado');
  });

  test('para outro tipo fixo: aceita e mantém as lições fora da regra', () => {
    const changed = changeNotebookType(music(), 'poesia');
    expect(changed.tipo).toBe('poesia');
    expect(isMixed(changed)).toBe(true);
    expect(changed.sessoes).toHaveLength(1);
  });

  test('Idiomas: o campo sai (o padrão) e a regra do idioma-base continua', () => {
    const languages = changeNotebookType(music(), 'idiomas');
    expect(Object.hasOwn(languages, 'tipo')).toBe(false);
    expect(notebookType(languages)).toBe('idiomas');
    const mixed = appendWrittenLesson(turnMixed(music()), recipe, { hoje: LATER });
    const error = errorOf(() => changeNotebookType(mixed, 'idiomas'));
    expect(error.motivo).toBe('idiomaLicao');
    expect(error.message).toBe(NOTEBOOK_MESSAGES.idiomaLicao);
  });

  test('tipo fora do catálogo ou reservado é recusado', () => {
    expect(errorOf(() => changeNotebookType(music(), 'discografia')).motivo).toBe('tipo');
    expect(errorOf(() => changeNotebookType(music(), 'nada')).motivo).toBe('tipo');
  });

  test('o mesmo tipo devolve o Caderno igual', () => {
    const notebook = music();
    expect(changeNotebookType(notebook, 'musica')).toEqual(validateNotebook(notebook));
  });
});

describe('"Editar Caderno": título, tipo e criador', () => {
  test('troca os três, sem versão nova e sem dia de estudo', () => {
    const notebook = music();
    const edited = editNotebookInfo(notebook, {
      titulo: ' Receitas e músicas ',
      tipo: 'misto',
      criador: ' Ana ',
    });
    expect(edited).toMatchObject({ titulo: 'Receitas e músicas', tipo: 'misto', criador: 'Ana' });
    expect(edited.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(edited.diasEstudo).toEqual(notebook.diasEstudo);
  });

  test('criador vazio sai; o que não vem fica como está', () => {
    const withCreator = editNotebookInfo(music(), { criador: 'Ana' });
    expect(withCreator.criador).toBe('Ana');
    const without = editNotebookInfo(withCreator, { criador: '   ' });
    expect(Object.hasOwn(without, 'criador')).toBe(false);
    expect(without.titulo).toBe('Minhas músicas');
    expect(without.tipo).toBe('musica');
  });

  test('título vazio é recusado com a mensagem do validador', () => {
    expect(errorOf(() => editNotebookInfo(music(), { titulo: ' ' })).motivo).toBe('titulo');
  });
});

describe('tipo para o "Desfazer"', () => {
  test('o Caderno virou Misto nesta visita: o tipo anterior', () => {
    const original = music();
    expect(mixedUndoType(turnMixed(original), original)).toBe('musica');
  });

  test('sem Misto, já Misto no arquivo ou sem o original: nenhum', () => {
    const original = music();
    expect(mixedUndoType(original, original)).toBeNull();
    expect(mixedUndoType(turnMixed(original), turnMixed(original))).toBeNull();
    expect(mixedUndoType(turnMixed(original), undefined)).toBeNull();
  });
});
