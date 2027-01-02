/**
 * Editor geral do conteúdo (Prompt 3, 1/2; Decisões 80e, 81f e 83): os tipos que ele edita, a
 * rota de cada um, o conteúdo novo com a data de hoje no Diário, a troca de tipo que guarda os
 * campos, a prévia do livro, a lição pronta, o Caderno sugerido e o "Adicionar ao caderno" com
 * "Onde entra".
 */
import { describe, expect, test } from 'vitest';
import { LESSON_TYPE_CATALOG, UI_LANGUAGES } from '../js/config.js';
import {
  CONTENT_EDITOR_TEXTS,
  END_POSITION,
  POSITION_TEXTS,
  TITLE_LINE,
  addContentToOpen,
  changeContentType,
  contentChanged,
  contentFromExcerpt,
  contentLesson,
  contentLessonInput,
  contentPackage,
  contentPreview,
  contentRoute,
  currentFields,
  editorTypes,
  isEditorType,
  newContent,
  notebookTypeFor,
  positionOptions,
} from '../js/study/content-editor.js';
import { NotebookError } from '../js/study/notebook.js';
import { emptyOpenNotebooksState, registerCreatedNotebook } from '../js/study/open-notebooks.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

const TODAY = new Date(2026, 11, 17, 9, 0);
const diary = (extra = {}) => ({
  ...newContent('diario', { idioma: 'pt-BR', hoje: TODAY }),
  ...extra,
});

/** Caderno aberto com as lições dadas (o primeiro texto cria o Caderno). */
function openWith(type, texts) {
  const notebook = createWrittenNotebook(
    { titulo: 'Meu', idioma: 'pt-BR', tipo: type, licao: { tipo: 'anotacao', texto: texts[0] } },
    { hoje: TODAY }
  );
  let entry = registerCreatedNotebook(emptyOpenNotebooksState(), notebook).notebooks[0];
  for (const text of texts.slice(1)) {
    const lesson = { tipo: 'anotacao', texto: text, idioma: 'pt-BR' };
    entry = addContentToOpen(entry, lesson, { hoje: TODAY });
  }
  return entry;
}
const bodies = (entry) => entry.caderno.sessoes.map((lesson) => lesson.conteudo.texto);

