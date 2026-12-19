/**
 * Conteúdo avulso (Prompt 3, 1b; Decisões 81a e 83f a 83h): o pacote do "Salvar avulso", o
 * conteúdo reaberto de um arquivo, o de Idiomas com o corpo só para leitura, o nome do arquivo,
 * a triagem do "Abrir conteúdo salvo" e o "Adicionar ao caderno" de um conteúdo reaberto.
 */
import { describe, expect, test } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import { createPackage, decodePackage, encodePackage } from '../js/contracts/package.js';
import {
  SAVED_CONTENT_MESSAGES,
  SavedContentError,
  addContentToOpen,
  contentFileName,
  contentFromPackage,
  contentLessonInput,
  contentPackage,
  contentRoutes,
  isLanguageContent,
  languageRoute,
  newContent,
  savedContentFrom,
} from '../js/study/content-editor.js';
import { contentFieldLines, contentTypeName, reopenTip } from '../js/study/content-file.js';
import { lessonFromMaterial } from '../js/study/notebook-material.js';
import { NotebookError } from '../js/study/notebook.js';
import { emptyOpenNotebooksState, registerCreatedNotebook } from '../js/study/open-notebooks.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

const TODAY = new Date(2026, 11, 18, 10, 5);
const diary = () => ({
  ...newContent('diario', { idioma: 'pt-BR', hoje: TODAY }),
  titulo: 'Meu dia',
  texto: 'Fui à praia.\nO mar estava calmo.',
});
const words = () =>
  createPackage({
    tipo: 'palavras',
    titulo: 'Viagem',
    idioma: 'en-US',
    itens: ['ticket', 'train'],
    traducao: ['bilhete', 'trem'],
    progresso: [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' }, null],
    revisao: null,
  });
const openNotebook = (type, language = 'pt-BR') =>
  registerCreatedNotebook(
    emptyOpenNotebooksState(),
    createWrittenNotebook(
      {
        titulo: 'Meu',
        idioma: language,
        tipo: type,
        licao: { tipo: type === 'idiomas' ? 'palavras' : 'anotacao', texto: 'a' },
      },
      { hoje: TODAY }
    )
  ).notebooks[0];

describe('"Salvar avulso": o pacote do conteúdo', () => {
  test('um Diário vira um pacote de Texto com o tipo e a data, sem revisão', () => {
    const pkg = contentPackage(diary());
    expect(pkg).toMatchObject({
      tipo: 'texto',
      titulo: 'Meu dia',
      texto: 'Fui à praia.\nO mar estava calmo.',
      idiomaOrigem: 'pt-BR',
      tipoConteudo: 'diario',
      campos: { data: '2026-12-18' },
      revisao: null,
    });
    expect(decodePackage(encodePackage(pkg))).toEqual(pkg);
  });

  test('sem campos preenchidos, o pacote sai sem `campos`; os de outro tipo ficam de fora', () => {
    const content = {
      ...newContent('documentacao', { idioma: 'pt-BR' }),
      texto: 'Passo 1',
      campos: { data: '2026-12-18' },
    };
    const pkg = contentPackage(content);
    expect(pkg.tipoConteudo).toBe('documentacao');
    expect(pkg).not.toHaveProperty('campos');
  });

  test('conteúdo vazio ou data falsa é recusado como no Caderno', () => {
    expect(() => contentPackage({ ...diary(), texto: '  ' })).toThrow(NotebookError);
    expect(() => contentPackage({ ...diary(), campos: { data: '2026-02-30' } })).toThrow(
      NotebookError
    );
  });

  test('reaberto e salvo de novo, mantém o id e a data de criação', () => {
    const first = contentPackage(diary());
    const reopened = { ...contentFromPackage(first), titulo: 'Outro título' };
    const second = contentPackage(reopened);
    expect(second.id).toBe(first.id);
    expect(second.criadoEm).toBe(first.criadoEm);
    expect(second.titulo).toBe('Outro título');
  });
});

describe('"Abrir conteúdo salvo": o conteúdo no editor', () => {
  test('um Diário salvo volta igual, com ida e volta idêntica', () => {
    const pkg = contentPackage(diary());
    const content = contentFromPackage(pkg);
    expect(content).toMatchObject({
      tipo: 'diario',
      idioma: 'pt-BR',
      titulo: 'Meu dia',
      texto: 'Fui à praia.\nO mar estava calmo.',
      campos: { data: '2026-12-18' },
    });
    expect(isLanguageContent(content)).toBe(false);
    expect(contentPackage(content)).toEqual(pkg);
  });

  test('um avulso de Idiomas antigo abre com os itens e só o título muda (D8)', () => {
    const pkg = words();
    const content = contentFromPackage(pkg);
    expect(content).toMatchObject({ tipo: 'palavras', texto: 'ticket\ntrain', campos: {} });
    expect(isLanguageContent(content)).toBe(true);
    // Sem mudança, o pacote sai idêntico, com as traduções e o progresso.
    expect(contentPackage(content)).toEqual(pkg);
    // O corpo escrito por cima é ignorado: o editor o mostra só para leitura.
    const renamed = contentPackage({ ...content, titulo: ' Viagem 2 ', texto: 'outro' });
    expect(renamed).toEqual({ ...pkg, titulo: 'Viagem 2' });
    expect(contentPackage({ ...content, titulo: '  ' }).titulo).toBe('Viagem');
  });

  test('um Texto de Idiomas abre com o texto inteiro', () => {
    const pkg = createPackage({ tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'Hello.' });
    expect(contentFromPackage(pkg)).toMatchObject({ tipo: 'texto', texto: 'Hello.' });
  });

  test('as rotas do editor incluem as de Idiomas, que levam à tela de estudo sem arquivo', () => {
    expect(contentRoutes()).toEqual(
      expect.arrayContaining([
        'conteudo/diario',
        'conteudo/palavras',
        'conteudo/frases',
        'conteudo/texto',
      ])
    );
    expect(languageRoute('palavras')).toBe('palavras');
    expect(languageRoute('frases')).toBe('frases');
    expect(languageRoute('texto')).toBe('texto');
    expect(languageRoute('diario')).toBeNull();
  });
});

describe('nome do arquivo (questão 2 da 1b)', () => {
  test('conteudo_<título>_<data>_<hora> nos tipos novos; o prefixo do modo no Idiomas', () => {
    const pkg = contentPackage(diary());
    expect(contentFileName(pkg, 'json', TODAY)).toBe('conteudo_meu-dia_2026-12-18_10h05.json');
    expect(contentFileName(pkg, 'pdf', TODAY)).toBe('conteudo_meu-dia_2026-12-18_10h05.pdf');
    expect(contentFileName(words(), 'epub', TODAY)).toBe('palavras_viagem_2026-12-18_10h05.epub');
    const sentences = createPackage({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['a'] });
    expect(contentFileName(sentences, 'json', TODAY)).toMatch(/^frases_f_/);
    const text = createPackage({ tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'a' });
    expect(contentFileName(text, 'json', TODAY)).toMatch(/^texto_t_/);
  });
});

describe('triagem do "Abrir conteúdo salvo" (questão 5 da 1b)', () => {
  test('aceita só um pacote do app e devolve o pacote sem o nome e a origem', () => {
    const pkg = contentPackage(diary());
    expect(savedContentFrom([{ ...pkg, fileName: 'a.json', origin: 'pacote' }])).toEqual(pkg);
  });

  test.each([
    ['um Caderno', [{ formato: 'caderno' }], 'caderno'],
    ['texto livre', [{ tipo: 'texto', origin: 'texto-livre' }], 'fora'],
    ['formato antigo', [{ tipo: 'palavras', origin: 'legado' }], 'fora'],
    ['vários materiais', [{ origin: 'pacote' }, { origin: 'pacote' }], 'fora'],
    ['nada', [], 'fora'],
  ])('recusa %s com o caminho certo', (_, results, motivo) => {
    expect(() => savedContentFrom(results)).toThrow(SavedContentError);
    try {
      savedContentFrom(results);
    } catch (error) {
      expect(error.motivo).toBe(motivo);
      expect(error.message).toBe(SAVED_CONTENT_MESSAGES[motivo]);
    }
  });
});

describe('"Adicionar ao caderno" de um conteúdo reaberto', () => {
  test('um Diário reaberto entra com o tipo e a data', () => {
    const content = contentFromPackage(contentPackage(diary()));
    const entry = addContentToOpen(openNotebook('diario'), {
      ...contentLessonInput(content),
      idioma: content.idioma,
    });
    const lesson = entry.caderno.sessoes.at(-1);
    expect(lesson).toMatchObject({ tipo: 'diario', campos: { data: '2026-12-18' } });
    expect(lesson.conteudo.texto).toBe('Fui à praia.\nO mar estava calmo.');
  });

  test('um conteúdo de Idiomas entra inteiro, com as traduções e o progresso', () => {
    const pkg = words();
    const content = { ...contentFromPackage(pkg), titulo: 'Viagem nova' };
    const input = contentLessonInput(content);
    expect(input).toEqual({ material: { ...pkg, titulo: 'Viagem nova' } });
    const entry = addContentToOpen(openNotebook('idiomas', 'en-US'), {
      ...input,
      idioma: content.idioma,
    });
    const lesson = entry.caderno.sessoes.at(-1);
    expect(lesson.titulo).toBe('Viagem nova');
    expect(lesson.conteudo.itens).toEqual(['ticket', 'train']);
    expect(lesson.conteudo.traducao).toEqual(['bilhete', 'trem']);
    expect(lesson.conteudo.progresso[0].nivel).toBe('fraca');
  });

  test('um conteúdo de Idiomas cria um Caderno novo com o material inteiro', () => {
    const content = contentFromPackage(words());
    const notebook = createWrittenNotebook(
      { titulo: 'Novo', idioma: 'en-US', licao: contentLessonInput(content) },
      { hoje: TODAY }
    );
    expect(notebook.titulo).toBe('Novo');
    expect(notebook.sessoes[0].conteudo.traducao).toEqual(['bilhete', 'trem']);
  });

  test('o material de um Diário avulso leva o tipo e os campos para a lição, fora do corpo', () => {
    const pkg = contentPackage(diary());
    const lesson = lessonFromMaterial(pkg);
    expect(lesson).toMatchObject({ tipo: 'diario', campos: { data: '2026-12-18' } });
    expect(lesson.conteudo).not.toHaveProperty('tipoConteudo');
    expect(lesson.conteudo).not.toHaveProperty('campos');
    const noFields = lessonFromMaterial({ ...pkg, campos: undefined });
    expect(noFields.tipo).toBe('diario');
    expect(noFields).not.toHaveProperty('campos');
  });
});

describe('o conteúdo avulso no PDF e no EPUB', () => {
  test('nome do tipo, campos e a dica de abrir; sem o tipo, como sempre', () => {
    const pkg = { ...contentPackage(diary()), idiomaInterface: 'en-US' };
    expect(contentTypeName(pkg)).toBe('Journal');
    expect(contentFieldLines(pkg)).toEqual([['Date', '2026-12-18']]);
    expect(reopenTip(pkg, 'PDF').titulo).toBe('Como abrir este arquivo');
    expect(contentTypeName(words())).toBeNull();
    expect(contentFieldLines(words())).toEqual([]);
    expect(reopenTip(words(), 'EPUB').texto).toBe(
      'Abra o Aprendendo Palavras, escolha "Ler" > "EPUB" e selecione este arquivo.'
    );
    expect(contentTypeName({ ...pkg, idiomaInterface: undefined })).toBe('Diário');
  });
});

describe('textos novos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    for (const format of ['PDF', 'EPUB']) {
      const instruction = catalog[reopenTip(words(), format).texto];
      expect(instruction).toContain(catalog.Ler);
      expect(instruction).toContain(format);
    }
    const tip = reopenTip({ tipoConteudo: 'diario' }, 'PDF');
    for (const text of [...Object.values(SAVED_CONTENT_MESSAGES), tip.titulo, tip.texto]) {
      expect(Object.hasOwn(catalog, text), `${language}: ${text}`).toBe(true);
    }
  });
});
