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

const HOJE = new Date(2026, 11, 5, 10, 30);
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const comFflate = { carregarZip: async () => fflate };

const palavras = {
  conteudo: {
    tipo: TYPES.PALAVRAS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station'],
    significados: ['bilhete', 'estação'],
  },
};
const texto = (n) => ({
  conteudo: {
    tipo: TYPES.TEXTO,
    idioma: 'en-US',
    titulo: 'Notícia',
    texto: Array.from({ length: n }, (_, i) => `Paragraph ${i + 1}. The train left early.`).join(
      '\n'
    ),
  },
});

function cadernoCom(...sessoes) {
  let caderno = createNotebook({ titulo: 'Inglês', idioma: 'en-US' }, sessoes[0], {
    hoje: new Date(2026, 11, 3),
  });
  for (const sessao of sessoes.slice(1)) {
    caderno = appendLesson(caderno, sessao, { hoje: new Date(2026, 11, 4) });
  }
  return caderno;
}

const caderno = cadernoCom(palavras, texto(40));
const identificacao = { id: caderno.id, versaoConteudo: 2, data: '2026-12-05' };

function pdfBytes(c, opcoes = {}) {
  const { doc } = generateNotebookDocument(c, { jsPDF, rasterizar: null, hoje: HOJE, ...opcoes });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

async function abrirPdf(bytes) {
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

async function keywordsDo(bytes) {
  return (await (await abrirPdf(bytes)).getMetadata()).info.Keywords;
}

async function textoDaPagina(bytes, numero) {
  const pagina = await (await abrirPdf(bytes)).getPage(numero);
  return (await pagina.getTextContent()).items.map((item) => item.str).join(' ');
}

const zipar = (arquivos) =>
  fflate.zipSync(
    Object.fromEntries(
      Object.entries(arquivos).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
    )
  );

describe('Caderno leve', () => {
  test('o marcador leva só a identificação, sem a cópia', () => {
    const copia = lightCopy(caderno, { hoje: HOJE });
    expect(copia).toEqual({
      modo: NOTEBOOK_MODES.LEVE,
      identificacao,
      marcador: `${APP.id}:caderno:v1:leve:${caderno.id}:2:2026-12-05`,
      json: null,
    });
  });

  test('PDF leve: só a identificação nas propriedades e reabre pedindo o JSON', async () => {
    const bytes = pdfBytes(caderno);
    expect(await keywordsDo(bytes)).toBe(lightCopy(caderno, { hoje: HOJE }).marcador);
    expect(await parsePdf(bytes, 'leve.pdf', pdfjsLib)).toEqual({
      formato: 'caderno',
      id: caderno.id,
      caderno: null,
      nomeArquivo: 'leve.pdf',
      arquivo: NOTEBOOK_FILES.LEVE,
      identificacao,
    });
  });

  test('EPUB leve: sem caderno.json e reabre pedindo o JSON', async () => {
    const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE });
    expect(arquivos[NOTEBOOK_COPY_FILE]).toBeUndefined();
    expect(arquivos['OEBPS/content.opf']).not.toContain('caderno.json');
    const aberto = await parseEpub(zipar(arquivos), 'leve.epub', {
      unzipSync: fflate.unzipSync,
    });
    expect(aberto).toMatchObject({ caderno: null, arquivo: 'leve', identificacao });
  });

  test('o arquivo leve é bem menor que o completo', async () => {
    const leve = await generateNotebookPdf(caderno, { hoje: HOJE, rasterizar: null, ...pdfLibs() });
    const completo = await generateNotebookPdf(caderno, {
      modo: NOTEBOOK_MODES.COMPLETO,
      hoje: HOJE,
      rasterizar: null,
      ...pdfLibs(),
    });
    expect(leve.bytes.length).toBeLessThan(completo.bytes.length);
  });
});

function pdfLibs() {
  return { carregarJsPDF: async () => jsPDF, carregarZip: async () => fflate };
}

