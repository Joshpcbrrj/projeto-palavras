/**
 * A Nota de cada conteúdo (Prompt 3, parte 2b): o campo opcional `notaConteudo`, no pacote
 * quando o conteúdo é avulso e na lição quando está num Caderno, nunca nos dois. Sem a Nota,
 * os arquivos continuam iguais aos de antes.
 */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { MAX_NOTE_SIZE, contentNoteText } from '../js/contracts/fields.js';
import { createPackage, decodePackage, encodePackage } from '../js/contracts/package.js';
import { contentFromLesson, saveContentEdit } from '../js/study/content-edit.js';
import {
  contentChanged,
  contentFromPackage,
  contentLessonInput,
  contentPackage,
  contentPreview,
  newContent,
} from '../js/study/content-editor.js';
import { saveLessonEdit } from '../js/study/lesson-details.js';
import { appendLesson, serializeNotebook, validateNotebook } from '../js/study/notebook.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { createProgress, parseProgress, serializeProgress } from '../js/study/progress.js';
import { studyExportPackage, textExportPackage } from '../js/study/study-export.js';
import { appendWrittenLesson, createWrittenNotebook } from '../js/study/written-lesson.js';
import { prepareExportPackage } from '../js/services/export.js';

const DAY = new Date(2026, 11, 12, 9, 0);
const LATER = new Date(2026, 11, 18, 9, 0);
const NOTE = '## Lembrar\n\n- **forno** a 180 graus';

const recipe = (extra = {}) => ({
  ...newContent('receita', { idioma: 'pt-BR', hoje: DAY }),
  titulo: 'Bolo',
  texto: 'Bater tudo.',
  ...extra,
});
const recipes = (note) =>
  createWrittenNotebook(
    {
      titulo: 'Receitas',
      idioma: 'pt-BR',
      tipo: 'culinaria',
      licao: contentLessonInput(recipe(note === undefined ? {} : { notaConteudo: note })),
    },
    { hoje: DAY }
  );
const words = (extra = {}) =>
  createPackage({
    tipo: TYPES.WORDS,
    titulo: 'Casa',
    idioma: 'en-US',
    itens: ['door', 'window'],
    ...extra,
  });
const reason = (fn) => {
  try {
    fn();
  } catch (error) {
    return error.motivo;
  }
  return null;
};

describe('contentNoteText', () => {
  test('junta as quebras de linha e tira as linhas vazias das pontas, sem mexer no recuo', () => {
    expect(contentNoteText('\r\n \r\n  - um\r\n- dois  \n\n')).toBe('  - um\n- dois');
    expect(contentNoteText(' \n ')).toBe('');
    expect(contentNoteText(undefined)).toBe('');
  });
});

describe('pacote avulso', () => {
  test('a Nota vai no pacote e volta igual do código guardado no PDF e no EPUB', () => {
    const pkg = words({ notaConteudo: NOTE });
    expect(pkg.notaConteudo).toBe(NOTE);
    expect(decodePackage(encodePackage(pkg)).notaConteudo).toBe(NOTE);
  });

  test('sem Nota, o pacote não tem o campo', () => {
    for (const value of [undefined, null, '', ' \n ', 42, ['a']]) {
      expect(words({ notaConteudo: value })).not.toHaveProperty('notaConteudo');
    }
  });

  test('no limite entra inteira; acima, um arquivo alheio perde só o campo, sem corte', () => {
    expect(words({ notaConteudo: 'a'.repeat(MAX_NOTE_SIZE) }).notaConteudo).toHaveLength(10000);
    const over = words({ notaConteudo: 'a'.repeat(MAX_NOTE_SIZE + 1) });
    expect(over).not.toHaveProperty('notaConteudo');
    expect(over.itens).toEqual(['door', 'window']);
  });
});

