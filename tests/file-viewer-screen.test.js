import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { setNavigator } from '../js/core/nav.js';
import { FileViewerScreen } from '../js/screens/FileViewerScreen.js';
import { clearMaterials, openMaterialsList } from '../js/screens/review/state.js';
import { settings } from '../js/services/settings.js';
import { prepareLanguages } from '../js/services/i18n.js';
import { finishReturn, openInViewer } from '../js/ui/fileViewerLink.js';
import { toast } from '../js/ui/toast.js';
import { partMeta } from '../js/study/file-viewer-texts.js';

let root, screen, navigations;
const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const file = (content, name) => new File([content], name);
const SRT =
  '1\n00:00:01,000 --> 00:00:02,000\nHello there.\n\n2\n00:01:03,000 --> 00:01:04,000\nBye now.\n';
const LONG = Array.from({ length: 120 }, (_, i) => `Paragraph ${i + 1} has some words.`).join(
  '\n\n'
);

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.querySelector('#app');
  navigations = [];
  setNavigator((route, params) => navigations.push({ route, params }));
});
afterEach(() => {
  screen?.unmount();
  screen = null;
  finishReturn('', document.body);
  clearMaterials();
  settings.set('idiomaInterface', 'pt-BR');
  vi.restoreAllMocks();
});

async function show(params) {
  screen = new FileViewerScreen(params);
  screen.build(root);
  await screen.loading;
}
function choose(chosen) {
  const input = $('#fileViewerInput');
  Object.defineProperty(input, 'files', { configurable: true, value: chosen ? [chosen] : [] });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}
const check = (index, on) => {
  const box = $(`[data-select="${index}"]`);
  box.checked = on;
  box.dispatchEvent(new Event('change', { bubbles: true }));
};
const count = () => $('[data-selection-count]').textContent.replace(/\s+/g, ' ').trim();

describe('visualizador: abrir', () => {
  test('sem arquivo (página recarregada): pede um, e o escolhido abre', async () => {
    await show();
    expect(root.textContent).toContain('Nenhum arquivo aberto');
    choose(null);
    choose(file('Hello.', 'a.txt'));
    await screen.loading;
    expect($('h1').textContent).toContain('a.txt');
  });

  test('o nome, o formato, o tamanho e a volta para quem abriu', async () => {
    await show({ file: file(SRT, 'filme.srt'), from: 'palavras' });
    expect($('[data-file-size]').textContent.trim()).toBe('SRT · Falas: 2 · Palavras: 4');
    expect($('[data-back]').getAttribute('href')).toBe('#/palavras');
    expect($('[data-back]').textContent).toContain('Palavras');
    expect($$('[data-part-meta]').map((m) => m.textContent)).toEqual([
      'Fala 1 · 00:00:01',
      'Fala 2 · 00:01:03',
    ]);
  });

  test('abrir A e depois B, com A terminando por último: aparece B', async () => {
    const slow = file('texto A', 'a.txt');
    let finish;
    slow.text = () => new Promise((resolve) => (finish = () => resolve('texto A')));
    screen = new FileViewerScreen({ file: slow });
    screen.build(root);
    const first = screen.loading;
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    expect($('[role="status"]').textContent).toContain('Lendo o arquivo');
    screen.load(file('texto B', 'b.txt'));
    await screen.loading;
    finish();
    await first;
    expect($('h1').textContent).toContain('b.txt');
    expect(root.textContent).not.toContain('texto A');
  });

  test.each([['cancelar'], ['sair']])('%s no meio da leitura não deixa resto', async (how) => {
    const erro = vi.spyOn(toast, 'erro');
    const slow = file('', 'a.txt');
    let finish;
    slow.text = () => new Promise((_, reject) => (finish = () => reject(new Error('tarde'))));
    screen = new FileViewerScreen({ file: slow, from: 'frases' });
    screen.build(root);
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    if (how === 'cancelar') {
      $('[data-cancel]').click();
      expect(navigations).toEqual([{ route: 'frases', params: undefined }]);
    } else screen.unmount();
    finish();
    await screen.loading;
    expect(erro).not.toHaveBeenCalled();
    expect($('[data-parts]')).toBeNull();
  });

  test('um arquivo recusado avisa e deixa escolher outro', async () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    await show({ file: file('sem tempo', 'a.srt') });
    expect(erro.mock.calls[0][0]).toContain('SRT/VTT');
    expect($('#fileViewerInput')).not.toBeNull();
  });

  test('um arquivo do app segue para o caminho dele na tela Revisar, com aviso', async () => {
    const info = vi.spyOn(toast, 'info').mockImplementation(() => {});
    const saved = file('{}', 'caderno.shn');
    await show({ file: saved });
    expect(info).toHaveBeenCalledOnce();
    expect(navigations).toEqual([
      {
        route: 'revisar?area=pdf',
        params: { groups: [{ format: 'PDF', files: [saved] }], ownFile: true },
      },
    ]);
  });
});

