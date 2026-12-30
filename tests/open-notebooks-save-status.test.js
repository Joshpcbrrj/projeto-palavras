/**
 * Linha de estado do card "Cadernos abertos" (Estabilização 11, Decisões 87 e 95): as mudanças
 * só na visita, o Caderno gerado depois do JSON, o PDF e o EPUB que não quitam a pendência, o
 * selo "Editado" sem contradizer o download (D3), a edição durante a geração com o aviso único
 * (D4), a falha e a nova abertura. Nada é guardado no navegador.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

/** O download do painel termina quando o teste manda (promessas lentas ou invertidas). */
const pending = vi.hoisted(() => ({ calls: [] }));
vi.mock('../js/ui/notebookDownload.js', async (importOriginal) => {
  const original = await importOriginal();
  const { showSaveStatus } = await import('../js/ui/saveStatus.js');
  const { SAVE_STATES, saveStatus } = await import('../js/study/save-status.js');
  return {
    ...original,
    downloadFromPanel: (panel, button) => {
      // A linha mostra "Preparando", como o painel de verdade.
      showSaveStatus(panel.querySelector('[data-save-status]'), saveStatus(SAVE_STATES.PREPARING));
      const call = {};
      const promise = new Promise((resolve) => {
        call.resolve = resolve;
      });
      pending.calls.push({ ...call, panel, button, promise });
      // No fim, o arquivo gerado ou, na falha, a linha vazia (como o painel de verdade).
      return promise.then((result) => {
        showSaveStatus(
          panel.querySelector('[data-save-status]'),
          result ? original.generatedStatus(button, result.nome) : null
        );
        return result;
      });
    },
  };
});

