/**
 * Tipos no modelo do Caderno (E03 1/2): os campos opcionais `tipo` (Caderno e lição),
 * `campos` e `etiquetas` no validador, a lição nova com o "Estudar" do tipo (Decisão 53b),
 * a regra de idioma (Decisão 64) e as palavras repetidas só no mesmo idioma.
 */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  NOTEBOOK_MESSAGES,
  NotebookError,
  appendLesson,
  createNotebook,
  serializeNotebook,
  validateNotebook,
} from '../js/study/notebook.js';
import { editLesson } from '../js/study/notebook-edit.js';
import { repeatedWords } from '../js/study/notebook-repeated.js';
import { isMixed } from '../js/study/notebook-types.js';
import { MUSIC_TODAY, musicNotebook } from './helpers/music-notebook.js';

const TODAY = new Date(2026, 11, 3, 15, 30);
const words = (itens, idioma = 'en-US') => ({
  conteudo: { tipo: TYPES.WORDS, idioma, itens },
});
const text = (texto, idioma = 'en-US') => ({ conteudo: { tipo: TYPES.TEXT, idioma, texto } });
const english = () =>
  createNotebook({ titulo: 'Inglês', idioma: 'en' }, words(['ticket', 'train']), { hoje: TODAY });

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return null;
}
const expectError = (fn, key) => {
  const error = errorOf(fn);
  expect(error).toBeInstanceOf(NotebookError);
  expect(error.motivo).toBe(key);
  expect(error.message).toBe(NOTEBOOK_MESSAGES[key]);
};
const withLesson = (notebook, change) => ({
  ...notebook,
  sessoes: [change(notebook.sessoes[0]), ...notebook.sessoes.slice(1)],
});

describe('Caderno de hoje (sem os campos)', () => {
  test('continua igual: nenhum campo novo aparece', () => {
    const c = english();
    expect(c).not.toHaveProperty('tipo');
    expect(c.sessoes[0]).not.toHaveProperty('tipo');
    expect(c.sessoes[0]).not.toHaveProperty('campos');
    expect(c.sessoes[0]).not.toHaveProperty('etiquetas');
    expect(c.sessoes[0]).not.toHaveProperty('estudar');
    expect(serializeNotebook(validateNotebook(serializeNotebook(c)))).toBe(serializeNotebook(c));
  });
});

describe('validador: tipo do Caderno', () => {
  test.each([
    'idiomas',
    'musica',
    'poesia',
    'roteiro',
    'livro',
    'frases',
    'anotacoes',
    'culinaria',
    'misto',
  ])('aceita "%s" e o devolve igual', (tipo) => {
    const c = validateNotebook({ ...english(), tipo });
    expect(c.tipo).toBe(tipo);
    expect(Object.keys(c).indexOf('tipo')).toBe(Object.keys(c).indexOf('idioma') + 1);
  });

  test.each([['discografia'], ['outro'], [''], [null], [3]])('recusa %j', (tipo) => {
    expectError(() => validateNotebook({ ...english(), tipo }), 'tipo');
  });
});

describe('validador: tipo da lição', () => {
  test('aceita um tipo compatível com o corpo, inclusive igual ao modo', () => {
    const c = createNotebook({ titulo: 'T', idioma: 'en' }, text('One. Two.'), { hoje: TODAY });
    for (const tipo of ['texto', 'letra', 'poema', 'roteiro', 'trecho', 'receita', 'anotacao']) {
      expect(validateNotebook(withLesson(c, (s) => ({ ...s, tipo }))).sessoes[0].tipo).toBe(tipo);
    }
    expect(
      validateNotebook(withLesson(english(), (s) => ({ ...s, tipo: 'palavras' }))).sessoes[0].tipo
    ).toBe('palavras');
  });

  test.each([['letra'], ['frases'], ['cifra'], ['outro'], [null]])(
    'recusa %j numa lição de palavras',
    (tipo) => {
      expectError(() => validateNotebook(withLesson(english(), (s) => ({ ...s, tipo }))), 'tipo');
    }
  );
});

