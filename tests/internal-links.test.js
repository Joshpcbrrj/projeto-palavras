import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { createNotebook, appendLesson } from '../js/study/notebook.js';
import {
  LINK_STATES,
  linkTitle,
  linkTargets,
  parseLinkTitle,
  refreshLinks,
  resolveLink,
} from '../js/study/internal-links.js';

const TODAY = new Date(2026, 11, 3, 15, 30);
const lesson = (titulo) => ({
  titulo,
  conteudo: { tipo: TYPES.WORDS, titulo, idioma: 'en-US', itens: ['ticket'] },
});

function base() {
  let notebook = createNotebook({ titulo: 'Inglês', idioma: 'en' }, lesson('Viagem'), {
    hoje: TODAY,
  });
  notebook = appendLesson(notebook, lesson('Yesterday'), { hoje: TODAY });
  const [l1, l2] = notebook.sessoes;
  return {
    ...notebook,
    notas: [
      {
        id: 'n1',
        titulo: 'Acordes',
        markdown: `Ver [a letra](#licao:${l2.id} "Lição 2 · Yesterday")`,
        dataCriacao: '2026-12-03',
        dataEdicao: '2026-12-03',
        edicoes: 0,
      },
      {
        id: 'n2',
        titulo: 'Diário',
        markdown: `[início](#licao:${l1.id} "Lesson 1 · Viagem") e [acordes](#nota:n1 "Nota 1 · Acordes")`,
        dataCriacao: '2026-12-03',
        dataEdicao: '2026-12-03',
        edicoes: 0,
      },
    ],
  };
}

describe('títulos dos links', () => {
  test('linkTitle no idioma da interface', () => {
    const notebook = base();
    expect(linkTitle(notebook, 'licao', notebook.sessoes[1].id)).toBe('Conteúdo 2 · Yesterday');
    expect(linkTitle(notebook, 'nota', 'n1', 'en-US')).toBe('Note 1 · Acordes');
    expect(linkTitle(notebook, 'nota', 'nada')).toBeNull();
  });

  test('parseLinkTitle lê o número e o título em qualquer idioma', () => {
    expect(parseLinkTitle('Conteúdo 3 · Yesterday')).toEqual({ numero: 3, titulo: 'Yesterday' });
    expect(parseLinkTitle('内容 3 · Ano · B')).toEqual({ numero: 3, titulo: 'Ano · B' });
    expect(parseLinkTitle('Lição 3 · Yesterday')).toEqual({ numero: 3, titulo: 'Yesterday' });
    expect(parseLinkTitle('第 3 课 · Ano · B')).toEqual({ numero: 3, titulo: 'Ano · B' });
    expect(parseLinkTitle('Yesterday')).toBeNull();
    expect(parseLinkTitle('')).toBeNull();
  });

  test('linkTargets lista as lições e as notas para a barra de formatação', () => {
    const notebook = base();
    const targets = linkTargets(notebook);
    expect(targets.map((t) => [t.destino, t.titulo])).toEqual([
      ['licao', 'Conteúdo 1 · Viagem'],
      ['licao', 'Conteúdo 2 · Yesterday'],
      ['nota', 'Nota 1 · Acordes'],
      ['nota', 'Nota 2 · Diário'],
    ]);
    expect(targets[0].href).toBe(`#licao:${notebook.sessoes[0].id}`);
  });
});

describe('resolveLink', () => {
  test('pelo id', () => {
    const notebook = base();
    const target = notebook.sessoes[1];
    expect(resolveLink(notebook, { destino: 'licao', id: target.id, titulo: 'x' })).toEqual({
      estado: LINK_STATES.ID,
      destino: 'licao',
      id: target.id,
      numero: 2,
      titulo: 'Yesterday',
    });
  });

  test('sem o id, pelo número e pelo título', () => {
    const notebook = base();
    const link = { destino: 'licao', id: 'antigo', titulo: 'Lição 2 · Yesterday' };
    expect(resolveLink(notebook, link)).toMatchObject({
      estado: LINK_STATES.REBUILT,
      id: notebook.sessoes[1].id,
      numero: 2,
    });
  });

  test('o número mudou, mas o título é único: pelo título', () => {
    const notebook = base();
    const link = { destino: 'licao', id: 'antigo', titulo: 'Lição 7 · Yesterday' };
    expect(resolveLink(notebook, link)).toMatchObject({ estado: LINK_STATES.REBUILT, numero: 2 });
  });

  test('título repetido em outro número não resolve', () => {
    let notebook = base();
    notebook = appendLesson(notebook, lesson('Yesterday'), { hoje: TODAY });
    const link = { destino: 'licao', id: 'antigo', titulo: 'Lição 7 · Yesterday' };
    expect(resolveLink(notebook, link).estado).toBe(LINK_STATES.BROKEN);
  });

  test('nota pelo número e título', () => {
    const notebook = base();
    expect(
      resolveLink(notebook, { destino: 'nota', id: 'zz', titulo: 'Note 1 · Acordes' })
    ).toMatchObject({ estado: LINK_STATES.REBUILT, id: 'n1' });
  });

  test('sem nenhum dos dois: quebrado', () => {
    const notebook = base();
    expect(resolveLink(notebook, { destino: 'licao', id: 'zz', titulo: '' })).toEqual({
      estado: LINK_STATES.BROKEN,
      destino: 'licao',
      id: 'zz',
    });
    expect(
      resolveLink({ ...notebook, notas: undefined }, { destino: 'nota', id: 'n1', titulo: '' })
        .estado
    ).toBe(LINK_STATES.BROKEN);
  });
});

