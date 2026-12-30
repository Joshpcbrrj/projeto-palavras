/** O botão e o diálogo do "Verificar arquivo" (Prompt 4c, parte 3), com a leitura simulada. */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { html, render } from '../js/core/dom.js';
import { ALWAYS_LOST, COVER_RESULTS } from '../js/study/notebook-recovery.js';
import { FILE_CHECK_TEXTS as T, FILE_KINDS_CHECKED } from '../js/study/file-check.js';
import { RECOVERY_TEXTS } from '../js/services/notebook-recovery.js';
import { bindFileCheckButton, fileCheckButtonHtml, openFileCheck } from '../js/ui/fileCheck.js';
import { settings } from '../js/services/settings.js';
import { clearNotebooks, openNotebookEntries } from '../js/ui/openNotebooks.js';
import { toast } from '../js/ui/toast.js';
import { fullNotebook } from './helpers/notebook-recovery.js';

const notebook = fullNotebook();
const chosen = new File(['x'], 'caderno.epub');
const opened = { kind: FILE_KINDS_CHECKED.NOTEBOOK, format: 'shn', formatVersion: 1, notebook };
const readOnly = {
  kind: FILE_KINDS_CHECKED.READ_ONLY,
  format: 'epub',
  identification: { id: notebook.id, versaoConteudo: 5, data: '2026-12-05' },
  recovery: {
    caderno: notebook,
    losses: [ALWAYS_LOST[0], 'Diferente'],
    changed: ['Diferente'],
    cover: COVER_RESULTS.NONE,
    summary: { licoes: 5, total: 5, itens: 10, dias: 3, versao: 6 },
  },
};

const box = () => document.querySelector('dialog');
const state = (name) =>
  vi.waitFor(() => expect(box().querySelector('[data-file-check]').dataset.fileCheck).toBe(name));
const answer = (value) => {
  const dialog = box();
  dialog.returnValue = value;
  dialog.dispatchEvent(new Event('close'));
};
const deps = (outcome) => ({
  check: vi.fn(async () => outcome),
  go: vi.fn(),
  rebuilt: vi.fn(),
  pick: vi.fn(),
});

beforeEach(() => {
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  document.body.replaceChildren();
});

describe('openFileCheck', () => {
  test('mostra que está conferindo e, depois, o resultado com o foco; "Abrir" abre', async () => {
    const d = deps(opened);
    const done = openFileCheck(chosen, d);
    expect(box().textContent).toContain(T.conferindo);
    await state('ok');
    expect(document.activeElement.textContent).toContain(T.integro);
    expect(box().querySelector('[data-check-row="title"] dd').textContent).toBe(notebook.titulo);
    expect(d.go).not.toHaveBeenCalled();
    answer('open');
    await done;
    expect(d.go).toHaveBeenCalledWith('revisar?area=cadernos', {
      groups: [{ format: 'EPUB', files: [chosen] }],
    });
  });

  test('refazer: a lista separa o que volta com diferença, e só a confirmação abre', async () => {
    const d = deps(readOnly);
    const done = openFileCheck(chosen, d);
    await state('warning');
    answer('rebuild');
    await vi.waitFor(() => expect(box().textContent).toContain(RECOVERY_TEXTS.titulo));
    const lists = [...box().querySelectorAll('[data-recovery-losses] ul')];
    expect(lists.map((list) => list.textContent.trim())).toEqual(['Diferente', ALWAYS_LOST[0]]);
    answer('sim');
    await done;
    expect(d.rebuilt).toHaveBeenCalledWith(notebook, 'caderno.epub');
    expect(d.go).toHaveBeenCalledWith('revisar?area=cadernos');
    expect(toast.sucesso).toHaveBeenCalledWith(RECOVERY_TEXTS.sucesso);
  });

  test('sem idioma escolhido, vale o padrão; o refeito fica no card, ainda sem arquivo', async () => {
    vi.spyOn(settings, 'get').mockReturnValue('');
    const { rebuilt: _rebuilt, ...d } = deps(readOnly);
    const done = openFileCheck(chosen, d);
    await state('warning');
    expect(d.check).toHaveBeenCalledWith(chosen, { idioma: 'pt-BR' });
    answer('rebuild');
    await vi.waitFor(() => expect(box().textContent).toContain(RECOVERY_TEXTS.titulo));
    answer('sim');
    await done;
    const [entry] = openNotebookEntries();
    expect(entry).toMatchObject({
      fileName: 'caderno.shn',
      rebuilt: true,
      pendingDownload: true,
    });
    clearNotebooks();
  });

  test('cancelar a confirmação ou fechar o resultado não abre nada', async () => {
    const d = deps(readOnly);
    const done = openFileCheck(chosen, d);
    await state('warning');
    answer('rebuild');
    await vi.waitFor(() => expect(box().textContent).toContain(RECOVERY_TEXTS.titulo));
    answer('nao');
    await done;
    const again = openFileCheck(chosen, d);
    await state('warning');
    answer('close');
    await again;
    expect(d.rebuilt).not.toHaveBeenCalled();
    expect(d.go).not.toHaveBeenCalled();
    expect(d.pick).not.toHaveBeenCalled();
  });

  test('cancelar durante a leitura descarta o resultado', async () => {
    let finish;
    const d = { ...deps(), check: () => new Promise((resolve) => (finish = resolve)) };
    const done = openFileCheck(chosen, d);
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    answer('close');
    finish(opened);
    await done;
    expect(box()).toBeNull();
    expect(d.go).not.toHaveBeenCalled();
  });

  test('a falha da conferência mostra o motivo; "Verificar outro" abre o seletor', async () => {
    const d = { ...deps(), check: async () => Promise.reject(new Error('Sem conexão')) };
    const done = openFileCheck(chosen, d);
    await state('error');
    expect(box().textContent).toContain(T.falha);
    expect(box().textContent).toContain('Sem conexão');
    answer('another');
    await done;
    expect(d.pick).toHaveBeenCalledOnce();
  });

  test('sem dependências, nada quebra ao pedir outro arquivo', async () => {
    const done = openFileCheck(new File(['oi'], 'nota.txt'));
    await state('warning');
    answer('another');
    await done;
    expect(box()).toBeNull();
  });
});

describe('o botão da tela inicial', () => {
  test('abre o seletor, confere o arquivo e põe o foco no botão', () => {
    const root = document.createElement('div');
    document.body.append(root);
    render(root, html`${fileCheckButtonHtml()}`);
    const openCheck = vi.fn();
    bindFileCheckButton(root, { openCheck });
    const input = root.querySelector('#checkFile');
    const click = vi.spyOn(input, 'click').mockImplementation(() => {});
    root.querySelector('#btnCheckFile').click();
    expect(click).toHaveBeenCalledOnce();

    Object.defineProperty(input, 'files', { configurable: true, value: [] });
    input.dispatchEvent(new Event('change'));
    expect(openCheck).not.toHaveBeenCalled();
    Object.defineProperty(input, 'files', { configurable: true, value: [chosen] });
    input.dispatchEvent(new Event('change'));
    expect(openCheck).toHaveBeenCalledWith(chosen, { pick: expect.any(Function) });
    expect(document.activeElement.id).toBe('btnCheckFile');
    openCheck.mock.calls[0][1].pick();
    expect(click).toHaveBeenCalledTimes(2);
  });
});
