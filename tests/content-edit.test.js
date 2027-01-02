/**
 * Editar um conteúdo do Caderno no editor geral (Prompt 3, parte 1c; Decisões 83a e 85): que
 * conteúdo abre no editor, o conteúdo a partir da lição, os trechos com a tradução e a marcação
 * que os acompanham pelo texto (D2), o salvar (dia de estudo só quando o corpo muda) e os tipos
 * do "Novo conteúdo" (D3).
 */
import { describe, expect, test } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import {
  CONTENT_EDIT_MESSAGES,
  contentFromLesson,
  editTypes,
  missingTranslations,
  newLessonTypes,
  opensInEditor,
  saveContentEdit,
} from '../js/study/content-edit.js';
import { contentPackage, editorTypes } from '../js/study/content-editor.js';
import { NotebookError, validateNotebook } from '../js/study/notebook.js';
import { passageRows } from '../js/study/passage-translations.js';
import { appendWrittenLesson, createWrittenNotebook } from '../js/study/written-lesson.js';
import { NEW_LESSON_TYPE_TEXTS } from '../js/ui/newLessonType.js';

const DAY = new Date(2026, 11, 12, 9, 0);
const LATER = new Date(2026, 11, 18, 9, 0);

const notebook = (tipo, licao, idioma = 'pt-BR') =>
  createWrittenNotebook({ titulo: 'Meu caderno', idioma, tipo, licao }, { hoje: DAY });

const recipes = () =>
  notebook('culinaria', {
    tipo: 'receita',
    titulo: 'Bolo',
    texto: 'Bater tudo.',
    campos: { cozinha: 'Mineira', autor: 'Vó' },
    etiquetas: ['bolos'],
  });

/** Um Poema com três trechos, tradução alinhada e o segundo trecho marcado "Revisar". */
function poem() {
  const nb = notebook(
    'poesia',
    { tipo: 'poema', titulo: 'Caminho', texto: 'Uno camina. Dos caminan. Tres caminan.' },
    'es-ES'
  );
  const [lesson] = nb.sessoes;
  return validateNotebook({
    ...nb,
    sessoes: [
      {
        ...lesson,
        conteudo: {
          ...lesson.conteudo,
          traducaoAlinhada: ['Um caminha.', 'Dois caminham.', 'Três caminham.'],
          marcacoesTexto: [1],
        },
      },
    ],
  });
}

const lessonOf = (nb) => nb.sessoes[0];

describe('que conteúdo abre no editor geral', () => {
  test('todo tipo menos os de Idiomas (Decisão 83a)', () => {
    expect(opensInEditor(lessonOf(recipes()))).toBe(true);
    const words = notebook('idiomas', { tipo: 'palavras', texto: 'apple' }, 'en-US');
    expect(opensInEditor(lessonOf(words))).toBe(false);
    const text = notebook('misto', { tipo: 'texto', texto: 'Um texto.' });
    expect(opensInEditor(lessonOf(text))).toBe(false);
  });

  test('ao editar, o seletor traz também o Texto de Idiomas (D5)', () => {
    expect(editTypes()).toEqual([...editorTypes(), 'texto']);
  });
});

describe('o conteúdo do editor a partir da lição', () => {
  test('tipo, idioma, título, campos, etiquetas, corpo e a lição', () => {
    const nb = recipes();
    const content = contentFromLesson(nb, lessonOf(nb).id);
    expect(content).toMatchObject({
      tipo: 'receita',
      idioma: 'pt-BR',
      titulo: 'Bolo',
      texto: 'Bater tudo.',
      campos: { cozinha: 'Mineira', autor: 'Vó' },
      etiquetas: ['bolos'],
      traducoes: {},
      licao: { id: lessonOf(nb).id, numero: 1, conteudo: lessonOf(nb).conteudo },
    });
  });

  test('lição fora do Caderno: recusada', () => {
    expect(() => contentFromLesson(recipes(), 'nada')).toThrow(NotebookError);
  });
});