describe('visualizador: partes e seleção', () => {
  test('arquivo pequeno abre selecionado; marcar e desmarcar muda a contagem', async () => {
    await show({ file: file(SRT, 'filme.srt') });
    expect(count()).toBe('Partes selecionadas: 2 · Palavras: 4');
    check(0, false);
    expect(count()).toBe('Partes selecionadas: 1 · Palavras: 2');
    expect($$('[data-selected-text]').map((el) => el.hidden)).toEqual([true, false]);
    check(1, false);
    expect(count()).toBe('Nada selecionado: vale o arquivo inteiro.');
  });

  test('"Selecionar tudo" vale para o arquivo todo e vira "Limpar seleção"', async () => {
    await show({ file: file(LONG, 'livro.txt') });
    expect(count()).toBe('Nada selecionado: vale o arquivo inteiro.');
    const all = $('[data-select-all]');
    all.click();
    expect(count()).toContain('Partes selecionadas: 120');
    expect(all.textContent).toContain('Limpar seleção');
    all.click();
    expect(count()).toBe('Nada selecionado: vale o arquivo inteiro.');
  });

  test('uma lista longa tem páginas, e a seleção continua entre elas', async () => {
    await show({ file: file(LONG, 'livro.txt') });
    expect($$('[data-select]')).toHaveLength(50);
    check(0, true);
    expect($('[data-page="-1"]').disabled).toBe(true);
    $('[data-page="1"]').click();
    $('[data-page="1"]').click();
    expect($$('[data-select]')).toHaveLength(20);
    expect($('[data-page="1"]').disabled).toBe(true);
    // O botão usado ficou desligado: o foco vai para o outro, e não some.
    expect(document.activeElement).toBe($('[data-page="-1"]'));
    $('[data-page="-1"]').click();
    $('[data-page="-1"]').click();
    expect($('[data-select="0"]').checked).toBe(true);
  });

  test('intervalo: erro com o limite, e o certo vai para a página dele', async () => {
    await show({ file: file(LONG, 'livro.txt') });
    $('[data-range]').click();
    const dialog = document.querySelector('dialog');
    const fill = (from, to) => {
      dialog.querySelector('#rangeFrom').value = from;
      dialog.querySelector('#rangeTo').value = to;
      dialog
        .querySelector('form')
        .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    };
    fill('1', '999');
    expect(dialog.querySelector('[role="alert"]').textContent).toContain('120');
    fill('60', '62');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    await vi.waitFor(() => expect(count()).toContain('Partes selecionadas: 3'));
    expect($('[data-select="59"]').checked).toBe(true);
  });

  test('cada parte mostra o número que o intervalo pede, sem separador de milhar', async () => {
    await show({ file: file('Um dois.\n\nTrês.', 'a.txt') });
    expect($$('[data-part-meta]').map((m) => m.textContent)).toEqual([
      'Parte 1 · Palavras: 2',
      'Parte 2 · Palavras: 1',
    ]);
    expect(partMeta({ from: 0 }, 1233, 0, 'pt-BR')).toBe('Fala 1234 · 00:00:00');
  });

  test('"Abrir outro arquivo" abre o seletor', async () => {
    await show({ file: file('Oi.', 'a.txt') });
    const open = vi.spyOn($('#fileViewerInput'), 'click').mockImplementation(() => {});
    $('[data-choose-file]').click();
    expect(open).toHaveBeenCalledOnce();
  });

  test('desistir do intervalo não muda a seleção', async () => {
    await show({ file: file(SRT, 'filme.srt') });
    $('[data-range]').click();
    expect(document.querySelector('dialog').textContent).toContain('tempo');
    document.querySelector('dialog [data-close]').click();
    await Promise.resolve();
    expect(count()).toContain('Partes selecionadas: 2');
  });

  test('seleção livre no texto do arquivo entra na contagem, e fora dele não', async () => {
    await show({ file: file('Um dois três.\n\nQuatro.', 'a.txt') });
    const select = (node) => {
      document.getSelection().selectAllChildren(node);
      document.dispatchEvent(new Event('selectionchange'));
    };
    select($('[data-view-part="0"]'));
    expect(count()).toBe('Seleção livre · Palavras: 3');
    select($('h1'));
    // Selecionar fora do arquivo, ou perder a seleção ao tocar num botão, não a desfaz.
    document.getSelection().removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
    expect(count()).toBe('Seleção livre · Palavras: 3');
    expect($('[data-free-text]').textContent).toBe('Um dois três.');
    $('[data-clear-free]').click();
    expect(count()).toContain('Partes selecionadas: 2');
    expect($('[data-free]').hidden).toBe(true);
    expect(document.activeElement).toBe($('#fileUseTitle'));
  });
});

