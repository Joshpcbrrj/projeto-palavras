/** "Guardar no Caderno" no fim do estudo, com os Cadernos abertos (Prompt 6, Decisão 124e). */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import { notebookEntry } from '../js/files/importer.js';
import { settings } from '../js/services/settings.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { CREATE_NOTEBOOK_TEXTS, notebookButtonsHtml } from '../js/ui/notebookActions.js';
import { bindNotebookButtons, openAppendLesson } from '../js/ui/addToNotebook.js';
import {
  clearNotebooks,
  hasPendingReviewDownload,
  notebookClick,
  notebooksCardHtml,
  openCreatedNotebook,
  openLightNotebooks,
  openNotebookEntries,
  registerNotebookFile,
} from '../js/ui/openNotebooks.js';
import { toast } from '../js/ui/toast.js';

vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getJsPdf: async () => (await import('jspdf')).jsPDF,
}));

const YESTERDAY = new Date(2026, 11, 4, 9, 0);
const TODAY = new Date(2026, 11, 5, 9, 0);

const material = (extra = {}) => ({
  tipo: TYPES.WORDS,
  titulo: 'Hotel',
  idioma: 'en-US',
  itens: ['key', 'room'],
  ...extra,
});
const english = (titulo = 'Inglês') =>
  createNotebookFromMaterial(material({ titulo: 'Viagem', itens: ['ticket'] }), {
    titulo,
    hoje: YESTERDAY,
  });

const file = (name) => new File(['conteúdo'], name);
/** Abre um Caderno já salvo em arquivo. */
const openSaved = (notebook, name = 'ingles.shn') =>
  registerNotebookFile(notebookEntry(notebook, name, { arquivo: 'shn' }), file(name));
const lightEntry = ({ id, versaoConteudo, formato }, fileName = 'leve.pdf') => ({
  formato,
  id,
  caderno: null,
  fileName,
  arquivo: 'leve',
  identificacao: { id, versaoConteudo },
});

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const choices = (d) => [...d.querySelectorAll('input[name="targetNotebook"]')];
const labels = (d) =>
  choices(d).map((input) => input.closest('label').textContent.replace(/\s+/g, ' ').trim());
const confirm = (d) => d.querySelector('[data-append-lesson]');
function choose(d, id) {
  const input = choices(d).find(({ value }) => value === id);
  input.checked = true;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}
function send(d, files) {
  const input = d.querySelector('#uploadedNotebook');
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}
async function save(format, d = last()) {
  const button = d.querySelector(`[data-download="${format}"]`);
  button.click();
  await vi.waitFor(() => expect(button.disabled).toBe(false));
}

/** Os arquivos baixados: o nome e, no JSON, o Caderno. */
let downloads;
const savedNotebooks = () =>
  Promise.all(downloads.map(async (blob) => JSON.parse(await blob.text())));

beforeEach(() => {
  settings._reset();
  downloads = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return 'blob:teste';
  };
  URL.revokeObjectURL = () => {};
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  dialogs().forEach((d) => d.remove());
  clearNotebooks();
  vi.restoreAllMocks();
});