describe('os trechos acompanham o texto (D2)', () => {
  const original = () => lessonOf(poem()).conteudo;

  test('trecho igual fica com a tradução e a marcação, mesmo em outro lugar', () => {
    const rows = passageRows(original(), 'Dos caminan. Uno camina. Cuatro.', 'es-ES');
    expect(rows.map((r) => [r.trecho, r.traducao, r.marcado, r.novo])).toEqual([
      ['Dos caminan.', 'Dois caminham.', true, false],
      ['Uno camina.', 'Um caminha.', false, false],
      ['Cuatro.', '', false, true],
    ]);
  });

  test('o que a pessoa escreveu vale sobre a tradução antiga; espaços não mudam o trecho', () => {
    const rows = passageRows(original(), 'Uno   camina.\r\nCinco.', 'es-ES', {
      'Uno camina.': 'Um anda.',
      'Cinco.': 'Cinco.',
    });
    expect(rows.map((r) => [r.chave, r.traducao, r.novo])).toEqual([
      ['Uno camina.', 'Um anda.', false],
      ['Cinco.', 'Cinco.', true],
    ]);
  });

  test('trecho repetido: cada um usa uma vez a origem dele', () => {
    const rows = passageRows(original(), 'Uno camina. Uno camina.', 'es-ES');
    expect(rows.map((r) => r.novo)).toEqual([false, true]);
  });

  test('sem tradução alinhada nem marcações: tudo vazio e sem marca', () => {
    const nb = recipes();
    const rows = passageRows(lessonOf(nb).conteudo, 'Bater tudo. Assar.', 'pt-BR');
    expect(rows.map((r) => [r.traducao, r.marcado, r.novo])).toEqual([
      ['', false, false],
      ['', false, true],
    ]);
  });

  test('quantas traduções faltam (0 sem tradução alinhada)', () => {
    const nb = poem();
    const content = contentFromLesson(nb, lessonOf(nb).id);
    expect(missingTranslations(content)).toBe(0);
    expect(missingTranslations({ ...content, texto: `${content.texto} Cuatro. Cinco.` })).toBe(2);
    const other = recipes();
    const plain = contentFromLesson(other, lessonOf(other).id);
    expect(missingTranslations({ ...plain, texto: 'Outro.' })).toBe(0);
  });
});

