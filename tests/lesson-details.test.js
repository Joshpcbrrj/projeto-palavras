/**
 * Tipo, campos e etiquetas nas telas (E03 2/2, Decisões 53, 55, 64 e 69): as regras puras de
 * js/study/lesson-details.js que os diálogos de criar, acrescentar e editar usam.
 */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  NOTEBOOK_MESSAGES,
  NotebookError,
  createNotebook,
  validateNotebook,
} from '../js/study/notebook.js';
import { EDIT_MESSAGES } from '../js/study/notebook-edit.js';
import { MANAGE_MESSAGES } from '../js/study/notebook-manage.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';
import {
  addTag,
  applyLessonDetails,
  defaultLessonType,
  lessonDetails,
  lessonDetailsPatch,
  lessonTypeOptions,
  mergeFieldValues,
  notebookChoices,
  removeTag,
  saveLessonEdit,
  tagSuggestions,
  typeFieldKeys,
} from '../js/study/lesson-details.js';
import { MUSIC_TODAY, musicNotebook } from './helpers/music-notebook.js';

const LATER = new Date(2026, 11, 9, 9, 0);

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
};

describe('tipos de lição oferecidos', () => {
  test('Música e Texto: só os aceitos (regra B, E11), a letra primeiro', () => {
    expect(lessonTypeOptions('musica', TYPES.TEXT)).toEqual([
      'letra',
      'anotacao',
      'texto',
      'traduzido',
    ]);
    expect(lessonTypeOptions('culinaria', TYPES.TEXT)).toEqual([
      'receita',
      'anotacao',
      'texto',
      'traduzido',
    ]);
  });

  test('Misto: todos os compatíveis com o corpo', () => {
    expect(lessonTypeOptions('misto', TYPES.TEXT)).toEqual([
      'texto',
      'traduzido',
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
  });

  test('sem o modo do corpo (lição escrita no app): todos os aceitos pelo tipo', () => {
    expect(lessonTypeOptions('idiomas')).toEqual(['palavras', 'frases', 'texto', 'traduzido']);
    expect(lessonTypeOptions('musica')).toEqual([
      'letra',
      'anotacao',
      'palavras',
      'frases',
      'texto',
      'traduzido',
    ]);
  });

  test('só os compatíveis com o corpo: Palavras não oferece a letra', () => {
    expect(lessonTypeOptions('musica', TYPES.WORDS)).toEqual(['palavras']);
    expect(lessonTypeOptions('idiomas', TYPES.SENTENCES)).toEqual(['frases']);
  });

  test('Idiomas aceita Palavras, Frases, Texto e Texto com tradução (decisão do dono, 12/12/2026)', () => {
    expect(lessonTypeOptions('idiomas', TYPES.TEXT)).toEqual(['texto', 'traduzido']);
    expect(lessonTypeOptions('idiomas', TYPES.WORDS)).toEqual(['palavras']);
    expect(lessonTypeOptions(undefined, TYPES.TEXT)).toEqual(['texto', 'traduzido']);
  });

  test('padrão: o primeiro sugerido que combina; sem nenhum, o tipo do modo', () => {
    expect(defaultLessonType('musica', TYPES.TEXT)).toBe('letra');
    expect(defaultLessonType('culinaria', TYPES.TEXT)).toBe('receita');
    expect(defaultLessonType('musica', TYPES.WORDS)).toBe('palavras');
    expect(defaultLessonType('idiomas', TYPES.TEXT)).toBe('texto');
    expect(defaultLessonType('misto', TYPES.SENTENCES)).toBe('frases');
  });

  test('campos de cada tipo, na ordem do catálogo', () => {
    expect(typeFieldKeys('letra')).toEqual(['artista', 'musica', 'album', 'ano']);
    expect(typeFieldKeys('texto')).toEqual([]);
    // Tipo reservado (a cifra, Decisão 69c) ou fora do catálogo: nenhum campo.
    expect(typeFieldKeys('cifra')).toEqual([]);
  });
});

describe('opções da criação', () => {
  test('sem mexer: o Caderno de antes, sem tipo e sem modo', () => {
    expect(notebookChoices({})).toEqual({});
    expect(notebookChoices({ tipo: 'idiomas', revisao: { modo: 'escada' } })).toEqual({});
  });

  test('outro tipo e outro modo ficam gravados', () => {
    expect(notebookChoices({ tipo: 'musica', revisao: { modo: 'nenhum' } })).toEqual({
      tipo: 'musica',
      revisao: { modo: 'nenhum' },
    });
    expect(notebookChoices({ revisao: { modo: 'intervalo', dias: 7 } })).toEqual({
      revisao: { modo: 'intervalo', dias: 7 },
    });
  });
});

describe('campos do formulário', () => {
  test('muda só os campos do tipo atual e guarda os outros (Decisão 55d)', () => {
    const fields = { artista: 'guardado', autor: 'Drummond', ano: 1928 };
    expect(
      mergeFieldValues(fields, 'poema', { autor: ' Carlos ', obra: 'Alguma poesia', ano: '1930' })
    ).toEqual({
      artista: 'guardado',
      autor: 'Carlos',
      obra: 'Alguma poesia',
      ano: 1930,
    });
  });

  test('campo esvaziado sai; sem nenhum campo, undefined', () => {
    expect(mergeFieldValues({ autor: 'A' }, 'poema', { autor: '  ' })).toBeUndefined();
    expect(mergeFieldValues(undefined, 'texto', {})).toBeUndefined();
  });

  test('ano que não é número fica como texto, para o validador recusar', () => {
    expect(mergeFieldValues({}, 'letra', { ano: '19x5' })).toEqual({ ano: '19x5' });
  });
});

describe('etiquetas', () => {
  test('acrescentar tira os espaços das pontas', () => {
    expect(addTag(['rock'], '  anos 60 ')).toEqual(['rock', 'anos 60']);
  });

  test('repetida recusada, sem diferenciar maiúsculas', () => {
    expectError(() => addTag(['Rock'], 'rock'), 'etiquetaRepetida');
  });

  test('vazia, longa demais ou com o separador recusada', () => {
    expectError(() => addTag([], '   '), 'etiqueta');
    expectError(() => addTag([], 'x'.repeat(41)), 'etiqueta');
    expectError(() => addTag([], 'a · b'), 'etiqueta');
  });

  test('a 21ª é recusada', () => {
    const tags = Array.from({ length: 20 }, (_, i) => `t${i}`);
    expectError(() => addTag(tags, 'mais'), 'muitasEtiquetas');
  });

  test('tirar uma etiqueta', () => {
    expect(removeTag(['rock', 'Jazz'], 'jazz')).toEqual(['rock']);
  });

  test('sugestões: as já usadas no Caderno, sem as da lição', () => {
    const notebook = musicNotebook();
    expect(tagSuggestions(notebook, [])).toEqual(['violão', 'anos 60', 'k-pop']);
    expect(tagSuggestions(notebook, ['K-POP'])).toEqual(['violão', 'anos 60']);
  });
});

describe('detalhes da lição', () => {
  test('efetivos: tipo, campos e etiquetas, com os padrões', () => {
    const [en, , , words] = musicNotebook().sessoes;
    expect(lessonDetails(en)).toEqual({
      tipo: 'letra',
      campos: { artista: 'The Beatles', musica: 'Yesterday', album: 'Help!', ano: 1965 },
      etiquetas: ['violão', 'anos 60'],
    });
    expect(lessonDetails(words)).toEqual({ tipo: 'palavras', campos: {}, etiquetas: [] });
  });

  test('para gravar: sem o tipo igual ao modo, sem campos e etiquetas vazios', () => {
    expect(lessonDetailsPatch({ tipo: 'texto', campos: {}, etiquetas: [] }, TYPES.TEXT)).toEqual(
      {}
    );
    expect(
      lessonDetailsPatch({ tipo: 'letra', campos: { ano: 1965 }, etiquetas: ['x'] }, TYPES.TEXT)
    ).toEqual({
      tipo: 'letra',
      etiquetas: ['x'],
      campos: { ano: 1965 },
    });
    expect(lessonDetailsPatch(undefined, TYPES.TEXT)).toEqual({});
  });
});

describe('aplicar tipo, campos e etiquetas', () => {
  test('trocar o tipo guarda os campos que o tipo novo não usa', () => {
    const notebook = musicNotebook();
    const id = notebook.sessoes[0].id;
    const result = applyLessonDetails(notebook, id, { tipo: 'anotacao' });
    expect(result.sessoes[0].tipo).toBe('anotacao');
    expect(result.sessoes[0].campos).toEqual(notebook.sessoes[0].campos);
    expect(result.sessoes[0].etiquetas).toEqual(notebook.sessoes[0].etiquetas);
  });

  test('não muda versão, data de atualização nem dias de estudo', () => {
    const notebook = musicNotebook();
    const result = applyLessonDetails(notebook, notebook.sessoes[0].id, { etiquetas: [] });
    expect(result.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(result.dataAtualizacao).toBe(notebook.dataAtualizacao);
    expect(result.diasEstudo).toEqual(notebook.diasEstudo);
    expect(result.sessoes[0]).not.toHaveProperty('etiquetas');
  });

  test('voltar ao tipo do modo tira o campo tipo', () => {
    const notebook = musicNotebook();
    const result = applyLessonDetails(notebook, notebook.sessoes[0].id, { tipo: 'texto' });
    expect(result.sessoes[0]).not.toHaveProperty('tipo');
    expect(validateNotebook(result)).toEqual(result);
  });

  test('tipo incompatível com o corpo recusado', () => {
    const notebook = musicNotebook();
    expectError(
      () => applyLessonDetails(notebook, notebook.sessoes[3].id, { tipo: 'letra' }),
      'tipo'
    );
  });

  test('trocar para um tipo que o Caderno não aceita: recusado (E11)', () => {
    const notebook = musicNotebook();
    expectError(
      () => applyLessonDetails(notebook, notebook.sessoes[0].id, { tipo: 'receita' }),
      'tipoRecusado'
    );
  });

  test('lição de arquivo antigo fora da regra: as etiquetas mudam sem trocar o tipo', () => {
    const notebook = musicNotebook();
    // O poema do Caderno de Música de teste vem de fora da regra (a marca " · Misto").
    const result = applyLessonDetails(notebook, notebook.sessoes[2].id, { etiquetas: ['x'] });
    expect(result.sessoes[2]).toMatchObject({ tipo: 'poema', etiquetas: ['x'] });
  });

  test('etiquetas repetidas recusadas', () => {
    const notebook = musicNotebook();
    expectError(
      () => applyLessonDetails(notebook, notebook.sessoes[0].id, { etiquetas: ['a', 'A'] }),
      'etiquetaRepetida'
    );
  });

  test('lição que não está no Caderno', () => {
    expectError(() => applyLessonDetails(musicNotebook(), 'nada', {}), 'semLicao', EDIT_MESSAGES);
  });

  test('o Caderno recebido não muda', () => {
    const notebook = musicNotebook();
    const copy = structuredClone(notebook);
    applyLessonDetails(notebook, notebook.sessoes[0].id, { tipo: 'anotacao', etiquetas: [] });
    expect(notebook).toEqual(copy);
  });
});

describe('salvar a edição', () => {
  test('só tipo, campos ou etiquetas: versão nova uma vez, sem dia de estudo', () => {
    const notebook = musicNotebook();
    const id = notebook.sessoes[0].id;
    const result = saveLessonEdit(
      notebook,
      id,
      { detalhes: { tipo: 'anotacao' } },
      { hoje: LATER }
    );
    expect(result.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(result.dataAtualizacao).toBe('2026-12-09');
    expect(result.diasEstudo).toEqual(notebook.diasEstudo);
    expect(result.sessoes[0].tipo).toBe('anotacao');
  });

  test('com o conteúdo também: dia de estudo e versão + 1, uma vez só', () => {
    const notebook = musicNotebook();
    const id = notebook.sessoes[0].id;
    const result = saveLessonEdit(
      notebook,
      id,
      { conteudo: { paragrafos: 'Suddenly.' }, detalhes: { etiquetas: ['nova'] } },
      { hoje: LATER }
    );
    expect(result.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(result.diasEstudo).toContain('2026-12-09');
    expect(result.sessoes[0].etiquetas).toEqual(['nova']);
    expect(result.sessoes[0].conteudo.texto).toMatch(/Suddenly\.$/);
  });

  test('sem mudança nenhuma: recusado', () => {
    const notebook = musicNotebook();
    const id = notebook.sessoes[0].id;
    expectError(
      () => saveLessonEdit(notebook, id, { detalhes: lessonDetails(notebook.sessoes[0]) }),
      'semMudanca',
      EDIT_MESSAGES
    );
  });

  test('erro do conteúdo continua aparecendo', () => {
    const notebook = musicNotebook();
    const id = notebook.sessoes[3].id;
    expectError(
      () => saveLessonEdit(notebook, id, { conteudo: { remover: [0, 1] } }),
      'licaoVazia',
      EDIT_MESSAGES
    );
  });
});

describe('lição nova com tipo, campos e etiquetas', () => {
  test('createNotebook grava os detalhes e o modo de revisão', () => {
    const notebook = createNotebook(
      { titulo: 'Músicas', idioma: 'en', tipo: 'musica', revisao: { modo: 'nenhum' } },
      {
        conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', texto: 'Hello there.' },
        tipo: 'letra',
        etiquetas: [' rock '],
        campos: { artista: 'X', ano: 1999 },
      },
      { hoje: MUSIC_TODAY }
    );
    expect(notebook.revisao).toEqual({ modo: 'nenhum' });
    const [lesson] = notebook.sessoes;
    expect(lesson).toMatchObject({
      tipo: 'letra',
      estudar: false,
      etiquetas: ['rock'],
      campos: { artista: 'X', ano: 1999 },
    });
    expect(validateNotebook(notebook)).toEqual(notebook);
  });

  test('tipo da lição incompatível recusado na criação', () => {
    expectError(
      () =>
        createNotebook(
          { titulo: 'M', idioma: 'en', tipo: 'musica' },
          { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['a'] }, tipo: 'letra' }
        ),
      'tipo'
    );
  });

  test('tipo que o Caderno não aceita recusado ao criar e ao acrescentar (E11)', () => {
    const note = { tipo: TYPES.TEXT, idioma: 'en-US', texto: 'Uma nota.' };
    expectError(
      () => createNotebook({ titulo: 'I', idioma: 'en' }, { conteudo: note, tipo: 'anotacao' }),
      'tipoRecusado'
    );
    expectError(
      () =>
        createNotebook(
          { titulo: 'M', idioma: 'en', tipo: 'musica' },
          { conteudo: note, tipo: 'receita' }
        ),
      'tipoRecusado'
    );
    const mixed = createNotebook(
      { titulo: 'X', idioma: 'en', tipo: 'misto' },
      { conteudo: note, tipo: 'receita' }
    );
    expect(mixed.sessoes[0].tipo).toBe('receita');
    expectError(
      () => appendLessonFromMaterial(musicNotebook(), note, { licao: { tipo: 'receita' } }),
      'tipoRecusado'
    );
    const languages = createNotebookFromMaterial({ ...note, titulo: 'T' });
    expectError(
      () => appendLessonFromMaterial(languages, note, { licao: { tipo: 'letra' } }),
      'tipoRecusado'
    );
  });

  test('do material: tipo, modo e a lição com os detalhes; sem opções, o de antes', () => {
    const material = { tipo: TYPES.TEXT, idioma: 'en-US', titulo: 'Song', texto: 'Hello there.' };
    const plain = createNotebookFromMaterial(material, { hoje: MUSIC_TODAY });
    expect(plain).not.toHaveProperty('tipo');
    expect(plain).not.toHaveProperty('revisao');
    expect(plain.sessoes[0]).not.toHaveProperty('estudar');
    const music = createNotebookFromMaterial(material, {
      hoje: MUSIC_TODAY,
      tipo: 'musica',
      revisao: { modo: 'escada' },
      licao: { tipo: 'letra', campos: { artista: 'X' }, etiquetas: ['rock'] },
    });
    expect(music.tipo).toBe('musica');
    expect(music).not.toHaveProperty('revisao');
    expect(music.sessoes[0]).toMatchObject({
      tipo: 'letra',
      estudar: false,
      campos: { artista: 'X' },
      etiquetas: ['rock'],
    });
  });

  test('do material: intervalo fixo gravado; fora de 1 a 360 dias, a mensagem do modo', () => {
    const material = { tipo: TYPES.WORDS, idioma: 'en-US', titulo: 'W', itens: ['a'] };
    const created = createNotebookFromMaterial(material, {
      hoje: MUSIC_TODAY,
      revisao: { modo: 'intervalo', dias: 7 },
    });
    expect(created.revisao).toEqual({ modo: 'intervalo', dias: 7 });
    expectError(
      () => createNotebookFromMaterial(material, { revisao: { modo: 'intervalo', dias: 361 } }),
      'modoRevisao',
      MANAGE_MESSAGES
    );
  });

  test('acrescentar do material com os detalhes, em outro idioma (Decisão 64)', () => {
    const notebook = musicNotebook();
    const result = appendLessonFromMaterial(
      notebook,
      { tipo: TYPES.TEXT, idioma: 'es-ES', titulo: 'Canción', texto: 'Hola, amigo.' },
      { hoje: LATER, licao: { tipo: 'letra', etiquetas: ['latina'], campos: { ano: 2001 } } }
    );
    expect(result.sessoes.at(-1)).toMatchObject({
      tipo: 'letra',
      estudar: false,
      etiquetas: ['latina'],
      campos: { ano: 2001 },
    });
  });

  test('modo de revisão inválido recusado na criação', () => {
    expectError(
      () =>
        createNotebook(
          { titulo: 'M', idioma: 'en', revisao: { modo: 'intervalo', dias: 0 } },
          { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['a'] } }
        ),
      'corrompido'
    );
  });
});
