/**
 * Editar lições do Caderno (Prompt 13, fases P5d, P5e e P5h): comparação de itens
 * (Decisão 19), editar campos, remover e acrescentar itens, parágrafos novos no Texto com a
 * tradução alinhada, variante da lição (Decisão 22), versão nova e dia de estudo
 * (Decisão 9), aviso "lição editada", lista da tela Revisar com o botão "Editar", diálogo,
 * ida e volta pelo PDF e pelo EPUB e os textos nos 8 idiomas.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

// pdf.js de mentira: devolve as propriedades do PDF, onde fica o JSON do Caderno completo.
const fakePdf = vi.hoisted(() => ({ keywords: '' }));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => ({
    getDocument: () => ({
      promise: Promise.resolve({
        getMetadata: async () => ({ info: { Keywords: fakePdf.keywords } }),
      }),
    }),
  }),
}));

const { jsPDF } = await import('jspdf');
const { UI_LANGUAGES, TYPES } = await import('../js/config.js');
const { NotebookError, NOTEBOOK_MESSAGES, validateNotebook } =
  await import('../js/study/notebook.js');
const { createNotebookFromMaterial, appendLessonFromMaterial, newVersionState } =
  await import('../js/study/notebook-material.js');
const { STUDY_EVENTS, NOTEBOOK_STATUS } = await import('../js/study/notebook-study.js');
const { EDIT_MESSAGES, itemKey, editLesson, repeatedItems, filledLines, sameItem, newPassages } =
  await import('../js/study/notebook-edit.js');
const { splitForReading } = await import('../js/text/extract.js');
const { readUploadedNotebook, uploadState } = await import('../js/services/uploaded-notebook.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { fullEpubCopy, fullPdfCopy } = await import('./helpers/notebook-copy.js');
const { applyUiLanguage, translate } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { lessonListHtml } = await import('../js/ui/notebookActions.js');
const { EDIT_LESSON_TEXTS, openEditLesson } = await import('../js/ui/notebookEdit.js');
const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');

const TODAY = new Date(2026, 11, 5, 18, 56);
const YESTERDAY = new Date(2026, 11, 4, 9, 0);
const libs = { loadJsPdf: async () => jsPDF, loadZip: async () => fflate };

const PROGRESS = { revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' };

/** Material de Palavras com progresso, significado, nota e contexto. */
const words = (data = {}) => ({
  tipo: TYPES.WORDS,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['ticket', 'train', 'lorry'],
  significados: ['bilhete', '', 'caminhão'],
  notas: ['', 'nota do trem', ''],
  contextos: ['Buy a ticket.', '', ''],
  traducao: ['bilhete', 'trem', 'caminhão'],
  progresso: [PROGRESS, null, null],
  favoritos: [true, false, false],
  ...data,
});

const sentences = () => ({
  tipo: TYPES.SENTENCES,
  titulo: 'Frases',
  idioma: 'en-US',
  itens: ['Good morning.', 'See you later.'],
  significados: ['Bom dia.', ''],
});

const TEXT = 'I like trains. They are fast.';
const text = (data = {}) => ({
  tipo: TYPES.TEXT,
  titulo: 'Trens',
  idioma: 'en-US',
  texto: TEXT,
  traducaoAlinhada: ['Eu gosto de trens.', 'Eles são rápidos.'],
  marcacoesTexto: [1],
  ...data,
});

/** Caderno com uma lição de Palavras (ontem), uma de Frases e uma de Texto. */
function notebook() {
  let c = createNotebookFromMaterial(words(), { titulo: 'Inglês', hoje: YESTERDAY });
  c = appendLessonFromMaterial(c, sentences(), { hoje: YESTERDAY });
  return appendLessonFromMaterial(c, text(), { hoje: YESTERDAY });
}
const id = (c, position) => c.sessoes[position].id;

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error('deveria ter falhado');
}

const jsonFile = (data, name = 'caderno.json') =>
  new File([JSON.stringify(data)], name, { type: 'application/json' });