describe('salvar a edição', () => {
  const edit = (nb, change = {}, options = {}) => {
    const content = { ...contentFromLesson(nb, lessonOf(nb).id), ...change };
    return saveContentEdit(nb, lessonOf(nb).id, content, { hoje: LATER, ...options });
  };

  test('corpo mudado: versão nova e dia de estudo; a revisão fica', () => {
    const nb = recipes();
    const saved = edit(nb, { texto: 'Bater tudo e assar.' });
    expect(saved.versaoConteudo).toBe(nb.versaoConteudo + 1);
    expect(saved.dataAtualizacao).toBe('2026-12-18');
    expect(saved.diasEstudo).toContain('2026-12-18');
    expect(lessonOf(saved).conteudo.texto).toBe('Bater tudo e assar.');
    expect(lessonOf(saved).dataRevisao).toBe(lessonOf(nb).dataRevisao);
    expect(lessonOf(saved).conteudo.id).toBe(lessonOf(nb).conteudo.id);
  });

  test('só título, tipo, campos e etiquetas: versão nova, sem dia de estudo', () => {
    const nb = recipes();
    const saved = edit(nb, {
      titulo: 'Bolo de fubá',
      campos: { ...contentFromLesson(nb, lessonOf(nb).id).campos, cozinha: '', rendimento: '12' },
      etiquetas: ['bolos', 'café'],
    });
    expect(saved.versaoConteudo).toBe(nb.versaoConteudo + 1);
    expect(saved.diasEstudo).toEqual(nb.diasEstudo);
    expect(lessonOf(saved)).toMatchObject({
      titulo: 'Bolo de fubá',
      campos: { autor: 'Vó', rendimento: '12' },
      etiquetas: ['bolos', 'café'],
      conteudo: { titulo: 'Bolo de fubá', texto: 'Bater tudo.' },
    });
  });

  test('os campos guardados de outro tipo ficam (Decisão 55d)', () => {
    const nb = recipes();
    const saved = edit(nb, { tipo: 'anotacao' });
    expect(lessonOf(saved).tipo).toBe('anotacao');
    expect(lessonOf(saved).campos).toEqual({ cozinha: 'Mineira', autor: 'Vó' });
  });

  test('sem etiquetas no conteúdo, as da lição ficam', () => {
    const nb = recipes();
    const saved = edit(nb, { etiquetas: undefined, titulo: 'Outro' });
    expect(lessonOf(saved).etiquetas).toEqual(['bolos']);
  });

  test('trocar para Texto de Idiomas (D5): o tipo some, como no "Editar conteúdo"', () => {
    const nb = recipes();
    const saved = edit(nb, { tipo: 'texto' });
    expect(lessonOf(saved).tipo).toBeUndefined();
    expect(opensInEditor(lessonOf(saved))).toBe(false);
  });

  test('a tradução e a marcação acompanham o trecho; a tradução nova entra', () => {
    const nb = poem();
    const saved = edit(nb, {
      texto: 'Dos caminan. Uno camina. Cuatro.',
      traducoes: { 'Cuatro.': 'Quatro.' },
    });
    expect(lessonOf(saved).conteudo).toMatchObject({
      traducaoAlinhada: ['Dois caminham.', 'Um caminha.', 'Quatro.'],
      marcacoesTexto: [0],
    });
  });

  test('editar só a tradução também é mudança de estudo', () => {
    const nb = poem();
    const saved = edit(nb, { traducoes: { 'Uno camina.': 'Um anda.' } });
    expect(lessonOf(saved).conteudo.traducaoAlinhada[0]).toBe('Um anda.');
    expect(saved.diasEstudo).toContain('2026-12-18');
  });

  test('falta tradução: recusa com o número; com `semTraducao`, a tradução alinhada sai', () => {
    const nb = poem();
    const change = { texto: 'Uno camina. Cuatro. Cinco.' };
    expect(() => edit(nb, { texto: 'Uno camina. Cuatro.' })).toThrow(
      CONTENT_EDIT_MESSAGES.traducaoUm
    );
    let error;
    try {
      edit(nb, change);
    } catch (e) {
      error = e;
    }
    expect(error).toMatchObject({
      motivo: 'traducaoFaltando',
      message: 'Falta a tradução de {n} trechos.',
    });
    const saved = edit(nb, change, { semTraducao: true });
    expect(lessonOf(saved).conteudo.traducaoAlinhada).toBeUndefined();
    expect(lessonOf(saved).conteudo.marcacoesTexto).toBeUndefined();
  });

  test('"Tornar Misto": o Caderno vira Misto e aceita o tipo', () => {
    const nb = recipes();
    expect(() => edit(nb, { tipo: 'poema' })).toThrow(NotebookError);
    const saved = edit(nb, { tipo: 'poema' }, { turnMixed: true });
    expect(saved.tipo).toBe('misto');
    expect(lessonOf(saved).tipo).toBe('poema');
  });

  test('recusas: corpo vazio, campo inválido, idioma, lição fora e nada alterado', () => {
    const nb = recipes();
    expect(() => edit(nb, { texto: '  ' })).toThrow(NotebookError);
    const diary = notebook('diario', { tipo: 'diario', texto: 'Hoje.' });
    expect(() =>
      saveContentEdit(diary, lessonOf(diary).id, {
        ...contentFromLesson(diary, lessonOf(diary).id),
        campos: { data: '2026-02-31' },
      })
    ).toThrow(NotebookError);
    expect(() => edit(nb, { idioma: 'xx-XX' })).toThrow(NotebookError);
    expect(() => saveContentEdit(nb, 'nada', contentFromLesson(nb, lessonOf(nb).id))).toThrow(
      NotebookError
    );
    expect(() => edit(nb)).toThrow(expect.objectContaining({ motivo: 'semMudanca' }));
  });

  test('no Caderno de Idiomas, o idioma da lição segue o do Caderno', () => {
    const nb = notebook('idiomas', { tipo: 'texto', texto: 'One. Two.' }, 'en-US');
    const content = { ...contentFromLesson(nb, lessonOf(nb).id), tipo: 'texto' };
    expect(() => saveContentEdit(nb, lessonOf(nb).id, { ...content, idioma: 'pt-BR' })).toThrow(
      expect.objectContaining({ motivo: 'idiomaLicao' })
    );
    const saved = saveContentEdit(nb, lessonOf(nb).id, { ...content, idioma: 'en-GB' });
    expect(lessonOf(saved).conteudo.idioma).toBe('en-GB');
  });

  test('num Caderno com várias lições, só a editada muda', () => {
    const nb = appendWrittenLesson(recipes(), { tipo: 'receita', idioma: 'pt-BR', texto: 'Pão.' });
    const [first, second] = nb.sessoes;
    const content = { ...contentFromLesson(nb, second.id), texto: 'Pão de queijo.' };
    const saved = saveContentEdit(nb, second.id, content, { hoje: LATER });
    expect(saved.sessoes[0]).toEqual(first);
    expect(saved.sessoes[1].conteudo.texto).toBe('Pão de queijo.');
  });

  test('o conteúdo do Caderno que passou a Texto sai avulso como um Texto, sem o tipo', () => {
    const nb = recipes();
    const pkg = contentPackage({ ...contentFromLesson(nb, lessonOf(nb).id), tipo: 'texto' });
    expect(pkg.tipo).toBe('texto');
    expect(pkg.tipoConteudo).toBeUndefined();
  });

  test('sem a data, salva com a de hoje', () => {
    const nb = recipes();
    const content = { ...contentFromLesson(nb, lessonOf(nb).id), titulo: 'Outro' };
    expect(saveContentEdit(nb, lessonOf(nb).id, content).versaoConteudo).toBe(2);
  });
});

