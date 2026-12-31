import { describe, expect, test } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import {
  CONTENT_CARDS,
  FILE_KINDS,
  MAIN_ACTIONS,
  MORE_CONTENT_TYPES,
  NOTEBOOK_ACTIONS,
  NOTEBOOK_CHOICE_TEXTS,
  contentHref,
  lessonChoices,
  moreContentTypes,
  manageHref,
  manualGuide,
  notebookChoice,
  notebookFormat,
  openedIndexes,
  notebookFilesTarget,
  openFileTarget,
} from '../js/study/home-actions.js';

const file = (name) => ({ name });

describe('ações da tela inicial (E13)', () => {
  test('as três ações principais do Caderno, na ordem da demo', () => {
    expect(MAIN_ACTIONS.map((a) => a.key)).toEqual(['create', 'open', 'edit']);
    expect(MAIN_ACTIONS.map((a) => a.titulo)).toEqual([
      'Criar Caderno',
      'Abrir Caderno',
      'Editar Caderno',
    ]);
    for (const action of MAIN_ACTIONS) {
      expect(action.descricao).toBeTruthy();
      expect(action.icon).toBeTruthy();
    }
    // As três são botões: o "Editar Caderno" escolhe o Caderno na própria tela (2/2).
    expect(MAIN_ACTIONS.filter((a) => a.href)).toHaveLength(0);
  });

  test('a ação que escolhe um Caderno aberto: "Editar Caderno"', () => {
    expect(NOTEBOOK_ACTIONS).toEqual({ EDIT: 'edit' });
  });
  test('o menu do Ler: quatro formatos, cada um com a ajuda e os formatos que já aceita', () => {
    expect(FILE_KINDS.map((k) => [k.key, k.label, k.help])).toEqual([
      ['pdf', 'PDF', 'Caderno ou texto'],
      ['epub', 'EPUB', 'Caderno ou livro'],
      ['srt', 'SRT', 'Legendas (também VTT)'],
      ['txt', 'TXT', 'Texto puro (também MD)'],
    ]);
    const accept = Object.fromEntries(FILE_KINDS.map((k) => [k.key, k.accept]));
    expect(accept.pdf).toContain('.pdf');
    expect(accept.epub).toContain('.epub');
    expect(accept.srt).toContain('.srt');
    expect(accept.srt).toContain('.vtt');
    expect(accept.txt).toContain('.txt');
    expect(accept.txt).toContain('.md');
  });
});

describe('destino dos arquivos abertos na tela inicial', () => {
  test('um formato que o visualizador não abre vai para a área do formato na tela Revisar', () => {
    const files = [file('foto.png')];
    expect(openFileTarget('epub', files)).toEqual({
      route: 'revisar?area=epub',
      groups: [{ format: 'EPUB', files }],
    });
    const chosen = [file('caderno.json')];
    expect(openFileTarget('pdf', chosen)).toEqual({
      route: 'revisar?area=pdf',
      groups: [{ format: 'PDF', files: chosen }],
    });
  });

  test('PDF, EPUB, TXT, MD, legenda e o `.shn` escolhido no Ler vão para o visualizador (Prompt 5)', () => {
    for (const [kind, name] of [
      ['pdf', 'a.pdf'],
      ['epub', 'a.epub'],
      ['srt', 'a.srt'],
      ['srt', 'a.vtt'],
      ['txt', 'a.txt'],
      ['txt', 'a.md'],
      ['txt', 'caderno.shn'],
    ]) {
      const chosen = file(name);
      expect(openFileTarget(kind, [chosen])).toEqual({ route: 'arquivo', file: chosen });
    }
  });

  test('"Abrir Caderno": o formato sai de cada arquivo, e o destino é o card', () => {
    const json = file('caderno.json');
    const pdf = file('caderno.PDF');
    const epub = file('caderno.EPUB');
    expect(notebookFilesTarget([json, epub, pdf])).toEqual({
      route: 'revisar?area=cadernos',
      groups: [
        { format: 'PDF', files: [json, pdf] },
        { format: 'EPUB', files: [epub] },
      ],
    });
    expect(notebookFilesTarget([json]).groups).toEqual([{ format: 'PDF', files: [json] }]);
    expect(notebookFilesTarget([epub]).groups).toEqual([{ format: 'EPUB', files: [epub] }]);
    expect(notebookFilesTarget([]).groups).toEqual([]);
  });
});

