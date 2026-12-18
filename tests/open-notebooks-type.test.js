/**
 * "Editar Caderno", "Tornar Misto" e "Desfazer" no card "Cadernos abertos" (E12, Decisão 73):
 * a entrada em memória, o tipo anterior só na visita e a versão nova uma vez por download.
 */
import { describe, expect, test } from 'vitest';
import { saveLessonEdit } from '../js/study/lesson-details.js';
import { notebookEntry } from '../js/pdf/importer.js';
import { isMixed } from '../js/study/notebook-types.js';
import { turnMixed } from '../js/study/notebook-type-change.js';
import {
  appendOpenLesson,
  applyOpenEdit,
  applyOpenNotebookEdit,
  downloadVersion,
  emptyOpenNotebooksState,
  markDownloaded,
  registerCreatedNotebook,
  registerOpenNotebook,
  showsEditedBadge,
  undoOpenMixed,
} from '../js/study/open-notebooks.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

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
const opened = (notebook = music()) =>
  registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(notebook, 'musicas.json'))
    .notebooks[0];

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return null;
}

describe('"Novo conteúdo" de outro tipo no card', () => {
  test('com "Tornar Misto": o Caderno vira Misto, a lição entra e o tipo anterior fica guardado', () => {
    const entry = appendOpenLesson(opened(), recipe, { hoje: LATER, turnMixed: true });
    expect(entry.caderno.tipo).toBe('misto');
    expect(entry.caderno.sessoes.at(-1).tipo).toBe('receita');
    expect(entry.previousType).toBe('musica');
    expect(entry.caderno.diasEstudo).toEqual(['2026-12-12', '2026-12-14']);
    expect(entry.caderno.versaoConteudo).toBe(1);
    expect(showsEditedBadge(entry)).toBe(true);
  });

  test('outra lição depois do "Tornar Misto": o tipo anterior continua guardado', () => {
    let entry = appendOpenLesson(opened(), recipe, { hoje: LATER, turnMixed: true });
    entry = appendOpenLesson(entry, { ...recipe, texto: 'Pão de queijo' }, { hoje: LATER });
    expect(entry.caderno.sessoes).toHaveLength(3);
    expect(entry.previousType).toBe('musica');
  });

  test('sem "Tornar Misto": recusada, e a entrada não muda', () => {
    const entry = opened();
    const error = errorOf(() => appendOpenLesson(entry, recipe, { hoje: LATER }));
    expect(error.motivo).toBe('tipoRecusado');
    expect(entry.caderno.tipo).toBe('musica');
    expect(entry.previousType).toBeUndefined();
  });

  test('a lição aceita não mexe no tipo nem no tipo anterior', () => {
    const entry = appendOpenLesson(
      opened(),
      { tipo: 'letra', idioma: 'en-US', texto: 'Hey Jude' },
      { hoje: LATER, turnMixed: false }
    );
    expect(entry.caderno.tipo).toBe('musica');
    expect(entry.previousType).toBeUndefined();
  });
});

describe('"Desfazer" no card', () => {
  test('volta ao tipo anterior, mantém a Receita com a marca e a Receita nova é recusada', () => {
    let entry = appendOpenLesson(opened(), recipe, { hoje: LATER, turnMixed: true });
    entry = undoOpenMixed(entry);
    expect(entry.caderno.tipo).toBe('musica');
    expect(entry.previousType).toBeUndefined();
    expect(entry.caderno.sessoes.map((s) => s.tipo)).toEqual(['letra', 'receita']);
    expect(isMixed(entry.caderno)).toBe(true);
    expect(errorOf(() => appendOpenLesson(entry, recipe, { hoje: LATER })).motivo).toBe(
      'tipoRecusado'
    );
  });

  test('sem tipo anterior, a mesma entrada', () => {
    const entry = opened();
    expect(undoOpenMixed(entry)).toBe(entry);
  });

  test('versão nova uma vez por download, e o dia só pela lição', () => {
    let entry = appendOpenLesson(opened(), recipe, { hoje: LATER, turnMixed: true });
    entry = undoOpenMixed(entry);
    const { versao } = downloadVersion(new Map(), entry, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(2);
    expect(versao.caderno.diasEstudo).toEqual(['2026-12-12', '2026-12-14']);
  });
});

describe('"Editar Caderno" no card', () => {
  test('troca o tipo e o criador sem renomear nem contar o dia; versão nova no download', () => {
    const entry = applyOpenNotebookEdit(opened(), { tipo: 'misto', criador: 'Ana' });
    expect(entry.caderno).toMatchObject({ tipo: 'misto', criador: 'Ana' });
    expect(entry.previousType).toBe('musica');
    expect(entry.renamed).toBeUndefined();
    expect(entry.pendingDownload).toBe(true);
    expect(showsEditedBadge(entry)).toBe(true);
    expect(entry.caderno.diasEstudo).toEqual(['2026-12-12']);
    const { versao } = downloadVersion(new Map(), entry, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(2);
    expect(showsEditedBadge(markDownloaded(entry))).toBe(false);
  });

  test('trocar o título marca o renomeado (o download sai como caderno_<título>)', () => {
    const entry = applyOpenNotebookEdit(opened(), { titulo: 'Receitas' });
    expect(entry.renamed).toBe(true);
    expect(entry.caderno.titulo).toBe('Receitas');
  });

  test('sem mudança, a mesma entrada', () => {
    const entry = opened();
    expect(
      applyOpenNotebookEdit(entry, { titulo: 'Minhas músicas', tipo: 'musica', criador: '' })
    ).toBe(entry);
  });

  test('de Misto para outro tipo fixo: o tipo anterior sai', () => {
    let entry = applyOpenNotebookEdit(opened(), { tipo: 'misto' });
    entry = applyOpenNotebookEdit(entry, { tipo: 'poesia' });
    expect(entry.caderno.tipo).toBe('poesia');
    expect(entry.previousType).toBeUndefined();
  });

  test('o erro do validador sobe e a entrada não muda', () => {
    const entry = opened();
    expect(errorOf(() => applyOpenNotebookEdit(entry, { titulo: '' })).motivo).toBe('titulo');
  });

  test('no Caderno criado e ainda não baixado, a versão continua 1', () => {
    let [entry] = registerCreatedNotebook(emptyOpenNotebooksState(), music()).notebooks;
    entry = applyOpenNotebookEdit(entry, { tipo: 'misto' });
    const { versao } = downloadVersion(new Map(), entry, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(1);
  });
});

describe('tipo anterior em outras entradas', () => {
  test('Caderno criado já Misto pelo aviso: o "Desfazer" volta ao tipo escolhido', () => {
    const notebook = turnMixed(music());
    let [entry] = registerCreatedNotebook(emptyOpenNotebooksState(), notebook, {
      previousType: 'musica',
    }).notebooks;
    expect(entry.previousType).toBe('musica');
    entry = undoOpenMixed(entry);
    expect(entry.caderno.tipo).toBe('musica');
  });

  test('"Editar conteúdo" com "Tornar Misto": o tipo anterior fica guardado', () => {
    const entry = opened();
    const mixed = turnMixed(entry.caderno);
    const edited = saveLessonEdit(
      mixed,
      mixed.sessoes[0].id,
      { detalhes: { tipo: 'poema' } },
      { hoje: LATER }
    );
    const next = applyOpenEdit(entry, edited);
    expect(next.caderno.tipo).toBe('misto');
    expect(next.previousType).toBe('musica');
  });
});