describe('Caderno completo', () => {
  test('PDF: cópia compactada e soma SHA-256 do JSON no marcador', async () => {
    const copia = await fullPdfCopy(caderno, HOJE);
    const marcador = readNotebookMarker(copia.marcador);
    const json = JSON.stringify(validateNotebook(caderno));
    const bytes = new TextEncoder().encode(json);
    expect(marcador.modo).toBe(NOTEBOOK_MODES.COMPLETO);
    expect(marcador.identificacao).toEqual(identificacao);
    expect(marcador.soma).toBe(await sha256Hex(bytes));
    const descompactado = fflate.inflateSync(
      Uint8Array.from(atob(marcador.dados), (c) => c.charCodeAt(0))
    );
    expect(new TextDecoder().decode(descompactado)).toBe(json);
    // Compactada, a cópia ocupa menos que o JSON em base64 sem compressão (formato anterior).
    expect(marcador.dados.length).toBeLessThan(btoa(String.fromCharCode(...bytes)).length / 2);
  });

  test('PDF: ida e volta idêntica, com gerarPdfCaderno', async () => {
    const { bytes } = await generateNotebookPdf(caderno, {
      modo: NOTEBOOK_MODES.COMPLETO,
      hoje: HOJE,
      rasterizar: null,
      ...pdfLibs(),
    });
    const aberto = await parsePdf(bytes, 'c.pdf', pdfjsLib, comFflate);
    expect(aberto).toMatchObject({ caderno, arquivo: 'completo', identificacao });
  });

  test('EPUB: cópia em OEBPS/caderno.json, declarada no manifesto, com a soma no OPF', async () => {
    const copia = await fullEpubCopy(caderno, HOJE);
    const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE, copia });
    const json = arquivos[NOTEBOOK_COPY_FILE];
    expect(JSON.parse(json)).toEqual(caderno);
    const opf = arquivos['OEBPS/content.opf'];
    expect(opf).toContain(
      '<item id="caderno-dados" href="caderno.json" media-type="application/json"/>'
    );
    const soma = await sha256Hex(new TextEncoder().encode(json));
    expect(opf).toContain(
      `<meta property="${NOTEBOOK_PROPERTY}">${NOTEBOOK_MARKER}completo:${caderno.id}:2:2026-12-05:${soma}</meta>`
    );
    // O caderno.json não entra na ordem de leitura.
    expect(opf).not.toContain('idref="caderno-dados"');
  });

  test('EPUB: ida e volta idêntica, com gerarArquivoEpubCaderno', async () => {
    const { bytes } = await generateNotebookEpubFile(caderno, {
      modo: NOTEBOOK_MODES.COMPLETO,
      hoje: HOJE,
      carregarZip: async () => fflate,
    });
    const aberto = await parseEpub(bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(aberto).toMatchObject({ caderno, arquivo: 'completo', identificacao });
  });

  test('Caderno com capa e escrita não latina volta idêntico nos dois formatos', async () => {
    const japones = createNotebook(
      { titulo: '日本語のノート', idioma: 'ja-JP', imagemCapa: PIXEL, criador: 'Ana' },
      {
        conteudo: { tipo: TYPES.FRASES, idioma: 'ja-JP', itens: ['こんにちは。', 'Привет & <ok>'] },
      }
    );
    const pdf = await generateNotebookPdf(japones, {
      modo: NOTEBOOK_MODES.COMPLETO,
      rasterizar: null,
      ...pdfLibs(),
    });
    expect((await parsePdf(pdf.bytes, 'j.pdf', pdfjsLib, comFflate)).caderno).toEqual(japones);
    const epub = await generateNotebookEpubFile(japones, {
      modo: NOTEBOOK_MODES.COMPLETO,
      carregarZip: async () => fflate,
    });
    const doEpub = await parseEpub(epub.bytes, 'j.epub', { unzipSync: fflate.unzipSync });
    expect(doEpub.caderno).toEqual(japones);
  });
});

const quebrada = (nomeArquivo, motivo, ident = identificacao) => ({
  formato: 'caderno',
  id: caderno.id,
  caderno: null,
  nomeArquivo,
  arquivo: NOTEBOOK_FILES.QUEBRADO,
  identificacao: ident,
  motivo,
});

