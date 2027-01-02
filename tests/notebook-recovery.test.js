// @vitest-environment node
/**
 * Refazer o Caderno a partir das lições (Prompt 11, P10b, Decisão 11): leitura do EPUB e do PDF
 * do Caderno, fidelidade medida campo a campo, lista exata das perdas, recusas (interface
 * em japonês, chinês ou russo no PDF, PDF sem texto, arquivo não reconhecido), materiais
 * desenhados como imagem no PDF, "imprimir como PDF" e conversões reais do Calibre.
 *
 * O Prompt 16 roda estes testes de novo com os arquivos dos aparelhos reais: a medição está
 * em `tests/helpers/notebook-recovery.js`.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES, TYPES } from '../js/config.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { extractNotebookFromEpub, recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { extractNotebookFromPdf, recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import {
  BROKEN_COPY_NOTICES,
  createNotebook,
  appendLesson,
  validateNotebook,
} from '../js/study/notebook.js';
import {
  RecoveryError,
  UI_LANGUAGES_WITHOUT_PDF_RECOVERY,
  PDF_IMAGE_MATERIALS,
  RECOVERY_MESSAGES,
  LOSSES,
  ALWAYS_LOST,
  buildRecoveredNotebook,
} from '../js/study/notebook-recovery.js';
import { rebuildNotebook } from '../js/services/notebook-recovery.js';
import { translate } from '../js/services/i18n.js';
import { writtenTranslation } from '../js/study/passage-translations.js';
import {
  RECOVERY_TODAY,
  fullNotebook,
  labelNotebook,
  measureFidelity,
} from './helpers/notebook-recovery.js';

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
// O pdf.js fica mais lento com a cobertura ligada (CI).
vi.setConfig({ testTimeout: 30000 });

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
/** Rasterizador falso: todo texto fora do Latin-1 vira uma imagem, como no navegador. */
const rasterize = (text, { widthMm }) => ({ imagem: PIXEL, widthMm, heightMm: 5 });
const LATIN = Object.keys(UI_LANGUAGES).filter(
  (i) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(i)
);
/** A única diferença esperada: os parágrafos em volta do trecho marcado (lição 3). */
const EXPECTED_DIFFERENCE = ['licao3.texto'];
const fixture = (name) =>
  new Uint8Array(readFileSync(new URL(`./fixtures/recovery/${name}`, import.meta.url)));

const notebook = fullNotebook();

function notebookPdf(c = notebook, options = {}) {
  const { doc } = generateNotebookDocument(c, {
    jsPDF,
    rasterize: null,
    hoje: RECOVERY_TODAY,
    ...options,
  });
  return new Uint8Array(doc.output('arraybuffer'));
}
const notebookEpub = (c = notebook, options = {}) =>
  generateNotebookEpub(c, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY, ...options }).bytes;
const fromPdf = (bytes, options = {}) =>
  recoverNotebookFromPdf(bytes, { pdfjsLib, hoje: RECOVERY_TODAY, ...options });
const fromEpub = (bytes, options = {}) =>
  recoverNotebookFromEpub(bytes, { unzipSync: fflate.unzipSync, hoje: RECOVERY_TODAY, ...options });

async function errorReason(promise) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(RecoveryError);
    expect(error.message).toBe(RECOVERY_MESSAGES[error.motivo]);
    return error.motivo;
  }
  throw new Error('a recuperação deveria ter sido recusada');
}