describe('"Adicionar ao caderno": a lista', () => {
  test('sem Caderno aberto, diz isso e oferece abrir um arquivo', () => {
    openAppendLesson(material());
    const d = last();
    expect(d.querySelector('.dialog__title').textContent).toBe('Adicionar ao caderno');
    expect(d.textContent).toContain('Nenhum Caderno aberto.');
    expect(d.querySelector('[data-open-notebook]').textContent).toContain('Abrir outro caderno…');
    expect(confirm(d).disabled).toBe(true);
    const picker = vi
      .spyOn(d.querySelector('#uploadedNotebook'), 'click')
      .mockImplementation(() => {});
    d.querySelector('[data-open-notebook]').click();
    expect(picker).toHaveBeenCalledOnce();
  });

  test('lista os Cadernos abertos, com o primeiro pronto já escolhido', () => {
    const waiting = english('Outro');
    openSaved(english());
    openSaved(english('Viagens'), 'viagens.shn');
    registerNotebookFile(lightEntry(waiting), file('leve.pdf'));
    openAppendLesson(material());
    const d = last();
    expect(labels(d)).toEqual(['Inglês', 'Viagens', 'leve.pdf']);
    expect(choices(d).map((input) => input.checked)).toEqual([true, false, false]);
    expect(confirm(d).disabled).toBe(false);
    // O Caderno sem os dados pede o .shn ou o JSON e não recebe o conteúdo.
    choose(d, waiting.id);
    expect(d.querySelector('[data-waiting-json]')).not.toBeNull();
    expect(d.querySelector('[data-rebuild-json]')).not.toBeNull();
    expect(d.querySelector('[data-lesson-details]')).toBeNull();
    expect(confirm(d).disabled).toBe(true);
  });

  test('"Abrir outro caderno…" deixa o Caderno aberto e escolhido, mesmo sem acrescentar', async () => {
    const other = english('Viagens');
    openSaved(english());
    const readPdf = async (f) => [notebookEntry(other, f.name, { arquivo: 'shn' })];
    const closed = openAppendLesson(material(), { readers: { readPdf } });
    const d = last();
    send(d, [file('viagens.shn')]);
    await vi.waitFor(() => expect(choices(d)).toHaveLength(2));
    expect(d.querySelector('input[name="targetNotebook"]:checked').value).toBe(other.id);
    d.querySelector('[data-close]').click();
    expect(await closed).toBeNull();
    expect(openNotebookEntries().map(({ caderno }) => caderno.titulo)).toEqual([
      'Inglês',
      'Viagens',
    ]);
    expect(hasPendingReviewDownload()).toBe(false);
  });

  test('um arquivo recusado não muda a escolha, e trocar de Caderno tira o erro', async () => {
    const [a, b] = [english(), english('Viagens')];
    openSaved(a);
    openSaved(b, 'viagens.shn');
    const readPdf = async () => {
      throw new Error('Arquivo ruim.');
    };
    openAppendLesson(material(), { readers: { readPdf } });
    const d = last();
    send(d, [file('ruim.pdf')]);
    const alerts = () => d.querySelector('[data-upload-state] [role="alert"]');
    await vi.waitFor(() => expect(alerts()?.textContent).toContain('Arquivo ruim.'));
    expect(d.querySelector('input[name="targetNotebook"]:checked').value).toBe(a.id);
    expect(confirm(d).disabled).toBe(false);
    choose(d, b.id);
    expect(alerts()).toBeNull();
  });

  test('o arquivo lido depois de fechar a janela não abre', async () => {
    let finish;
    const readPdf = () => new Promise((resolve) => (finish = resolve));
    const closed = openAppendLesson(material(), { readers: { readPdf } });
    const d = last();
    send(d, [file('ingles.shn')]);
    d.querySelector('[data-close]').click();
    await closed;
    finish([notebookEntry(english(), 'ingles.shn', { arquivo: 'shn' })]);
    await new Promise((resolve) => setTimeout(resolve));
    expect(openNotebookEntries()).toEqual([]);
  });

  test('duas cópias diferentes da mesma versão: o aviso, sem acrescentar', async () => {
    const a = english();
    const b = { ...a, titulo: 'Outro título' };
    openSaved(a);
    const readPdf = async (f) => [notebookEntry(b, f.name, { arquivo: 'shn' })];
    openAppendLesson(material(), { readers: { readPdf } });
    const d = last();
    send(d, [file('copia.shn')]);
    await vi.waitFor(() => expect(d.querySelector('[data-upload-conflict]')).not.toBeNull());
    expect(confirm(d).disabled).toBe(true);
  });
});