describe('cópia quebrada na reabertura (Prompt 11)', () => {
  test('PDF com a cópia alterada (soma diferente) vira a cópia quebrada', async () => {
    const copia = await fullPdfCopy(caderno, HOJE);
    const outra = await fullPdfCopy(cadernoCom(palavras), HOJE);
    // Soma do Caderno original com a cópia de outro Caderno.
    const marcador = `${copia.marcador.split(':').slice(0, 8).join(':')}:${outra.marcador.split(':').pop()}`;
    const bytes = pdfBytes(caderno, { copia: { ...copia, marcador } });
    expect(await parsePdf(bytes, 'x.pdf', pdfjsLib, comFflate)).toEqual(
      quebrada('x.pdf', 'copiaAlterada')
    );
  });

  test('EPUB com caderno.json editado vira a cópia quebrada', async () => {
    const copia = await fullEpubCopy(caderno, HOJE);
    const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE, copia });
    arquivos[NOTEBOOK_COPY_FILE] = arquivos[NOTEBOOK_COPY_FILE].replace('Inglês', 'Ingles');
    expect(await parseEpub(zipar(arquivos), 'x.epub', { unzipSync: fflate.unzipSync })).toEqual(
      quebrada('x.epub', 'copiaAlterada')
    );
  });

  test('cópia ausente: EPUB completo sem caderno.json e PDF completo sem os dados', async () => {
    const copia = await fullEpubCopy(caderno, HOJE);
    const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE, copia });
    delete arquivos[NOTEBOOK_COPY_FILE];
    expect(await parseEpub(zipar(arquivos), 'x.epub', { unzipSync: fflate.unzipSync })).toEqual(
      quebrada('x.epub', 'copiaAusente')
    );

    // No PDF, o marcador do EPUB (soma sem os dados) também é uma cópia ausente.
    const bytes = pdfBytes(caderno, { copia: { ...copia, json: null } });
    expect(await parsePdf(bytes, 'x.pdf', pdfjsLib, comFflate)).toEqual(
      quebrada('x.pdf', 'copiaAusente')
    );
    // Marcador completo sem a soma: lido, e a abertura diz que a cópia está ausente.
    const semSoma = readNotebookMarker(`${NOTEBOOK_MARKER}completo:${caderno.id}:2:2026-12-05`);
    expect(semSoma).toMatchObject({ modo: 'completo', soma: null, identificacao });
    await expect(openNotebookCopy(semSoma)).rejects.toMatchObject({ motivo: 'copiaAusente' });
  });

  test('cópia do EPUB acima do tamanho máximo é recusada antes da soma', async () => {
    const marcador = { modo: NOTEBOOK_MODES.COMPLETO, identificacao, soma: 'x', dados: null };
    const json = new Uint8Array(MAX_NOTEBOOK_SIZE + 1);
    await expect(openNotebookCopy(marcador, { json })).rejects.toThrow(NOTEBOOK_MESSAGES.grande);
  });

  test('cópia ausente: PDF completo sem marcador, com a identificação visível (impresso de novo)', async () => {
    const copia = await fullPdfCopy(caderno, HOJE);
    const { doc } = generateNotebookDocument(caderno, {
      jsPDF,
      rasterizar: null,
      hoje: HOJE,
      copia,
    });
    doc.setProperties({ keywords: 'impresso como PDF' });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    expect(await parsePdf(bytes, 'impresso.pdf', pdfjsLib)).toEqual(
      quebrada('impresso.pdf', 'copiaAusente')
    );
  });

  test('Caderno leve impresso de novo continua leve (não havia cópia a perder)', async () => {
    const { doc } = generateNotebookDocument(caderno, { jsPDF, rasterizar: null, hoje: HOJE });
    doc.setProperties({ keywords: 'impresso como PDF' });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    expect(await parsePdf(bytes, 'impresso.pdf', pdfjsLib)).toMatchObject({
      caderno: null,
      arquivo: NOTEBOOK_FILES.LEVE,
      identificacao,
    });
  });

  test('cópia ausente: EPUB completo convertido, sem o marcador no OPF', async () => {
    const copia = await fullEpubCopy(caderno, HOJE);
    const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE, copia });
    arquivos['OEBPS/content.opf'] = arquivos['OEBPS/content.opf'].replace(
      /<meta property="ap:caderno">[^<]*<\/meta>\n/,
      ''
    );
    delete arquivos[NOTEBOOK_COPY_FILE];
    expect(
      await parseEpub(zipar(arquivos), 'convertido.epub', { unzipSync: fflate.unzipSync })
    ).toEqual(quebrada('convertido.epub', 'copiaAusente'));
  });

  test('identificação lida depois de conversão: espaços a mais e palavra partida na linha', () => {
    // Como o Calibre escreve a linha ao passar o EPUB para PDF.
    const convertido = `aprendendo-palavras  ·  ${caderno.id}  ·  v2  ·  2026-12-05  ·  compl\neto\nCALENDÁRIO`;
    expect(readVisibleIdentification(convertido)).toEqual({ identificacao, modo: 'completo' });
    const leve = `Nota.\naprendendo-palavras · ${caderno.id.slice(0, 10)}\n${caderno.id.slice(10)} · v2 · 2026-12-05 · le\nve`;
    expect(readVisibleIdentification(leve)).toEqual({ identificacao, modo: 'leve' });
  });

  test('o EPUB não parte a identificação em qualquer letra (sem break-all)', () => {
    const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE });
    expect(arquivos['OEBPS/estilo.css']).not.toContain('break-all');
  });

  test('identificação visível sem o modo (arquivo anterior ao Prompt 11) conta como completo', () => {
    const linhaAntiga = `${APP.id} · ${caderno.id} · v2 · 2026-12-05`;
    expect(notebookEntryWithoutMarker(linhaAntiga, 'a.pdf')).toEqual(
      quebrada('a.pdf', 'copiaAusente')
    );
    expect(notebookEntryWithoutMarker('sem identificação', 'a.pdf')).toBeNull();
  });
});