describe('tipos do editor geral e rotas', () => {
  test('os tipos de corpo em texto, menos o Texto de Idiomas (Decisão 83)', () => {
    expect(editorTypes()).toEqual([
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
    for (const type of ['palavras', 'frases', 'texto']) expect(isEditorType(type)).toBe(false);
    expect(isEditorType('diario')).toBe(true);
  });

  test('um tipo novo no catálogo entra no editor sem mexer na tela', () => {
    const catalog = {
      ...LESSON_TYPE_CATALOG,
      noticia: { nome: 'Notícia', modo: 'texto', campos: [] },
    };
    expect(editorTypes(catalog).at(-1)).toBe('noticia');
  });

  test('uma rota por tipo: conteudo/<tipo>', () => {
    expect(contentRoute('diario')).toBe('conteudo/diario');
  });
});

describe('conteúdo novo e troca de tipo', () => {
  test('o Diário vem com a data de hoje (Decisão 81f); os outros, com os campos vazios', () => {
    expect(diary()).toEqual({
      tipo: 'diario',
      idioma: 'pt-BR',
      titulo: '',
      texto: '',
      campos: { data: '2026-12-17' },
      notaConteudo: '',
      traducoes: {},
    });
    expect(newContent('letra', { idioma: 'en-US', hoje: TODAY }).campos).toEqual({});
    // Sem `hoje`, a data do dia.
    expect(newContent('diario', { idioma: 'pt-BR' }).campos.data).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('trocar o tipo guarda os campos escritos e dá os valores iniciais do tipo novo', () => {
    const lyrics = { ...newContent('letra', { idioma: 'en-US' }), campos: { artista: 'Beatles' } };
    const asDiary = changeContentType(lyrics, 'diario', { hoje: TODAY });
    expect(asDiary.campos).toEqual({ artista: 'Beatles', data: '2026-12-17' });
    expect(currentFields(asDiary)).toEqual({ data: '2026-12-17' });
    const back = changeContentType(asDiary, 'letra');
    expect(currentFields(back)).toEqual({ artista: 'Beatles' });
    // A data já escrita não volta para a de hoje.
    expect(changeContentType(diary({ campos: { data: '2020-01-01' } }), 'diario').campos.data).toBe(
      '2020-01-01'
    );
  });

  test('campos do tipo atual, na ordem do catálogo, sem os vazios', () => {
    const lyrics = {
      ...newContent('letra', { idioma: 'en-US' }),
      campos: { ano: '1965', artista: ' ', musica: 'Help', obra: 'fora do tipo' },
    };
    expect(currentFields(lyrics)).toEqual({ musica: 'Help', ano: 1965 });
  });

  test('mudança desde o conteúdo novo: título, texto, idioma ou campo do tipo', () => {
    const initial = diary();
    expect(contentChanged(initial, initial)).toBe(false);
    expect(
      contentChanged({ ...initial, campos: { ...initial.campos, artista: '' } }, initial)
    ).toBe(false);
    expect(contentChanged({ ...initial, texto: 'Hoje' }, initial)).toBe(true);
    expect(contentChanged({ ...initial, campos: { data: '2026-12-18' } }, initial)).toBe(true);
  });
});

describe('prévia do livro e lição pronta', () => {
  test('"Título: …", "Tipo: …", os campos e o corpo, no idioma da interface', () => {
    const content = diary({ titulo: '  Um dia  ', texto: 'Linha 1\r\nLinha 2\n\n' });
    expect(contentPreview(content, 'pt-BR')).toEqual({
      titulo: 'Um dia',
      tipo: 'Diário',
      campos: [['Data', '2026-12-17']],
      texto: 'Linha 1\nLinha 2',
      trechos: [],
      notaConteudo: '',
    });
    expect(contentPreview(content, 'en-US')).toMatchObject({
      tipo: 'Journal',
      campos: [['Date', '2026-12-17']],
    });
    expect(TITLE_LINE).toBe('Título');
  });

  test('a lição pronta para o Caderno, com os campos do tipo', () => {
    const lesson = contentLesson(diary({ titulo: 'Um dia', texto: 'Hoje choveu.' }));
    expect(lesson).toMatchObject({
      titulo: 'Um dia',
      tipo: 'diario',
      campos: { data: '2026-12-17' },
    });
    expect(lesson.conteudo.texto).toBe('Hoje choveu.');
    const free = contentLesson({ ...newContent('livre', { idioma: 'pt-BR' }), texto: 'Ideia' });
    expect(free).not.toHaveProperty('campos');
  });

  test('conteúdo vazio ou data inválida: o erro do Caderno', () => {
    expect(() => contentLesson(diary())).toThrow(NotebookError);
    expect(() => contentLesson(diary({ texto: 'x', campos: { data: '2026-02-30' } }))).toThrow(
      NotebookError
    );
  });

  test('a entrada para criar o Caderno ou acrescentar: sem o idioma, com os campos', () => {
    expect(contentLessonInput(diary({ titulo: 'T', texto: 'x' }))).toEqual({
      tipo: 'diario',
      titulo: 'T',
      texto: 'x',
      campos: { data: '2026-12-17' },
    });
    expect(contentLessonInput({ ...newContent('livre', { idioma: 'pt-BR' }), texto: 'x' })).toEqual(
      { tipo: 'livre', titulo: '', texto: 'x' }
    );
  });
});

describe('conteúdo com o trecho de um arquivo (Prompt 5, parte 2)', () => {
  const CHORDS = '      G          C\nO sol entrou\n\n   D7\nfim';

  test('a cifra fica com os espaços iguais no editor, na prévia, no avulso e no Caderno', () => {
    const content = contentFromExcerpt('letra', {
      titulo: 'Canção',
      texto: `\n${CHORDS}\n`,
      idioma: 'pt-BR',
    });
    expect(content.texto).toBe(CHORDS);
    expect(contentPreview(content, 'pt-BR').texto).toBe(CHORDS);
    expect(contentPackage(content).texto).toBe(CHORDS);
    expect(contentLesson(content).conteudo.texto).toBe(CHORDS);
  });

  test('os campos do arquivo entram no tipo que os tem e esperam a troca nos outros', () => {
    const campos = { autor: 'Ana', livro: 'O mar', capitulo: 'Um' };
    const excerpt = { titulo: 'O mar — Um', texto: 'Oi', idioma: 'pt-BR', campos };
    expect(currentFields(contentFromExcerpt('trecho', excerpt))).toEqual(campos);
    const note = contentFromExcerpt('anotacao', excerpt);
    expect(currentFields(note)).toEqual({});
    expect(currentFields(changeContentType(note, 'trecho'))).toEqual(campos);
    const diary = contentFromExcerpt('diario', excerpt, { hoje: new Date(2026, 11, 31) });
    expect(diary.campos.data).toBe('2026-12-31');
  });
});

describe('"Adicionar ao caderno"', () => {
  test('o Caderno sugerido: o que sugere o tipo; o Conteúdo livre, só o Misto (D4)', () => {
    expect(notebookTypeFor('letra')).toBe('musica');
    expect(notebookTypeFor('diario')).toBe('diario');
    expect(notebookTypeFor('documentacao')).toBe('documentacao');
    expect(notebookTypeFor('anotacao')).toBe('anotacoes');
    expect(notebookTypeFor('livre')).toBe('misto');
  });

  test('"Onde entra": no fim (o padrão), no início e depois de cada lição menos a última', () => {
    const entry = openWith('misto', ['a', 'b', 'c']);
    expect(positionOptions(entry.caderno)).toEqual([
      { value: END_POSITION, texto: POSITION_TEXTS.fim },
      { value: '0', texto: POSITION_TEXTS.inicio },
      { value: '1', texto: POSITION_TEXTS.depois, n: 1 },
      { value: '2', texto: POSITION_TEXTS.depois, n: 2 },
    ]);
    expect(positionOptions(openWith('misto', ['a']).caderno)).toHaveLength(2);
  });

  test('o conteúdo entra na posição escolhida, com a versão nova no download', () => {
    const lesson = { tipo: 'anotacao', texto: 'novo', idioma: 'pt-BR' };
    const entry = openWith('misto', ['a', 'b', 'c']);
    expect(bodies(addContentToOpen(entry, lesson))).toEqual(['a', 'b', 'c', 'novo']);
    expect(bodies(addContentToOpen(entry, lesson, { posicao: END_POSITION }))).toEqual([
      'a',
      'b',
      'c',
      'novo',
    ]);
    expect(bodies(addContentToOpen(entry, lesson, { posicao: '0' }))).toEqual([
      'novo',
      'a',
      'b',
      'c',
    ]);
    expect(bodies(addContentToOpen(entry, lesson, { posicao: '2' }))).toEqual([
      'a',
      'b',
      'novo',
      'c',
    ]);
    expect(bodies(addContentToOpen(entry, lesson, { posicao: '3' }))).toEqual([
      'a',
      'b',
      'c',
      'novo',
    ]);
    expect(addContentToOpen(entry, lesson, { hoje: TODAY }).pendingDownload).toBe(true);
  });

  test('tipo que o Caderno não aceita: recusa, ou "Tornar Misto" quando pedido', () => {
    const entry = openWith('anotacoes', ['a']);
    const free = { tipo: 'livre', texto: 'x', idioma: 'pt-BR' };
    expect(() => addContentToOpen(entry, free)).toThrow(NotebookError);
    const mixed = addContentToOpen(entry, free, { turnMixed: true, posicao: '0' });
    expect(mixed.caderno.tipo).toBe('misto');
    expect(bodies(mixed)).toEqual(['x', 'a']);
  });
});

describe('textos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    const texts = [...Object.values(CONTENT_EDITOR_TEXTS), ...Object.values(POSITION_TEXTS)];
    for (const text of texts) {
      expect(Object.hasOwn(catalog, text), `${language}: ${text}`).toBe(true);
    }
  });
});
