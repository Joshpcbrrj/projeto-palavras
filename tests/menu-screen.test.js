import { mountScreen } from './helpers/screens.js';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MenuScreen } from '../js/screens/MenuScreen.js';
import { setNavigator } from '../js/core/nav.js';
import { settings } from '../js/services/settings.js';

let root;
let screen;
let navigations;

beforeEach(() => {
  screen?.unmount?.();
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  navigations = [];
  setNavigator((rota, params) => navigations.push({ rota, params }));
  settings.set('idiomaInterface', 'pt-BR');
});

const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const mount = (deps) => {
  screen = new MenuScreen(deps);
  mountScreen(screen, root);
  return screen;
};
function choose(input, files) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

describe('tela inicial organizada pelo Caderno (E13)', () => {
  test('abertura, ações do Caderno, lições e arquivos, atalhos e nenhum modo de idiomas', () => {
    mount();
    expect(root.querySelectorAll('h1')).toHaveLength(1);
    expect(text(root.querySelector('h1'))).toBe('O que você quer fazer hoje?');
    expect(text(root.querySelector('.menu__greeting'))).toBe(
      'Seu conteúdo. Seu ritmo. Seus Cadernos.'
    );
    expect([...root.querySelectorAll('h2')].map(text)).toEqual([
      'Lições e arquivos',
      'Atalhos rápidos',
    ]);
    expect([...root.querySelectorAll('[data-home-action] .home-card__title')].map(text)).toEqual([
      'Criar Caderno',
      'Abrir Caderno',
      'Editar Caderno',
    ]);
    // Os três modos de idiomas foram para a subpágina Idiomas.
    expect(root.querySelector('.mode')).toBeNull();
    expect(root.querySelector('a[href="#/texto"]')).toBeNull();
    // O lugar do calendário (E14) vem logo depois dos cartões, sem mostrar nada.
    const slot = root.querySelector('[data-home-calendar]');
    expect(slot.previousElementSibling.matches('.home-actions')).toBe(true);
    expect(slot.textContent.trim()).toBe('');
  });

  test('cada grupo é uma navegação com rótulo, na ordem visual', () => {
    mount();
    const labels = [...root.querySelectorAll('nav')].map((nav) => {
      const id = nav.getAttribute('aria-labelledby');
      return id ? text(root.querySelector(`#${id}`)) : nav.getAttribute('aria-label');
    });
    expect(labels).toEqual(['Cadernos', 'Lições e progresso', 'Abrir arquivo', 'Atalhos rápidos']);
    for (const icon of root.querySelectorAll('.home-card__icon')) {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    }
  });

  test('"Criar Caderno": cria pela tela inicial e abre o Caderno no card', async () => {
    const created = { id: 'novo' };
    const create = vi.fn(async () => ({ notebook: created, previousType: 'musica' }));
    const open = vi.fn();
    const go = vi.fn();
    mount({ create, open, go });
    root.querySelector('[data-home-action="create"]').click();
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('revisar?area=cadernos'));
    expect(create).toHaveBeenCalledWith({});
    expect(open).toHaveBeenCalledWith(created, { previousType: 'musica' });
  });

  test('"Criar Caderno" cancelado: fica na tela inicial', async () => {
    const create = vi.fn(async () => null);
    const open = vi.fn();
    const go = vi.fn();
    mount({ create, open, go });
    root.querySelector('[data-home-action="create"]').click();
    await vi.waitFor(() => expect(create).toHaveBeenCalled());
    await Promise.resolve();
    expect(open).not.toHaveBeenCalled();
    expect(go).not.toHaveBeenCalled();
  });

  test('"Abrir Caderno": o seletor aceita JSON, PDF e EPUB e leva os arquivos ao card', () => {
    mount();
    const input = root.querySelector('#notebookFiles');
    expect(input.accept).toBe(
      '.json,.pdf,.epub,application/json,application/pdf,application/epub+zip'
    );
    expect(input.multiple).toBe(true);
    const click = vi.spyOn(input, 'click');
    root.querySelector('[data-home-action="open"]').click();
    expect(click).toHaveBeenCalled();
    const json = new File(['{}'], 'caderno.json');
    const epub = new File(['x'], 'caderno.epub');
    choose(input, [json, epub]);
    expect(navigations).toEqual([
      {
        rota: 'revisar?area=cadernos',
        params: {
          groups: [
            { format: 'PDF', files: [json] },
            { format: 'EPUB', files: [epub] },
          ],
        },
      },
    ]);
    expect(input.value).toBe('');
  });

  test('"Abrir Caderno" sem arquivo escolhido: nada acontece', () => {
    mount();
    choose(root.querySelector('#notebookFiles'), []);
    expect(navigations).toEqual([]);
  });

  test('os três cartões são botões (o "Editar Caderno" escolhe o Caderno, E13 2/2)', () => {
    mount();
    for (const card of root.querySelectorAll('[data-home-action]')) {
      expect(card.tagName).toBe('BUTTON');
    }
  });

  test('painel "Lições": criar e editar lição, o Gerenciar de cada formato e o progresso', () => {
    mount();
    const panel = root.querySelector('[aria-labelledby="homeLessonsTitle"]');
    expect([...panel.querySelectorAll('button[data-lesson-action]')].map(text)).toEqual([
      '➕ Criar lição →',
      '✏️ Editar lição →',
    ]);
    expect([...panel.querySelectorAll('a')].map((a) => [text(a), a.getAttribute('href')])).toEqual([
      ['🗂️ Gerenciar Caderno (PDF) →', '#/gerenciar-pdf'],
      ['🗂️ Gerenciar Caderno (EPUB) →', '#/gerenciar-epub'],
    ]);
    expect(panel.querySelector('#btnOpenProgress')).not.toBeNull();
    const click = vi.spyOn(root.querySelector('#progressFile'), 'click');
    root.querySelector('#btnOpenProgress').click();
    expect(click).toHaveBeenCalled();
  });

  test('painel "Abrir arquivo": quatro formatos visíveis, cada um com a ajuda', () => {
    mount();
    const panel = root.querySelector('[aria-labelledby="homeFilesTitle"]');
    expect([...panel.querySelectorAll('[data-open-file]')].map(text)).toEqual([
      'PDF Caderno ou texto',
      'EPUB Caderno ou livro',
      'SRT Legendas (também VTT)',
      'TXT Texto puro (também MD)',
    ]);
    expect(text(panel.querySelector('.home-files__help'))).toBe(
      'Um Caderno abre em "Cadernos abertos"; os outros arquivos abrem para estudar.'
    );
  });

  test.each([
    ['pdf', 'texto.pdf', '.pdf', 'revisar?area=pdf', 'PDF'],
    ['epub', 'livro.epub', '.epub', 'revisar?area=epub', 'EPUB'],
    ['srt', 'filme.srt', '.vtt', 'revisar?area=pdf', 'PDF'],
    ['txt', 'nota.txt', '.md', 'revisar?area=pdf', 'PDF'],
  ])(
    '"Abrir arquivo" %s: escolhe no formato e abre na tela Revisar',
    (kind, name, ext, rota, format) => {
      mount();
      const input = root.querySelector('#homeFile');
      const click = vi.spyOn(input, 'click');
      root.querySelector(`[data-open-file="${kind}"]`).click();
      expect(click).toHaveBeenCalled();
      expect(input.accept).toContain(ext);
      const file = new File(['x'], name);
      choose(input, [file]);
      expect(navigations).toEqual([{ rota, params: { groups: [{ format, files: [file] }] } }]);
    }
  );

  test('"Abrir arquivo" sem arquivo escolhido: nada acontece', () => {
    mount();
    root.querySelector('[data-open-file="srt"]').click();
    choose(root.querySelector('#homeFile'), []);
    expect(navigations).toEqual([]);
  });
});