describe('"Adicionar ao caderno": o conteúdo', () => {
  test('entra no fim do Caderno escolhido, com o progresso, a variante e a pendência', async () => {
    const [a, b] = [english(), english('Viagens')];
    openSaved(a);
    openSaved(b, 'viagens.shn');
    const progresso = [
      { revisadoEm: '2026-12-05', revisarEm: '2026-12-08', nivel: 'forte' },
      { revisadoEm: '2026-12-05', revisarEm: '2026-12-06', nivel: 'fraca' },
    ];
    const closed = openAppendLesson(material({ progresso }), {
      hoje: () => TODAY,
    });
    const d = last();
    choose(d, b.id);
    d.querySelector('#notebookVariant').value = 'en-GB';
    confirm(d).click();
    const result = await closed;
    expect(result.sessoes.map(({ titulo }) => titulo)).toEqual(['Viagem', 'Hotel']);
    expect(result.sessoes[1].conteudo).toMatchObject({
      idioma: 'en-GB',
      progresso,
    });
    const [first, second] = openNotebookEntries();
    expect(first.caderno).toEqual(a);
    expect(second.caderno).toBe(result);
    expect(second).toMatchObject({ pendingDownload: true, lessonAdded: true });
    expect(toast.sucesso).toHaveBeenCalledWith(CREATE_NOTEBOOK_TEXTS.lessonAdded);
    expect(last().querySelector('.dialog__title').textContent).toBe('Caderno pronto para baixar');
  });

  test('baixar pela janela salva o Caderno aberto; o card baixa a mesma versão', async () => {
    openSaved(english(), 'meu-ingles.shn');
    const onKept = vi.fn();
    const closed = openAppendLesson(material(), { hoje: () => TODAY, onKept });
    expect(onKept).not.toHaveBeenCalled();
    confirm(last()).click();
    await closed;
    // O estudo já está no Caderno aberto: quem avisa até o download é o Caderno.
    expect(onKept).toHaveBeenCalledOnce();
    expect(hasPendingReviewDownload()).toBe(true);
    await save('json');
    expect(hasPendingReviewDownload()).toBe(false);
    expect(openNotebookEntries()[0].generatedFile).toBe('meu-ingles.json');

    const card = document.createElement('div');
    document.body.append(card);
    card.innerHTML = String(notebooksCardHtml());
    const button = card.querySelector('[data-download="json"]');
    notebookClick(button, () => {});
    await vi.waitFor(() => expect(downloads).toHaveLength(2));
    const [fromDialog, fromCard] = await savedNotebooks();
    expect(fromDialog.versaoConteudo).toBe(2);
    expect(fromCard).toEqual(fromDialog);
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    card.remove();
  });

  test('dois estudos no mesmo Caderno, antes de baixar: uma versão só', async () => {
    openSaved(english());
    for (const titulo of ['Hotel', 'Praia']) {
      const closed = openAppendLesson(material({ titulo }), { hoje: () => TODAY });
      confirm(last()).click();
      await closed;
    }
    await save('json');
    const [saved] = await savedNotebooks();
    expect(saved.sessoes.map(({ titulo }) => titulo)).toEqual(['Viagem', 'Hotel', 'Praia']);
    expect(saved.versaoConteudo).toBe(2);
  });

  test('estudar e salvar, de novo e de novo: cada arquivo sai com a própria versão', async () => {
    openCreatedNotebook(english());
    for (const titulo of ['Hotel', 'Praia', 'Museu']) {
      const closed = openAppendLesson(material({ titulo }), { hoje: () => TODAY });
      confirm(last()).click();
      await closed;
      await save('json');
      // Baixar de novo, sem mudança, repete a versão.
      await save('json');
      last().querySelector('[data-close]').click();
    }
    const versions = (await savedNotebooks()).map((n) => [n.versaoConteudo, n.sessoes.length]);
    expect(versions).toEqual([
      [1, 2],
      [1, 2],
      [2, 3],
      [2, 3],
      [3, 4],
      [3, 4],
    ]);
  });

  test('depois de um conteúdo editado e salvo no card, a versão também sobe', async () => {
    openSaved(english());
    const card = document.createElement('div');
    document.body.append(card);
    card.innerHTML = String(notebooksCardHtml());
    notebookClick(card.querySelector('[data-edit-lesson]'), () => {});
    last().querySelector('[data-edit-title], #editLessonTitle, input[type="text"], input').value =
      'Viagem longa';
    last().querySelector('[data-save-edit]').click();
    await vi.waitFor(() => expect(last().querySelector('[data-new-version]')).not.toBeNull());
    await save('json');
    last().querySelector('[data-close]').click();
    const closed = openAppendLesson(material(), { hoje: () => TODAY });
    confirm(last()).click();
    await closed;
    await save('json');
    expect((await savedNotebooks()).map((n) => n.versaoConteudo)).toEqual([2, 3]);
    card.remove();
  });

  test('a aba aberta desde ontem: o conteúdo de hoje sai com a data de hoje', async () => {
    openSaved(english());
    for (const day of [YESTERDAY, TODAY]) {
      const closed = openAppendLesson(material(), { hoje: () => day });
      confirm(last()).click();
      await closed;
      await save('json');
      last().querySelector('[data-close]').click();
    }
    expect((await savedNotebooks()).map((n) => n.dataAtualizacao)).toEqual([
      '2026-12-04',
      '2026-12-05',
    ]);
  });

  test('com mudanças por baixar, o arquivo mais novo só entra na lista, e a janela avisa', async () => {
    const old = english();
    openSaved(old);
    const first = openAppendLesson(material(), { hoje: () => TODAY });
    expect(last().querySelector('[data-older-version]')).toBeNull();
    confirm(last()).click();
    await first;
    const readPdf = async (f) => [
      notebookEntry({ ...old, versaoConteudo: 5 }, f.name, { arquivo: 'shn' }),
    ];
    openAppendLesson(material(), { readers: { readPdf } });
    const d = last();
    send(d, [file('novo.shn')]);
    await vi.waitFor(() => expect(d.querySelector('[data-older-version]')).not.toBeNull());
    expect(d.querySelector('[data-older-version]').textContent).toContain('"novo.shn", versão 5');
  });

  test('o PDF não guarda o Caderno: a pendência continua', async () => {
    openSaved(english());
    const closed = openAppendLesson(material(), { hoje: () => TODAY });
    confirm(last()).click();
    await closed;
    await save('pdf');
    expect(hasPendingReviewDownload()).toBe(true);
  });

  test('material de outro idioma: a recusa na janela, e o Caderno aberto não muda', () => {
    const notebook = english();
    openSaved(notebook);
    openAppendLesson(material({ idioma: 'es-ES', itens: ['hola'] }), { hoje: () => TODAY });
    const d = last();
    confirm(d).click();
    expect(d.querySelector('[data-notebook-status]').textContent).toContain(
      'Este material está em espanhol'
    );
    expect(d.isConnected).toBe(true);
    expect(openNotebookEntries()[0].caderno).toEqual(notebook);
    expect(hasPendingReviewDownload()).toBe(false);
  });

  test('tipo restrito sem "Tornar Misto": nada muda', async () => {
    openCreatedNotebook(
      createWrittenNotebook({
        titulo: 'Músicas',
        idioma: 'en-US',
        tipo: 'musica',
        licao: { tipo: 'letra', texto: 'Yesterday' },
      })
    );
    const [{ caderno: before }] = openNotebookEntries();
    openAppendLesson(material({ tipo: TYPES.TEXT, itens: undefined, texto: 'Fubá' }));
    const d = last();
    const select = d.querySelector('[data-lesson-type-select]');
    select.value = 'receita';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    confirm(d).click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    last().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(openNotebookEntries()[0].caderno).toBe(before);
  });
});