const { cardHtml } = await import('../js/ui/openNotebooks/card.js');
const { downloadFromCard } = await import('../js/ui/openNotebooks/actions.js');
const { render } = await import('../js/core/dom.js');
const { EDIT_LESSON_TEXTS } = await import('../js/ui/notebookEdit.js');
const {
  applyOpenEdit,
  emptyOpenNotebooksState,
  markDownloaded,
  openNotebookSaveStatus,
  registerCreatedNotebook,
  registerOpenNotebook,
} = await import('../js/study/open-notebooks.js');
const { notebookEntry } = await import('../js/pdf/importer.js');
const { SAVE_STATUS_TEXTS } = await import('../js/study/save-status.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { toast } = await import('../js/ui/toast.js');

const TODAY = new Date(2026, 11, 20, 10, 0);
const created = () =>
  createWrittenNotebook(
    {
      titulo: 'Meu diário',
      idioma: 'pt-BR',
      tipo: 'misto',
      licao: { tipo: 'anotacao', texto: 'Primeira nota' },
    },
    { hoje: TODAY }
  );

let root;
let visit;
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const draw = () => render(root, cardHtml(visit.state));
const line = () => root.querySelector('[data-notebook-download] [data-save-status]');
const panel = () => root.querySelector('[data-notebook-download]');
const button = (file) => panel().querySelector(`[data-download="${file}"]`);
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** O Caderno aberto de um arquivo, com uma edição feita no app (o selo e a pendência). */
function editedEntry() {
  const notebook = created();
  const [opened] = registerOpenNotebook(
    emptyOpenNotebooksState(),
    notebookEntry(notebook, 'caderno_meu-diario.json')
  ).notebooks;
  return { ...applyOpenEdit(opened, { ...notebook, titulo: 'Meu diário' }), pendingDownload: true };
}

beforeEach(() => {
  pending.calls.length = 0;
  root = document.createElement('div');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  root.remove();
  vi.restoreAllMocks();
});

describe('openNotebookSaveStatus', () => {
  test('na visita, depois do JSON e sem nada', () => {
    const entry = { pendingDownload: true };
    expect(openNotebookSaveStatus(entry)).toMatchObject({ state: 'in-visit' });
    expect(openNotebookSaveStatus(markDownloaded(entry, 'c.json'))).toMatchObject({
      state: 'generated',
      title: 'Caderno gerado: c.json.',
    });
    expect(openNotebookSaveStatus(markDownloaded(entry))).toBeNull();
    expect(markDownloaded(entry)).not.toHaveProperty('generatedFile');
  });
});

describe('card: linha de estado e download', () => {
  test('o Caderno criado mostra que as mudanças estão só na visita', () => {
    visit = {
      state: registerCreatedNotebook(emptyOpenNotebooksState(), created()),
      moments: new Map(),
    };
    draw();
    expect(line().getAttribute('role')).toBe('status');
    expect(line().dataset.saveState).toBe('in-visit');
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.visita);
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.visitaAjuda);
  });

  test('o Caderno aberto sem mudanças não mostra a linha', () => {
    const [entry] = registerOpenNotebook(
      emptyOpenNotebooksState(),
      notebookEntry(created(), 'a.json')
    ).notebooks;
    visit = { state: { notebooks: [entry], lightOnes: [] }, moments: new Map() };
    draw();
    expect(line().textContent).toBe('');
    expect(line().dataset.saveState).toBe('');
  });

  test('JSON: quita a pendência, mostra o Caderno gerado e o selo vira "Editado nesta visita"', async () => {
    visit = { state: { notebooks: [editedEntry()], lightOnes: [] }, moments: new Map() };
    draw();
    expect(root.querySelector('[data-edited-badge]').textContent).toBe(
      EDIT_LESSON_TEXTS.seloEditado
    );
    downloadFromCard(visit, panel(), button('json'));
    pending.calls[0].resolve({ nome: 'caderno_meu-diario.json' });
    await flush();
    const [entry] = visit.state.notebooks;
    expect(entry.pendingDownload).toBe(false);
    expect(entry.generatedFile).toBe('caderno_meu-diario.json');
    const badge = root.querySelector('[data-edited-badge]');
    expect(badge.textContent.trim()).toBe(EDIT_LESSON_TEXTS.seloEditadoVisita);
    expect(badge.classList).toContain('badge--neutral');
    // Redesenhado (por exemplo, ao trocar o idioma), o card mostra o mesmo.
    draw();
    expect(line().dataset.saveState).toBe('generated');
    expect(text(line())).toContain('Caderno gerado: caderno_meu-diario.json.');
    expect(text(root.querySelector('[data-edited-badge]'))).toBe(
      EDIT_LESSON_TEXTS.seloEditadoVisita
    );
  });

  test('Caderno refeito: o aviso "só nesta página" sai com o .shn, e não com o PDF', async () => {
    const entry = { ...editedEntry(), rebuilt: true };
    visit = { state: { notebooks: [entry], lightOnes: [] }, moments: new Map() };
    draw();
    const notice = () => root.querySelector('[data-rebuilt-notice]');
    downloadFromCard(visit, panel(), button('pdf'));
    pending.calls[0].resolve({ nome: 'c.pdf' });
    await flush();
    expect(notice()).not.toBeNull();
    downloadFromCard(visit, panel(), button('shn'));
    pending.calls[1].resolve({ nome: 'c.shn' });
    await flush();
    expect(notice()).toBeNull();
    draw();
    expect(notice()).toBeNull();
  });

  test('com dois Cadernos abertos, só o baixado sai da pendência', async () => {
    const other = { ...editedEntry(), id: 'outro' };
    visit = { state: { notebooks: [editedEntry(), other], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('json'));
    pending.calls[0].resolve({ nome: 'c.json' });
    await flush();
    expect(visit.state.notebooks.map((entry) => entry.pendingDownload)).toEqual([false, true]);
    expect(visit.state.notebooks[1]).toBe(other);
  });

  test('o selo do Caderno renomeado (sem lição editada) sai com o JSON', async () => {
    const entry = { ...editedEntry(), edited: false, renamed: true };
    visit = { state: { notebooks: [entry], lightOnes: [] }, moments: new Map() };
    draw();
    expect(root.querySelector('[data-edited-badge]')).not.toBeNull();
    downloadFromCard(visit, panel(), button('zip'));
    pending.calls[0].resolve({ nome: 'c.zip' });
    await flush();
    expect(root.querySelector('[data-edited-badge]')).toBeNull();
  });

  test('PDF: a pendência continua, e a linha diz que só o JSON guarda as mudanças', async () => {
    visit = { state: { notebooks: [editedEntry()], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('pdf'));
    pending.calls[0].resolve({ nome: 'caderno_meu-diario.pdf' });
    await flush();
    expect(visit.state.notebooks[0].pendingDownload).toBe(true);
    expect(line().dataset.saveState).toBe('in-visit');
    expect(text(line())).toContain('Arquivo gerado: caderno_meu-diario.pdf.');
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.soNoJson);
    expect(root.querySelector('[data-edited-badge]').textContent).toBe(
      EDIT_LESSON_TEXTS.seloEditado
    );
  });

  test('EPUB de um Caderno sem mudanças: fica o "Arquivo gerado" do painel', async () => {
    const [entry] = registerOpenNotebook(
      emptyOpenNotebooksState(),
      notebookEntry(created(), 'a.json')
    ).notebooks;
    visit = { state: { notebooks: [entry], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('epub'));
    pending.calls[0].resolve({ nome: 'a.epub' });
    await flush();
    expect(line().dataset.saveState).toBe('generated');
    expect(text(line())).toContain('Arquivo gerado: a.epub.');
    expect(visit.state.notebooks[0].generatedFile).toBeUndefined();
  });

  test('falha: a linha volta às mudanças na visita, e a pendência continua', async () => {
    visit = { state: { notebooks: [editedEntry()], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('json'));
    expect(line().dataset.saveState).toBe('preparing');
    pending.calls[0].resolve(null);
    await flush();
    expect(visit.state.notebooks[0].pendingDownload).toBe(true);
    expect(line().dataset.saveState).toBe('in-visit');
    expect(text(line())).toContain(SAVE_STATUS_TEXTS.visita);
  });

  test('editar durante a geração: aviso único, o arquivo não quita a pendência', async () => {
    visit = { state: { notebooks: [editedEntry()], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('json'));
    // Uma edição troca a entrada da visita antes de o arquivo terminar.
    const [entry] = visit.state.notebooks;
    visit.state = { ...visit.state, notebooks: [{ ...entry, notesChanged: true }] };
    pending.calls[0].resolve({ nome: 'caderno_meu-diario.json' });
    await flush();
    expect(toast.info).toHaveBeenCalledTimes(1);
    expect(toast.info).toHaveBeenCalledWith(SAVE_STATUS_TEXTS.editsDuringDownload);
    expect(visit.state.notebooks[0].pendingDownload).toBe(true);
    expect(visit.state.notebooks[0].generatedFile).toBeUndefined();
  });

  test('o Caderno fechado durante a geração: sem aviso', async () => {
    visit = { state: { notebooks: [editedEntry()], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('json'));
    visit.state = emptyOpenNotebooksState();
    pending.calls[0].resolve({ nome: 'c.json' });
    await flush();
    expect(toast.info).not.toHaveBeenCalled();
  });

  test('a falha com o Caderno trocado também não avisa', async () => {
    visit = { state: { notebooks: [editedEntry()], lightOnes: [] }, moments: new Map() };
    draw();
    downloadFromCard(visit, panel(), button('json'));
    const [entry] = visit.state.notebooks;
    visit.state = { ...visit.state, notebooks: [{ ...entry }] };
    pending.calls[0].resolve(null);
    await flush();
    expect(toast.info).not.toHaveBeenCalled();
  });
});