describe('validador: campos', () => {
  const lyrics = () =>
    withLesson(
      createNotebook({ titulo: 'M', idioma: 'en', tipo: 'musica' }, text('La la.'), {
        hoje: TODAY,
      }),
      (s) => ({ ...s, tipo: 'letra' })
    );
  const withFields = (campos) => withLesson(lyrics(), (s) => ({ ...s, campos }));

  test('aceita qualquer campo do catálogo, de qualquer tipo (Decisão 55d), na ordem do catálogo', () => {
    const c = validateNotebook(
      withFields({ cena: '2', ano: 1965, artista: '  The Beatles  ', tempo: '40 min' })
    );
    expect(c.sessoes[0].campos).toEqual({
      artista: 'The Beatles',
      ano: 1965,
      cena: '2',
      tempo: '40 min',
    });
    expect(Object.keys(c.sessoes[0].campos)).toEqual(['artista', 'ano', 'cena', 'tempo']);
  });

  test('objeto vazio continua vazio (ida e volta idêntica)', () => {
    expect(validateNotebook(withFields({})).sessoes[0].campos).toEqual({});
  });

  test.each([
    [{ desconhecido: 'x' }, 'campo'],
    [{ artista: '' }, 'campo'],
    [{ artista: '   ' }, 'campo'],
    [{ artista: 'x'.repeat(201) }, 'campo'],
    [{ artista: 3 }, 'campo'],
    [{ ano: 0 }, 'ano'],
    [{ ano: 10000 }, 'ano'],
    [{ ano: 1965.5 }, 'ano'],
    [{ ano: '1965' }, 'ano'],
    [{ data: '17/12/2026' }, 'data'],
    [{ data: '2026-02-30' }, 'data'],
    [{ data: 20261217 }, 'data'],
    [[], 'campo'],
    ['x', 'campo'],
  ])('recusa %j', (campos, key) => {
    expectError(() => validateNotebook(withFields(campos)), key);
  });

  test('a data do Diário (Prompt 3): AAAA-MM-DD de uma data real, guardada como veio', () => {
    expect(validateNotebook(withFields({ data: '2026-12-17' })).sessoes[0].campos).toEqual({
      data: '2026-12-17',
    });
  });

  test('limites aceitos: 200 caracteres e anos 1 e 9999', () => {
    expect(
      validateNotebook(withFields({ artista: 'x'.repeat(200), ano: 1 })).sessoes[0].campos.ano
    ).toBe(1);
    expect(validateNotebook(withFields({ ano: 9999 })).sessoes[0].campos.ano).toBe(9999);
  });
});

describe('validador: etiquetas', () => {
  const withTags = (etiquetas) => withLesson(english(), (s) => ({ ...s, etiquetas }));

  test('lista vazia continua vazia; as etiquetas saem sem espaços nas pontas', () => {
    expect(validateNotebook(withTags([])).sessoes[0].etiquetas).toEqual([]);
    expect(validateNotebook(withTags([' violão ', 'anos 60'])).sessoes[0].etiquetas).toEqual([
      'violão',
      'anos 60',
    ]);
  });

  test('limites aceitos: 20 etiquetas de 40 caracteres; o "·" sem espaços é permitido', () => {
    const tags = Array.from({ length: 20 }, (_, i) => `${i}`.padEnd(40, 'x'));
    expect(validateNotebook(withTags(tags)).sessoes[0].etiquetas).toHaveLength(20);
    expect(validateNotebook(withTags(['paral·lel'])).sessoes[0].etiquetas).toEqual(['paral·lel']);
  });

  test.each([
    [['Violão', 'violão'], 'etiquetaRepetida'],
    [['é', 'é'], 'etiquetaRepetida'],
    [[' a', 'A '], 'etiquetaRepetida'],
    [Array.from({ length: 21 }, (_, i) => `t${i}`), 'muitasEtiquetas'],
    [['x'.repeat(41)], 'etiqueta'],
    [[''], 'etiqueta'],
    [['  '], 'etiqueta'],
    [['a\nb'], 'etiqueta'],
    [['a · b'], 'etiqueta'],
    [[3], 'etiqueta'],
    ['violão', 'etiqueta'],
  ])('recusa %j', (etiquetas, key) => {
    expectError(() => validateNotebook(withTags(etiquetas)), key);
  });
});

describe('ida e volta e Caderno misto', () => {
  test('o Caderno de Música volta idêntico pelo JSON, com os campos na ordem da lição', () => {
    const c = musicNotebook();
    const json = serializeNotebook(c);
    expect(serializeNotebook(validateNotebook(json))).toBe(json);
    expect(Object.keys(c.sessoes[0])).toEqual([
      'id',
      'modo',
      'titulo',
      'dataCriacao',
      'horaCriacao',
      'dataRevisao',
      'etapaRevisao',
      'tipo',
      'estudar',
      'etiquetas',
      'campos',
      'conteudo',
    ]);
    expect(isMixed(c)).toBe(true);
  });
});