describe('"Criar conteúdo" (Prompt 3, Decisões 80 e 81)', () => {
  test('um cartão por tipo, na ordem da demo, cada um com o ícone e a ajuda', () => {
    expect(CONTENT_CARDS.map((card) => card.key)).toEqual([
      'idiomas',
      'documentacao',
      'ler',
      'diario',
      'musica',
      'livre',
    ]);
    for (const card of CONTENT_CARDS) {
      expect(card.titulo, card.key).toBeTruthy();
      expect(card.ajuda, card.key).toBeTruthy();
      expect(card.icon, card.key).toBeTruthy();
      expect(Object.isFrozen(card)).toBe(true);
    }
  });

  test('cada cartão leva ao que já funciona: Idiomas, o editor geral do tipo ou o menu do Ler', () => {
    const target = Object.fromEntries(CONTENT_CARDS.map((card) => [card.key, card.href]));
    expect(target).toEqual({
      idiomas: '#/idiomas',
      documentacao: '#/conteudo/documentacao',
      ler: undefined,
      diario: '#/conteudo/diario',
      musica: '#/conteudo/letra',
      livre: '#/conteudo/livre',
    });
    expect(CONTENT_CARDS.find((card) => card.key === 'ler').ler).toBe(true);
  });

  test('"Mais tipos": os outros tipos, com Anotação; as Frases são citações, na tela de Frases', () => {
    expect(MORE_CONTENT_TYPES).toEqual([
      'receita',
      'poema',
      'roteiro',
      'trecho',
      'anotacao',
      'frases',
    ]);
    expect(moreContentTypes()).toEqual([
      { type: 'receita', label: 'Receita', href: '#/conteudo/receita' },
      { type: 'poema', label: 'Poema', href: '#/conteudo/poema' },
      { type: 'roteiro', label: 'Roteiro', href: '#/conteudo/roteiro' },
      { type: 'trecho', label: 'Trecho', href: '#/conteudo/trecho' },
      { type: 'anotacao', label: 'Anotação', href: '#/conteudo/anotacao' },
      { type: 'frases', label: 'Frases (citações)', href: '#/frases' },
    ]);
    // Um tipo novo do catálogo entra pela lista, com o nome do catálogo.
    expect(moreContentTypes(['diario'])).toEqual([
      { type: 'diario', label: 'Diário', href: '#/conteudo/diario' },
    ]);
  });

  test('os tipos de Idiomas têm o editor próprio (Decisão 83)', () => {
    expect(contentHref('palavras')).toBe('#/frases');
    expect(contentHref('texto')).toBe('#/frases');
    expect(contentHref('letra')).toBe('#/conteudo/letra');
  });

  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))(
    'os textos dos cartões em %s',
    async (language) => {
      const { default: catalog } = await import(`../js/i18n/${language}.js`);
      const texts = [
        ...CONTENT_CARDS.flatMap((card) => [card.titulo, card.ajuda]),
        ...moreContentTypes().map((entry) => entry.label),
        ...FILE_KINDS.map((kind) => kind.help),
      ];
      for (const text of texts) {
        expect(Object.hasOwn(catalog, text), `"${language}: ${text}"`).toBe(true);
      }
    }
  );
});
describe('faixa "Manual do app"', () => {
  test('aparece só com o guia do idioma da interface', () => {
    const guide = { tela: 'docs/guia/pt-BR/', pdf: 'a.pdf', epub: 'a.epub' };
    expect(manualGuide({ 'pt-BR': guide }, 'pt-BR')).toBe(guide);
    expect(manualGuide({ 'pt-BR': guide }, 'en-US')).toBeNull();
    expect(manualGuide({}, 'pt-BR')).toBeNull();
  });
});

