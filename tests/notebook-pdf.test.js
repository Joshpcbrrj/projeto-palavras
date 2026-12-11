// @vitest-environment node
/**
 * PDF do Caderno de Estudos: gera PDFs reais com jsPDF e os lê de volta com pdf.js,
 * como o app faz no navegador.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test, vi } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as fflate from 'fflate';
import { APP, UI_LANGUAGES, TYPES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import {
  NOTEBOOK_FORMAT,
  NOTEBOOK_MESSAGES,
  createNotebook,
  appendLesson,
  serializeNotebook,
} from '../js/study/notebook.js';
import { NOTEBOOK_MODES, decodeNotebook } from '../js/study/notebook-copy.js';
import { fullEpubCopy, fullPdfCopy } from './helpers/notebook-copy.js';
import {
  APP_SITE,
  coverBytes,
  readCoverImage,
  buildNotebookContent,
  notebookBaseName,
} from '../js/study/notebook-content.js';
import {
  PDF_NOTEBOOK_NOTICES,
  exportNotebookPdf,
  generateNotebookDocument,
} from '../js/pdf/notebook.js';
import { extractPdfText, parseJson, parsePdf } from '../js/pdf/importer.js';
import { NOTEBOOK_COPY_FILE, buildNotebookEpubFiles } from '../js/epub/notebook.js';
import { LESSON_1_HEADER, OLD_WORD } from './helpers/lesson.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const TODAY = new Date(2026, 11, 5);
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
// Base64 válido, declarado como PNG, mas sem a assinatura de PNG.
const CORRUPT_COVER = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

const meta = { titulo: 'Inglês básico — viagem', idioma: 'en-US', criador: 'Ana' };
const words = {
  conteudo: {
    tipo: TYPES.WORDS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station', 'café'],
    significados: ['bilhete', 'estação', 'café'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }, null],
  },
};
const sentences = {
  titulo: 'No hotel',
  conteudo: {
    tipo: TYPES.SENTENCES,
    idioma: 'en-US',
    itens: ['Good morning.', 'Where is my room?'],
  },
};
const longText = (n) =>
  Array.from(
    { length: n },
    (_, i) => `Paragraph ${i + 1}. The train left early and everyone was surprised by the noise.`
  ).join('\n');
const text = (n = 120) => ({
  conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', titulo: 'Notícia', texto: longText(n) },
});

function notebookWith(...lessons) {
  let notebook = createNotebook(meta, lessons[0], { hoje: new Date(2026, 11, 3) });
  for (const session of lessons.slice(1)) {
    notebook = appendLesson(notebook, session, { hoje: new Date(2026, 11, 4) });
  }
  return notebook;
}

function generate(notebook, options = {}) {
  const result = generateNotebookDocument(notebook, {
    jsPDF,
    rasterize: null,
    hoje: TODAY,
    ...options,
  });
  const bytes = Uint8Array.from(new Uint8Array(result.doc.output('arraybuffer')));
  return { ...result, bytes };
}

const withFflate = { loadZip: async () => fflate };

async function openPdf(bytes) {
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

async function pageText(pdf, number) {
  const page = await pdf.getPage(number);
  const { items } = await page.getTextContent();
  return items.map((item) => item.str).join(' ');
}

describe('montagem do conteúdo', () => {
  test('capa, sessões numeradas e cabeçalho de revisão', () => {
    const content = buildNotebookContent(notebookWith(words, sentences), {
      idiomaInterface: 'en-US',
    });
    expect(content).toMatchObject({
      titulo: meta.titulo,
      criador: 'Ana',
      site: APP_SITE,
      versaoConteudo: 2,
      capa: null,
    });
    expect(content.sessoes.map((s) => [s.number, s.modo, s.intervaloDias, s.totalSteps])).toEqual([
      [1, TYPES.WORDS, 1, 6],
      [2, TYPES.SENTENCES, 1, 6],
    ]);
    expect(content.sessoes[0].pacote.idiomaInterface).toBe('en-US');
  });

  test('o link do app é o homepage do package.json', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    expect(APP_SITE).toBe(pkg.homepage);
  });

  test('nome-base dos arquivos', () => {
    expect(notebookBaseName({ titulo: 'Inglês básico!' }, new Date(2026, 11, 3, 18, 56))).toBe(
      'caderno_ingles-basico_2026-12-03_18h56'
    );
  });

  test('imagem de capa: tipo e assinatura conferidos', () => {
    expect(coverBytes(readCoverImage(PIXEL))).toBeInstanceOf(Uint8Array);
    expect(coverBytes(readCoverImage(CORRUPT_COVER))).toBeNull();
    expect(coverBytes({ mime: 'image/png', base64: '%%%' })).toBeNull();
    expect(coverBytes(null)).toBeNull();
    expect(readCoverImage('https://exemplo.com/a.png')).toBeNull();
    expect(readCoverImage('data:image/jpeg;base64,AAAA').formato).toBe('JPEG');
    const jpeg = btoa(String.fromCharCode(0xff, 0xd8, 0xff, ...Array(10).fill(0)));
    expect(coverBytes(readCoverImage(`data:image/jpeg;base64,${jpeg}`))).not.toBeNull();
    const webp = btoa('RIFF\0\0\0\0WEBPVP8 ');
    expect(coverBytes(readCoverImage(`data:image/webp;base64,${webp}`))).not.toBeNull();
  });
});

describe('limite do arquivo', () => {
  test('Caderno acima de 20 MB não é copiado nem serializado', async () => {
    const notebook = notebookWith(text(1));
    const session = notebook.sessoes[0];
    session.conteudo.texto = 'x'.repeat(80000);
    notebook.sessoes = Array.from({ length: 300 }, (_, k) => ({ ...session, id: `s${k}` }));
    await expect(fullPdfCopy(notebook)).rejects.toThrow(NOTEBOOK_MESSAGES.grande);
    expect(() => serializeNotebook(notebook)).toThrow(NOTEBOOK_MESSAGES.grande);
  });
});

describe('rótulos do Caderno nos oito idiomas', () => {
  test('nenhum rótulo fica em português', () => {
    const keys = ['Caderno de Estudos', 'Criado por', 'Versão do conteúdo', 'Lições', 'Capa'];
    for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      for (const key of keys) expect(translate(key, language), `${language}: ${key}`).not.toBe(key);
    }
    expect(translate(NOTEBOOK_MESSAGES.versao, 'en-US')).toBe(
      'This notebook was saved by another version of the app and cannot be opened.'
    );
  });
});

describe('"Lição" no lugar de "Sessão" nos arquivos do Caderno', () => {
  // Gera o PDF guardando todo texto desenhado: o que cabe em Latin-1 passa por doc.text e o
  // resto pelo rasterizador. A primeira lição tem item fraco, para a legenda de revisão aparecer.
  function drawnText(notebook, uiLanguage) {
    const texts = [];
    function JsPdfWithLog(options) {
      const doc = new jsPDF(options);
      const original = doc.text.bind(doc);
      doc.text = (text, ...rest) => {
        texts.push([text].flat().join(' '));
        return original(text, ...rest);
      };
      return doc;
    }
    const rasterize = (text) => {
      texts.push(text);
      return { imagem: PIXEL, widthMm: 20, heightMm: 5 };
    };
    generateNotebookDocument(notebook, {
      jsPDF: JsPdfWithLog,
      rasterize,
      hoje: TODAY,
      idiomaInterface: uiLanguage,
    });
    // As linhas quebradas pelo PDF terminam em espaço; juntar com espaço refaz as frases.
    return texts.join(' ');
  }

  const notebook = notebookWith(words, sentences);

  test.each(Object.keys(UI_LANGUAGES))('%s: PDF e EPUB sem a palavra antiga', (language) => {
    const pdf = drawnText(notebook, language);
    expect(pdf).toContain(LESSON_1_HEADER[language]);
    expect(pdf).toContain(`${translate('Lições', language)}: 2`);
    expect(pdf).toContain(
      translate('itens destacados precisam de atenção na próxima revisão.', language)
    );
    expect(pdf).not.toMatch(OLD_WORD[language]);

    const { arquivos: files } = buildNotebookEpubFiles(notebook, {
      hoje: TODAY,
      idiomaInterface: language,
    });
    const visible = Object.entries(files)
      .filter(([name]) => name.endsWith('.xhtml'))
      // Só o texto: nomes de arquivo (sessao-N.xhtml) e classes CSS são internos.
      .map(([, content]) => content.replace(/<[^>]*>/g, ' '))
      .join('\n');
    expect(visible).toContain(LESSON_1_HEADER[language]);
    expect(visible).toContain(`${translate('Lições', language)}: 2`);
    expect(visible).toContain(
      translate('itens destacados precisam de atenção na próxima revisão.', language)
    );
    expect(visible).not.toMatch(OLD_WORD[language]);
  });

  test('mensagens de validação do Caderno usam "lição" nos oito idiomas', () => {
    for (const language of Object.keys(UI_LANGUAGES)) {
      for (const message of Object.values(NOTEBOOK_MESSAGES)) {
        expect(translate(message, language), `${language}: ${message}`).not.toMatch(
          OLD_WORD[language]
        );
      }
    }
    expect(NOTEBOOK_MESSAGES.semSessoes).toBe('O Caderno precisa ter pelo menos uma lição.');
  });
});

describe('PDF do Caderno', () => {
  test('uma sessão: capa, painel, calendário, sumário e sessão, com o mapa de páginas', async () => {
    const { bytes, pages, notices } = generate(notebookWith(words));
    expect(notices).toEqual([]);
    expect(pages).toEqual([expect.objectContaining({ number: 1, inicio: 5, fim: 5 })]);
    const pdf = await openPdf(bytes);
    expect(pdf.numPages).toBe(5);
    const cover = await pageText(pdf, 1);
    for (const passage of [
      'CADERNO DE ESTUDOS',
      'Inglês básico - viagem',
      'Ana',
      'Versão do conteúdo: 1',
      APP_SITE,
    ]) {
      expect(cover).toContain(passage);
    }
    expect(await pageText(pdf, 2)).toContain('Painel de estudo');
    expect(await pageText(pdf, 3)).toContain('CALENDÁRIO DE ESTUDO');
    expect(await pageText(pdf, 4)).toContain('Sumário');
    const session = await pageText(pdf, 5);
    for (const passage of [
      'LIÇÃO 1',
      'Viagem',
      'CRIADO EM',
      'REVISAR EM',
      'ETAPA',
      '1/6',
      'station',
      'café',
    ]) {
      expect(session).toContain(passage);
    }
  });

  test('várias sessões com conteúdo longo: cada uma começa em página nova e a numeração fecha', async () => {
    const { bytes, pages } = generate(notebookWith(words, text(150), sentences));
    expect(pages.map((p) => p.number)).toEqual([1, 2, 3]);
    expect(pages[1].fim).toBeGreaterThan(pages[1].inicio);
    expect(pages[2].inicio).toBe(pages[1].fim + 1);
    const pdf = await openPdf(bytes);
    const total = pdf.numPages;
    expect(total).toBe(pages[2].fim);
    for (const number of [1, pages[1].inicio, total]) {
      expect(await pageText(pdf, number)).toContain(`Página ${number} de ${total}`);
    }
    expect(await pageText(pdf, pages[2].inicio)).toContain('No hotel');
  });

  test('os links do sumário levam à página inicial de cada sessão', async () => {
    const { bytes, pages } = generate(notebookWith(words, text(150), sentences));
    const pdf = await openPdf(bytes);
    const annotations = await (await pdf.getPage(4)).getAnnotations();
    const targets = [];
    for (const annotation of annotations.filter((a) => a.subtype === 'Link' && a.dest)) {
      const target =
        typeof annotation.dest === 'string'
          ? await pdf.getDestination(annotation.dest)
          : annotation.dest;
      targets.push((await pdf.getPageIndex(target[0])) + 1);
    }
    expect(targets).toEqual(pages.map((p) => p.inicio));
    const cover = await (await pdf.getPage(1)).getAnnotations();
    expect(cover.some((a) => a.url === APP_SITE)).toBe(true);
  });

  test('sumário com muitas sessões ocupa mais de uma página', () => {
    const lessons = Array.from({ length: 40 }, (_, i) => ({
      ...sentences,
      titulo: `Sessão ${i + 1}`,
    }));
    const { pages, doc } = generate(notebookWith(...lessons));
    expect(pages[0].inicio).toBeGreaterThan(5);
    expect(doc.getNumberOfPages()).toBe(pages.at(-1).fim);
  });

  test('caracteres não latinos usam o rasterizador; sem ele, o texto não quebra o PDF', async () => {
    const russian = {
      titulo: 'Урок',
      conteudo: { tipo: TYPES.WORDS, idioma: 'ru-RU', itens: ['привет', 'спасибо'] },
    };
    const notebook = createNotebook({ titulo: 'Русский', idioma: 'ru-RU' }, russian);
    const rasterize = vi.fn(() => ({ imagem: PIXEL, widthMm: 20, heightMm: 5 }));
    generate(notebook, { rasterize });
    const texts = rasterize.mock.calls.map(([t]) => t);
    expect(texts).toEqual(expect.arrayContaining(['Русский', 'привет']));
    const { bytes } = generate(notebook, { copia: await fullPdfCopy(notebook, TODAY) });
    const { info } = await (await openPdf(bytes)).getMetadata();
    const openEntry = await decodeNotebook(info.Keywords, { inflateSync: fflate.inflateSync });
    expect(openEntry.caderno).toEqual(notebook);
  });

  test('rótulos no idioma escolhido', async () => {
    const { bytes } = generate(notebookWith(words), { idiomaInterface: 'en-US' });
    const pdf = await openPdf(bytes);
    expect(await pageText(pdf, 2)).toContain('Study panel');
    expect(await pageText(pdf, 3)).toContain('STUDY CALENDAR');
    expect(await pageText(pdf, 4)).toContain('Contents');
  });

  test('imagem de capa válida é usada; corrompida gera aviso e capa padrão', async () => {
    const valid = generate(createNotebook({ ...meta, imagemCapa: PIXEL }, words));
    expect(valid.notices).toEqual([]);
    const corrupted = generate(createNotebook({ ...meta, imagemCapa: CORRUPT_COVER }, words));
    expect(corrupted.notices).toEqual([PDF_NOTEBOOK_NOTICES.capa]);
    const pdf = await openPdf(corrupted.bytes);
    expect(await pageText(pdf, 1)).toContain('Inglês básico - viagem');
  });

  test('imagem sem dimensões gera aviso; intervalo de mais de um dia no plural', async () => {
    // O jsPDF copia os métodos para cada documento: a troca é feita na instância.
    function WithoutDimensions(...args) {
      const doc = new jsPDF(...args);
      doc.getImageProperties = () => ({ width: 0, height: 0 });
      return doc;
    }
    const notebook = createNotebook({ ...meta, imagemCapa: PIXEL }, words);
    notebook.sessoes[0].etapaRevisao = 1;
    const { notices, bytes, pages } = generate(notebook, { jsPDF: WithoutDimensions });
    expect(notices).toEqual([PDF_NOTEBOOK_NOTICES.capa]);
    const pdf = await openPdf(bytes);
    expect(await pageText(pdf, pages[0].inicio)).toMatch(/3\s*dias/);
  });

  test('ida e volta: JSON → PDF completo → reabrir com o Caderno idêntico', async () => {
    const notebook = notebookWith(words, text(30), sentences);
    const { bytes } = generate(notebook, { copia: await fullPdfCopy(notebook, TODAY) });
    const openEntry = await parsePdf(bytes, 'caderno.pdf', pdfjsLib, withFflate);
    expect(openEntry).toEqual({
      formato: NOTEBOOK_FORMAT,
      id: notebook.id,
      caderno: notebook,
      fileName: 'caderno.pdf',
      arquivo: NOTEBOOK_MODES.FULL,
      identificacao: { id: notebook.id, versaoConteudo: 3, data: '2026-12-05' },
    });
  });

  test('equivalência: o mesmo Caderno em PDF e em EPUB reabre com o mesmo JSON', async () => {
    const notebook = notebookWith(words, text(30), sentences);
    const copy = await fullPdfCopy(notebook, TODAY);
    const fromPdf = await parsePdf(
      generate(notebook, { copia: copy }).bytes,
      'c.pdf',
      pdfjsLib,
      withFflate
    );
    const epubCopy = await fullEpubCopy(notebook, TODAY);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY, copia: epubCopy });
    const fromEpub = await decodeNotebook(files['OEBPS/content.opf'], {
      json: files[NOTEBOOK_COPY_FILE],
    });
    expect(fromPdf.caderno).toEqual(fromEpub.caderno);
    expect(fromPdf.caderno).toEqual(notebook);
  });

  test('PDF com Caderno de outra versão é recusado', async () => {
    const { doc } = generate(notebookWith(words));
    doc.setProperties({ keywords: `${APP.id}:caderno:v2:e30=` });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    await expect(parsePdf(bytes, 'velho.pdf', pdfjsLib)).rejects.toThrow(NOTEBOOK_MESSAGES.versao);
  });

  test('o texto do PDF continua selecionável', async () => {
    const pdf = await openPdf(generate(notebookWith(sentences)).bytes);
    expect(await extractPdfText(pdf)).toContain('Where is my room?');
  });

  test('exportar baixa o PDF com o nome-base do Caderno', async () => {
    const download = vi.fn();
    const result = await exportNotebookPdf(notebookWith(words), {
      hoje: new Date(2026, 11, 3, 18, 56),
      loadJsPdf: async () => jsPDF,
      baixar: download,
    });
    expect(result.nome).toBe('caderno_ingles-basico-viagem_2026-12-03_18h56.pdf');
    expect(download).toHaveBeenCalledWith(expect.any(Blob), result.nome);
    expect(download.mock.calls[0][0].type).toBe('application/pdf');
  });
});

describe('JSON do Caderno na tela Revisar', () => {
  test('é reconhecido e separado dos materiais', () => {
    const notebook = notebookWith(words);
    expect(parseJson(JSON.stringify(notebook), 'c.json')).toEqual([
      {
        formato: NOTEBOOK_FORMAT,
        id: notebook.id,
        caderno: notebook,
        fileName: 'c.json',
        arquivo: 'json',
        identificacao: null,
      },
    ]);
  });

  test('JSON de Caderno inválido ou de outra versão é recusado', () => {
    const notebook = notebookWith(words);
    expect(() => parseJson(JSON.stringify({ ...notebook, versao: 2 }), 'c.json')).toThrow(
      NOTEBOOK_MESSAGES.versao
    );
    expect(() => parseJson(JSON.stringify({ ...notebook, sessoes: [] }), 'c.json')).toThrow(
      NOTEBOOK_MESSAGES.semSessoes
    );
  });
});