const pdfFile = () => new File([new Uint8Array(8)], 'c.pdf', { type: 'application/pdf' });
const epubFile = (bytes) => new File([bytes], 'c.epub', { type: 'application/epub+zip' });

describe('comparação de itens (Decisão 19)', () => {
  test('maiúsculas e espaços das pontas não diferenciam; acentos diferenciam', () => {
    expect(sameItem('Lorry', ' lorry ')).toBe(true);
    expect(sameItem('café', 'CAFÉ')).toBe(true);
    expect(sameItem('café', 'cafe')).toBe(false);
    expect(sameItem('ice cream', 'ice  cream')).toBe(false);
  });

  test('"é" composto e decomposto são o mesmo item; valor ausente vira texto vazio', () => {
    expect(sameItem('café', 'café')).toBe(true);
    expect(itemKey(undefined)).toBe('');
    expect(itemKey(null)).toBe('');
  });

  test('repetidos com os existentes e entre os novos, na ordem em que aparecem', () => {
    expect(repeatedItems(['ticket'], ['Ticket', 'bus', ' BUS', 'car'])).toEqual(['Ticket', ' BUS']);
    expect(repeatedItems([], [])).toEqual([]);
  });

  test('linhas preenchidas: aparadas e sem as vazias, com quebra do Windows', () => {
    expect(filledLines(' a \r\n\n b\n  ')).toEqual(['a', 'b']);
    expect(filledLines(undefined)).toEqual([]);
  });
});

describe('Palavras e Frases (P5d)', () => {
  test('editar significado, nota e contexto mantém o progresso e os favoritos', () => {
    const c = notebook();
    const edited = editLesson(
      c,
      id(c, 0),
      { campos: [{ indice: 1, significado: ' trem ', nota: '', contexto: 'Take the train.' }] },
      { hoje: TODAY }
    );
    const content = edited.sessoes[0].conteudo;
    expect(content.significados).toEqual(['bilhete', 'trem', 'caminhão']);
    expect(content.notas).toBeUndefined();
    expect(content.contextos).toEqual(['Buy a ticket.', 'Take the train.', '']);
    expect(content.progresso).toEqual([PROGRESS, null, null]);
    expect(content.favoritos).toEqual([true, false, false]);
    expect(content.traducao).toEqual(['bilhete', 'trem', 'caminhão']);
  });

  test('remover itens leva os campos e o progresso junto; os que ficam mantêm os seus', () => {
    const c = notebook();
    const edited = editLesson(c, id(c, 0), { remover: [1] }, { hoje: TODAY });
    const content = edited.sessoes[0].conteudo;
    expect(content.itens).toEqual(['ticket', 'lorry']);
    expect(content.significados).toEqual(['bilhete', 'caminhão']);
    expect(content.progresso).toEqual([PROGRESS, null]);
    expect(content.favoritos).toEqual([true, false]);
    expect(content.traducao).toEqual(['bilhete', 'caminhão']);
  });

  test('acrescentar itens: entram no fim, sem progresso e sem tradução', () => {
    const c = notebook();
    const edited = editLesson(c, id(c, 0), { acrescentar: [' bus ', '', 'car'] }, { hoje: TODAY });
    const content = edited.sessoes[0].conteudo;
    expect(content.itens).toEqual(['ticket', 'train', 'lorry', 'bus', 'car']);
    expect(content.progresso).toEqual([PROGRESS, null, null, null, null]);
    expect(content.traducao).toEqual(['bilhete', 'trem', 'caminhão', '', '']);
  });

  test('item repetido é recusado: com a lição, entre os novos e no plural de Frases', () => {
    const c = notebook();
    const error = errorOf(() => editLesson(c, id(c, 0), { acrescentar: [' Lorry '] }));
    expect(error).toBeInstanceOf(NotebookError);
    expect(error.message).toBe(EDIT_MESSAGES.palavraRepetida);
    expect(error.values).toEqual({ repeated: ['Lorry'] });
    expect(errorOf(() => editLesson(c, id(c, 0), { acrescentar: ['bus', 'BUS'] })).message).toBe(
      EDIT_MESSAGES.palavraRepetida
    );
    expect(errorOf(() => editLesson(c, id(c, 1), { acrescentar: ['good morning.'] })).message).toBe(
      EDIT_MESSAGES.fraseRepetida
    );
  });

  test('remover e acrescentar o mesmo item na mesma edição é permitido (volta sem progresso)', () => {
    const c = notebook();
    const edited = editLesson(c, id(c, 0), { remover: [0], acrescentar: ['Ticket'] });
    const content = edited.sessoes[0].conteudo;
    expect(content.itens).toEqual(['train', 'lorry', 'Ticket']);
    expect(content.progresso).toBeUndefined();
  });

  test('a lição não pode ficar vazia; índice fora da lição é recusado', () => {
    const c = notebook();
    expect(errorOf(() => editLesson(c, id(c, 0), { remover: [0, 1, 2] })).message).toBe(
      EDIT_MESSAGES.licaoVazia
    );
    expect(errorOf(() => editLesson(c, id(c, 0), { remover: [7] })).message).toBe(
      EDIT_MESSAGES.item
    );
    expect(
      errorOf(() => editLesson(c, id(c, 0), { campos: [{ indice: 9, nota: 'x' }] })).message
    ).toBe(EDIT_MESSAGES.item);
  });

  test('contexto só em Palavras; Frases edita significado e nota', () => {
    const c = notebook();
    expect(
      errorOf(() => editLesson(c, id(c, 1), { campos: [{ indice: 0, contexto: 'x' }] })).message
    ).toBe(EDIT_MESSAGES.modo);
    const edited = editLesson(c, id(c, 1), { campos: [{ indice: 1, nota: 'despedida' }] });
    expect(edited.sessoes[1].conteudo.notas).toEqual(['', 'despedida']);
    expect(edited.sessoes[1].conteudo).not.toHaveProperty('traducao');
  });
});