describe('"Criar Caderno" no fim do estudo', () => {
  const buttons = (options) => {
    const div = document.createElement('div');
    div.innerHTML = String(notebookButtonsHtml(''));
    bindNotebookButtons(div, () => material(), options);
    return div;
  };

  test('deixa o Caderno novo aberto, na versão 1, e o download tira a pendência', async () => {
    const onKept = vi.fn();
    buttons({ onKept }).querySelector('#btnCreateNotebook').click();
    last().querySelector('[data-create-notebook]').click();
    const [entry] = openNotebookEntries();
    expect(entry).toMatchObject({ created: true, pendingDownload: true });
    expect(entry.caderno.sessoes.map(({ titulo }) => titulo)).toEqual(['Hotel']);
    expect(last().querySelector('.dialog__title').textContent).toBe('Caderno pronto para baixar');
    expect(onKept).toHaveBeenCalledWith(material());
    await save('json');
    expect(hasPendingReviewDownload()).toBe(false);
    expect((await savedNotebooks())[0].versaoConteudo).toBe(1);
  });

  test('o estudo seguinte entra no Caderno criado, sem enviar arquivo', () => {
    const div = buttons();
    div.querySelector('#btnCreateNotebook').click();
    last().querySelector('[data-create-notebook]').click();
    last().querySelector('[data-close]').click();
    div.querySelector('#btnAppendNotebook').click();
    expect(labels(last())).toEqual(['Hotel']);
    confirm(last()).click();
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(2);
    expect(openLightNotebooks()).toEqual([]);
  });
});