describe('recusas na reabertura', () => {
  test('cópia compactada corrompida também é recusada como alterada', async () => {
    const copia = readNotebookMarker((await fullPdfCopy(caderno, HOJE)).marcador);
    await expect(
      openNotebookCopy({ ...copia, dados: 'AAAA' }, { inflateSync: fflate.inflateSync })
    ).rejects.toThrow(NOTEBOOK_MESSAGES.copiaAlterada);
  });

  test('soma certa mas identificação de outro Caderno é recusada', async () => {
    const copia = readNotebookMarker((await fullPdfCopy(caderno, HOJE)).marcador);
    await expect(
      openNotebookCopy(
        { ...copia, identificacao: { ...copia.identificacao, versaoConteudo: 9 } },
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
    const enorme = fflate.deflateSync(new Uint8Array(21 * 1024 * 1024));
    let binario = '';
    for (let i = 0; i < enorme.length; i += 0x8000) {
      binario += String.fromCharCode(...enorme.subarray(i, i + 0x8000));
    }
    await expect(
      openNotebookCopy(
        { modo: 'completo', identificacao, soma: '0'.repeat(64), dados: btoa(binario) },
        { inflateSync: fflate.inflateSync }
      )
    ).rejects.toThrow(NOTEBOOK_MESSAGES.grande);
  });

  test('preparar a cópia exige modo, formato e compactação conhecidos', async () => {
    await expect(prepareNotebookCopy(caderno, { modo: 'outro' })).rejects.toThrow('Modo');
    await expect(
      prepareNotebookCopy(caderno, { modo: NOTEBOOK_MODES.COMPLETO, formato: 'docx' })
    ).rejects.toThrow('Formato');
    await expect(
      prepareNotebookCopy(caderno, { modo: NOTEBOOK_MODES.COMPLETO, formato: 'pdf' })
    ).rejects.toThrow('fflate');
    const copia = readNotebookMarker((await fullPdfCopy(caderno, HOJE)).marcador);
    await expect(openNotebookCopy(copia)).rejects.toThrow('fflate');
    expect(() =>
      generateNotebookDocument(caderno, { jsPDF, copia: { marcador: 'x', json: '{}' } })
    ).toThrow('marcador');
  });

  test('o id do Caderno só aceita caracteres latinos simples', () => {
    expect(() => validateNotebook({ ...caderno, id: 'id com espaço' })).toThrow(NotebookError);
    expect(() => validateNotebook({ ...caderno, id: 'ノート' })).toThrow(
      NOTEBOOK_MESSAGES.corrompido
    );
    expect(() => validateNotebook({ ...caderno, id: 'a'.repeat(101) })).toThrow(NotebookError);
    expect(validateNotebook({ ...caderno, id: 'id-1.a_B' }).id).toBe('id-1.a_B');
  });
});

describe('identificação visível e textos dos arquivos', () => {
  const linha = identificationText(identificacao);

  test('formato da identificação, sem rótulo traduzido e com o modo', () => {
    expect(linha).toBe(`aprendendo-palavras · ${caderno.id} · v2 · 2026-12-05 · leve`);
    expect(readVisibleIdentification(`antes ${linha} depois`)).toEqual({
      identificacao,
      modo: NOTEBOOK_MODES.LEVE,
    });
    expect(readVisibleIdentification(identificationText(identificacao, 'completo')).modo).toBe(
      NOTEBOOK_MODES.COMPLETO
    );
    expect(readVisibleIdentification('nada aqui')).toBeNull();
    expect(VISIBLE_ID.test(linha)).toBe(true);
  });

  test('painel: avisos do Caderno completo e do leve, com a identificação no fim', async () => {
    const completo = buildDashboard(validateNotebook(caderno), {
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
      copia: await fullPdfCopy(caderno, HOJE),
    }).secoes.find((s) => s.id === 'arquivos');
    expect(completo.avisos).toEqual([NOTEBOOK_FILE_TEXTS.separados]);
    expect(completo.notas).toEqual([
      NOTEBOOK_FILE_TEXTS.principalCompleto,
      NOTEBOOK_FILE_TEXTS.naoConverter,
    ]);
    expect(completo.identificacao).toBe(identificationText(identificacao, 'completo'));
    const leve = buildDashboard(validateNotebook(caderno), {
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
    }).secoes.find((s) => s.id === 'arquivos');
    expect(leve.avisos).toEqual([]);
    expect(leve.notas).toEqual([
      NOTEBOOK_FILE_TEXTS.principalLeve,
      NOTEBOOK_FILE_TEXTS.reabrirLeve,
    ]);
    expect(leve.identificacao).toBe(linha);
  });

  // O PDF desenha como imagem o texto fora do Latin-1: a identificação precisa continuar texto.
  test.each(['ja-JP', 'zh-CN', 'ru-RU', 'pt-BR'])(
    '%s: a identificação é texto no PDF e no EPUB',
    async (idiomaInterface) => {
      const rasterizados = [];
      const rasterizar = (t) => {
        rasterizados.push(t);
        return { imagem: PIXEL, larguraMm: 20, alturaMm: 5 };
      };
      const bytes = pdfBytes(caderno, { rasterizar, idiomaInterface });
      expect(rasterizados.some((t) => t.includes(caderno.id))).toBe(false);
      expect(await textoDaPagina(bytes, 2)).toContain(linha);

      const { arquivos } = buildNotebookEpubFiles(caderno, { hoje: HOJE, idiomaInterface });
      expect(arquivos['OEBPS/painel.xhtml']).toContain(`<p class="painel-id">${linha}</p>`);
    }
  );

  test('PDF depois de uma cópia quebrada: o aviso reforçado é texto no painel', async () => {
    const quebrado = consumeBrokenCopyNotice(recordBrokenCopy(caderno, { hoje: HOJE }));
    const pagina = (await textoDaPagina(pdfBytes(quebrado), 2)).replace(/\s+/g, ' ');
    expect(pagina).toContain(NOTEBOOK_MESSAGES.avisoCopiaQuebrada);
    const semAviso = (await textoDaPagina(pdfBytes(caderno), 2)).replace(/\s+/g, ' ');
    expect(semAviso).not.toContain(NOTEBOOK_MESSAGES.avisoCopiaQuebrada);
  });

  test('os textos dos arquivos estão nos oito idiomas', () => {
    const textos = [
      ...Object.values(NOTEBOOK_FILE_TEXTS),
      NOTEBOOK_MESSAGES.copiaAlterada,
      NOTEBOOK_MESSAGES.copiaAusente,
      NOTEBOOK_MESSAGES.dependeDoJson,
      'Aguardando o JSON',
    ];
    for (const idioma of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      for (const t of textos) expect(translate(t, idioma), `${idioma}: ${t}`).not.toBe(t);
    }
  });
});

describe('EPUB do Caderno completo com gerarEpubCaderno', () => {
  test('aceita a cópia preparada e mantém o mimetype primeiro', async () => {
    const copia = await fullEpubCopy(caderno, HOJE);
    const { bytes } = generateNotebookEpub(caderno, { zipSync: fflate.zipSync, hoje: HOJE, copia });
    const nomes = Object.keys(fflate.unzipSync(bytes));
    expect(nomes[0]).toBe('mimetype');
    expect(nomes).toContain(NOTEBOOK_COPY_FILE);
  });
});
