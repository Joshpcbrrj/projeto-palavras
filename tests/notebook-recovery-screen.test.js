/**
 * "Refazer o Caderno a partir dos conteúdos" na tela Revisar (Prompt 11): botão no Caderno com a
 * cópia quebrada e no leve sozinho, confirmação com o resumo e a lista das perdas, registro
 * da quebra só para a cópia quebrada, recusa com a mensagem e textos nos oito idiomas.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { UI_LANGUAGES } = await import('../js/config.js');
const { BROKEN_COPY_NOTICES, NOTEBOOK_MESSAGES } = await import('../js/study/notebook.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { RECOVERY_MESSAGES, LOSSES, ALWAYS_LOST } = await import('../js/study/notebook-recovery.js');
const { RECOVERY_TEXTS, formatText } = await import('../js/services/notebook-recovery.js');
const { toast } = await import('../js/ui/toast.js');
const { translate } = await import('../js/services/i18n.js');
const { reactivateButton } = await import('../js/ui/rebuildNotebook.js');
const { choose: chooseDialog } = await import('../js/ui/dialog.js');
const { NOTEBOOK_COPY_FILE, fullEpubFiles, zipEpub } = await import('./helpers/notebook-copy.js');
const { fullNotebook } = await import('./helpers/notebook-recovery.js');

const notebook = fullNotebook();

describe('tela Revisar: refazer o Caderno a partir dos conteúdos', () => {
  let root;

  async function brokenEpub(name = 'convertido.epub') {
    const files = await fullEpubFiles(notebook);
    delete files[NOTEBOOK_COPY_FILE];
    return new File([zipEpub(files)], name, { type: 'application/epub+zip' });
  }
  const lightEpub = () =>
    new File([generateNotebookEpub(notebook, { zipSync: fflate.zipSync }).bytes], 'leve.epub', {
      type: 'application/epub+zip',
    });

  function choose(selector, files) {
    const input = root.querySelector(selector);
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change'));
  }
  const openedCount = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
  const dialog = () => vi.waitFor(() => expect(document.querySelector('dialog')).not.toBeNull());
  const answer = (value) => {
    const d = document.querySelector('dialog');
    d.returnValue = value;
    d.dispatchEvent(new Event('close'));
  };

  beforeEach(() => {
    _clearOpenMaterials();
    for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, type).mockImplementation(() => {});
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
    root = document.createElement('div');
    document.body.append(root);
    mountScreen(new ReviewScreen(), root);
  });

  afterEach(() => {
    root.remove();
    document.querySelectorAll('dialog').forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('cópia quebrada: mostra o resumo e as perdas, e o Caderno refeito registra a quebra', async () => {
    choose('#filesInput', [await brokenEpub()]);
    await openedCount();
    const button = root.querySelector('[data-broken-notebook] [data-recover-notebook]');
    expect(button.textContent.trim()).toBe(RECOVERY_TEXTS.button);
    button.click();
    await dialog();
    const box = document.querySelector('dialog');
    expect(box.querySelector('.dialog__title').textContent).toBe(RECOVERY_TEXTS.titulo);
    expect(box.querySelector('.dialog__message').textContent).toBe(
      formatText(
        RECOVERY_TEXTS.summary,
        {
          licoes: 5,
          total: 5,
          itens: 10,
          dias: notebook.diasEstudo.length,
          versao: notebook.versaoConteudo + 1,
        },
        'pt-BR'
      )
    );
    const losses = [...box.querySelectorAll('[data-recovery-losses] li')].map((li) =>
      li.textContent.trim()
    );
    // O que volta com diferença vem primeiro, separado do que não volta.
    expect(losses).toEqual([LOSSES.markedParagraphs.replace('{n}', '3'), ...ALWAYS_LOST]);
    expect(box.querySelector('[data-recovery-losses]').textContent).toContain(
      RECOVERY_TEXTS.losses
    );

    answer('sim');
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith(RECOVERY_TEXTS.sucesso));
    expect(root.querySelector('[data-broken-notebook]')).toBeNull();
    expect(root.querySelector('[data-recovered-badge]').textContent.trim()).toBe(
      RECOVERY_TEXTS.badge
    );
    // O Caderno refeito leva a quebra: o aviso reforçado aparece antes do download.
    expect(root.querySelectorAll('[data-broken-copy-notice]').length).toBeGreaterThan(0);
    expect(root.textContent).toContain(`Versão ${notebook.versaoConteudo + 1}`);
    expect(root.textContent).toContain('convertido.shn');
    expect(root.querySelector('[data-rebuilt-notice]').textContent.trim()).toBe(
      RECOVERY_TEXTS.soNaVisita
    );
  });

  test('Caderno leve sozinho: também oferece a recuperação, sem registro de quebra', async () => {
    choose('#filesInput', [lightEpub()]);
    await openedCount();
    root.querySelector('[data-light-notebook] [data-recover-notebook]').click();
    await dialog();
    answer('sim');
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith(RECOVERY_TEXTS.sucesso));
    expect(root.querySelector('[data-light-notebook]')).toBeNull();
    expect(root.querySelector('[data-recovered-badge]')).not.toBeNull();
    expect(root.querySelector('[data-broken-copy-notice]')).toBeNull();
  });

  test.each([true, false])('descarta leitura após sair da tela (erro: %s)', async (fail) => {
    const file = lightEpub();
    choose('#filesInput', [file]);
    await openedCount();
    const button = root.querySelector('[data-recover-notebook]');
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync });
    let finish;
    file.arrayBuffer = () =>
      new Promise((resolve) => {
        finish = resolve;
      });
    button.click();
    root.remove();
    finish(fail ? new ArrayBuffer(0) : bytes);
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(document.querySelector('dialog')).toBeNull();
    expect(toast.erro).not.toHaveBeenCalled();
  });

  test('cancelar não abre nada', async () => {
    choose('#filesInput', [lightEpub()]);
    await openedCount();
    root.querySelector('[data-recover-notebook]').click();
    await dialog();
    answer('nao');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    expect(root.querySelector('[data-light-notebook]')).not.toBeNull();
    expect(root.querySelector('[data-recovered-badge]')).toBeNull();
  });

  test('o foco volta ao botão ao cancelar e segue para "Editar Caderno" ao confirmar', async () => {
    choose('#filesInput', [lightEpub()]);
    await openedCount();
    const button = root.querySelector('[data-recover-notebook]');
    button.focus();
    button.click();
    await dialog();
    answer('nao');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    expect(document.activeElement).toBe(button);
    button.click();
    await dialog();
    answer('sim');
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith(RECOVERY_TEXTS.sucesso));
    expect(document.activeElement).toBe(root.querySelector('[data-edit-notebook="0"]'));
  });

  test('reativar o botão não tira o foco de quem já foi para outro controle', () => {
    const [button, other] = [0, 1].map(() => {
      const element = document.createElement('button');
      root.append(element);
      return element;
    });
    button.disabled = true;
    other.focus();
    reactivateButton(button);
    expect(button.disabled).toBe(false);
    expect(document.activeElement).toBe(other);
    other.blur();
    reactivateButton(button);
    expect(document.activeElement).toBe(button);
  });

  test('arquivo que não dá para ler: mostra o motivo e continua aguardando o JSON', async () => {
    choose('#filesInput', [lightEpub()]);
    await openedCount();
    // O arquivo guardado foi trocado por outro, que não é um Caderno legível.
    const button = root.querySelector('[data-recover-notebook]');
    const screen = root;
    const original = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = async () => new TextEncoder().encode('lixo').buffer;
    try {
      button.click();
      await vi.waitFor(() =>
        expect(toast.erro).toHaveBeenCalledWith(RECOVERY_MESSAGES.epubCorrupt)
      );
    } finally {
      File.prototype.arrayBuffer = original;
    }
    expect(document.querySelector('dialog')).toBeNull();
    expect(screen.querySelector('[data-light-notebook]')).not.toBeNull();
    expect(button.disabled).toBe(false);
  });

  test('o aviso da cópia quebrada continua com BROKEN_COPY_NOTICES downloads', async () => {
    choose('#filesInput', [await brokenEpub()]);
    await openedCount();
    root.querySelector('[data-recover-notebook]').click();
    await dialog();
    answer('sim');
    await vi.waitFor(() => expect(root.querySelector('[data-recovered-badge]')).not.toBeNull());
    expect(BROKEN_COPY_NOTICES).toBe(3);
    expect(root.textContent).toContain(NOTEBOOK_MESSAGES.avisoCopiaQuebrada);
  });
});

test('o diálogo mostra o conteúdo extra abaixo da mensagem', async () => {
  const answer = chooseDialog({
    titulo: 'T',
    message: 'M',
    details: 'Detalhe',
    buttons: [{ value: 'ok', label: 'OK' }],
  });
  const d = document.querySelector('dialog');
  expect(d.querySelector('.dialog__details').textContent).toBe('Detalhe');
  d.returnValue = 'ok';
  d.dispatchEvent(new Event('close'));
  expect(await answer).toBe('ok');
});

test('os textos da recuperação estão nos oito idiomas, com os mesmos marcadores', () => {
  const texts = [
    ...Object.values(RECOVERY_MESSAGES),
    ...ALWAYS_LOST,
    ...Object.values(LOSSES),
    ...Object.values(RECOVERY_TEXTS),
  ];
  const markers = (t) => (t.match(/\{\w+\}/g) || []).sort();
  for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
    for (const text of texts) {
      const translated = translate(text, language);
      expect(translated, `${language}: ${text}`).not.toBe(text);
      expect(markers(translated), `${language}: ${text}`).toEqual(markers(text));
    }
  }
});

test('clicar fora do diálogo fecha sem escolher', async () => {
  const answer = chooseDialog({ titulo: 'T', buttons: [{ value: 'ok', label: 'OK' }] });
  const d = document.querySelector('dialog');
  if (typeof d.close !== 'function') {
    d.close = (value) => {
      d.returnValue = value;
      d.dispatchEvent(new Event('close'));
    };
  }
  d.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(await answer).toBeNull();
});
