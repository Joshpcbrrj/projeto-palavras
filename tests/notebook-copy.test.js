// @vitest-environment node
/**
 * Cópia do Caderno no PDF e no EPUB (P10): Caderno leve (só a identificação) e completo
 * (cópia compactada com soma SHA-256), reabertura, recusas e identificação visível.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test } from 'vitest';
import { APP, UI_LANGUAGES, TYPES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import {
  NOTEBOOK_COPY_FILE,
  NOTEBOOK_PROPERTY,
  generateNotebookEpubFile,
  generateNotebookEpub,
  buildNotebookEpubFiles,
} from '../js/epub/notebook.js';
import { parseEpub } from '../js/epub/importer.js';
import { generateNotebookDocument, generateNotebookPdf } from '../js/pdf/notebook.js';
import { NOTEBOOK_FILES, notebookEntryWithoutMarker, parsePdf } from '../js/pdf/importer.js';
import {
  NotebookError,
  NOTEBOOK_MESSAGES,
  MAX_NOTEBOOK_SIZE,
  consumeBrokenCopyNotice,
  createNotebook,
  appendLesson,
  recordBrokenCopy,
  validateNotebook,
} from '../js/study/notebook.js';
import {
  VISIBLE_ID,
  NOTEBOOK_MARKER,
  NOTEBOOK_MODES,
  openNotebookCopy,
  lightCopy,
  decodeNotebook,
  readVisibleIdentification,
  readNotebookMarker,
  prepareNotebookCopy,
  sha256Hex,
  identificationText,
} from '../js/study/notebook-copy.js';
import { NOTEBOOK_FILE_TEXTS, buildDashboard } from '../js/study/notebook-content.js';
import { fullEpubCopy, fullPdfCopy } from './helpers/notebook-copy.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);
// O importador de EPUB lê o OPF com o DOMParser, que o ambiente node não tem.
globalThis.DOMParser ??= new JSDOM().window.DOMParser;

const TODAY = new Date(2026, 11, 5, 10, 30);
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const withFflate = { loadZip: async () => fflate };

const words = {
  conteudo: {
    tipo: TYPES.WORDS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station'],
    significados: ['bilhete', 'estação'],
  },
};
const text = (n) => ({
  conteudo: {
    tipo: TYPES.TEXT,
    idioma: 'en-US',
    titulo: 'Notícia',
    texto: Array.from({ length: n }, (_, i) => `Paragraph ${i + 1}. The train left early.`).join(
      '\n'
    ),
  },
});

function notebookWith(...lessons) {
  let notebook = createNotebook({ titulo: 'Inglês', idioma: 'en-US' }, lessons[0], {
    hoje: new Date(2026, 11, 3),
  });
  for (const session of lessons.slice(1)) {
    notebook = appendLesson(notebook, session, { hoje: new Date(2026, 11, 4) });
  }
  return notebook;
}

const notebook = notebookWith(words, text(40));
const identification = { id: notebook.id, versaoConteudo: 2, data: '2026-12-05' };

function pdfBytes(c, options = {}) {
  const { doc } = generateNotebookDocument(c, { jsPDF, rasterize: null, hoje: TODAY, ...options });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

async function openPdf(bytes) {
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

async function keywordsOf(bytes) {
  return (await (await openPdf(bytes)).getMetadata()).info.Keywords;
}

async function pageText(bytes, number) {
  const page = await (await openPdf(bytes)).getPage(number);
  return (await page.getTextContent()).items.map((item) => item.str).join(' ');
}

const zip = (files) =>
  fflate.zipSync(
    Object.fromEntries(
      Object.entries(files).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
    )
  );

describe('Caderno leve', () => {
  test('o marcador leva só a identificação, sem a cópia', () => {
    const copy = lightCopy(notebook, { hoje: TODAY });
    expect(copy).toEqual({
      modo: NOTEBOOK_MODES.LIGHT,
      identificacao: identification,
      marcador: `${APP.id}:caderno:v1:leve:${notebook.id}:2:2026-12-05`,
      json: null,
    });
  });

  test('PDF leve: só a identificação nas propriedades e reabre pedindo o JSON', async () => {
    const bytes = pdfBytes(notebook);
    expect(await keywordsOf(bytes)).toBe(lightCopy(notebook, { hoje: TODAY }).marcador);
    expect(await parsePdf(bytes, 'leve.pdf', pdfjsLib)).toEqual({
      formato: 'caderno',
      id: notebook.id,
      caderno: null,
      fileName: 'leve.pdf',
      arquivo: NOTEBOOK_FILES.LIGHT,
      identificacao: identification,
    });
  });

  test('EPUB leve: sem caderno.json e reabre pedindo o JSON', async () => {
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY });
    expect(files[NOTEBOOK_COPY_FILE]).toBeUndefined();
    expect(files['OEBPS/content.opf']).not.toContain('caderno.json');
    const openEntry = await parseEpub(zip(files), 'leve.epub', {
      unzipSync: fflate.unzipSync,
    });
    expect(openEntry).toMatchObject({
      caderno: null,
      arquivo: 'leve',
      identificacao: identification,
    });
  });

  test('o arquivo leve é bem menor que o completo', async () => {
    const light = await generateNotebookPdf(notebook, {
      hoje: TODAY,
      rasterize: null,
      ...pdfLibs(),
    });
    const full = await generateNotebookPdf(notebook, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      rasterize: null,
      ...pdfLibs(),
    });
    expect(light.bytes.length).toBeLessThan(full.bytes.length);
  });
});

function pdfLibs() {
  return { loadJsPdf: async () => jsPDF, loadZip: async () => fflate };
}

describe('Caderno completo', () => {
  test('PDF: cópia compactada e soma SHA-256 do JSON no marcador', async () => {
    const copy = await fullPdfCopy(notebook, TODAY);
    const marker = readNotebookMarker(copy.marcador);
    const json = JSON.stringify(validateNotebook(notebook));
    const bytes = new TextEncoder().encode(json);
    expect(marker.modo).toBe(NOTEBOOK_MODES.FULL);
    expect(marker.identificacao).toEqual(identification);
    expect(marker.checksum).toBe(await sha256Hex(bytes));
    const decompressed = fflate.inflateSync(
      Uint8Array.from(atob(marker.data), (c) => c.charCodeAt(0))
    );
    expect(new TextDecoder().decode(decompressed)).toBe(json);
    // Compactada, a cópia ocupa menos que o JSON em base64 sem compressão (formato anterior).
    expect(marker.data.length).toBeLessThan(btoa(String.fromCharCode(...bytes)).length / 2);
  });

  test('PDF: ida e volta idêntica, com generateNotebookPdf', async () => {
    const { bytes } = await generateNotebookPdf(notebook, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      rasterize: null,
      ...pdfLibs(),
    });
    const openEntry = await parsePdf(bytes, 'c.pdf', pdfjsLib, withFflate);
    expect(openEntry).toMatchObject({
      caderno: notebook,
      arquivo: 'completo',
      identificacao: identification,
    });
  });

  test('EPUB: cópia em OEBPS/caderno.json, declarada no manifesto, com a soma no OPF', async () => {
    const copy = await fullEpubCopy(notebook, TODAY);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY, copia: copy });
    const json = files[NOTEBOOK_COPY_FILE];
    expect(JSON.parse(json)).toEqual(notebook);
    const opf = files['OEBPS/content.opf'];
    expect(opf).toContain(
      '<item id="caderno-dados" href="caderno.json" media-type="application/json"/>'
    );
    const checksum = await sha256Hex(new TextEncoder().encode(json));
    expect(opf).toContain(
      `<meta property="${NOTEBOOK_PROPERTY}">${NOTEBOOK_MARKER}completo:${notebook.id}:2:2026-12-05:${checksum}</meta>`
    );
    // O caderno.json não entra na ordem de leitura.
    expect(opf).not.toContain('idref="caderno-dados"');
  });

  test('EPUB: ida e volta idêntica, com generateNotebookEpubFile', async () => {
    const { bytes } = await generateNotebookEpubFile(notebook, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      loadZip: async () => fflate,
    });
    const openEntry = await parseEpub(bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(openEntry).toMatchObject({
      caderno: notebook,
      arquivo: 'completo',
      identificacao: identification,
    });
  });

  test('Caderno com capa e escrita não latina volta idêntico nos dois formatos', async () => {
    const japanese = createNotebook(
      { titulo: '日本語のノート', idioma: 'ja-JP', imagemCapa: PIXEL, criador: 'Ana' },
      {
        conteudo: {
          tipo: TYPES.SENTENCES,
          idioma: 'ja-JP',
          itens: ['こんにちは。', 'Привет & <ok>'],
        },
      }
    );
    const pdf = await generateNotebookPdf(japanese, {
      modo: NOTEBOOK_MODES.FULL,
      rasterize: null,
      ...pdfLibs(),
    });
    expect((await parsePdf(pdf.bytes, 'j.pdf', pdfjsLib, withFflate)).caderno).toEqual(japanese);
    const epub = await generateNotebookEpubFile(japanese, {
      modo: NOTEBOOK_MODES.FULL,
      loadZip: async () => fflate,
    });
    const fromEpub = await parseEpub(epub.bytes, 'j.epub', { unzipSync: fflate.unzipSync });
    expect(fromEpub.caderno).toEqual(japanese);
  });
});

const broken = (fileName, reason, ident = identification) => ({
  formato: 'caderno',
  id: notebook.id,
  caderno: null,
  fileName,
  arquivo: NOTEBOOK_FILES.BROKEN,
  identificacao: ident,
  motivo: reason,
});

describe('cópia quebrada na reabertura (Prompt 11)', () => {
  test('PDF com a cópia alterada (soma diferente) vira a cópia quebrada', async () => {
    const copy = await fullPdfCopy(notebook, TODAY);
    const other = await fullPdfCopy(notebookWith(words), TODAY);
    // Soma do Caderno original com a cópia de outro Caderno.
    const marker = `${copy.marcador.split(':').slice(0, 8).join(':')}:${other.marcador.split(':').pop()}`;
    const bytes = pdfBytes(notebook, { copia: { ...copy, marcador: marker } });
    expect(await parsePdf(bytes, 'x.pdf', pdfjsLib, withFflate)).toEqual(
      broken('x.pdf', 'copiaAlterada')
    );
  });

  test('EPUB com caderno.json editado vira a cópia quebrada', async () => {
    const copy = await fullEpubCopy(notebook, TODAY);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY, copia: copy });
    files[NOTEBOOK_COPY_FILE] = files[NOTEBOOK_COPY_FILE].replace('Inglês', 'Ingles');
    expect(await parseEpub(zip(files), 'x.epub', { unzipSync: fflate.unzipSync })).toEqual(
      broken('x.epub', 'copiaAlterada')
    );
  });

  test('cópia ausente: EPUB completo sem caderno.json e PDF completo sem os dados', async () => {
    const copy = await fullEpubCopy(notebook, TODAY);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY, copia: copy });
    delete files[NOTEBOOK_COPY_FILE];
    expect(await parseEpub(zip(files), 'x.epub', { unzipSync: fflate.unzipSync })).toEqual(
      broken('x.epub', 'copiaAusente')
    );

    // No PDF, o marcador do EPUB (soma sem os dados) também é uma cópia ausente.
    const bytes = pdfBytes(notebook, { copia: { ...copy, json: null } });
    expect(await parsePdf(bytes, 'x.pdf', pdfjsLib, withFflate)).toEqual(
      broken('x.pdf', 'copiaAusente')
    );
    // Marcador completo sem a soma: lido, e a abertura diz que a cópia está ausente.
    const withoutChecksum = readNotebookMarker(
      `${NOTEBOOK_MARKER}completo:${notebook.id}:2:2026-12-05`
    );
    expect(withoutChecksum).toMatchObject({
      modo: 'completo',
      checksum: null,
      identificacao: identification,
    });
    await expect(openNotebookCopy(withoutChecksum)).rejects.toMatchObject({
      motivo: 'copiaAusente',
    });
  });

  test('cópia do EPUB acima do tamanho máximo é recusada antes da soma', async () => {
    const marker = {
      modo: NOTEBOOK_MODES.FULL,
      identificacao: identification,
      checksum: 'x',
      data: null,
    };
    const json = new Uint8Array(MAX_NOTEBOOK_SIZE + 1);
    await expect(openNotebookCopy(marker, { json })).rejects.toThrow(NOTEBOOK_MESSAGES.grande);
  });

  test('cópia ausente: PDF completo sem marcador, com a identificação visível (impresso de novo)', async () => {
    const copy = await fullPdfCopy(notebook, TODAY);
    const { doc } = generateNotebookDocument(notebook, {
      jsPDF,
      rasterize: null,
      hoje: TODAY,
      copia: copy,
    });
    doc.setProperties({ keywords: 'impresso como PDF' });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    expect(await parsePdf(bytes, 'impresso.pdf', pdfjsLib)).toEqual(
      broken('impresso.pdf', 'copiaAusente')
    );
  });

  test('Caderno leve impresso de novo continua leve (não havia cópia a perder)', async () => {
    const { doc } = generateNotebookDocument(notebook, { jsPDF, rasterize: null, hoje: TODAY });
    doc.setProperties({ keywords: 'impresso como PDF' });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    expect(await parsePdf(bytes, 'impresso.pdf', pdfjsLib)).toMatchObject({
      caderno: null,
      arquivo: NOTEBOOK_FILES.LIGHT,
      identificacao: identification,
    });
  });

  test('cópia ausente: EPUB completo convertido, sem o marcador no OPF', async () => {
    const copy = await fullEpubCopy(notebook, TODAY);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY, copia: copy });
    files['OEBPS/content.opf'] = files['OEBPS/content.opf'].replace(
      /<meta property="ap:caderno">[^<]*<\/meta>\n/,
      ''
    );
    delete files[NOTEBOOK_COPY_FILE];
    expect(await parseEpub(zip(files), 'convertido.epub', { unzipSync: fflate.unzipSync })).toEqual(
      broken('convertido.epub', 'copiaAusente')
    );
  });

  test('identificação lida depois de conversão: espaços a mais e palavra partida na linha', () => {
    // Como o Calibre escreve a linha ao passar o EPUB para PDF.
    const converted = `aprendendo-palavras  ·  ${notebook.id}  ·  v2  ·  2026-12-05  ·  compl\neto\nCALENDÁRIO`;
    expect(readVisibleIdentification(converted)).toEqual({
      identificacao: identification,
      modo: 'completo',
    });
    const light = `Nota.\naprendendo-palavras · ${notebook.id.slice(0, 10)}\n${notebook.id.slice(10)} · v2 · 2026-12-05 · le\nve`;
    expect(readVisibleIdentification(light)).toEqual({
      identificacao: identification,
      modo: 'leve',
    });
  });

  test('o EPUB não parte a identificação em qualquer letra (sem break-all)', () => {
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY });
    expect(files['OEBPS/estilo.css']).not.toContain('break-all');
  });

  test('identificação visível sem o modo (arquivo anterior ao Prompt 11) conta como completo', () => {
    const oldLine = `${APP.id} · ${notebook.id} · v2 · 2026-12-05`;
    expect(notebookEntryWithoutMarker(oldLine, 'a.pdf')).toEqual(broken('a.pdf', 'copiaAusente'));
    expect(notebookEntryWithoutMarker('sem identificação', 'a.pdf')).toBeNull();
  });
});

describe('recusas na reabertura', () => {
  test('cópia compactada corrompida também é recusada como alterada', async () => {
    const copy = readNotebookMarker((await fullPdfCopy(notebook, TODAY)).marcador);
    await expect(
      openNotebookCopy({ ...copy, data: 'AAAA' }, { inflateSync: fflate.inflateSync })
    ).rejects.toThrow(NOTEBOOK_MESSAGES.copiaAlterada);
  });

  test('soma certa mas identificação de outro Caderno é recusada', async () => {
    const copy = readNotebookMarker((await fullPdfCopy(notebook, TODAY)).marcador);
    await expect(
      openNotebookCopy(
        { ...copy, identificacao: { ...copy.identificacao, versaoConteudo: 9 } },
        { inflateSync: fflate.inflateSync }
      )
    ).rejects.toThrow(NOTEBOOK_MESSAGES.copiaAlterada);
  });

  test('marcadores inválidos, de outra versão ou acima de 20 MB são recusados', async () => {
    expect(readNotebookMarker('')).toBeNull();
    expect(readNotebookMarker('aprendendo-palavras:v3:abc')).toBeNull();
    expect(await decodeNotebook('texto sem marcador')).toBeNull();
    expect(() => readNotebookMarker(`${APP.id}:caderno:v2:leve:a:1:2026-12-05`)).toThrow(
      NOTEBOOK_MESSAGES.versao
    );
    expect(() => readNotebookMarker(`${NOTEBOOK_MARKER}e30=`)).toThrow(
      NOTEBOOK_MESSAGES.corrompido
    );
    expect(() =>
      readNotebookMarker(`${NOTEBOOK_MARKER}leve:a:1:2026-12-05:${'0'.repeat(64)}`)
    ).toThrow(NOTEBOOK_MESSAGES.corrompido);
    // Uma cópia forjada que descompacta para mais de 20 MB não esgota a memória.
    const huge = fflate.deflateSync(new Uint8Array(21 * 1024 * 1024));
    let binary = '';
    for (let i = 0; i < huge.length; i += 0x8000) {
      binary += String.fromCharCode(...huge.subarray(i, i + 0x8000));
    }
    await expect(
      openNotebookCopy(
        {
          modo: 'completo',
          identificacao: identification,
          checksum: '0'.repeat(64),
          data: btoa(binary),
        },
        { inflateSync: fflate.inflateSync }
      )
    ).rejects.toThrow(NOTEBOOK_MESSAGES.grande);
  });

  test('preparar a cópia exige modo, formato e compactação conhecidos', async () => {
    await expect(prepareNotebookCopy(notebook, { modo: 'outro' })).rejects.toThrow('Modo');
    await expect(
      prepareNotebookCopy(notebook, { modo: NOTEBOOK_MODES.FULL, formato: 'docx' })
    ).rejects.toThrow('Formato');
    await expect(
      prepareNotebookCopy(notebook, { modo: NOTEBOOK_MODES.FULL, formato: 'pdf' })
    ).rejects.toThrow('fflate');
    const copy = readNotebookMarker((await fullPdfCopy(notebook, TODAY)).marcador);
    await expect(openNotebookCopy(copy)).rejects.toThrow('fflate');
    expect(() =>
      generateNotebookDocument(notebook, { jsPDF, copia: { marcador: 'x', json: '{}' } })
    ).toThrow('marcador');
  });

  test('o id do Caderno só aceita caracteres latinos simples', () => {
    expect(() => validateNotebook({ ...notebook, id: 'id com espaço' })).toThrow(NotebookError);
    expect(() => validateNotebook({ ...notebook, id: 'ノート' })).toThrow(
      NOTEBOOK_MESSAGES.corrompido
    );
    expect(() => validateNotebook({ ...notebook, id: 'a'.repeat(101) })).toThrow(NotebookError);
    expect(validateNotebook({ ...notebook, id: 'id-1.a_B' }).id).toBe('id-1.a_B');
  });
});

describe('identificação visível e textos dos arquivos', () => {
  const line = identificationText(identification);

  test('formato da identificação, sem rótulo traduzido e com o modo', () => {
    expect(line).toBe(`aprendendo-palavras · ${notebook.id} · v2 · 2026-12-05 · leve`);
    expect(readVisibleIdentification(`antes ${line} depois`)).toEqual({
      identificacao: identification,
      modo: NOTEBOOK_MODES.LIGHT,
    });
    expect(readVisibleIdentification(identificationText(identification, 'completo')).modo).toBe(
      NOTEBOOK_MODES.FULL
    );
    expect(readVisibleIdentification('nada aqui')).toBeNull();
    expect(VISIBLE_ID.test(line)).toBe(true);
  });

  test('painel: avisos do Caderno completo e do leve, com a identificação no fim', async () => {
    const full = buildDashboard(validateNotebook(notebook), {
      hoje: TODAY,
      idiomaInterface: 'pt-BR',
      copia: await fullPdfCopy(notebook, TODAY),
    }).sections.find((s) => s.id === 'arquivos');
    expect(full.notices).toEqual([NOTEBOOK_FILE_TEXTS.separados]);
    expect(full.notas).toEqual([NOTEBOOK_FILE_TEXTS.fullMain, NOTEBOOK_FILE_TEXTS.doNotConvert]);
    expect(full.identificacao).toBe(identificationText(identification, 'completo'));
    const light = buildDashboard(validateNotebook(notebook), {
      hoje: TODAY,
      idiomaInterface: 'pt-BR',
    }).sections.find((s) => s.id === 'arquivos');
    expect(light.notices).toEqual([]);
    expect(light.notas).toEqual([NOTEBOOK_FILE_TEXTS.lightMain, NOTEBOOK_FILE_TEXTS.reopenLight]);
    expect(light.identificacao).toBe(line);
  });

  // O PDF desenha como imagem o texto fora do Latin-1: a identificação precisa continuar texto.
  test.each(['ja-JP', 'zh-CN', 'ru-RU', 'pt-BR'])(
    '%s: a identificação é texto no PDF e no EPUB',
    async (uiLanguage) => {
      const rasterized = [];
      const rasterize = (t) => {
        rasterized.push(t);
        return { imagem: PIXEL, widthMm: 20, heightMm: 5 };
      };
      const bytes = pdfBytes(notebook, { rasterize, idiomaInterface: uiLanguage });
      expect(rasterized.some((t) => t.includes(notebook.id))).toBe(false);
      expect(await pageText(bytes, 2)).toContain(line);

      const { arquivos: files } = buildNotebookEpubFiles(notebook, {
        hoje: TODAY,
        idiomaInterface: uiLanguage,
      });
      expect(files['OEBPS/painel.xhtml']).toContain(`<p class="painel-id">${line}</p>`);
    }
  );

  test('PDF depois de uma cópia quebrada: o aviso reforçado é texto no painel', async () => {
    const broken = consumeBrokenCopyNotice(recordBrokenCopy(notebook, { hoje: TODAY }));
    const page = (await pageText(pdfBytes(broken), 2)).replace(/\s+/g, ' ');
    expect(page).toContain(NOTEBOOK_MESSAGES.avisoCopiaQuebrada);
    const withoutNotice = (await pageText(pdfBytes(notebook), 2)).replace(/\s+/g, ' ');
    expect(withoutNotice).not.toContain(NOTEBOOK_MESSAGES.avisoCopiaQuebrada);
  });

  test('os textos dos arquivos estão nos oito idiomas', () => {
    const texts = [
      ...Object.values(NOTEBOOK_FILE_TEXTS),
      NOTEBOOK_MESSAGES.copiaAlterada,
      NOTEBOOK_MESSAGES.copiaAusente,
      NOTEBOOK_MESSAGES.dependsOnJson,
      'Aguardando o Caderno',
    ];
    for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      for (const t of texts) expect(translate(t, language), `${language}: ${t}`).not.toBe(t);
    }
  });
});

describe('EPUB do Caderno completo com generateNotebookEpub', () => {
  test('aceita a cópia preparada e mantém o mimetype primeiro', async () => {
    const copy = await fullEpubCopy(notebook, TODAY);
    const { bytes } = generateNotebookEpub(notebook, {
      zipSync: fflate.zipSync,
      hoje: TODAY,
      copia: copy,
    });
    const names = Object.keys(fflate.unzipSync(bytes));
    expect(names[0]).toBe('mimetype');
    expect(names).toContain(NOTEBOOK_COPY_FILE);
  });
});
