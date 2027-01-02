import { NOTEBOOK_ACCEPT } from '../js/study/notebook-file-types.js';
import { mountScreen } from './helpers/screens.js';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MenuScreen } from '../js/screens/MenuScreen.js';
import { setNavigator } from '../js/core/nav.js';
import { finishBack } from '../js/ui/backLink.js';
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
  test('abertura, ações do Caderno, "Criar conteúdo", "Continuar" e nenhum modo de idiomas', () => {
    mount();
    expect(root.querySelectorAll('h1')).toHaveLength(1);
    expect(text(root.querySelector('h1'))).toBe('O que você quer fazer hoje?');
    expect(text(root.querySelector('.menu__greeting'))).toBe(
      'Seu conteúdo. Seu ritmo. Seus Cadernos.'
    );
    expect([...root.querySelectorAll('h2')].map(text)).toEqual(['Criar conteúdo', 'Continuar']);
    expect([...root.querySelectorAll('[data-home-action] .home-card__title')].map(text)).toEqual([
      'Criar Caderno',
      'Abrir Caderno',
      'Editar Caderno',
    ]);
    // Os três modos de idiomas foram para a subpágina Idiomas.
    expect(root.querySelector('.mode')).toBeNull();
    expect(root.querySelector('a[href="#/texto"]')).toBeNull();
    // O lugar do calendário (E14) fica em "Continuar", depois do progresso, sem mostrar nada.
    const slot = root.querySelector('[data-home-calendar]');
    expect(slot.closest('[aria-labelledby="homeContinueTitle"]')).not.toBeNull();
    expect(slot.previousElementSibling.matches('.home-continue')).toBe(true);
    expect(slot.textContent.trim()).toBe('');
    // Os painéis antigos ("Conteúdos" e "Abrir arquivo") e os atalhos saíram.
    expect(root.querySelector('[data-lesson-action], [data-shortcut]')).toBeNull();
  });

  test('cada grupo é uma navegação com rótulo, na ordem visual', () => {
    mount();
    const labels = [...root.querySelectorAll('nav')].map((nav) => {
      const id = nav.getAttribute('aria-labelledby');
      return id ? text(root.querySelector(`#${id}`)) : nav.getAttribute('aria-label');
    });
    expect(labels).toEqual(['Cadernos', 'Mais tipos']);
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

  test('"Abrir Caderno": o seletor aceita .shn, JSON, PDF e EPUB e leva os arquivos ao card', () => {
    mount();
    const input = root.querySelector('#notebookFiles');
    expect(input.accept).toBe(NOTEBOOK_ACCEPT);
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
        params: { files: [json, epub] },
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

  test('na volta de Revisar, o foco vai à ação que escolheu o arquivo', () => {
    mount();
    for (const key of ['open', 'edit']) {
      const button = root.querySelector(`[data-home-action="${key}"]`);
      button.click();
      choose(root.querySelector('#notebookFiles'), [new File(['{}'], 'caderno.json')]);
      finishBack('revisar', root);
      finishBack('', root);
      expect(document.activeElement).toBe(button);
      button.blur();
    }
  });

  test('Frases aberta por "Mais tipos": na volta, o foco vai ao link dela', () => {
    mount();
    const sentences = root.querySelector('a[href="#/frases"]');
    sentences.addEventListener('click', (event) => event.preventDefault());
    sentences.click();
    finishBack('frases', root);
    finishBack('', root);
    expect(document.activeElement).toBe(sentences);
  });

  test('"Continuar": o progresso salvo abre o seletor do JSON', () => {
    mount();
    const section = root.querySelector('[aria-labelledby="homeContinueTitle"]');
    expect(section.querySelector('#btnOpenProgress')).not.toBeNull();
    const click = vi.spyOn(root.querySelector('#progressFile'), 'click');
    root.querySelector('#btnOpenProgress').click();
    expect(click).toHaveBeenCalled();
  });

  test('o Ler abre e fecha o menu dos quatro formatos, cada um com a ajuda', () => {
    mount();
    const read = root.querySelector('[data-content-card="ler"]');
    const menu = root.querySelector('#homeReadFormats');
    expect(read.tagName).toBe('BUTTON');
    expect(read.getAttribute('aria-controls')).toBe('homeReadFormats');
    expect(read.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hidden).toBe(true);
    expect([...menu.querySelectorAll('[data-open-file]')].map(text)).toEqual([
      'PDF Caderno ou texto',
      'EPUB Caderno ou livro',
      'SRT Legendas (também VTT)',
      'TXT Texto puro (também MD)',
    ]);
    read.click();
    expect(read.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hidden).toBe(false);
    read.click();
    expect(menu.hidden).toBe(true);
  });
  test.each([
    ['srt', 'filme.srt', '.vtt'],
    ['txt', 'nota.txt', '.md'],
  ])('Ler %s: escolhe no formato e abre no visualizador', (kind, name, ext) => {
    mount();
    const input = root.querySelector('#homeFile');
    root.querySelector(`[data-open-file="${kind}"]`).click();
    expect(input.accept).toContain(ext);
    const file = new File(['x'], name);
    choose(input, [file]);
    expect(navigations).toEqual([{ rota: 'arquivo', params: { file, from: '' } }]);
  });

  test('Ler com um formato que o visualizador não abre: a tela Revisar o lê ou recusa', () => {
    mount();
    root.querySelector('[data-open-file="pdf"]').click();
    const file = new File(['{}'], 'caderno.json');
    choose(root.querySelector('#homeFile'), [file]);
    expect(navigations).toEqual([{ rota: 'revisar?area=pdf', params: { files: [file] } }]);
  });

  test('Ler sem arquivo escolhido: nada acontece', () => {
    mount();
    root.querySelector('[data-open-file="srt"]').click();
    choose(root.querySelector('#homeFile'), []);
    expect(navigations).toEqual([]);
  });
});

describe('"Criar conteúdo" (Prompt 3, Decisões 80 e 81)', () => {
  test('um cartão por tipo, na ordem da demo: os links levam ao que já funciona', () => {
    mount();
    const cards = [...root.querySelectorAll('[data-content-card]')];
    expect(cards.map((card) => [card.dataset.contentCard, card.getAttribute('href')])).toEqual([
      ['idiomas', '#/idiomas'],
      ['documentacao', '#/conteudo/documentacao'],
      ['ler', null],
      ['diario', '#/conteudo/diario'],
      ['musica', '#/conteudo/letra'],
      ['livre', '#/conteudo/livre'],
    ]);
    expect(text(cards[0])).toBe('🌐 Idiomas Texto, frases e palavras, com áudio e flashcards');
    for (const icon of root.querySelectorAll('.content-card__icon')) {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    }
  });

  test('"Mais tipos": os outros tipos, com Anotação; as Frases levam à tela de Frases', () => {
    mount();
    const more = [...root.querySelectorAll('[data-more-type]')];
    expect(more.map((link) => [text(link), link.getAttribute('href')])).toEqual([
      ['Receita', '#/conteudo/receita'],
      ['Poema', '#/conteudo/poema'],
      ['Roteiro', '#/conteudo/roteiro'],
      ['Trecho', '#/conteudo/trecho'],
      ['Anotação', '#/conteudo/anotacao'],
      ['Frases (citações)', '#/frases'],
    ]);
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