describe('escolha do Caderno (E13 2/2)', () => {
  const notebook = (id, tipo, titulo = id) => ({
    id,
    titulo,
    ...(tipo ? { tipo } : {}),
    sessoes: [],
  });
  const entry = (id, fileName, { tipo, created, pendingDownload } = {}) => ({
    id,
    fileName,
    caderno: notebook(id, tipo, `Caderno ${id}`),
    ...(created ? { created } : {}),
    ...(pendingDownload ? { pendingDownload } : {}),
  });

  test('o formato sai do arquivo aberto; o Caderno criado e não baixado é "Novo"', () => {
    expect(notebookFormat(entry('a', 'a.json'))).toBe('JSON');
    expect(notebookFormat(entry('a', 'a.PDF'))).toBe('PDF');
    expect(notebookFormat(entry('a', 'a.epub'))).toBe('EPUB');
    const created = {
      ...entry('a', 'caderno_a.shn', { created: true, pendingDownload: true }),
      arquivo: 'shn',
    };
    expect(notebookFormat(created)).toBe(NOTEBOOK_CHOICE_TEXTS.novo);
    // Depois do download, o criado passa a ser o arquivo baixado.
    expect(notebookFormat({ ...created, pendingDownload: false })).toBe('SHN');
  });

  test('sem Caderno aberto, a lista é vazia (o seletor de arquivo abre direto)', () => {
    expect(notebookChoice([])).toEqual([]);
  });

  test('com um Caderno aberto, a lista tem ele (e a tela oferece "Abrir outro arquivo")', () => {
    expect(notebookChoice([entry('a', 'a.pdf', { tipo: 'musica' })])).toEqual([
      { index: 0, titulo: 'Caderno a', tipo: 'musica', formato: 'PDF' },
    ]);
  });

  test('com vários, um por Caderno, na ordem do card; sem tipo gravado, Idiomas', () => {
    const list = notebookChoice([
      entry('a', 'a.json'),
      entry('b', 'b.epub', { tipo: 'culinaria' }),
    ]);
    expect(list.map((o) => [o.index, o.tipo, o.formato])).toEqual([
      [0, 'idiomas', 'JSON'],
      [1, 'culinaria', 'EPUB'],
    ]);
  });

  test('o atalho de um tipo lista só os Cadernos desse tipo, com o índice do card', () => {
    const entries = [
      entry('a', 'a.json', { tipo: 'musica' }),
      entry('b', 'b.json', { tipo: 'culinaria' }),
      entry('c', 'c.pdf', { tipo: 'musica' }),
    ];
    expect(notebookChoice(entries, { tipo: 'musica' }).map((o) => o.index)).toEqual([0, 2]);
    expect(notebookChoice(entries, { tipo: 'poesia' })).toEqual([]);
  });

  test('a lista das lições: número, título e tipo (o modo, nas lições antigas)', () => {
    const withLessons = {
      ...notebook('a'),
      sessoes: [
        { id: 'l1', titulo: 'Verbos', modo: 'palavras' },
        { id: 'l2', titulo: 'Yesterday', tipo: 'letra', modo: 'texto' },
      ],
    };
    expect(lessonChoices(withLessons)).toEqual([
      { id: 'l1', number: 1, titulo: 'Verbos', tipo: 'palavras' },
      { id: 'l2', number: 2, titulo: 'Yesterday', tipo: 'letra' },
    ]);
  });

  test('o Gerenciar do "Editar Caderno": o EPUB no de EPUB; PDF, JSON e o criado no de PDF', () => {
    expect(manageHref(entry('a', 'a.epub'))).toBe('#/gerenciar-epub');
    expect(manageHref(entry('a', 'a.pdf'))).toBe('#/gerenciar-pdf');
    expect(manageHref(entry('a', 'a.json'))).toBe('#/gerenciar-pdf');
    expect(manageHref(entry('a', 'caderno_a.json', { created: true }))).toBe('#/gerenciar-pdf');
  });

  test('os Cadernos abertos dos arquivos escolhidos agora, pelo id', () => {
    const entries = [entry('a', 'a.json'), entry('b', 'b.json'), entry('c', 'c.json')];
    expect(openedIndexes(entries, ['c', 'a'])).toEqual([0, 2]);
    expect(openedIndexes(entries, [])).toEqual([]);
    expect(openedIndexes(entries, ['z'])).toEqual([]);
  });
});