describe('os tipos do "Novo conteúdo" (D3)', () => {
  test('Caderno de Música: a Letra e a Anotação no editor, os de Idiomas e os outros', () => {
    const types = newLessonTypes(notebook('musica', { tipo: 'letra', texto: 'Lá' }));
    expect(types.editor).toEqual(['letra', 'anotacao', 'traduzido']);
    expect(types.idiomas).toEqual(['palavras', 'frases', 'texto']);
    expect(types.outros).toContain('receita');
    expect(types.outros).not.toContain('letra');
  });

  test('Caderno de Idiomas: o Texto com tradução no editor e os outros três no diálogo', () => {
    const types = newLessonTypes(notebook('idiomas', { tipo: 'palavras', texto: 'a' }, 'en-US'));
    expect(types.editor).toEqual(['traduzido']);
    expect(types.idiomas).toEqual(['palavras', 'frases', 'texto']);
  });

  test('Misto: todos aceitos, sem outros tipos', () => {
    const types = newLessonTypes(notebook('misto', { tipo: 'livre', texto: 'x' }));
    expect(types.editor).toEqual(editorTypes());
    expect(types.outros).toEqual([]);
  });
});

describe('textos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    const texts = [
      ...Object.values(CONTENT_EDIT_MESSAGES),
      ...Object.values(NEW_LESSON_TYPE_TEXTS),
    ];
    for (const text of texts) {
      expect(Object.hasOwn(catalog, text), `${language}: ${text}`).toBe(true);
    }
  });
});
