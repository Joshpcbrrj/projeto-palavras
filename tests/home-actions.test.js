import { describe, expect, test } from 'vitest';
import { LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG } from '../js/config.js';
import {
  FILE_KINDS,
  LESSON_ACTIONS,
  MAIN_ACTIONS,
  NOTEBOOK_ACTIONS,
  NOTEBOOK_CHOICE_TEXTS,
  SHORTCUT_HELP,
  VISIBLE_SHORTCUTS,
  homeShortcuts,
  lessonChoices,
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

  test('o painel "Lições": criar e editar lição escolhem o Caderno; o Gerenciar é um link', () => {
    expect(LESSON_ACTIONS.map((a) => [a.key, a.href])).toEqual([
      ['new-lesson', undefined],
      ['edit-lesson', undefined],
      ['manage-pdf', '#/gerenciar-pdf'],
      ['manage-epub', '#/gerenciar-epub'],
    ]);
    expect(NOTEBOOK_ACTIONS).toEqual({
      EDIT: 'edit',
      NEW_LESSON: 'new-lesson',
      EDIT_LESSON: 'edit-lesson',
    });
  });

  test('"Abrir arquivo": quatro formatos, cada um com a ajuda e os formatos que já aceita', () => {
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
  test('o EPUB vai para o leitor de EPUB da tela Revisar; os outros, para a área PDF', () => {
    const files = [file('livro.epub')];
    expect(openFileTarget('epub', files)).toEqual({
      route: 'revisar?area=epub',
      groups: [{ format: 'EPUB', files }],
    });
    for (const kind of ['pdf', 'srt', 'txt']) {
      const chosen = [file(`a.${kind}`)];
      expect(openFileTarget(kind, chosen)).toEqual({
        route: 'revisar?area=pdf',
        groups: [{ format: 'PDF', files: chosen }],
      });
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

describe('atalhos rápidos, gerados do catálogo dos tipos', () => {
  test('visíveis: Idiomas, Música, Culinária e Anotações; o resto em "+ mais tipos…"', () => {
    const { visible, more } = homeShortcuts();
    expect(visible.map((s) => s.type)).toEqual(VISIBLE_SHORTCUTS);
    expect(visible.map((s) => s.type)).toEqual(['idiomas', 'musica', 'culinaria', 'anotacoes']);
    expect(more.map((s) => s.type)).toEqual(['poesia', 'roteiro', 'livro', 'frases', 'misto']);
    expect(visible.length + more.length).toBe(Object.keys(NOTEBOOK_TYPE_CATALOG).length);
  });

  test('rótulo pelo nome do tipo; ajuda pelos tipos de lição, ou pela ajuda própria', () => {
    const all = Object.fromEntries(
      Object.values(homeShortcuts())
        .flat()
        .map((s) => [s.type, s])
    );
    expect(all.idiomas.label).toBe('Idiomas');
    expect(all.idiomas.help).toEqual(['Palavras', 'Frases', 'Texto']);
    expect(all.musica.help).toEqual(['Letra e cifra']);
    expect(all.musica.help).toBe(SHORTCUT_HELP.musica);
    expect(all.misto.help).toEqual(['Todos os tipos de lição']);
    expect(all.culinaria.help).toEqual(['Receita']);
    expect(all.anotacoes.help).toEqual(['Anotação']);
    // Idiomas leva à subpágina; os outros abrem o "Criar Caderno" com o tipo.
    expect(all.idiomas.href).toBe('#/idiomas');
    expect(all.musica.href).toBeNull();
  });

  test('um tipo a mais no catálogo ganha atalho em "+ mais tipos…", sem mudar a tela', () => {
    const catalog = {
      ...NOTEBOOK_TYPE_CATALOG,
      jardim: { nome: 'Jardim', licoes: ['anotacao'], estudar: false },
    };
    const { visible, more } = homeShortcuts(catalog, LESSON_TYPE_CATALOG);
    expect(visible).toHaveLength(4);
    expect(more.at(-1)).toEqual({
      type: 'jardim',
      label: 'Jardim',
      help: ['Anotação'],
      href: null,
    });
  });

  test('um tipo visível que saia do catálogo some, sem deixar atalho vazio', () => {
    const { musica, ...rest } = NOTEBOOK_TYPE_CATALOG;
    expect(musica).toBeDefined();
    const { visible } = homeShortcuts(rest, LESSON_TYPE_CATALOG);
    expect(visible.map((s) => s.type)).toEqual(['idiomas', 'culinaria', 'anotacoes']);
  });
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
    const created = entry('a', 'caderno_a.json', { created: true, pendingDownload: true });
    expect(notebookFormat(created)).toBe(NOTEBOOK_CHOICE_TEXTS.novo);
    // Depois do download, o criado passa a ser o JSON baixado.
    expect(notebookFormat({ ...created, pendingDownload: false })).toBe('JSON');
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
