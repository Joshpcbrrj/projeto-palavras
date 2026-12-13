import { describe, expect, test } from 'vitest';
import { LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG } from '../js/config.js';
import {
  FILE_KINDS,
  LESSON_ACTIONS,
  MAIN_ACTIONS,
  SHORTCUT_HELP,
  VISIBLE_SHORTCUTS,
  homeShortcuts,
  manualGuide,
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
    // Só o "Editar Caderno" é um link (1/2: leva ao card "Cadernos abertos").
    expect(MAIN_ACTIONS.find((a) => a.key === 'edit').href).toBe('#/revisar?area=cadernos');
    expect(MAIN_ACTIONS.filter((a) => a.href)).toHaveLength(1);
  });

  test('o painel "Lições": criar e editar lição no card e o Gerenciar de cada formato', () => {
    expect(LESSON_ACTIONS.map((a) => [a.key, a.href])).toEqual([
      ['new-lesson', '#/revisar?area=cadernos'],
      ['edit-lesson', '#/revisar?area=cadernos'],
      ['manage-pdf', '#/gerenciar-pdf'],
      ['manage-epub', '#/gerenciar-epub'],
    ]);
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