describe('lição do Caderno', () => {
  test('a Nota fica na lição, fora do pacote dela, e volta igual do JSON', () => {
    const notebook = recipes(NOTE);
    const [lesson] = notebook.sessoes;
    expect(lesson.notaConteudo).toBe(NOTE);
    expect(lesson.conteudo).not.toHaveProperty('notaConteudo');
    const again = validateNotebook(serializeNotebook(notebook));
    expect(again).toEqual(validateNotebook(notebook));
    expect(again.sessoes[0].notaConteudo).toBe(NOTE);
  });

  test('sem Nota, a lição não tem o campo', () => {
    expect(recipes().sessoes[0]).not.toHaveProperty('notaConteudo');
    expect(recipes('  ').sessoes[0]).not.toHaveProperty('notaConteudo');
  });

  test('o material avulso entra no Caderno com a Nota na lição, em Idiomas também', () => {
    const [lesson] = createNotebookFromMaterial(words({ notaConteudo: NOTE }), {
      hoje: DAY,
      licao: { tipo: TYPES.WORDS },
    }).sessoes;
    expect(lesson.notaConteudo).toBe(NOTE);
    expect(lesson.conteudo).not.toHaveProperty('notaConteudo');
  });

  test('um pacote com Nota acrescentado direto leva a Nota para a lição', () => {
    const notebook = appendLesson(
      createNotebookFromMaterial(words(), { hoje: DAY }),
      { conteudo: words({ notaConteudo: NOTE }) },
      { hoje: DAY }
    );
    expect(notebook.sessoes[1].notaConteudo).toBe(NOTE);
    expect(notebook.sessoes[1].conteudo).not.toHaveProperty('notaConteudo');
  });

  test('acima do limite, vazia, de outro tipo ou dentro do pacote da lição: recusada', () => {
    const withNote = (value) => {
      const notebook = structuredClone(recipes());
      notebook.sessoes[0].notaConteudo = value;
      return notebook;
    };
    expect(reason(() => validateNotebook(withNote('a'.repeat(MAX_NOTE_SIZE))))).toBeNull();
    expect(reason(() => validateNotebook(withNote('a'.repeat(MAX_NOTE_SIZE + 1))))).toBe(
      'notaGrande'
    );
    for (const value of ['', ' \n', 3, null]) {
      expect(reason(() => validateNotebook(withNote(value)))).toBe('nota');
    }
    const inside = structuredClone(recipes());
    inside.sessoes[0].conteudo.notaConteudo = NOTE;
    expect(reason(() => validateNotebook(inside))).toBe('nota');
  });

  test('acrescentar com a Nota grande demais recusa, sem cortar', () => {
    const notaConteudo = 'a'.repeat(MAX_NOTE_SIZE + 1);
    expect(reason(() => contentLessonInput(recipe({ notaConteudo })))).toBe('notaGrande');
    const lesson = { ...contentLessonInput(recipe()), idioma: 'pt-BR', notaConteudo };
    expect(reason(() => appendWrittenLesson(recipes(), lesson, { hoje: DAY }))).toBe('notaGrande');
  });
});

describe('editor geral', () => {
  test('o conteúdo novo começa sem Nota, e escrever só a Nota já é uma mudança', () => {
    const blank = newContent('poema', { idioma: 'pt-BR', hoje: DAY });
    expect(blank.notaConteudo).toBe('');
    expect(contentChanged({ ...blank, notaConteudo: 'x' }, blank)).toBe(true);
  });

  test('salvar avulso e reabrir mantêm a Nota; apagada, o campo sai', () => {
    const pkg = contentPackage(recipe({ notaConteudo: `\n${NOTE}\n` }));
    expect(pkg.notaConteudo).toBe(NOTE);
    const again = contentFromPackage(pkg);
    expect(again.notaConteudo).toBe(NOTE);
    expect(contentPackage({ ...again, notaConteudo: '' })).not.toHaveProperty('notaConteudo');
    expect(contentFromPackage(contentPackage(recipe())).notaConteudo).toBe('');
  });

  test('em Idiomas, o título e a Nota mudam; o resto do pacote fica', () => {
    const opened = contentFromPackage(words({ notas: ['madeira', ''] }));
    const pkg = contentPackage({ ...opened, titulo: 'Lar', notaConteudo: NOTE });
    expect(pkg).toEqual({ ...opened.pacote, titulo: 'Lar', notaConteudo: NOTE });
    const cleared = contentPackage({ ...contentFromPackage(pkg), notaConteudo: ' ' });
    expect(cleared).not.toHaveProperty('notaConteudo');
    expect(contentLessonInput({ ...opened, notaConteudo: NOTE }).material.notaConteudo).toBe(NOTE);
  });

  test('acima do limite, o avulso é recusado em todos os tipos', () => {
    const notaConteudo = 'a'.repeat(MAX_NOTE_SIZE + 1);
    expect(reason(() => contentPackage(recipe({ notaConteudo })))).toBe('notaGrande');
    expect(reason(() => contentPackage({ ...contentFromPackage(words()), notaConteudo }))).toBe(
      'notaGrande'
    );
  });

  test('a prévia leva a Nota limpa', () => {
    expect(contentPreview(recipe({ notaConteudo: '\nx\n' }), 'pt-BR').notaConteudo).toBe('x');
    expect(contentPreview(recipe(), 'pt-BR').notaConteudo).toBe('');
  });
});