describe('atalhos rápidos (E13)', () => {
  test('Idiomas leva à subpágina; Música, Culinária e Anotações visíveis', () => {
    mount();
    const nav = root.querySelector('[aria-labelledby="homeShortcutsTitle"]');
    const visible = [
      ...nav.querySelectorAll('.home-shortcuts:not(#homeMoreTypes) [data-shortcut]'),
    ];
    expect(visible.map((s) => s.dataset.shortcut)).toEqual([
      'idiomas',
      'musica',
      'culinaria',
      'anotacoes',
    ]);
    expect(visible[0].tagName).toBe('A');
    expect(visible[0].getAttribute('href')).toBe('#/idiomas');
    expect(text(visible[0])).toBe('Idiomas Palavras · Frases · Texto');
    expect(text(visible[1])).toBe('Música Letra e cifra');
  });

  test('"+ mais tipos…" mostra os outros tipos na própria tela', () => {
    mount();
    const more = root.querySelector('#btnMoreTypes');
    const list = root.querySelector('#homeMoreTypes');
    expect(more.getAttribute('aria-controls')).toBe('homeMoreTypes');
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(list.hidden).toBe(true);
    expect([...list.querySelectorAll('[data-shortcut]')].map((s) => s.dataset.shortcut)).toEqual([
      'poesia',
      'roteiro',
      'livro',
      'frases',
      'misto',
    ]);
    more.click();
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(list.hidden).toBe(false);
    more.click();
    expect(list.hidden).toBe(true);
  });

  test('o atalho de música abre o "Criar Caderno" com o tipo Música', async () => {
    const create = vi.fn(async () => null);
    mount({ create });
    root.querySelector('[data-shortcut="musica"]').click();
    await vi.waitFor(() => expect(create).toHaveBeenCalledWith({ tipo: 'musica' }));
  });

  test('um atalho de "+ mais tipos…" também abre com o tipo dele', async () => {
    const create = vi.fn(async () => null);
    mount({ create });
    root.querySelector('#btnMoreTypes').click();
    root.querySelector('[data-shortcut="misto"]').click();
    await vi.waitFor(() => expect(create).toHaveBeenCalledWith({ tipo: 'misto' }));
  });
});