describe('visualizador: o texto do arquivo', () => {
  test('MD mostra a seção escolhida com formatação, e nada externo é buscado', async () => {
    const md =
      '# Um\nCom **força**\n\n<script>globalThis.x = 1</script>\n<form action="https://a.b"></form>\n![i](https://a.b/c.png) [l](https://a.b)\n\n# Dois\nFim';
    await show({ file: file(md, 'aula.md') });
    const view = () => $('[data-view]');
    expect(view().querySelector('strong').textContent).toBe('força');
    expect(view().querySelector('script, form, img, a')).toBeNull();
    expect(globalThis.x).toBeUndefined();
    expect($('[data-step="-1"]').disabled).toBe(true);
    $('[data-step="1"]').click();
    expect(view().textContent).toContain('Fim');
    expect(view().textContent).not.toContain('força');
    expect($('[data-show="1"]').getAttribute('aria-current')).toBe('true');
    expect(document.activeElement).toBe($('[data-step="-1"]'));
    $('[data-show="0"]').click();
    expect(view().textContent).toContain('força');
  });

  test('a cifra do TXT fica com os espaços iguais', async () => {
    await show({ file: file('G       C\nO sol', 'cifra.txt') });
    expect($('[data-view-part="0"]').textContent).toBe('G       C\nO sol');
  });

  test('TXT: escolher uma parte marca a atual na lista, e um clique fora de botão nada muda', async () => {
    await show({ file: file('Um.\n\nDois.', 'a.txt') });
    $('[data-show="1"]').click();
    expect($('[data-show="1"]').getAttribute('aria-current')).toBe('true');
    expect($('[data-show="0"]').hasAttribute('aria-current')).toBe(false);
    expect($('[data-view]').textContent).toContain('Um.');
    $('[data-view-part="0"]').click();
    expect($('[data-show="1"]').getAttribute('aria-current')).toBe('true');
  });

  test('"Usar o trecho" leva o foco ao painel', async () => {
    await show({ file: file('Oi.', 'a.txt') });
    $('[data-go-use]').click();
    expect(document.activeElement).toBe($('#fileUseTitle'));
  });
});