describe('Texto (P5e)', () => {
  test('parágrafos novos no fim: os trechos antigos, as marcações e a tradução continuam', () => {
    const c = notebook();
    const edited = editLesson(
      c,
      id(c, 2),
      { paragrafos: '  Buses are slow.  ', traducaoParagrafos: 'Ônibus são lentos.\n' },
      { hoje: TODAY }
    );
    const content = edited.sessoes[2].conteudo;
    expect(content.texto).toBe(`${TEXT}\n\nBuses are slow.`);
    const passages = splitForReading(content.texto, { idioma: 'en-US' });
    expect(passages.slice(0, 2)).toEqual(splitForReading(TEXT, { idioma: 'en-US' }));
    expect(content.marcacoesTexto).toEqual([1]);
    expect(content.traducaoAlinhada).toEqual([
      'Eu gosto de trens.',
      'Eles são rápidos.',
      'Ônibus são lentos.',
    ]);
  });

  test('com tradução alinhada, cada trecho novo pede a sua tradução', () => {
    const c = notebook();
    const content = c.sessoes[2].conteudo;
    expect(newPassages(content, 'One. Two.')).toBe(2);
    expect(newPassages(content, '   ')).toBe(0);
    expect(newPassages(content, undefined)).toBe(0);
    const error = errorOf(() =>
      editLesson(c, id(c, 2), { paragrafos: 'One. Two.', traducaoParagrafos: 'Um.' })
    );
    expect(error.message).toBe(
      'Escreva uma tradução para cada trecho novo: 2 no total, uma por linha.'
    );
    expect(error.values).toEqual({ n: 2 });
  });

  test('sem tradução alinhada, os parágrafos entram sem pedir tradução', () => {
    const c = appendLessonFromMaterial(notebook(), text({ traducaoAlinhada: undefined }), {
      hoje: YESTERDAY,
    });
    const edited = editLesson(c, id(c, 3), { paragrafos: 'Buses are slow.' });
    expect(edited.sessoes[3].conteudo).not.toHaveProperty('traducaoAlinhada');
    expect(edited.sessoes[3].conteudo.texto).toContain('Buses are slow.');
  });

  test('edição de itens no Texto e parágrafos em Palavras são recusados', () => {
    const c = notebook();
    expect(errorOf(() => editLesson(c, id(c, 2), { remover: [0] })).message).toBe(
      EDIT_MESSAGES.modo
    );
    expect(errorOf(() => editLesson(c, id(c, 0), { paragrafos: 'Oi.' })).message).toBe(
      EDIT_MESSAGES.modo
    );
    // Parágrafo só com espaços não conta: sem mudança.
    expect(errorOf(() => editLesson(c, id(c, 0), { paragrafos: '  ' })).message).toBe(
      EDIT_MESSAGES.semMudanca
    );
  });
});