describe('faixa "Manual do app" (Decisão 74e)', () => {
  const guide = { tela: 'docs/guia/pt-BR/', pdf: 'guia.pdf', epub: 'guia.epub' };

  test('sem o guia do idioma, a faixa não aparece e não há link vazio', () => {
    mount({ guides: {} });
    expect(root.querySelector('[data-manual-strip]')).toBeNull();
    expect(root.querySelector('[data-manual-host]').textContent.trim()).toBe('');
  });

  test('com o guia, "Ver na tela", PDF e EPUB visíveis, no topo da tela', () => {
    mount({ guides: { 'pt-BR': guide } });
    const strip = root.querySelector('[data-manual-strip]');
    expect(root.querySelector('section').firstElementChild.contains(strip)).toBe(true);
    expect(
      [...strip.querySelectorAll('a')].map((a) => [
        text(a),
        a.getAttribute('href'),
        a.hasAttribute('download'),
      ])
    ).toEqual([
      ['Ver na tela', 'docs/guia/pt-BR/', false],
      ['⬇ PDF', 'guia.pdf', true],
      ['⬇ EPUB', 'guia.epub', true],
    ]);
  });

  test('trocar o idioma da interface mostra ou esconde a faixa', () => {
    mount({ guides: { 'en-US': guide } });
    expect(root.querySelector('[data-manual-strip]')).toBeNull();
    settings.set('idiomaInterface', 'en-US');
    document.dispatchEvent(new Event('idioma-interface-alterado'));
    expect(root.querySelector('[data-manual-strip]')).not.toBeNull();
    screen.unmount();
    settings.set('idiomaInterface', 'pt-BR');
    document.dispatchEvent(new Event('idioma-interface-alterado'));
    // Depois de sair da tela, o aviso não a redesenha mais.
    expect(root.querySelector('[data-manual-strip]')).not.toBeNull();
  });
});

describe('casos-limite da tela inicial', () => {
  test('sem idioma escolhido, a faixa usa o idioma padrão da interface', () => {
    settings.set('idiomaInterface', undefined);
    mount({ guides: { 'pt-BR': { tela: 'g/', pdf: 'g.pdf', epub: 'g.epub' } } });
    expect(root.querySelector('[data-manual-strip]')).not.toBeNull();
  });

  test('seletor sem a lista de arquivos (navegador antigo): nada acontece', () => {
    mount();
    choose(root.querySelector('#notebookFiles'), undefined);
    expect(navigations).toEqual([]);
  });

  test('trocar o idioma sem mudar o guia não redesenha a faixa', () => {
    mount({ guides: {} });
    const host = root.querySelector('[data-manual-host]');
    const before = host.innerHTML;
    settings.set('idiomaInterface', 'es-ES');
    document.dispatchEvent(new Event('idioma-interface-alterado'));
    expect(host.innerHTML).toBe(before);
  });
});