describe('visualizador: estudar', () => {
  const study = (mode) => $(`[data-study="${mode}"]`).click();

  test('Texto, Frases e Palavras recebem o arquivo todo, e ele entra na lista da tela Revisar', async () => {
    await show({ file: file(SRT, 'filme.srt') });
    study('texto');
    expect(navigations.at(-1)).toMatchObject({
      route: 'texto',
      params: { material: { titulo: 'filme', texto: 'Hello there.\nBye now.' } },
    });
    study('frases');
    expect(navigations.at(-1).params.itens).toEqual(['Hello there', 'Bye now']);
    study('palavras');
    expect(navigations.at(-1).route).toBe('palavras');
    expect(navigations.at(-1).params.itens).toEqual(['Bye']);
    expect(openMaterialsList()).toHaveLength(1);
  });

  test('sem nada para estudar no modo, avisa e fica', async () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    await show({ file: file('123 456', 'n.txt') });
    study('palavras');
    expect(aviso).toHaveBeenCalledWith('Nada encontrado neste texto.');
    expect(navigations).toEqual([]);
  });

  test('de volta à tela que abriu, o texto entra no campo dela, para conferir antes', async () => {
    openInViewer({ route: 'texto', draft: { titulo: '', texto: 'antigo', idioma: 'fr-FR' } });
    navigations.length = 0;
    await show({ file: file('Novo  texto.', 'Minha viagem.txt'), from: 'texto' });
    study('texto');
    expect(navigations).toEqual([
      {
        route: 'texto',
        params: {
          draft: {
            texto: 'Novo  texto.',
            titulo: 'Minha viagem',
            idioma: 'fr-FR',
            alignedTranslationText: '',
            marcacoesTexto: [],
            pending: true,
          },
        },
      },
    ]);
  });

  test('o título já digitado na tela de origem não muda', async () => {
    openInViewer({ route: 'texto', draft: { titulo: 'Meu título', texto: '' } });
    await show({ file: file('Oi.', 'outro.txt'), from: 'texto' });
    study('texto');
    expect(navigations.at(-1).params.draft.titulo).toBe('Meu título');
  });
});

describe('visualizador: sair e idioma', () => {
  test('um texto não salvo na tela de origem pede confirmação, menos ao voltar para ela', async () => {
    openInViewer({ route: 'texto', draft: { texto: 'meu', pending: true } });
    await show({ file: file('Oi.', 'a.txt'), from: 'texto' });
    location.hash = '#/texto';
    expect(screen.canLeave()).toBe(true);
    location.hash = '#/';
    const answer = screen.canLeave();
    const dialog = document.querySelector('dialog');
    dialog.returnValue = 'nao';
    dialog.dispatchEvent(new Event('close'));
    expect(await answer).toBe(false);
    const closing = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(closing);
    expect(closing.defaultPrevented).toBe(true);
  });

  const reply = async (value) => {
    await vi.waitFor(() => expect(document.querySelector('dialog')).not.toBeNull());
    const dialog = document.querySelector('dialog');
    dialog.returnValue = value;
    dialog.dispatchEvent(new Event('close'));
    await new Promise((resolve) => setTimeout(resolve));
  };

  test.each(['palavras', 'frases'])(
    'estudar em %s com um texto não salvo na origem pergunta antes',
    async (mode) => {
      openInViewer({ route: 'texto', draft: { texto: 'meu', pending: true } });
      await show({ file: file('Hello brave world.', 'a.txt'), from: 'texto' });
      navigations.length = 0;
      $(`[data-study="${mode}"]`).click();
      await reply('nao');
      expect(navigations).toEqual([]);
      expect(openMaterialsList()).toHaveLength(0);
      document.querySelector('dialog')?.remove();
      $(`[data-study="${mode}"]`).click();
      await reply('sim');
      expect(navigations.map((n) => n.route)).toEqual([mode]);
    }
  );

  test('um arquivo do app com um texto não salvo na origem: desistir fica no visualizador', async () => {
    vi.spyOn(toast, 'info').mockImplementation(() => {});
    openInViewer({ route: 'texto', draft: { texto: 'meu', pending: true } });
    navigations.length = 0;
    screen = new FileViewerScreen({ file: file('{}', 'caderno.shn'), from: 'texto' });
    screen.build(root);
    await reply('nao');
    await screen.loading;
    expect(navigations).toEqual([]);
    expect(toast.info).not.toHaveBeenCalled();
    expect($('#fileViewerInput')).not.toBeNull();
  });

  test('sem rascunho, sai e fecha sem perguntar', async () => {
    await show({ file: file('Oi.', 'a.txt') });
    expect(screen.canLeave()).toBe(true);
    const closing = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(closing);
    expect(closing.defaultPrevented).toBe(false);
  });

  test('a troca do idioma da interface redesenha sem perder a seleção', async () => {
    await prepareLanguages(['en-US']);
    await show({ file: file(SRT, 'filme.srt') });
    check(0, false);
    settings.set('idiomaInterface', 'en-US');
    document.dispatchEvent(new CustomEvent('idioma-interface-alterado'));
    expect(count()).toContain('Selected parts: 1');
    expect($('[data-select="0"]').checked).toBe(false);
  });
});
