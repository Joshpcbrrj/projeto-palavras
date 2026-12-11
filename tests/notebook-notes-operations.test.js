import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { MAX_NOTES, NotebookError, createNotebook } from '../js/study/notebook.js';
import {
  NOTE_MESSAGES,
  applyOpenNotes,
  createNote,
  deleteNote,
  editNote,
  setNotesEnabled,
} from '../js/study/notebook-notes.js';
import { newNotebookVersion } from '../js/study/lesson-review.js';
import { downloadVersion } from '../js/study/open-notebooks.js';

const TODAY = new Date(2026, 11, 3, 15, 30);
const LATER = new Date(2026, 11, 9, 8, 0);

const notebook = () =>
  createNotebook(
    { titulo: 'Inglês', idioma: 'en-US' },
    { conteudo: { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket'] } },
    { hoje: TODAY }
  );

const untouched = (before, after) => {
  expect(after.diasEstudo).toEqual(before.diasEstudo);
  expect(after.versaoConteudo).toBe(before.versaoConteudo);
  expect(after.dataAtualizacao).toBe(before.dataAtualizacao);
  expect(after.sessoes).toEqual(before.sessoes);
};

describe('createNote', () => {
  test('acrescenta a nota no fim, com as datas de hoje e zero edições', () => {
    const before = notebook();
    const { caderno: after, nota: note } = createNote(
      before,
      { titulo: ' Diário ', markdown: '# Hoje' },
      { hoje: LATER }
    );
    expect(note).toEqual({
      id: expect.stringMatching(/^[A-Za-z0-9._-]+$/),
      titulo: 'Diário',
      markdown: '# Hoje',
      dataCriacao: '2026-12-09',
      dataEdicao: '2026-12-09',
      edicoes: 0,
    });
    expect(after.notas).toEqual([note]);
    untouched(before, after);
    const second = createNote(after, { titulo: 'B', markdown: '' }, { hoje: LATER });
    expect(second.caderno.notas.map((n) => n.titulo)).toEqual(['Diário', 'B']);
  });

  test('não conta como dia de estudo nem muda a versão', () => {
    const before = notebook();
    const { caderno: after } = createNote(before, { titulo: 'A', markdown: 'x' }, { hoje: LATER });
    expect(after.diasEstudo).not.toContain('2026-12-09');
  });

  test('recusa título vazio e o limite de notas', () => {
    expect(() => createNote(notebook(), { titulo: ' ', markdown: '' })).toThrow(NotebookError);
    const full = {
      ...notebook(),
      notas: Array.from({ length: MAX_NOTES }, (_, i) => ({
        id: `n${i}`,
        titulo: 'x',
        markdown: '',
        dataCriacao: '2026-12-03',
        dataEdicao: '2026-12-03',
        edicoes: 0,
      })),
    };
    expect(() => createNote(full, { titulo: 'A', markdown: '' })).toThrow(/200 notas/);
  });
});

describe('editNote', () => {
  const withNote = () =>
    createNote(notebook(), { titulo: 'Diário', markdown: 'a' }, { hoje: TODAY });

  test('soma uma edição e muda a data da última edição', () => {
    const { caderno: before, nota: note } = withNote();
    const after = editNote(before, note.id, { titulo: 'Diário 2', markdown: 'b' }, { hoje: LATER });
    expect(after.notas[0]).toEqual({
      ...note,
      titulo: 'Diário 2',
      markdown: 'b',
      dataEdicao: '2026-12-09',
      edicoes: 1,
    });
    untouched(before, after);
  });

  test('salvar sem mudança não conta como edição', () => {
    const { caderno: before, nota: note } = withNote();
    expect(editNote(before, note.id, { titulo: ' Diário ', markdown: 'a' }, { hoje: LATER })).toBe(
      before
    );
  });

  test('com duas notas, só a escolhida muda; título que não é texto é recusado', () => {
    const { caderno: first } = withNote();
    const { caderno: both, nota: second } = createNote(
      first,
      { titulo: 'B', markdown: '' },
      { hoje: TODAY }
    );
    const after = editNote(both, second.id, { titulo: 'B', markdown: 'novo' }, { hoje: LATER });
    expect(after.notas.map((n) => n.markdown)).toEqual(['a', 'novo']);
    expect(() => editNote(both, second.id, { titulo: 5, markdown: '' })).toThrow(NotebookError);
  });

  test('nota inexistente', () => {
    const { caderno: before } = withNote();
    expect(() => editNote(before, 'zz', { titulo: 'x', markdown: '' })).toThrow(
      NOTE_MESSAGES.semNota
    );
  });
});

describe('deleteNote', () => {
  test('apaga só a nota escolhida', () => {
    let current = notebook();
    current = createNote(current, { titulo: 'A', markdown: '' }, { hoje: TODAY }).caderno;
    current = createNote(current, { titulo: 'B', markdown: '' }, { hoje: TODAY }).caderno;
    const after = deleteNote(current, current.notas[0].id);
    expect(after.notas.map((n) => n.titulo)).toEqual(['B']);
    untouched(current, after);
    expect(() => deleteNote(after, 'zz')).toThrow(NOTE_MESSAGES.semNota);
  });
});

describe('setNotesEnabled', () => {
  test('desligar esconde sem apagar; religar volta', () => {
    const { caderno: base } = createNote(
      notebook(),
      { titulo: 'A', markdown: '' },
      { hoje: TODAY }
    );
    const off = setNotesEnabled(base, false);
    expect(off.notasAtivas).toBe(false);
    expect(off.notas).toEqual(base.notas);
    untouched(base, off);
    expect(setNotesEnabled(off, true).notasAtivas).toBe(true);
  });

  test('ligar uma seção sem o campo não muda nada; o mesmo valor devolve o mesmo Caderno', () => {
    const base = notebook();
    expect(setNotesEnabled(base, true)).toBe(base);
    const off = setNotesEnabled(base, false);
    expect(setNotesEnabled(off, false)).toBe(off);
  });
});

describe('versão nova uma vez por download', () => {
  test('várias operações somam 1 na versão do arquivo enviado', () => {
    const origin = notebook();
    let current = createNote(origin, { titulo: 'A', markdown: '' }, { hoje: TODAY }).caderno;
    current = editNote(
      current,
      current.notas[0].id,
      { titulo: 'A', markdown: 'x' },
      { hoje: TODAY }
    );
    current = setNotesEnabled(current, false);
    const version = newNotebookVersion(current, origin, { hoje: LATER });
    expect(version.versaoConteudo).toBe(origin.versaoConteudo + 1);
    expect(version.notas[0].markdown).toBe('x');
  });
});

describe('applyOpenNotes: o Caderno aberto com as notas mudadas', () => {
  test('guarda a origem da primeira mudança e marca o download pendente', () => {
    const origin = notebook();
    const entry = { id: origin.id, caderno: origin };
    const first = createNote(origin, { titulo: 'A', markdown: '' }, { hoje: TODAY }).caderno;
    const changed = applyOpenNotes(entry, first);
    expect(changed).toMatchObject({ caderno: first, origin, pendingDownload: true });
    const second = setNotesEnabled(first, false);
    expect(applyOpenNotes(changed, second).origin).toBe(origin);
  });

  test('sem mudança, a mesma entrada', () => {
    const entry = { id: 'x', caderno: notebook() };
    expect(applyOpenNotes(entry, entry.caderno)).toBe(entry);
  });
});

describe('downloadVersion: links das notas regravados', () => {
  test('o link refeito pelo número e título sai com o id; conta como versão nova', () => {
    const origin = notebook();
    const [lesson] = origin.sessoes;
    const withLink = {
      ...origin,
      notas: [
        {
          id: 'n1',
          titulo: 'A',
          markdown: '[x](#licao:velho "Lição 1 · Viagem")',
          dataCriacao: '2026-12-03',
          dataEdicao: '2026-12-03',
          edicoes: 0,
        },
      ],
    };
    const { versao: version } = downloadVersion(
      new Map(),
      { id: origin.id, caderno: withLink },
      { hoje: LATER, idioma: 'en-US' }
    );
    const renamed = {
      ...withLink,
      notas: [{ ...withLink.notas[0], markdown: '[x](#licao:velho)' }],
    };
    const { versao: titled } = downloadVersion(
      new Map(),
      { id: origin.id, caderno: renamed },
      { hoje: LATER, idioma: 'en-US' }
    );
    expect(titled.caderno.notas[0].markdown).toBe('[x](#licao:velho)');
    // O título com o mesmo número e título fica como está, mesmo em outro idioma.
    expect(version.caderno.notas[0].markdown).toBe(`[x](#licao:${lesson.id} "Lição 1 · Viagem")`);
    expect(version.caderno.versaoConteudo).toBe(origin.versaoConteudo + 1);
  });

  test('links em dia: o Caderno sai como está', () => {
    const origin = notebook();
    const { versao: version } = downloadVersion(
      new Map(),
      { id: origin.id, caderno: origin },
      { hoje: LATER }
    );
    expect(version.caderno.versaoConteudo).toBe(origin.versaoConteudo);
  });
});