describe('lição nova: "Estudar" pelo tipo do Caderno (Decisão 53b)', () => {
  test('Idiomas: sem o campo (estudar), como hoje', () => {
    const c = appendLesson(english(), words(['bus']), { hoje: TODAY });
    expect(c.sessoes.at(-1)).not.toHaveProperty('estudar');
    expect(c.sessoes.at(-1)).not.toHaveProperty('tipo');
  });

  test('outro tipo: nasce sem "Estudar", com o tipo igual ao modo (sem o campo)', () => {
    const c = createNotebook({ titulo: 'M', idioma: 'en', tipo: 'musica' }, text('La.'), {
      hoje: TODAY,
    });
    expect(c.tipo).toBe('musica');
    expect(c.sessoes[0].estudar).toBe(false);
    const next = appendLesson(c, text('Lo.'), { hoje: TODAY });
    expect(next.sessoes.at(-1).estudar).toBe(false);
    expect(next.sessoes.at(-1)).not.toHaveProperty('tipo');
  });

  test('createNotebook recusa um tipo fora do catálogo', () => {
    expectError(
      () =>
        createNotebook({ titulo: 'M', idioma: 'en', tipo: 'discografia' }, text('La.'), {
          hoje: TODAY,
        }),
      'tipo'
    );
  });
});

describe('idioma (Decisão 64)', () => {
  test('tipo Idiomas recusa outro idioma ao acrescentar e ao validar', () => {
    const error = errorOf(() => appendLesson(english(), words(['casa'], 'pt-BR'), { hoje: TODAY }));
    expect(error.motivo).toBe('outroIdioma');
    const c = english();
    expectError(
      () =>
        validateNotebook(
          withLesson(c, (s) => ({
            ...s,
            conteudo: { ...s.conteudo, idioma: 'ko-KR', idiomaOrigem: 'ko-KR' },
          }))
        ),
      'idiomaLicao'
    );
  });

  test('tipo Música aceita lições em coreano e em inglês ao acrescentar e ao validar', () => {
    const c = musicNotebook();
    expect(c.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-GB', 'ko-KR', 'pt-BR', 'en-US']);
    const more = appendLesson(c, text('안녕하세요.', 'ko-KR'), { hoje: MUSIC_TODAY });
    expect(more.sessoes.at(-1).conteudo.idioma).toBe('ko-KR');
    expect(more.sessoes.at(-1).estudar).toBe(false);
  });

  test('editar a variante: no tipo Idiomas só dentro da base; no Música, qualquer idioma', () => {
    const c = english();
    expectError(
      () => editLesson(c, c.sessoes[0].id, { variante: 'ko-KR' }, { hoje: TODAY }),
      'idiomaLicao'
    );
    expect(
      editLesson(c, c.sessoes[0].id, { variante: 'en-GB' }, { hoje: TODAY }).sessoes[0].conteudo
        .idioma
    ).toBe('en-GB');
    const m = musicNotebook();
    const edited = editLesson(m, m.sessoes[0].id, { variante: 'ja-JP' }, { hoje: MUSIC_TODAY });
    expect(edited.sessoes[0].conteudo.idioma).toBe('ja-JP');
    expect(edited.sessoes[0].campos).toEqual(m.sessoes[0].campos);
    expectError(
      () => editLesson(m, m.sessoes[0].id, { variante: 'xx-XX' }, { hoje: MUSIC_TODAY }),
      'idiomaLicao'
    );
  });
});

describe('palavras repetidas só entre lições do mesmo idioma', () => {
  test('mesmo idioma-base (en-US e en-GB) continua repetida; outro idioma, não', () => {
    let c = createNotebook(
      { titulo: 'Misto', idioma: 'en', tipo: 'misto' },
      words(['casa', 'sol']),
      {
        hoje: TODAY,
      }
    );
    c = appendLesson(c, words(['casa'], 'pt-BR'), { hoje: TODAY });
    c = appendLesson(c, words(['sol'], 'en-GB'), { hoje: TODAY });
    const repeated = repeatedWords(c);
    expect(repeated.get(c.sessoes[1].id)).toEqual([]);
    expect(repeated.get(c.sessoes[2].id)).toEqual([
      { indice: 0, item: 'sol', origem: { id: c.sessoes[0].id, numero: 1 } },
    ]);
  });
});