describe('fidelidade medida (Caderno gerado pelo app)', () => {
  test.each(Object.keys(UI_LANGUAGES))('EPUB com a interface em %s: 98%%', (language) => {
    const { caderno: rebuilt } = fromEpub(notebookEpub(notebook, { idiomaInterface: language }));
    const measure = measureFidelity(notebook, rebuilt);
    expect(measure.different).toEqual(EXPECTED_DIFFERENCE);
    expect(measure.fidelity).toBe(98);
  });

  test.each(LATIN)('PDF com a interface em %s: 98%%', async (language) => {
    const { caderno: rebuilt } = await fromPdf(
      notebookPdf(notebook, { idiomaInterface: language })
    );
    const measure = measureFidelity(notebook, rebuilt);
    expect(measure.different).toEqual(EXPECTED_DIFFERENCE);
    expect(measure.fidelity).toBe(98);
  });

  test.each(UI_LANGUAGES_WITHOUT_PDF_RECOVERY)(
    'PDF com a interface em %s: recusado (rótulos em imagem)',
    async (language) => {
      const bytes = notebookPdf(notebook, { idiomaInterface: language, rasterize });
      expect(await errorReason(fromPdf(bytes))).toBe('interfaceSemTexto');
    }
  );

  test('o que volta: lições, detalhes, progresso, favoritos, tradução, fonte e textos', async () => {
    const { caderno: rebuilt, summary } = await fromPdf(notebookPdf());
    expect(summary).toEqual({
      licoes: 5,
      total: 5,
      itens: 10,
      dias: 4,
      versao: notebook.versaoConteudo + 1,
    });
    const [words, sentences, text, aligned, grid] = rebuilt.sessoes;
    expect(words.conteudo).toMatchObject({
      itens: ['ticket', 'train', 'station'],
      significados: ['bilhete', '', 'estação'],
      contextos: ['A ticket to London.', '', ''],
      notas: ['', 'Também "comboio" em Portugal.', ''],
      favoritos: [true, false, true],
      traducao: ['bilhete', 'trem', 'estação'],
      fonte: notebook.sessoes[0].conteudo.fonte,
    });
    expect(sentences.conteudo.progresso).toEqual(notebook.sessoes[1].conteudo.progresso);
    // Os parágrafos em volta do trecho marcado se juntam; a marcação continua no trecho.
    expect(text.conteudo.texto).toBe(
      'We took the train at noon. The station was full. The trip was long but nice.'
    );
    expect(text.conteudo.marcacoesTexto).toEqual([1]);
    expect(text.conteudo.traducao).toBe(notebook.sessoes[2].conteudo.traducao);
    expect(aligned.conteudo.traducaoAlinhada).toEqual(['Eu gosto de trens.', 'Eles são rápidos.']);
    expect(grid.conteudo.itens).toEqual(['cat', 'dog', 'bird', 'fish', 'horse']);
  });

  test('o Caderno refeito é uma nova versão, marcada com recuperadoEm e válida', async () => {
    const { caderno: rebuilt } = await fromPdf(notebookPdf());
    expect(rebuilt).toMatchObject({
      id: notebook.id,
      versaoConteudo: notebook.versaoConteudo + 1,
      dataAtualizacao: '2026-12-05',
      recuperadoEm: '2026-12-05',
    });
    expect(rebuilt.sessoes.every((s) => s.horaCriacao === '00:00')).toBe(true);
    expect(rebuilt.sessoes.map((s) => s.id)).not.toEqual(notebook.sessoes.map((s) => s.id));
    expect(rebuilt.copiaQuebradaEm).toBeUndefined();
    expect(validateNotebook(JSON.parse(JSON.stringify(rebuilt)))).toEqual(rebuilt);
  });

  test('vindo de uma cópia quebrada, o Caderno também ganha copiaQuebradaEm', () => {
    const { caderno: rebuilt } = fromEpub(notebookEpub(), { brokenCopy: true });
    expect(rebuilt.copiaQuebradaEm).toBe('2026-12-05');
    expect(rebuilt.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES);
    expect(rebuilt.recuperadoEm).toBe('2026-12-05');
  });
});

describe('Texto com tradução (Decisão 125)', () => {
  const translated = () =>
    createNotebook(
      { titulo: 'Meu inglês', idioma: 'en' },
      {
        tipo: 'traduzido',
        conteudo: {
          tipo: TYPES.TEXT,
          idioma: 'en-US',
          titulo: 'My apartment',
          texto: 'I live here. The rent went up.',
          traducaoAlinhada: ['Moro aqui.', '…'],
        },
      },
      { hoje: RECOVERY_TODAY }
    );

  test.each(LATIN)('PDF e EPUB (interface %s): o tipo e cada tradução voltam', async (language) => {
    const options = { idiomaInterface: language };
    const fromFiles = [
      await fromPdf(notebookPdf(translated(), options)),
      fromEpub(notebookEpub(translated(), options)),
    ];
    for (const { caderno: rebuilt } of fromFiles) {
      expect(rebuilt.sessoes[0]).toMatchObject({
        tipo: 'traduzido',
        conteudo: {
          texto: 'I live here. The rent went up.',
        },
      });
      // O PDF devolve a marca do que falta como três pontos; o app reconhece as duas.
      expect(rebuilt.sessoes[0].conteudo.traducaoAlinhada.map(writtenTranslation)).toEqual([
        'Moro aqui.',
        '',
      ]);
    }
  });
});