describe('editar no Caderno', () => {
  test('mudar só a Nota gera a versão nova, sem dia de estudo', () => {
    const notebook = recipes(NOTE);
    const id = notebook.sessoes[0].id;
    const content = contentFromLesson(notebook, id);
    expect(content.notaConteudo).toBe(NOTE);
    const saved = saveContentEdit(
      notebook,
      id,
      { ...content, notaConteudo: 'outra' },
      { hoje: LATER }
    );
    expect(saved.sessoes[0].notaConteudo).toBe('outra');
    expect(saved.sessoes[0].conteudo).toEqual(notebook.sessoes[0].conteudo);
    expect(saved.versaoConteudo).toBe(2);
    expect(saved.diasEstudo).toEqual(['2026-12-12']);
  });

  test('apagar a Nota tira o campo; não mexer em nada é recusado', () => {
    const notebook = recipes(NOTE);
    const id = notebook.sessoes[0].id;
    const content = contentFromLesson(notebook, id);
    const saved = saveContentEdit(notebook, id, { ...content, notaConteudo: '' }, { hoje: LATER });
    expect(saved.sessoes[0]).not.toHaveProperty('notaConteudo');
    expect(reason(() => saveContentEdit(notebook, id, content, { hoje: LATER }))).toBe(
      'semMudanca'
    );
    const big = { ...content, notaConteudo: 'a'.repeat(MAX_NOTE_SIZE + 1) };
    expect(reason(() => saveContentEdit(notebook, id, big, { hoje: LATER }))).toBe('notaGrande');
  });

  test('quem edita sem mandar a Nota não a apaga', () => {
    const notebook = recipes(NOTE);
    const id = notebook.sessoes[0].id;
    const { notaConteudo: _nota, ...content } = contentFromLesson(notebook, id);
    const saved = saveContentEdit(
      notebook,
      id,
      { ...content, texto: 'Bater menos.' },
      { hoje: LATER }
    );
    expect(saved.sessoes[0].conteudo.texto).toBe('Bater menos.');
    expect(saved.sessoes[0].notaConteudo).toBe(NOTE);
  });

  test('no diálogo de Idiomas: a Nota muda sem dia de estudo e fica ao editar os itens', () => {
    const notebook = createNotebookFromMaterial(words(), { hoje: DAY });
    const id = notebook.sessoes[0].id;
    const noted = saveLessonEdit(
      notebook,
      id,
      { detalhes: { notaConteudo: NOTE } },
      { hoje: LATER }
    );
    expect(noted.sessoes[0].notaConteudo).toBe(NOTE);
    expect(noted.diasEstudo).toEqual(['2026-12-12']);
    const more = saveLessonEdit(
      noted,
      id,
      { conteudo: { acrescentar: ['roof'] }, detalhes: { etiquetas: ['casa'] } },
      { hoje: LATER }
    );
    expect(more.sessoes[0].notaConteudo).toBe(NOTE);
    expect(more.sessoes[0].conteudo.itens).toEqual(['door', 'window', 'roof']);
  });
});

describe('a Nota do avulso acompanha o estudo', () => {
  test('no Marcador, na exportação com e sem tradução e nas telas de estudo', async () => {
    const pkg = words({ notaConteudo: NOTE, traducao: ['porta', 'janela'] });
    const bookmark = parseProgress(serializeProgress(createProgress({ data: pkg, now: DAY })));
    expect(bookmark.material.notaConteudo).toBe(NOTE);
    const { pacote } = await prepareExportPackage(pkg, { translate: false });
    expect(pacote.notaConteudo).toBe(NOTE);

    const study = {
      tipo: TYPES.WORDS,
      material: pkg,
      availableItems: pkg.itens,
      config: { idioma: 'en-US' },
      sessao: { itens: pkg.itens },
      marcacoesEscuta: new Map(),
      progressByItem: new Map(),
      contextsByItem: new Map(),
      meaningsByItem: new Map(),
      notesByItem: new Map(),
      favoritesByItem: new Set(),
    };
    const choices = {
      days: 0,
      selection: 'todos',
      title: '',
      seen: [],
      understood: [],
      review: [],
    };
    expect(studyExportPackage(study, choices).notaConteudo).toBe(NOTE);
    expect(studyExportPackage({ ...study, material: null }, choices).notaConteudo).toBeUndefined();

    const text = {
      titulo: 'T',
      idioma: 'en-US',
      texto: 'One.',
      material: { notaConteudo: NOTE },
      marcacoesTexto: new Set(),
      ladderSpeeds: [],
      reader: {},
    };
    expect(textExportPackage(text, { days: 0 }).notaConteudo).toBe(NOTE);
    expect(
      textExportPackage({ ...text, material: null }, { days: 0 }).notaConteudo
    ).toBeUndefined();
  });
});
