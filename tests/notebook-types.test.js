/**
 * Tipos de Caderno e de lição (E03 1/2, Decisões 55, 64 e 69): o catálogo congelado em
 * js/config.js e as regras puras de js/study/notebook-types.js.
 */
import { describe, expect, test } from 'vitest';
import {
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPES,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
  RESERVED_LESSON_TYPES,
  RESERVED_NOTEBOOK_TYPES,
  TYPES,
  UI_LANGUAGES,
} from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import {
  MIXED_MARK,
  TAGS_LABEL,
  TYPE_LABEL,
  acceptedLessonTypes,
  acceptsLessonType,
  fieldName,
  refusedLessons,
  initialStudy,
  isMixed,
  lessonFieldLines,
  lessonTags,
  lessonType,
  lessonTypeMode,
  lessonTypeName,
  notebookType,
  notebookTypeLine,
  notebookTypeName,
  perLessonLanguage,
  suggestedLessonTypes,
  tagKey,
  typeFitsMode,
  typesForMode,
} from '../js/study/notebook-types.js';

const lesson = (modo, extra = {}) => ({ id: 'x', modo, ...extra });

describe('catálogo', () => {
  test('congelado, nos dois níveis', () => {
    for (const value of [
      NOTEBOOK_TYPES,
      LESSON_TYPES,
      LESSON_FIELDS,
      NOTEBOOK_TYPE_CATALOG,
      LESSON_TYPE_CATALOG,
      RESERVED_LESSON_TYPES,
      RESERVED_NOTEBOOK_TYPES,
      ...Object.values(NOTEBOOK_TYPE_CATALOG),
      ...Object.values(LESSON_TYPE_CATALOG),
      ...Object.values(LESSON_FIELDS),
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
  });

  test('tipos de Caderno e de lição (os valores gravados continuam em português)', () => {
    expect(Object.values(NOTEBOOK_TYPES)).toEqual([
      'idiomas',
      'musica',
      'poesia',
      'roteiro',
      'livro',
      'frases',
      'anotacoes',
      'culinaria',
      'documentacao',
      'diario',
      'misto',
    ]);
    expect(Object.values(LESSON_TYPES)).toEqual([
      'palavras',
      'frases',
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
    expect(RESERVED_NOTEBOOK_TYPES).toEqual(['discografia']);
    expect(RESERVED_LESSON_TYPES).toEqual(['cifra']);
    expect(Object.keys(NOTEBOOK_TYPE_CATALOG)).toEqual(Object.values(NOTEBOOK_TYPES));
    expect(Object.keys(LESSON_TYPE_CATALOG)).toEqual(Object.values(LESSON_TYPES));
  });

  test('modo do corpo de cada tipo de lição', () => {
    const modes = Object.fromEntries(
      Object.entries(LESSON_TYPE_CATALOG).map(([type, entry]) => [type, entry.modo])
    );
    expect(modes).toEqual({
      palavras: TYPES.WORDS,
      frases: TYPES.SENTENCES,
      texto: TYPES.TEXT,
      traduzido: TYPES.TEXT,
      letra: TYPES.TEXT,
      poema: TYPES.TEXT,
      roteiro: TYPES.TEXT,
      trecho: TYPES.TEXT,
      receita: TYPES.TEXT,
      anotacao: TYPES.TEXT,
      documentacao: TYPES.TEXT,
      diario: TYPES.TEXT,
      livre: TYPES.TEXT,
    });
  });

  test('campos de cada tipo de lição, todos no catálogo de campos', () => {
    const fields = Object.fromEntries(
      Object.entries(LESSON_TYPE_CATALOG).map(([type, entry]) => [type, entry.campos])
    );
    expect(fields).toEqual({
      palavras: [],
      frases: ['autor', 'obra'],
      texto: [],
      traduzido: [],
      letra: ['artista', 'musica', 'album', 'ano'],
      poema: ['autor', 'obra', 'ano'],
      roteiro: ['obra', 'cena'],
      trecho: ['autor', 'livro', 'ano', 'capitulo', 'paginas'],
      receita: ['cozinha', 'rendimento', 'tempo', 'autor', 'obra'],
      anotacao: [],
      documentacao: [],
      diario: ['data'],
      livre: [],
    });
    const used = new Set(Object.values(fields).flat());
    expect(new Set(Object.keys(LESSON_FIELDS))).toEqual(used);
    expect(LESSON_FIELDS.ano.formato).toBe(FIELD_FORMATS.YEAR);
    expect(LESSON_FIELDS.data.formato).toBe(FIELD_FORMATS.DATE);
    for (const [key, field] of Object.entries(LESSON_FIELDS)) {
      if (key !== 'ano' && key !== 'data') expect(field.formato, key).toBe(FIELD_FORMATS.TEXT);
    }
  });

  test('tipos de lição sugeridos e "Estudar" inicial de cada tipo de Caderno', () => {
    const entries = Object.fromEntries(
      Object.entries(NOTEBOOK_TYPE_CATALOG).map(([type, entry]) => [
        type,
        [entry.licoes, entry.estudar],
      ])
    );
    const all = Object.values(LESSON_TYPES);
    expect(entries).toEqual({
      idiomas: [['palavras', 'frases', 'texto', 'traduzido'], true],
      musica: [['letra'], false],
      poesia: [['poema'], false],
      roteiro: [['roteiro'], false],
      livro: [['trecho'], false],
      frases: [['frases'], false],
      anotacoes: [['anotacao'], false],
      culinaria: [['receita'], false],
      documentacao: [['documentacao'], false],
      diario: [['diario'], false],
      misto: [all, false],
    });
  });

  test.each(Object.keys(UI_LANGUAGES))(
    'nomes, rótulos e marcas em %s, sem nomes repetidos',
    async (language) => {
      const notebookNames = Object.values(NOTEBOOK_TYPE_CATALOG).map((e) => e.nome);
      const lessonNames = Object.values(LESSON_TYPE_CATALOG).map((e) => e.nome);
      const fieldNames = Object.values(LESSON_FIELDS).map((e) => e.nome);
      for (const list of [notebookNames, lessonNames, fieldNames]) {
        const translated = list.map((name) => translate(name, language));
        expect(new Set(translated).size, `${language}: ${translated}`).toBe(translated.length);
      }
      if (language === 'pt-BR') return;
      // A chave existe no catálogo (o espanhol escreve "Idiomas" e o italiano "Misto" igual).
      const { default: catalog } = await import(`../js/i18n/${language}.js`);
      for (const text of [
        ...notebookNames,
        ...lessonNames,
        ...fieldNames,
        TYPE_LABEL,
        MIXED_MARK,
        TAGS_LABEL,
      ]) {
        expect(Object.hasOwn(catalog, text), `${language}: ${text}`).toBe(true);
      }
    }
  );

  test('os nomes dos três tipos de hoje são os nomes dos modos (Caderno de hoje igual)', () => {
    expect(lessonTypeName('palavras', 'pt-BR')).toBe('Palavras');
    expect(lessonTypeName('frases', 'pt-BR')).toBe('Frases');
    expect(lessonTypeName('texto', 'pt-BR')).toBe('Texto');
    expect(lessonTypeName('letra', 'en-US')).toBe('Lyrics');
    expect(notebookTypeName('musica', 'pt-BR')).toBe('Música');
    expect(fieldName('musica', 'pt-BR')).toBe('Título da música');
  });
});

describe('tipo efetivo, com os padrões', () => {
  test('Caderno sem o campo é do tipo Idiomas', () => {
    expect(notebookType({})).toBe('idiomas');
    expect(notebookType({ tipo: 'musica' })).toBe('musica');
  });

  test('lição sem o campo tem o tipo igual ao modo', () => {
    expect(lessonType(lesson('palavras'))).toBe('palavras');
    expect(lessonType(lesson('texto'))).toBe('texto');
    expect(lessonType(lesson('texto', { tipo: 'letra' }))).toBe('letra');
  });

  test('modo de cada tipo e tipos permitidos para cada corpo', () => {
    expect(lessonTypeMode('poema')).toBe('texto');
    expect(lessonTypeMode('frases')).toBe('frases');
    expect(lessonTypeMode('cifra')).toBeNull();
    expect(typesForMode('palavras')).toEqual(['palavras']);
    expect(typesForMode('frases')).toEqual(['frases']);
    expect(typesForMode('texto')).toEqual([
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
    expect(typeFitsMode('letra', 'texto')).toBe(true);
    expect(typeFitsMode('letra', 'frases')).toBe(false);
    expect(typeFitsMode('cifra', 'texto')).toBe(false);
    expect(typeFitsMode('outro', 'texto')).toBe(false);
  });

  test('sugeridos e "Estudar" inicial; tipo desconhecido usa o de Idiomas', () => {
    expect(suggestedLessonTypes('musica')).toEqual(['letra']);
    expect(suggestedLessonTypes(undefined)).toEqual(['palavras', 'frases', 'texto', 'traduzido']);
    expect(initialStudy('idiomas')).toBe(true);
    expect(initialStudy(undefined)).toBe(true);
    expect(initialStudy('musica')).toBe(false);
    expect(initialStudy('misto')).toBe(false);
  });

  test('idioma por lição fora do tipo Idiomas (Decisão 64)', () => {
    expect(perLessonLanguage({})).toBe(false);
    expect(perLessonLanguage({ tipo: 'idiomas' })).toBe(false);
    expect(perLessonLanguage({ tipo: 'musica' })).toBe(true);
    expect(perLessonLanguage({ tipo: 'misto' })).toBe(true);
  });
});

describe('o que cada tipo de Caderno aceita (E11, Decisão 71, regra B)', () => {
  const study = ['palavras', 'frases', 'texto', 'traduzido'];
  const table = {
    idiomas: study,
    musica: ['letra', 'anotacao', ...study],
    poesia: ['poema', 'anotacao', ...study],
    roteiro: ['roteiro', 'anotacao', ...study],
    livro: ['trecho', 'anotacao', ...study],
    frases: ['frases', 'anotacao', 'palavras', 'texto', 'traduzido'],
    anotacoes: ['anotacao', ...study],
    culinaria: ['receita', 'anotacao', ...study],
    documentacao: ['documentacao', 'anotacao', ...study],
    diario: ['diario', 'anotacao', ...study],
    misto: Object.values(LESSON_TYPES),
  };

  test('a tabela inteira: os sugeridos primeiro, sem repetição', () => {
    const result = Object.fromEntries(
      Object.values(NOTEBOOK_TYPES).map((type) => [type, acceptedLessonTypes(type)])
    );
    expect(result).toEqual(table);
    for (const [type, list] of Object.entries(result)) {
      expect(new Set(list).size, type).toBe(list.length);
      expect(list.slice(0, suggestedLessonTypes(type).length)).toEqual(suggestedLessonTypes(type));
    }
  });

  test.each(Object.values(NOTEBOOK_TYPES))('%s: aceita a tabela e recusa o resto', (type) => {
    for (const lessonTypeKey of Object.values(LESSON_TYPES)) {
      expect(acceptsLessonType(type, lessonTypeKey), `${type} × ${lessonTypeKey}`).toBe(
        table[type].includes(lessonTypeKey)
      );
    }
  });

  test('Idiomas recusa Letra, Poema, Receita e Anotação; o Misto aceita tudo', () => {
    for (const type of ['letra', 'poema', 'receita', 'anotacao']) {
      expect(acceptsLessonType('idiomas', type)).toBe(false);
      expect(acceptsLessonType(undefined, type)).toBe(false);
      expect(acceptsLessonType('misto', type)).toBe(true);
    }
    expect(acceptsLessonType('musica', 'receita')).toBe(false);
    expect(acceptsLessonType('musica', 'palavras')).toBe(true);
  });

  test('tipo de lição fora do catálogo (reservado) não é aceito em nenhum tipo', () => {
    expect(acceptsLessonType('misto', 'cifra')).toBe(false);
    expect(acceptsLessonType('musica', 'outro')).toBe(false);
  });

  test('lições que um tipo não aceita (a marca " · Misto")', () => {
    const notebook = {
      sessoes: [
        { id: 'a', modo: 'palavras' },
        { id: 'b', modo: 'texto', tipo: 'receita' },
        { id: 'c', modo: 'texto', tipo: 'letra' },
      ],
    };
    expect(refusedLessons(notebook, 'musica').map((l) => l.id)).toEqual(['b']);
    expect(refusedLessons(notebook, 'idiomas').map((l) => l.id)).toEqual(['b', 'c']);
    expect(refusedLessons(notebook, 'misto')).toEqual([]);
  });
});

describe('Caderno misto calculado', () => {
  const nb = (tipo, sessoes) => ({ ...(tipo ? { tipo } : {}), sessoes });

  test('Idiomas com palavras, frases e texto não é misto', () => {
    expect(isMixed(nb(undefined, [lesson('palavras'), lesson('frases'), lesson('texto')]))).toBe(
      false
    );
  });

  test('uma lição de tipo que o Caderno não aceita torna o Caderno misto (E11)', () => {
    expect(isMixed(nb('musica', [lesson('texto', { tipo: 'letra' })]))).toBe(false);
    expect(
      isMixed(
        nb('musica', [lesson('texto', { tipo: 'letra' }), lesson('texto', { tipo: 'poema' })])
      )
    ).toBe(true);
    expect(isMixed(nb(undefined, [lesson('texto', { tipo: 'poema' })]))).toBe(true);
    expect(isMixed(nb(undefined, [lesson('texto', { tipo: 'anotacao' })]))).toBe(true);
  });

  test('as lições de estudo da língua e a Anotação não tornam misto um tipo fixo (E11)', () => {
    // Uma lição sem o campo, num Caderno de Música, é do tipo "texto": aceito pela regra B.
    expect(isMixed(nb('musica', [lesson('texto')]))).toBe(false);
    expect(
      isMixed(
        nb('musica', [
          lesson('palavras'),
          lesson('frases'),
          lesson('texto', { tipo: 'anotacao' }),
          lesson('texto', { tipo: 'letra' }),
        ])
      )
    ).toBe(false);
  });

  test('o tipo Misto nunca leva a marca: o próprio tipo já diz', () => {
    expect(isMixed(nb('misto', [lesson('palavras'), lesson('texto', { tipo: 'receita' })]))).toBe(
      false
    );
  });

  test('linha "Tipo": o nome, com a marca quando misto', () => {
    expect(notebookTypeLine(nb(undefined, [lesson('palavras')]), 'pt-BR')).toBe('Idiomas');
    expect(notebookTypeLine(nb('musica', [lesson('texto', { tipo: 'poema' })]), 'pt-BR')).toBe(
      'Música · Misto'
    );
    expect(notebookTypeLine(nb('misto', [lesson('palavras')]), 'en-US')).toBe(
      translate('Misto', 'en-US')
    );
  });
});

describe('campos e etiquetas da lição', () => {
  test('só os campos preenchidos do tipo atual, na ordem do catálogo', () => {
    const l = lesson('texto', {
      tipo: 'letra',
      campos: { ano: 1965, autor: 'guardado de outro tipo', artista: 'The Beatles' },
    });
    expect(lessonFieldLines(l, 'pt-BR')).toEqual([
      ['Artista', 'The Beatles'],
      ['Ano', '1965'],
    ]);
    expect(lessonFieldLines(lesson('texto'), 'pt-BR')).toEqual([]);
    // Tipo desconhecido (reservado): nenhum campo aparece.
    const reserved = lesson('texto', { tipo: 'cifra', campos: { artista: 'X' } });
    expect(lessonFieldLines(reserved, 'pt-BR')).toEqual([]);
  });

  test('nome de tipo desconhecido: o próprio identificador', () => {
    expect(lessonTypeName('cifra', 'pt-BR')).toBe('cifra');
  });

  test('etiquetas: a lista ou vazia; a chave ignora maiúsculas, espaços e a forma Unicode', () => {
    expect(lessonTags(lesson('palavras'))).toEqual([]);
    expect(lessonTags(lesson('palavras', { etiquetas: ['a'] }))).toEqual(['a']);
    expect(tagKey(' Violão ')).toBe(tagKey('violão'));
    expect(tagKey('é')).toBe(tagKey('é'));
    expect(tagKey('Ä')).toBe('ä');
  });
});