describe('idioma-base e variante por lição (Decisão 22)', () => {
  // Lição 2 em inglês britânico: o texto em inglês seria detectado como en-US, então só o
  // cabeçalho "Idioma: Inglês (Reino Unido)" devolve a variante certa.
  const mixed = () => {
    let c = createNotebook(
      { titulo: 'Variantes', idioma: 'en' },
      {
        conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', titulo: 'Caminhões', itens: ['truck'] },
      },
      { hoje: new Date(2026, 11, 3) }
    );
    c = appendLesson(
      c,
      {
        conteudo: {
          tipo: TYPES.TEXT,
          idioma: 'en-GB',
          titulo: 'No apartamento',
          texto:
            'The lorry was parked by the flat. It was the colour of the sky and they would not move it.',
        },
      },
      { hoje: RECOVERY_TODAY }
    );
    return c;
  };

  test.each(LATIN)('PDF (interface %s): a variante vem do cabeçalho da lição', async (language) => {
    const { caderno: rebuilt } = await fromPdf(notebookPdf(mixed(), { idiomaInterface: language }));
    expect(rebuilt.idioma).toBe('en');
    expect(rebuilt.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
  });

  test('EPUB: a variante vem do cabeçalho visível', () => {
    const { caderno: rebuilt } = fromEpub(notebookEpub(mixed(), { idiomaInterface: 'ja-JP' }));
    expect(rebuilt.idioma).toBe('en');
    expect(rebuilt.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
  });

  test('a capa e o painel mostram o idioma-base; o cabeçalho, a variante', async () => {
    const pdf = await pdfjsLib.getDocument({ data: notebookPdf(mixed()) }).promise;
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await (await pdf.getPage(n)).getTextContent();
      pages.push(page.items.map((i) => i.str).join(' '));
    }
    expect(pages[0]).toContain('Idioma: Inglês');
    expect(pages[0]).not.toContain('Inglês (EUA)');
    expect(pages.join(' ')).toContain('Idioma: Inglês (Reino Unido)');
    // O sumário não mostra a variante.
    const toc = pages.find((p) => p.includes('Sumário'));
    expect(toc).not.toContain('Reino Unido');
  });

  test('PDF sem a linha do idioma (versão 3.22): a variante vem da detecção', async () => {
    // O jsPDF copia os métodos para cada documento: a troca é feita na instância.
    function WithoutLanguageLine(...args) {
      const doc = new jsPDF(...args);
      const text = doc.text.bind(doc);
      doc.text = (content, ...rest) =>
        /^Idioma: .+\(/.test([].concat(content).join(' ')) ? doc : text(content, ...rest);
      return doc;
    }
    const bytes = notebookPdf(mixed(), { jsPDF: WithoutLanguageLine });
    const { caderno: rebuilt } = await fromPdf(bytes);
    expect(rebuilt.idioma).toBe('en');
    expect(rebuilt.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-US']);
  });

  test('EPUB com nome de idioma desconhecido no cabeçalho: vale o xml:lang', () => {
    const files = fflate.unzipSync(notebookEpub(mixed()));
    const name = 'OEBPS/sessao-2.xhtml';
    files[name] = fflate.strToU8(
      fflate.strFromU8(files[name]).replace('Idioma: Inglês (Reino Unido)', 'Idioma: Klingon')
    );
    expect(fflate.strFromU8(files[name])).toContain('Idioma: Klingon');
    const { caderno: rebuilt } = fromEpub(fflate.zipSync(files));
    expect(rebuilt.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
  });
});

describe('lista exata das perdas', () => {
  const marked = LOSSES.markedParagraphs.replace('{n}', '3');

  test('EPUB: só o que nunca aparece na página', () => {
    expect(fromEpub(notebookEpub()).losses).toEqual([...ALWAYS_LOST, marked]);
  });

  test('PDF sem imagem de capa: também os sinais tipográficos (o idioma da lição volta)', async () => {
    expect((await fromPdf(notebookPdf())).losses).toEqual([
      ...ALWAYS_LOST,
      LOSSES.pdfSignals,
      marked,
    ]);
  });

  test('a lista cita a criação interna do conteúdo e, com notas, os ids delas', async () => {
    // O pacote de cada conteúdo e cada nota ganham id novo, e o pacote ganha um criadoEm novo.
    expect(ALWAYS_LOST).toContain('Os identificadores internos dos conteúdos (o app cria outros).');
    expect(ALWAYS_LOST).toContain(
      'A data e a hora internas de criação de cada conteúdo (o app usa as do momento em que refaz o Caderno).'
    );
    const CREATED = '2020-01-01T08:30:00.000Z';
    const withNote = labelNotebook();
    const original = {
      ...withNote,
      sessoes: withNote.sessoes.map((s) => ({
        ...s,
        conteudo: { ...s.conteudo, criadoEm: CREATED },
      })),
    };
    const { caderno: rebuilt, losses } = fromEpub(notebookEpub(original));
    expect(losses).toContain(LOSSES.noteIds);
    // Sem notas, a lista não fala delas.
    expect(fromEpub(notebookEpub()).losses).not.toContain(LOSSES.noteIds);
    rebuilt.sessoes.forEach((s, i) => {
      expect(s.conteudo.id).not.toBe(original.sessoes[i].conteudo.id);
      expect(s.conteudo.criadoEm).not.toBe(CREATED);
    });
    const noteIds = new Set(original.notas.map((n) => n.id));
    expect(rebuilt.notas.length).toBeGreaterThan(0);
    expect(rebuilt.notas.some((n) => noteIds.has(n.id))).toBe(false);
  });

  test('a lista sai no idioma pedido', async () => {
    const { losses } = await fromPdf(notebookPdf(), { idioma: 'en-US' });
    expect(losses[0]).toBe(translate(ALWAYS_LOST[0], 'en-US'));
    expect(losses.at(-1)).toBe(translate(LOSSES.markedParagraphs, 'en-US').replace('{n}', '3'));
    expect(losses.at(-1)).toMatch(/^Entry 3:/);
  });

  test('dias de estudo anteriores ao calendário entram na lista', () => {
    const old = validateNotebook({
      ...notebook,
      dataCriacao: '2026-01-05',
      diasEstudo: ['2026-01-05', '2026-03-10', ...notebook.diasEstudo],
    });
    const { caderno: rebuilt, losses } = fromEpub(notebookEpub(old));
    expect(rebuilt.diasEstudo).toEqual(['2026-01-05', ...notebook.diasEstudo]);
    expect(losses).toContain(
      LOSSES.dias.replace('{total}', String(old.diasEstudo.length)).replace('{n}', '5')
    );
  });
});

describe('materiais desenhados como imagem no PDF (interface em alfabeto latino)', () => {
  const materials = {
    'ja-JP': ['おはようございます。', 'さようなら。'],
    'ko-KR': ['안녕하세요.', '감사합니다.'],
    'zh-CN': ['你好。', '谢谢。'],
    'ru-RU': ['Привет.', 'Спасибо.'],
  };

  test.each(PDF_IMAGE_MATERIALS)(
    '%s: a lição se perde no PDF e volta pelo EPUB',
    async (language) => {
      // Um Caderno tem um idioma só (Decisão 22): a lição 1 vem romanizada (texto latino) e
      // a lição 2 na escrita própria, desenhada como imagem no PDF.
      let c = createNotebook(
        { titulo: 'Caderno', idioma: language },
        {
          conteudo: {
            tipo: TYPES.WORDS,
            idioma: language,
            titulo: 'Romanizado',
            itens: ['ok', 'da'],
          },
        },
        { hoje: new Date(2026, 11, 3) }
      );
      c = appendLesson(
        c,
        {
          conteudo: {
            tipo: TYPES.SENTENCES,
            idioma: language,
            titulo: 'Frases',
            itens: materials[language],
          },
        },
        { hoje: RECOVERY_TODAY }
      );
      const pdf = await fromPdf(notebookPdf(c, { rasterize, idiomaInterface: 'pt-BR' }));
      expect(pdf.losses).toContain(LOSSES.imageLesson.replace('{n}', '2'));
      expect(pdf.summary).toMatchObject({ licoes: 1, total: 2 });
      expect(pdf.caderno.idioma).toBe(language.slice(0, 2));
      expect(pdf.caderno.sessoes.map((s) => s.titulo)).toEqual(['Romanizado']);
      // A variante vem do cabeçalho "Idioma: …" da lição.
      expect(pdf.caderno.sessoes[0].conteudo.idioma).toBe(language);

      const epub = fromEpub(notebookEpub(c));
      expect(epub.caderno.sessoes[1].conteudo.itens).toEqual(materials[language]);
      expect(epub.caderno.sessoes[1].conteudo.idioma).toBe(language);
    }
  );

  test('alguns itens em imagem: a lição volta sem eles e sem a tradução', async () => {
    const c = createNotebook(
      { titulo: 'Misto', idioma: 'en-US' },
      {
        conteudo: {
          tipo: TYPES.WORDS,
          idioma: 'en-US',
          itens: ['tea', '茶', 'water'],
          traducao: ['chá', 'chá', 'água'],
        },
      },
      { hoje: RECOVERY_TODAY }
    );
    const { caderno: rebuilt, losses } = await fromPdf(notebookPdf(c, { rasterize }));
    expect(rebuilt.sessoes[0].conteudo.itens).toEqual(['tea', 'water']);
    expect(rebuilt.sessoes[0].conteudo.traducao).toBeUndefined();
    expect(losses).toEqual(
      expect.arrayContaining([
        LOSSES.imageItems.replace('{n}', '1').replace('{itens}', '1'),
        LOSSES.lessonTranslation.replace('{n}', '1'),
      ])
    );
  });

  test('todas as lições em imagem: recusa com a explicação', async () => {
    const c = createNotebook(
      { titulo: 'Japonês', idioma: 'ja-JP' },
      { conteudo: { tipo: TYPES.SENTENCES, idioma: 'ja-JP', itens: materials['ja-JP'] } },
      { hoje: RECOVERY_TODAY }
    );
    expect(await errorReason(fromPdf(notebookPdf(c, { rasterize })))).toBe('semLicoes');
  });
});

describe('recusas', () => {
  test('PDF sem texto (digitalizado ou só imagem)', async () => {
    const doc = new jsPDF();
    doc.addImage(PIXEL, 'PNG', 10, 10, 100, 100);
    expect(await errorReason(fromPdf(new Uint8Array(doc.output('arraybuffer'))))).toBe('semTexto');
  });

  test('PDF que não é um Caderno', async () => {
    const doc = new jsPDF();
    doc.text('Uma lista de compras', 20, 20);
    expect(await errorReason(fromPdf(new Uint8Array(doc.output('arraybuffer'))))).toBe(
      'naoReconhecido'
    );
  });

  test('PDF com rótulos de lição, mas sem a identificação do Caderno', async () => {
    const doc = new jsPDF();
    doc.text('LIÇÃO 1 · PALAVRAS', 20, 20);
    doc.text('CADERNO DE ESTUDOS', 20, 40);
    expect(await errorReason(fromPdf(new Uint8Array(doc.output('arraybuffer'))))).toBe(
      'naoReconhecido'
    );
  });

  test('capa em formato que o app não reabre fica de fora', () => {
    const bytes = changedEpub((files, text) => {
      const cover = Object.keys(files).find((c) => /capa\.xhtml$/.test(c));
      files[cover] = fflate.strToU8(
        text(cover).replace(/<body([^>]*)>/, '<body$1><img src="capa.gif" alt=""/>')
      );
    });
    expect(fromEpub(bytes).caderno.imagemCapa).toBeUndefined();
  });

  test('arquivos corrompidos', async () => {
    const garbage = new TextEncoder().encode('isto não é um arquivo');
    expect(await errorReason(fromPdf(garbage))).toBe('naoReconhecido');
    expect(await errorReason(Promise.resolve().then(() => fromEpub(garbage)))).toBe('epubCorrupt');
  });

  test('EPUB sem lições do Caderno', async () => {
    const empty = fflate.zipSync({
      mimetype: fflate.strToU8('application/epub+zip'),
      'META-INF/container.xml': fflate.strToU8(
        '<?xml version="1.0"?><container><rootfiles><rootfile full-path="c.opf"/></rootfiles></container>'
      ),
      'c.opf': fflate.strToU8('<?xml version="1.0"?><package><manifest/><spine/></package>'),
    });
    expect(await errorReason(Promise.resolve().then(() => fromEpub(empty)))).toBe('naoReconhecido');
  });

  /** EPUB do app com os arquivos alterados à mão. */
  function changedEpub(change) {
    const files = fflate.unzipSync(notebookEpub());
    const text = (path) => new TextDecoder().decode(files[path]);
    change(files, text);
    return fflate.zipSync(files);
  }

  function measure(bytes) {
    const entries = [];
    const result = fromEpub(bytes, {
      unzipSync: (...args) => {
        const files = fflate.unzipSync(...args);
        entries.push(...Object.entries(files).map(([path, data]) => [path, data.length]));
        return files;
      },
    });
    return { entries, result };
  }

  test('ignora imagens, XHTML fora da ordem de leitura e cópia do JSON', () => {
    const source = notebookEpub({ ...notebook, imagemCapa: PIXEL });
    const extra = fflate.zipSync({
      ...fflate.unzipSync(source),
      'foto.jpg': new Uint8Array(1024 * 1024),
      'fora.xhtml': new Uint8Array(1000),
      'caderno.json': new Uint8Array(1000),
    });
    const base = measure(source);
    expect(base.result.caderno.imagemCapa).toBe(PIXEL);
    const actual = measure(extra);
    expect(actual.entries).toEqual(base.entries);
    expect(actual.result.losses).toEqual(base.result.losses);
    expect(actual.result.summary).toEqual(base.result.summary);
    expect(measureFidelity(notebook, actual.result.caderno)).toEqual(
      measureFidelity(notebook, base.result.caderno)
    );
  });

  test.each([0, 1])('capa PNG no último tamanho permitido + %i byte', (extra) => {
    const limit = 3 * Math.floor((2 * 1024 * 1024 - 'data:image/png;base64,'.length) / 4);
    const files = fflate.unzipSync(notebookEpub({ ...notebook, imagemCapa: PIXEL }));
    const path = Object.keys(files).find((p) => p.endsWith('.png'));
    const image = new Uint8Array(limit + extra);
    image.set(files[path]);
    files[path] = image;
    const { entries, result } = measure(fflate.zipSync(files));
    expect(entries.some(([p]) => p === path)).toBe(!extra);
    expect(Boolean(result.caderno.imagemCapa)).toBe(!extra);
    expect(result.losses.includes(LOSSES.epubCover)).toBe(Boolean(extra));
    expect(result.summary.licoes).toBe(5);
  });

  test('recusa ZIP truncado e tamanhos inconsistentes antes de usar os dados', () => {
    expect(() => fromEpub(notebookEpub().slice(0, -32))).toThrow(RECOVERY_MESSAGES.epubCorrupt);
    const entry = { name: 'META-INF/container.xml', size: 1, originalSize: 1, compression: 0 };
    for (const entries of [
      [entry, entry],
      [{ ...entry, size: 2 }],
      [{ ...entry, originalSize: -1, compression: 8 }],
      [{ ...entry, originalSize: NaN, compression: 8 }],
      [entry],
    ]) {
      expect(() =>
        fromEpub(new Uint8Array(), {
          unzipSync: (_, options) => {
            entries.forEach(options.filter);
            return {};
          },
        })
      ).toThrow(RECOVERY_MESSAGES.epubCorrupt);
    }
  });

  test('desconta o container do teto antes de extrair o OPF', () => {
    expect(() =>
      fromEpub(notebookEpub(), {
        unzipSync: (bytes, { filter }) =>
          fflate.unzipSync(bytes, {
            filter: (f) =>
              filter(
                f.name.endsWith('.opf')
                  ? { ...f, compression: 8, originalSize: 120 * 1024 * 1024 }
                  : f
              ),
          }),
      })
    ).toThrow(RECOVERY_MESSAGES.epubLarge);
  });

  test('ignora imagem no spine e registra referências sem capítulo', () => {
    const bytes = changedEpub((files, text) => {
      const opf = Object.keys(files).find((p) => p.endsWith('.opf'));
      files[opf] = fflate.strToU8(
        text(opf)
          .replace(
            '</manifest>',
            '<item id="foto" href="foto.png" media-type="image/png"/></manifest>'
          )
          .replace('</spine>', '<itemref idref="foto"/><itemref idref="ausente"/></spine>')
      );
      files['OEBPS/foto.png'] = new Uint8Array(32);
    });
    const { result, entries } = measure(bytes);
    expect(entries.some(([path]) => path.endsWith('foto.png'))).toBe(false);
    expect(result.losses).toContain(LOSSES.epubChapter);
    expect(result.summary.licoes).toBe(5);
  });

  test('capítulo ausente é declarado entre as perdas', () => {
    const result = fromEpub(
      changedEpub((files) => {
        delete files[Object.keys(files).find((p) => p.endsWith('sessao-1.xhtml'))];
      })
    );
    expect(result.losses).toContain(LOSSES.epubChapter);
    expect(result.summary.licoes).toBe(4);
  });

  test('EPUB sem os capítulos das lições', async () => {
    const bytes = changedEpub((files, text) => {
      const opf = Object.keys(files).find((c) => c.endsWith('.opf'));
      files[opf] = fflate.strToU8(text(opf).replace(/<itemref idref="sessao[^>]*>/g, ''));
    });
    expect(await errorReason(Promise.resolve().then(() => fromEpub(bytes)))).toBe('naoReconhecido');
  });

  test('EPUB com um capítulo quebrado: as outras lições voltam', () => {
    const bytes = changedEpub((files) => {
      const chapter = Object.keys(files).find((c) => /sessao-1\.xhtml$/.test(c));
      files[chapter] = fflate.strToU8('<html><p>sem corpo & quebrado');
    });
    const { summary } = fromEpub(bytes);
    expect(summary).toMatchObject({ licoes: 4, total: 4 });
  });

  test('lição sem cabeçalho reconhecido não entra no Caderno refeito', () => {
    const extracted = extractNotebookFromEpub(fflate.unzipSync(notebookEpub()));
    extracted.licoes[0].dataCriacao = null;
    const { caderno: rebuilt, losses } = buildRecoveredNotebook(extracted, {
      hoje: RECOVERY_TODAY,
    });
    expect(rebuilt.sessoes).toHaveLength(4);
    expect(losses).toContain(LOSSES.unreadLesson.replace('{n}', '1'));
  });
});

describe('arquivos passados por outros programas', () => {
  /** "Imprimir como PDF": outra página, outra escala e outra margem. */
  async function printed(bytes, scale, dx, dy) {
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    return {
      numPages: pdf.numPages,
      async getPage(number) {
        const page = await pdf.getPage(number);
        const height = page.view[3];
        return {
          view: [0, 0, 612, 792],
          async getTextContent() {
            const { items } = await page.getTextContent();
            return {
              items: items.map((item) => {
                const [a, b, c, d, x, y] = item.transform;
                return {
                  ...item,
                  width: item.width * scale,
                  transform: [
                    a * scale,
                    b * scale,
                    c * scale,
                    d * scale,
                    x * scale + dx,
                    792 - ((height - y) * scale + dy),
                  ],
                };
              }),
            };
          },
          // "Imprimir como PDF" costuma perder os links.
          async getAnnotations() {
            return [];
          },
        };
      },
    };
  }

  test.each([
    [0.93, 14, 20],
    [1.1, -5, 3],
    [0.8, 40, 60],
  ])('"imprimir como PDF" (escala %s): a mesma fidelidade', async (scale, dx, dy) => {
    const pdf = await printed(notebookPdf(), scale, dx, dy);
    const { caderno: rebuilt } = buildRecoveredNotebook(await extractNotebookFromPdf(pdf), {
      hoje: RECOVERY_TODAY,
    });
    expect(measureFidelity(notebook, rebuilt).different).toEqual(EXPECTED_DIFFERENCE);
  });

  // Arquivos convertidos de verdade pelo Calibre 8 (ebook-convert), a partir do Caderno
  // leve de `fixtures/recovery/notebook.json`.
  const original = JSON.parse(
    readFileSync(new URL('./fixtures/recovery/notebook.json', import.meta.url))
  );

  test('Calibre EPUB → EPUB: 98%, como o original', () => {
    const { caderno: rebuilt } = fromEpub(fixture('calibre-epub-to-epub.epub'));
    const measure = measureFidelity(original, rebuilt);
    expect(measure.different).toEqual(EXPECTED_DIFFERENCE);
    expect(measure.fidelity).toBe(98);
  });

  test('Calibre PDF → EPUB: o desenho muda e a recuperação é recusada', async () => {
    expect(
      await errorReason(Promise.resolve().then(() => fromEpub(fixture('calibre-pdf-to-epub.epub'))))
    ).toBe('naoReconhecido');
  });
});

describe('serviço da tela', () => {
  const file = (bytes, name) => ({ name, arrayBuffer: async () => bytes.buffer });

  test('EPUB: carrega o fflate e lê o EPUB', async () => {
    const result = await rebuildNotebook(file(notebookEpub(), 'c.epub'), {
      hoje: RECOVERY_TODAY,
      loadZip: async () => fflate,
      loadPdfJs: async () => {
        throw new Error('não deveria carregar o pdf.js');
      },
    });
    expect(result.summary.licoes).toBe(5);
  });

  test('PDF: carrega o pdf.js e passa o idioma das perdas', async () => {
    const result = await rebuildNotebook(file(notebookPdf(), 'c.pdf'), {
      hoje: RECOVERY_TODAY,
      idioma: 'es-ES',
      brokenCopy: true,
      loadPdfJs: async () => pdfjsLib,
    });
    expect(result.losses[0]).toBe(translate(ALWAYS_LOST[0], 'es-ES'));
    expect(result.caderno.copiaQuebradaEm).toBe('2026-12-05');
  });
});

describe('Caderno com capa, títulos de seção, detalhes longos e dias antigos', () => {
  const long =
    'A long context sentence that keeps going and going so that the line has to wrap onto another line in both formats.';
  let varied = createNotebook(
    { titulo: 'Viagem longa', idioma: 'en-US', criador: 'Bia', imagemCapa: PIXEL },
    {
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-US',
        titulo: 'Detalhes',
        itens: ['journey', 'platform'],
        contextos: [long, ''],
        significados: ['viagem', 'plataforma'],
      },
    },
    { hoje: new Date(2026, 11, 1) }
  );
  varied = appendLesson(
    varied,
    {
      conteudo: {
        tipo: TYPES.TEXT,
        idioma: 'en-US',
        titulo: 'Com seções',
        texto:
          'We arrived at the station early.\nThe Journey\nThe train left at noon and the trip was long.',
        traducao:
          'Chegamos cedo à estação.\nA Viagem\nO trem saiu ao meio-dia e a viagem foi longa.',
      },
    },
    { hoje: new Date(2026, 11, 2) }
  );
  varied = validateNotebook({
    ...varied,
    dataCriacao: '2026-01-05',
    diasEstudo: ['2026-01-05', '2026-03-10', ...varied.diasEstudo],
  });

  test.each(['EPUB', 'PDF'])(
    '%s: títulos de seção, detalhes longos e dias antigos',
    async (format) => {
      const { caderno: rebuilt, losses } =
        format === 'EPUB' ? fromEpub(notebookEpub(varied)) : await fromPdf(notebookPdf(varied));
      // O dia 10/03 fica antes do calendário e se perde; o da criação é garantido.
      expect(measureFidelity(varied, rebuilt).different).toEqual(['caderno.diasEstudo']);
      expect(rebuilt.diasEstudo).toEqual(varied.diasEstudo.filter((d) => d !== '2026-03-10'));
      expect(losses).toContain(LOSSES.dias.replace('{total}', '4').replace('{n}', '3'));
      expect(rebuilt.criador).toBe('Bia');
      // No EPUB a capa volta; no PDF ela entra na lista de perdas.
      if (format === 'EPUB') expect(rebuilt.imagemCapa).toBe(varied.imagemCapa);
      else expect(rebuilt.imagemCapa).toBeUndefined();
    }
  );
});