describe('variante, versão nova e dia de estudo (Decisão 22, Decisão 9)', () => {
  test('trocar a variante mantém o progresso; o idioma do Caderno não muda', () => {
    const c = notebook();
    const edited = editLesson(c, id(c, 0), { variante: 'en-GB' }, { hoje: TODAY });
    expect(edited.idioma).toBe('en');
    expect(edited.sessoes[0].conteudo).toMatchObject({ idioma: 'en-GB', idiomaOrigem: 'en-GB' });
    expect(edited.sessoes[0].conteudo.progresso).toEqual([PROGRESS, null, null]);
  });

  test('variante de outro idioma ou desconhecida é recusada', () => {
    const c = notebook();
    for (const variant of ['es-ES', 'xx-XX']) {
      expect(errorOf(() => editLesson(c, id(c, 0), { variante: variant })).message).toBe(
        NOTEBOOK_MESSAGES.idiomaLicao
      );
    }
  });

  test('versão +1, data de hoje e o dia de estudo uma vez só; etapa e datas da lição ficam', () => {
    const c = notebook();
    const before = c.sessoes[0];
    const edited = editLesson(c, id(c, 0), { acrescentar: ['bus'] }, { hoje: TODAY });
    expect(edited.versaoConteudo).toBe(c.versaoConteudo + 1);
    expect(edited.dataAtualizacao).toBe('2026-12-05');
    expect(edited.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    const after = edited.sessoes[0];
    expect(after).toMatchObject({
      id: before.id,
      titulo: before.titulo,
      dataCriacao: before.dataCriacao,
      dataRevisao: before.dataRevisao,
      etapaRevisao: before.etapaRevisao,
    });
    expect(after.conteudo.revisao).toBeNull();
    // Outra edição no mesmo dia: versão nova, sem repetir o dia.
    const again = editLesson(edited, id(c, 0), { acrescentar: ['car'] }, { hoje: TODAY });
    expect(again.versaoConteudo).toBe(c.versaoConteudo + 2);
    expect(again.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    expect(validateNotebook(again)).toEqual(again);
  });

  test('o Caderno recebido não muda; as outras lições ficam iguais', () => {
    const c = notebook();
    const copy = structuredClone(c);
    const edited = editLesson(c, id(c, 0), { acrescentar: ['bus'] });
    expect(c).toEqual(copy);
    expect(edited.sessoes.slice(1)).toEqual(c.sessoes.slice(1));
  });

  test('lição desconhecida, nada alterado e Caderno inválido são recusados', () => {
    const c = notebook();
    expect(errorOf(() => editLesson(c, 'nao-existe')).message).toBe(EDIT_MESSAGES.semLicao);
    expect(errorOf(() => editLesson(c, id(c, 0))).message).toBe(EDIT_MESSAGES.semMudanca);
    expect(errorOf(() => editLesson(c, id(c, 0), { variante: 'en-US', campos: [] })).message).toBe(
      EDIT_MESSAGES.semMudanca
    );
    expect(errorOf(() => editLesson({ formato: 'outro' }, 'x'))).toBeInstanceOf(NotebookError);
  });

  test('aviso "lição editada" com as revisões pendentes e o status', () => {
    const c = notebook(); // lições de ontem, com revisão para hoje
    const edited = editLesson(c, id(c, 0), { acrescentar: ['bus'] }, { hoje: TODAY });
    const state = newVersionState(edited, {
      hoje: TODAY,
      evento: STUDY_EVENTS.licaoEditada,
    });
    expect(state.evento).toBe('licaoEditada');
    expect(state.aviso).toBe('Conteúdo editado, mas falta revisar 3 conteúdos');
    expect(state.status).toBe(NOTEBOOK_STATUS.estudouComHoje);
  });
});

describe('ida e volta: JSON, PDF e EPUB (P5h)', () => {
  beforeEach(() => {
    fakePdf.keywords = '';
  });

  const edited = () => {
    const c = notebook();
    let e = editLesson(c, id(c, 0), { remover: [2], acrescentar: ['bus'] }, { hoje: TODAY });
    e = editLesson(e, id(c, 2), { paragrafos: 'Buses are slow.', traducaoParagrafos: 'Lentos.' });
    return editLesson(e, id(c, 1), { variante: 'en-GB' }, { hoje: TODAY });
  };
  const reopened = async (file) =>
    uploadState((await readUploadedNotebook([file])).state).openEntry.caderno;

  test('JSON reaberto igual ao editado', async () => {
    const c = edited();
    expect(await reopened(jsonFile(c))).toEqual(c);
  });

  test('PDF completo reaberto igual ao editado', async () => {
    const c = edited();
    fakePdf.keywords = (await fullPdfCopy(c, TODAY)).marcador;
    expect(await reopened(pdfFile())).toEqual(c);
  });

  test('EPUB completo reaberto igual ao editado', async () => {
    const c = edited();
    const copy = await fullEpubCopy(c, TODAY);
    const { bytes } = generateNotebookEpub(c, {
      zipSync: fflate.zipSync,
      copia: copy,
      hoje: TODAY,
    });
    expect(await reopened(epubFile(bytes))).toEqual(c);
  });
});

describe('interface: lista de lições e diálogo "Editar conteúdo"', () => {
  const dialogs = () => [...document.querySelectorAll('dialog')];
  const last = () => dialogs().at(-1);
  const answer = (value) => {
    const d = last();
    d.returnValue = value;
    d.dispatchEvent(new Event('close'));
  };
  const list = (c, options) => {
    const div = document.createElement('div');
    div.innerHTML = String(lessonListHtml(c, 'pt-BR', options));
    return div;
  };
  const type = (element, value) => {
    element.value = value;
    element.dispatchEvent(new Event('input', { bubbles: true }));
  };

  beforeEach(() => {
    settings.set('idiomaInterface', 'pt-BR');
    for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, type).mockImplementation(() => {});
    }
  });

  afterEach(() => {
    dialogs().forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('lista com as datas de cada lição; botão "Editar" só quando pedido', () => {
    const c = notebook();
    const sem = list(c);
    expect(sem.querySelector('[data-lesson-dates]').textContent).toBe(
      'Criado em: 4 de dez. de 2026 · Revisar em: 5 de dez. de 2026'
    );
    expect(sem.querySelector('[data-edit-lesson]')).toBeNull();
    const com = list(c, { editar: { caderno: 2 } });
    const buttons = [...com.querySelectorAll('[data-edit-lesson]')];
    expect(buttons.map((b) => b.dataset.editLesson)).toEqual(c.sessoes.map((s) => s.id));
    expect(buttons.every((b) => b.dataset.notebook === '2')).toBe(true);
    expect(buttons[0].textContent.trim()).toBe('✏️ Editar');
    expect(buttons[0].getAttribute('aria-label')).toBe('Editar · Conteúdo 1');
    const english = document.createElement('div');
    english.innerHTML = String(lessonListHtml(c, 'en-US', { editar: { caderno: 0 } }));
    expect(english.querySelector('[data-edit-lesson]').getAttribute('aria-label')).toBe(
      `${translate('✏️ Editar', 'en-US').replace(/^\S+\s+/, '')} · ${translate('Conteúdo 1', 'en-US')}`
    );
  });

  test('Palavras: campos, remover com confirmação e acrescentar; a versão nova é a editada', async () => {
    const c = notebook();
    const onSave = vi.fn();
    const closed = openEditLesson(c, id(c, 0), { hoje: () => TODAY, onSave });
    const d = last();
    expect(d.querySelector('.dialog__title').textContent).toBe('Editar conteúdo');
    expect(d.querySelector('#notebookVariant').value).toBe('en-US');
    const lines = [...d.querySelectorAll('[data-lesson-item]')];
    expect(lines.map((l) => l.querySelector('.lesson-item__text').textContent)).toEqual([
      'ticket',
      'train',
      'lorry',
    ]);
    expect(lines[0].querySelector('[data-field="significado"]').value).toBe('bilhete');
    expect(lines[0].querySelector('[data-field="contexto"]').value).toBe('Buy a ticket.');

    lines[1].querySelector('[data-field="significado"]').value = 'trem';
    lines[2].querySelector('[data-remove]').checked = true;
    d.querySelector('[data-new-items]').value = 'bus\n\n car ';
    d.querySelector('[data-save-edit]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    expect(last().querySelector('.dialog__title').textContent).toBe('Remover itens?');
    expect(last().textContent).toContain(EDIT_LESSON_TEXTS.removeOne);
    answer('sim');

    const result = await closed;
    expect(result.sessoes[0].conteudo.itens).toEqual(['ticket', 'train', 'bus', 'car']);
    expect(result.sessoes[0].conteudo.significados).toEqual(['bilhete', 'trem', '', '']);
    expect(onSave).toHaveBeenCalledWith(result);
    expect(toast.sucesso).toHaveBeenCalledWith('Conteúdo editado.');
    const version = last();
    expect(version.querySelector('[data-new-version]')).not.toBeNull();
    expect(version.querySelector('[data-pending-notice]').textContent).toContain(
      'Conteúdo editado, mas falta revisar 3 conteúdos'
    );
  });

  test('cancelar a remoção não salva; o erro aparece no diálogo, que continua aberto', async () => {
    const c = notebook();
    const closed = openEditLesson(c, id(c, 0), { hoje: () => TODAY });
    const d = last();
    for (const box of d.querySelectorAll('[data-remove]')) box.checked = true;
    d.querySelector('[data-save-edit]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    expect(last().textContent).toContain(
      'Os 3 itens marcados serão apagados deste conteúdo na versão nova.'
    );
    answer('');
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(d.querySelector('[data-notebook-status]').textContent).toBe('');

    d.querySelector('[data-save-edit]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    answer('sim');
    await vi.waitFor(() =>
      expect(d.querySelector('[data-notebook-status]').textContent).toBe(EDIT_MESSAGES.licaoVazia)
    );
    expect(d.isConnected).toBe(true);
    d.querySelector('[data-close]').click();
    expect(await closed).toBeNull();
  });

  test('salvar sem mudar nada mostra o aviso; campo com espaços nas pontas não conta', async () => {
    const c = notebook();
    openEditLesson(c, id(c, 0));
    const d = last();
    d.querySelector('[data-field="significado"]').value = ' bilhete ';
    d.querySelector('[data-save-edit]').click();
    await vi.waitFor(() =>
      expect(d.querySelector('[data-notebook-status]').textContent).toBe(EDIT_MESSAGES.semMudanca)
    );
  });

  test('Frases: sem o campo contexto; variante trocada pelo seletor', async () => {
    const c = notebook();
    const closed = openEditLesson(c, id(c, 1), { hoje: () => TODAY });
    const d = last();
    expect(d.querySelector('[data-field="contexto"]')).toBeNull();
    expect(d.querySelectorAll('[data-field]')).toHaveLength(4);
    d.querySelector('#notebookVariant').value = 'en-GB';
    d.querySelector('[data-save-edit]').click();
    expect((await closed).sessoes[1].conteudo.idioma).toBe('en-GB');
  });

  test('Texto: contagem dos trechos novos e tradução de cada um', async () => {
    const c = notebook();
    const closed = openEditLesson(c, id(c, 2), { hoje: () => TODAY });
    const d = last();
    expect(d.querySelector('[data-new-items]')).toBeNull();
    const count = d.querySelector('[data-passage-count]');
    expect(count.textContent).toBe('Trechos novos: 0');
    type(d.querySelector('[data-new-paragraphs]'), 'One. Two.');
    expect(count.textContent).toBe('Trechos novos: 2');
    d.querySelector('[data-new-translation]').value = 'Um.';
    d.querySelector('[data-save-edit]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(
      'Escreva uma tradução para cada trecho novo: 2 no total, uma por linha.'
    );
    d.querySelector('[data-new-translation]').value = 'Um.\nDois.';
    d.querySelector('[data-save-edit]').click();
    const result = await closed;
    expect(result.sessoes[2].conteudo.traducaoAlinhada).toHaveLength(4);
    expect(result.sessoes[2].conteudo.marcacoesTexto).toEqual([1]);
  });

  test('Texto sem tradução alinhada e idioma de uma variante: sem tradução e sem seletor', async () => {
    const c = validateNotebook(
      createNotebookFromMaterial(text({ idioma: 'es-ES', traducaoAlinhada: undefined }), {
        hoje: YESTERDAY,
      })
    );
    const closed = openEditLesson(c, id(c, 0), { hoje: () => TODAY });
    const d = last();
    expect(d.querySelector('[data-new-translation]')).toBeNull();
    expect(d.querySelector('[data-passage-count]')).toBeNull();
    expect(d.querySelector('#notebookVariant')).toBeNull();
    expect(d.textContent).not.toContain(EDIT_LESSON_TEXTS.variantHelp);
    d.querySelector('[data-new-paragraphs]').value = 'Los autobuses son lentos.';
    d.querySelector('[data-save-edit]').click();
    const result = await closed;
    expect(result.sessoes[0].conteudo.texto).toBe(`${TEXT}\n\nLos autobuses son lentos.`);
    expect(result.sessoes[0].conteudo.idioma).toBe('es-ES');
  });

  test('lição que não está no Caderno: erro e nada abre', async () => {
    expect(await openEditLesson(notebook(), 'nao-existe')).toBeNull();
    expect(toast.erro).toHaveBeenCalledWith(EDIT_MESSAGES.semLicao);
    expect(dialogs()).toHaveLength(0);
  });

  test('o EPUB da versão editada leva o aviso "lição editada" no painel', async () => {
    const c = notebook();
    const downloadedFiles = [];
    openEditLesson(c, id(c, 0), {
      hoje: () => TODAY,
      downloadOptions: {
        baixar: (blob, name) => downloadedFiles.push({ blob, nome: name }),
        ...libs,
      },
    });
    last().querySelector('[data-new-items]').value = 'bus';
    last().querySelector('[data-save-edit]').click();
    const version = last();
    version.querySelector('[data-download="epub"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const files = fflate.unzipSync(new Uint8Array(await downloadedFiles[0].blob.arrayBuffer()));
    expect(fflate.strFromU8(files['OEBPS/painel.xhtml'])).toContain(
      'Conteúdo editado, mas falta revisar 3 conteúdos'
    );
  });

  test('tela Revisar: editar troca o Caderno da lista e mostra o selo', async () => {
    _clearOpenMaterials();
    const root = document.createElement('div');
    document.body.append(root);
    mountScreen(new ReviewScreen(), root);
    const input = root.querySelector('#filesInput');
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [jsonFile(notebook())],
    });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(root.querySelector('[data-edit-lesson]')).not.toBeNull());
    expect(root.querySelectorAll('[data-edit-lesson]')).toHaveLength(3);
    expect(root.querySelector('[data-edited-badge]')).toBeNull();
    expect(root.querySelector('[data-notebook-lessons]').open).toBe(false);

    root.querySelector('[data-edit-lesson]').click();
    last().querySelector('[data-new-items]').value = 'bus';
    last().querySelector('[data-save-edit]').click();
    await vi.waitFor(() => expect(root.querySelector('[data-edited-badge]')).not.toBeNull());
    // A edição pelo diálogo tem o próprio download (a versão nova): o selo só marca a edição,
    // sem dizer "ainda não baixado" (Estabilização 11, D3).
    expect(root.querySelector('[data-edited-badge]').textContent).toBe(
      EDIT_LESSON_TEXTS.seloEditadoVisita
    );
    expect(root.querySelector('[data-edited-badge]').classList).toContain('badge--neutral');
    // A lista redesenhada continua com as lições à mostra, para seguir editando.
    expect(root.querySelector('[data-notebook-lessons]').open).toBe(true);

    // Trocar o idioma da interface redesenha a lista (datas e botões no idioma novo).
    try {
      settings.set('idiomaInterface', 'en-US');
      applyUiLanguage('en-US');
      const enList = root.querySelector('[data-lesson-list]');
      expect(enList.textContent).toContain(translate('Criado em', 'en-US'));
      expect(enList.querySelector('[data-edit-lesson]').textContent.trim()).toBe(
        translate('✏️ Editar', 'en-US')
      );
    } finally {
      settings.set('idiomaInterface', 'pt-BR');
      applyUiLanguage('pt-BR');
    }

    // A próxima edição parte da versão editada: "bus" já está na lição.
    answer('');
    root.querySelector('[data-edit-lesson]').click();
    const d = last();
    expect(d.querySelectorAll('[data-lesson-item]')).toHaveLength(4);
    d.querySelector('[data-new-items]').value = 'BUS';
    d.querySelector('[data-save-edit]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(
      EDIT_MESSAGES.palavraRepetida
    );
    root.remove();
    _clearOpenMaterials();
  });
});

describe('textos nos 8 idiomas', () => {
  const texts = [
    ...Object.values(EDIT_LESSON_TEXTS),
    ...Object.values(EDIT_MESSAGES),
    'Criado em',
    'Revisar em',
    '✏️ Editar',
    'Conteúdo editado, mas falta revisar 1 conteúdo',
  ];
  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');

  test.each(languages)('%s: todos os textos traduzidos, com {n} preservado', (language) => {
    // "Significado", "Nota", "Contexto" e "Editar" coincidem em espanhol e italiano.
    const allowedEqual = new Set(['Significado', 'Nota', 'Contexto', '✏️ Editar']);
    const missing = texts.filter((text) => translate(text, language) === text);
    expect(missing.filter((t) => !allowedEqual.has(t))).toEqual([]);
    for (const text of texts.filter((t) => t.includes('{n}'))) {
      expect(translate(text, language)).toContain('{n}');
    }
  });

  test('os modelos com {n} são traduzidos com o número', () => {
    for (const language of languages) {
      expect(translate('Trechos novos: 2', language)).toBe(
        translate('Trechos novos: {n}', language).replace('{n}', '2')
      );
    }
  });
});

describe('editarLicao: lição sem significados', () => {
  test('sem a lista de significados, a edição não cria uma lista vazia', () => {
    const c = createNotebookFromMaterial(words({ significados: undefined }), {
      titulo: 'Inglês',
      hoje: YESTERDAY,
    });
    expect(c.sessoes[0].conteudo.significados).toBeUndefined();
    const edited = editLesson(c, id(c, 0), { acrescentar: ['bus'] }, { hoje: TODAY });
    expect(edited.sessoes[0].conteudo.itens).toContain('bus');
    // Todos vazios: a lição continua sem a lista de significados.
    expect(edited.sessoes[0].conteudo.significados).toBeUndefined();
  });
});