describe('refreshLinks', () => {
  test('sem mudança, devolve o mesmo Caderno', () => {
    const notebook = base();
    expect(refreshLinks(notebook)).toBe(notebook);
    const plain = { ...notebook, notas: undefined };
    expect(refreshLinks(plain)).toBe(plain);
  });

  test('regrava o id e o título dos links refeitos, sem mexer no resto do texto', () => {
    const notebook = base();
    const stale = {
      ...notebook,
      notas: [
        {
          ...notebook.notas[0],
          markdown:
            '* item\n\nVer [a letra](#licao:velho "Lição 2 · Yesterday") e \\[x](#licao:velho)',
        },
        notebook.notas[1],
      ],
    };
    const result = refreshLinks(stale);
    expect(result.notas[0].markdown).toBe(
      `* item\n\nVer [a letra](#licao:${notebook.sessoes[1].id} "Lição 2 · Yesterday") e \\[x](#licao:velho)`
    );
    // Regravar o link não é uma edição da nota.
    expect(result.notas[0].edicoes).toBe(0);
    expect(result.notas[1]).toBe(stale.notas[1]);
  });

  test('atualiza o título quando a lição mudou de nome ou de número', () => {
    const notebook = base();
    const renamed = {
      ...notebook,
      sessoes: [notebook.sessoes[1], { ...notebook.sessoes[0], titulo: 'Viagem 2' }],
    };
    const result = refreshLinks(renamed, 'pt-BR');
    expect(result.notas[0].markdown).toContain('"Conteúdo 1 · Yesterday")');
    expect(result.notas[1].markdown).toContain(
      `[início](#licao:${notebook.sessoes[0].id} "Conteúdo 2 · Viagem 2")`
    );
  });

  test('link sem título ganha o título; título em outro idioma com o mesmo número fica', () => {
    const notebook = base();
    const id = notebook.sessoes[0].id;
    const untitled = {
      ...notebook,
      notas: [{ ...notebook.notas[0], markdown: `[a](#licao:${id})` }],
    };
    expect(refreshLinks(untitled, 'en-US').notas[0].markdown).toBe(
      `[a](#licao:${id} "Entry 1 · Viagem")`
    );
  });

  test('link quebrado fica como está', () => {
    const notebook = base();
    const broken = {
      ...notebook,
      notas: [{ ...notebook.notas[0], markdown: '[x](#licao:zz "Lição 9 · Nada")' }],
    };
    expect(refreshLinks(broken)).toBe(broken);
  });
});

describe('links na Nota de um conteúdo (Prompt 3, parte 2b)', () => {
  const withNote = (notaConteudo) => {
    const notebook = base();
    const [first, second] = notebook.sessoes;
    return { ...notebook, sessoes: [{ ...first, notaConteudo }, second] };
  };

  test('são regravados como os das notas gerais, sem mexer nos outros conteúdos', () => {
    const notebook = withNote('Ver [a letra](#licao:velho "Lição 2 · Yesterday").');
    const result = refreshLinks(notebook);
    expect(result.sessoes[0].notaConteudo).toBe(
      `Ver [a letra](#licao:${notebook.sessoes[1].id} "Lição 2 · Yesterday").`
    );
    expect(result.sessoes[1]).toBe(notebook.sessoes[1]);
    expect(refreshLinks(result)).toBe(result);
  });

  test('o título novo que passaria do limite não entra: a nota fica como estava', () => {
    const start = base();
    const link = `[x](#licao:${start.sessoes[0].id})`;
    const full = `${'a'.repeat(10000 - link.length)}${link}`;
    const notebook = {
      ...withNote(full),
      sessoes: [{ ...start.sessoes[0], notaConteudo: full }, start.sessoes[1]],
      notas: [{ ...start.notas[0], markdown: full }],
    };
    expect(refreshLinks(notebook)).toBe(notebook);
  });
});

test('parseLinkTitle: sem título, null', () => {
  expect(parseLinkTitle(undefined)).toBeNull();
});
