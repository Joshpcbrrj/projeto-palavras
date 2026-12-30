/**
 * Painel "Salvar meu Caderno" (Prompt 21, Decisões 11 e 34): a ação principal baixa o
 * `.shn` (Prompt 4c), com o JSON logo abaixo, a versão para ler baixa o PDF e o EPUB leves, e
 * "Mais opções" guarda o Caderno completo. Os arquivos são os mesmos de antes (mesmos nomes, mesmo conteúdo), e todos os fluxos
 * usam o mesmo painel.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { STUDY_EVENTS } from '../js/study/notebook-study.js';
import { catalogKeys, translate } from '../js/services/i18n.js';
import {
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  generateNotebookFile,
  generateNotebookZip,
} from '../js/services/notebook-files.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { EXPORT_SUMMARY_TEXTS } from '../js/study/export-summary.js';
import { NOTEBOOK_FILE_TEXTS } from '../js/study/notebook-content.js';
import { readNotebookMarker } from '../js/study/notebook-copy.js';
import { CREATE_NOTEBOOK_TEXTS, showNewVersion } from '../js/ui/notebookActions.js';
import { SAVE_STATUS_TEXTS } from '../js/study/save-status.js';
import {
  DOWNLOAD_PANEL_TEXTS,
  ZIP_CHOICE,
  downloadFromPanel,
  notebookDownloadHtml,
} from '../js/ui/notebookDownload.js';
import { SHN_MESSAGES } from '../js/contracts/shn.js';
import { readShn } from '../js/files/shn.js';
import { toast } from '../js/ui/toast.js';

const TODAY = new Date(2026, 11, 5, 18, 56);
const BASE = 'caderno_ingles';
const libs = { loadJsPdf: async () => jsPDF, loadZip: async () => fflate };
const notebook = createNotebookFromMaterial(
  { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket', 'station'] },
  { titulo: 'Inglês', hoje: new Date(2026, 11, 4) }
);

let downloaded;
let dialog;

const panel = () => dialog.querySelector('[data-notebook-download]');
const buttonsOf = (root) =>
  [...root.querySelectorAll('[data-download]')].map(
    (b) => `${b.dataset.download}${b.dataset.option ? `:${b.dataset.option}` : ''}`
  );

async function click(selector) {
  const before = downloaded.length;
  panel().querySelector(selector).click();
  await vi.waitFor(() => expect(downloaded).toHaveLength(before + 1));
  const { blob, nome } = downloaded.at(-1);
  return { nome, bytes: new Uint8Array(await blob.arrayBuffer()) };
}

/** PDF sem o que muda a cada geração (data de criação e identificador do arquivo). */
const pdfText = (bytes) =>
  new TextDecoder('latin1')
    .decode(bytes)
    .replace(/\/CreationDate \([^)]*\)/g, '')
    .replace(/\/ModDate \([^)]*\)/g, '')
    .replace(/\/ID \[[^\]]*\]/g, '');
const pdfMarker = (bytes) =>
  readNotebookMarker(new TextDecoder('latin1').decode(bytes).match(/\/Keywords \(([^)]*)\)/)[1]);
const epubMarker = (bytes) =>
  readNotebookMarker(new TextDecoder().decode(fflate.unzipSync(bytes)['OEBPS/content.opf']));

/** Os arquivos que o painel antigo gerava, pelas mesmas funções e com as mesmas opções. */
const previous = (file, option = SAVE_OPTIONS.SEPARATE) =>
  generateNotebookFile(notebook, file, {
    option,
    hoje: TODAY,
    idiomaInterface: 'pt-BR',
    evento: STUDY_EVENTS.licaoNova,
    ...libs,
  });

beforeEach(() => {
  downloaded = [];
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
  ({ dialogo: dialog } = showNewVersion(notebook, {
    hoje: TODAY,
    downloadOptions: { baixar: (blob, nome) => downloaded.push({ blob, nome }), ...libs },
  }));
});

afterEach(() => {
  dialog.querySelector('[data-close]')?.click();
  vi.restoreAllMocks();
});

describe('hierarquia do painel', () => {
  test('"Salvar meu Caderno" vem primeiro, em destaque, com o .shn; o JSON vem logo abaixo', () => {
    const main = panel().querySelector('[data-download-main]');
    const button = main.querySelector('button');
    expect(button.dataset.download).toBe('shn');
    expect(button.classList.contains('btn--primary')).toBe(true);
    expect(button.textContent).toContain(DOWNLOAD_PANEL_TEXTS.salvar);
    expect(button.textContent).toContain('(.shn)');
    expect(main.textContent).toContain(DOWNLOAD_PANEL_TEXTS.salvarHelp);
    expect(main.textContent).toContain(DOWNLOAD_PANEL_TEXTS.jsonHelp);
    expect(buttonsOf(main)).toEqual(['shn', 'json']);
    // Nenhum outro botão disputa o destaque.
    expect(panel().querySelectorAll('.btn--primary')).toHaveLength(1);
  });

  test('a versão para ler ou imprimir tem o PDF e o EPUB leves', () => {
    const read = panel().querySelector('[data-download-read]');
    expect(buttonsOf(read)).toEqual(['pdf', 'epub']);
    expect(read.closest('[data-download-more]')).toBeNull();
  });

  test('"Mais opções" começa recolhido, com o Caderno completo e o aviso; o ZIP fica fora', () => {
    const more = panel().querySelector('[data-download-more]');
    expect(more.tagName).toBe('DETAILS');
    expect(more.open).toBe(false);
    expect(buttonsOf(more)).toEqual(['pdf:so-caderno', 'epub:so-caderno']);
    expect(panel().querySelector('[data-download="zip"]')).not.toBeNull();
    expect(more.querySelector('[data-separate-notice]').textContent).toContain(
      NOTEBOOK_FILE_TEXTS.separados
    );
    // O aviso dos dois jeitos de guardar só aparece dentro de "Mais opções".
    const notices = panel().querySelectorAll('[data-separate-notice]');
    expect(notices).toHaveLength(1);
    expect(more.contains(notices[0])).toBe(true);
  });

  test('o resumo começa recolhido, com uma tabela legível pelo leitor de tela', () => {
    const summary = panel().querySelector('[data-export-summary]');
    expect(summary.tagName).toBe('DETAILS');
    expect(summary.open).toBe(false);
    const columns = [...summary.querySelectorAll('thead th')];
    expect(columns.map((th) => th.textContent.trim())).toEqual([
      EXPORT_SUMMARY_TEXTS.coluna,
      '.shn',
      'JSON',
      EXPORT_SUMMARY_TEXTS.ler,
    ]);
    expect(columns.every((th) => th.scope === 'col')).toBe(true);
    const rows = [...summary.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(5);
    expect(rows.every((tr) => tr.querySelector('th').scope === 'row')).toBe(true);
    expect(rows[1].textContent.replace(/\s+/g, ' ')).toContain('Notas (0)');
    expect(summary.textContent).toContain(EXPORT_SUMMARY_TEXTS.marcador);
  });

  test('teclado e leitor de tela: botões de verdade, grupos com nome e status ao vivo', () => {
    for (const button of panel().querySelectorAll('[data-download]')) {
      expect(button.tagName).toBe('BUTTON');
      expect(button.type).toBe('button');
      expect(button.textContent.trim()).not.toBe('');
    }
    for (const group of panel().querySelectorAll('[role="group"]')) {
      const label = dialog.querySelector(`#${group.getAttribute('aria-labelledby')}`);
      expect(label.textContent.trim()).not.toBe('');
    }
    // A linha de estado (Estabilização 11) existe desde o desenho, para anunciar cada troca.
    const line = panel().querySelector('[data-download-status] [data-save-status]');
    expect(line.getAttribute('role')).toBe('status');
    expect(line.textContent).toBe('');
  });

  test('ids dos grupos únicos por painel', () => {
    const div = document.createElement('div');
    div.innerHTML = `${notebookDownloadHtml(1, notebook)}${notebookDownloadHtml(2, notebook)}`;
    const ids = [...div.querySelectorAll('[id]')].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('downloads', () => {
  test('a ação principal baixa o .shn, com o mesmo Caderno', async () => {
    const shn = await click('[data-download-main] [data-download="shn"]');
    expect(shn.nome).toBe(`${BASE}.shn`);
    expect((await readShn(shn.bytes, fflate)).caderno).toEqual(notebook);
  });

  test('o JSON continua igual ao de antes', async () => {
    const json = await click('[data-download-main] [data-download="json"]');
    const before = await previous('json');
    expect(json.nome).toBe(`${BASE}.json`);
    expect(json.nome).toBe(before.nome);
    expect(json.bytes).toEqual(before.bytes);
  });

  test('a versão para ler baixa o PDF e o EPUB leves, iguais aos de antes', async () => {
    const pdf = await click('[data-download-read] [data-download="pdf"]');
    const epub = await click('[data-download-read] [data-download="epub"]');
    expect([pdf.nome, epub.nome]).toEqual([`${BASE}.pdf`, `${BASE}.epub`]);
    expect(pdfMarker(pdf.bytes).modo).toBe('leve');
    expect(epubMarker(epub.bytes).modo).toBe('leve');
    expect(pdfText(pdf.bytes)).toBe(pdfText((await previous('pdf')).bytes));
    expect(fflate.unzipSync(epub.bytes)).toEqual(fflate.unzipSync((await previous('epub')).bytes));
  });

  test('o Caderno completo (Mais opções) baixa o PDF e o EPUB com a cópia, iguais aos de antes', async () => {
    const full = SAVE_OPTIONS.NOTEBOOK_ONLY;
    const pdf = await click('[data-download-full] [data-download="pdf"]');
    const epub = await click('[data-download-full] [data-download="epub"]');
    expect([pdf.nome, epub.nome]).toEqual([`${BASE}.pdf`, `${BASE}.epub`]);
    expect(pdfMarker(pdf.bytes).modo).toBe('completo');
    expect(epubMarker(epub.bytes).modo).toBe('completo');
    expect(pdfText(pdf.bytes)).toBe(pdfText((await previous('pdf', full)).bytes));
    // A cópia comprimida muda a cada geração só no carimbo do ZIP; o resto é igual.
    const files = fflate.unzipSync(epub.bytes);
    const before = fflate.unzipSync((await previous('epub', full)).bytes);
    expect(Object.keys(files)).toEqual(Object.keys(before));
    expect(files['OEBPS/content.opf']).toEqual(before['OEBPS/content.opf']);
  });

  test('"Baixar tudo (ZIP)" leva o .shn e os dois leves, com o mesmo nome-base', async () => {
    const zip = await click('[data-download="zip"]');
    expect(zip.nome).toBe(`${BASE}.zip`);
    const content = fflate.unzipSync(zip.bytes);
    expect(Object.keys(content)).toEqual([`${BASE}.shn`, `${BASE}.pdf`, `${BASE}.epub`]);
    expect(content[`${BASE}.shn`]).toEqual((await previous('shn')).bytes);
    expect(pdfMarker(content[`${BASE}.pdf`]).modo).toBe('leve');
    expect(epubMarker(content[`${BASE}.epub`]).modo).toBe('leve');
    // É o mesmo ZIP do jeito "separados" com os dois formatos do painel antigo.
    const before = await generateNotebookZip(notebook, ZIP_CHOICE, {
      hoje: TODAY,
      evento: STUDY_EVENTS.licaoNova,
      ...libs,
    });
    expect(Object.keys(content)).toEqual(before.arquivos);
    expect(ZIP_CHOICE).toEqual({
      option: SAVE_OPTIONS.SEPARATE,
      formats: [NOTEBOOK_FORMATS.PDF, NOTEBOOK_FORMATS.EPUB],
    });
  });

  test('os botões ficam desativados durante a geração; no fim, o arquivo gerado, sem afirmar gravação', async () => {
    const button = panel().querySelector('[data-download="shn"]');
    const line = () => panel().querySelector('[data-save-status]');
    button.click();
    expect(button.disabled).toBe(true);
    expect(line().dataset.saveState).toBe('preparing');
    expect(line().textContent).toContain(SAVE_STATUS_TEXTS.preparando);
    expect(line().textContent).toContain(SAVE_STATUS_TEXTS.preparandoCaderno);
    await vi.waitFor(() => expect(downloaded).toHaveLength(1));
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(line().dataset.saveState).toBe('generated');
    expect(line().textContent).toContain(`Caderno gerado: ${BASE}.shn.`);
    expect(line().textContent).toContain(SAVE_STATUS_TEXTS.conferir);
    expect(line().textContent).not.toMatch(/baixado|salvo/);
  });

  test('a tela mostra que está preparando antes de a compactação travar a página', async () => {
    const order = [];
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((paint) => {
      order.push(panel().querySelector('[data-save-status]').dataset.saveState);
      return setTimeout(paint, 0);
    });
    const button = panel().querySelector('[data-download="shn"]');
    await downloadFromPanel(panel(), button, notebook, {
      hoje: TODAY,
      baixar: vi.fn(),
      loadZip: async () => {
        order.push('compactar');
        return fflate;
      },
    });
    expect(order.slice(0, 2)).toEqual(['preparing', 'compactar']);
  });

  test('acima de um limite, diz o motivo e não baixa nada', async () => {
    const button = panel().querySelector('[data-download="shn"]');
    const result = await downloadFromPanel(panel(), button, notebook, {
      hoje: TODAY,
      baixar: (blob, nome) => downloaded.push({ blob, nome }),
      loadZip: async () => ({ zipSync: () => ({ length: 200 * 1024 * 1024 }) }),
    });
    expect(result).toBeNull();
    expect(downloaded).toHaveLength(0);
    expect(toast.erro).toHaveBeenCalledWith(SHN_MESSAGES.grande);
    expect(button.disabled).toBe(false);
  });

  test('o PDF leve diz "Arquivo gerado"; a falha esvazia a linha', async () => {
    const line = () => panel().querySelector('[data-save-status]');
    await click('[data-download-read] [data-download="pdf"]');
    await vi.waitFor(() => expect(line().dataset.saveState).toBe('generated'));
    expect(line().textContent).toContain(`Arquivo gerado: ${BASE}.pdf.`);
    const button = panel().querySelector('[data-download-read] [data-download="pdf"]');
    const result = await downloadFromPanel(panel(), button, notebook, {
      hoje: TODAY,
      loadJsPdf: async () => {
        throw new Error('sem jsPDF');
      },
    });
    expect(result).toBeNull();
    expect(toast.erro).toHaveBeenCalledWith('sem jsPDF');
    expect(line().textContent).toBe('');
    expect(line().dataset.saveState).toBe('');
  });
});

describe('textos', () => {
  test('os textos do painel e o aviso do Caderno completo enviado estão nos oito idiomas', () => {
    const texts = [
      ...Object.values(DOWNLOAD_PANEL_TEXTS),
      ...Object.values(EXPORT_SUMMARY_TEXTS),
      ...Object.values(SHN_MESSAGES),
      ...Object.values(SAVE_STATUS_TEXTS),
      CREATE_NOTEBOOK_TEXTS.fullWithoutJson,
    ];
    for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      // "PDF completo" é igual em espanhol e em italiano: a chave existe no catálogo.
      for (const t of texts) expect(catalogKeys(language), `${language}: ${t}`).toContain(t);
    }
    expect(translate(DOWNLOAD_PANEL_TEXTS.salvar, 'en-US')).toBe('Save my notebook');
    expect(translate(`💾 ${DOWNLOAD_PANEL_TEXTS.salvar}`, 'es-ES')).toBe('💾 Guardar mi cuaderno');
  });

  test('o aviso do Caderno completo enviado aponta para a ação principal', () => {
    expect(CREATE_NOTEBOOK_TEXTS.fullWithoutJson).toContain('"Salvar meu Caderno"');
    expect(CREATE_NOTEBOOK_TEXTS.fullWithoutJson).not.toContain('opção marcada');
  });
});
