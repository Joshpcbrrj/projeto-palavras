// @vitest-environment node
/**
 * "Verificar arquivo" (Prompt 4c, parte 3): o que cada arquivo é, o que há nele e o que dá para
 * recuperar, sem abrir nenhum Caderno.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const loadZip = vi.hoisted(() => vi.fn());
vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: loadZip,
}));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => pdfjsLib,
}));

const { TYPES, UI_LANGUAGES } = await import('../js/config.js');
const { checkFile } = await import('../js/services/file-check.js');
const { catalogKeys, prepareLanguages, translate } = await import('../js/services/i18n.js');
const { CHECK_ACTIONS, FILE_CHECK_TEXTS, FILE_KINDS_CHECKED, fileReport, notebookCounts } =
  await import('../js/study/file-check.js');
const { COVER_RESULTS, RECOVERY_MESSAGES } = await import('../js/study/notebook-recovery.js');
const { SHN_MESSAGES } = await import('../js/contracts/shn.js');
const { contentToShn, notebookToShn } = await import('../js/files/shn.js');
const { createPackage } = await import('../js/contracts/package.js');
const { createProgress, serializeProgress } = await import('../js/study/progress.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { generateNotebookDocument } = await import('../js/pdf/notebook.js');
const { JPEG_COVER, PNG_COVER } = await import('./helpers/covers.js');
const { fullNotebook, RECOVERY_TODAY } = await import('./helpers/notebook-recovery.js');

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
// O pdf.js fica mais lento com a cobertura ligada (CI).
vi.setConfig({ testTimeout: 30000 });

const T = FILE_CHECK_TEXTS;
const today = { hoje: RECOVERY_TODAY };
const notebook = { ...fullNotebook(), imagemCapa: PNG_COVER };
const pack = createPackage({
  tipo: TYPES.WORDS,
  idioma: 'en-US',
  titulo: 'Casa',
  itens: ['house'],
});
const file = (name, content, type = '') => new File([content], name, { type });
const epub = (c = notebook) =>
  file('caderno.epub', generateNotebookEpub(c, { zipSync: fflate.zipSync, ...today }).bytes);
const pdf = (c) =>
  file(
    'caderno.pdf',
    generateNotebookDocument(c, { jsPDF, rasterize: null, ...today }).doc.output('arraybuffer')
  );
const fixture = (extension) =>
  file(
    `completo.${extension}`,
    readFileSync(`tests/fixtures/caderno-completo-3.55.0.${extension}`)
  );

const check = async (chosen, language = 'pt-BR') => {
  const outcome = await checkFile(chosen, { idioma: language, ...today });
  const report = fileReport(outcome, language);
  return { outcome, report, rows: Object.fromEntries(report.rows.map((r) => [r.key, r.value])) };
};

// Com chaves: uma função devolvida pelo beforeEach seria chamada pelo vitest como limpeza.
beforeEach(() => {
  loadZip.mockResolvedValue(fflate);
});

describe('o arquivo guarda o Caderno', () => {
  test('.shn: íntegro, com as versões, as contagens e os limites', async () => {
    const { report, rows } = await check(file('a.shn', await notebookToShn(notebook, fflate)));
    expect(report).toMatchObject({
      state: 'ok',
      title: T.integro,
      detail: T.integroShn,
      action: CHECK_ACTIONS.OPEN,
    });
    expect(rows).toMatchObject({
      type: 'Caderno de Estudos (.shn)',
      title: notebook.titulo,
      version: String(notebook.versaoConteudo),
      format: '1',
      back: T.voltaTudo,
      limits: `${T.limiteMarcador} ${T.limiteVersao}`,
    });
    expect(rows.inside).toBe(
      'Conteúdos: 5 · Itens: 10 · Notas: 0 · Imagens: 1 · Dias de estudo: 4'
    );
  });

  test('JSON: válido, com o aviso de que não há soma', async () => {
    const { report, rows } = await check(file('a.json', JSON.stringify(notebook)));
    expect(report).toMatchObject({ state: 'ok', title: T.valido, detail: T.validoJson });
    expect(rows.type).toBe('Caderno de Estudos (JSON)');
  });

  test.each(['pdf', 'epub'])('%s completo da 3.55.0: a cópia confere', async (extension) => {
    const { report } = await check(fixture(extension));
    expect(report).toMatchObject({
      state: 'ok',
      detail: T.integroCopia,
      action: CHECK_ACTIONS.OPEN,
    });
  });

  test('as notas gerais e as dos conteúdos contam juntas', () => {
    const [first, ...rest] = notebook.sessoes;
    const noted = {
      ...notebook,
      imagemCapa: undefined,
      notas: [{}, {}],
      sessoes: [{ ...first, notaConteudo: 'Oi' }, ...rest],
    };
    expect(notebookCounts(noted)).toMatchObject({ notas: 3, imagens: 0 });
  });
});

describe('o arquivo é só para ler', () => {
  test('EPUB: conta o que volta, e a capa volta igual', async () => {
    const { outcome, report, rows } = await check(epub());
    expect(report).toMatchObject({
      state: 'warning',
      title: T.soLerRefaz,
      detail: T.epub,
      action: CHECK_ACTIONS.REBUILD,
    });
    expect(rows.rebuild).toBe('Conteúdos: 5/5 · Itens: 10 · Notas: 0 · Dias de estudo: 4');
    expect(rows.images).toBe(T.capaIgual);
    expect(rows.losses).toBe(T.perdasTotal.replace('{n}', String(outcome.recovery.losses.length)));
    expect(rows.generated).toContain('2026');
    expect(outcome.recovery.caderno.imagemCapa).toBe(PNG_COVER);
  });

  test('PDF: a capa volta com o aviso; sem capa, "Não há"', async () => {
    const { outcome, report, rows } = await check(pdf({ ...notebook, imagemCapa: JPEG_COVER }));
    expect(report.detail).toBe(T.pdf);
    expect(rows.images).toBe(T.capaMudou);
    expect(outcome.recovery.caderno.imagemCapa).toBe(JPEG_COVER);
    const without = await check(pdf(fullNotebook()));
    expect(without.rows.images).toBe(T.semImagem);
  });

  test('capa ilegível no EPUB', async () => {
    const files = fflate.unzipSync(new Uint8Array(await epub().arrayBuffer()));
    delete files['OEBPS/capa.png'];
    const { rows, outcome } = await check(file('a.epub', fflate.zipSync(files)));
    expect(outcome.recovery.cover).toBe(COVER_RESULTS.LOST);
    expect(rows.images).toBe(T.capaPerdida);
  });

  test('a cópia quebrada diz que está quebrada e pode ser refeita', async () => {
    const files = fflate.unzipSync(readFileSync('tests/fixtures/caderno-completo-3.55.0.epub'));
    files['OEBPS/caderno.json'] = fflate.strToU8('{}');
    const { outcome, report } = await check(file('a.epub', fflate.zipSync(files)));
    expect(report).toMatchObject({ detail: T.quebrado, action: CHECK_ACTIONS.REBUILD });
    expect(outcome.recovery.caderno.copiaQuebradaEm).toBe('2026-12-05');
  });

  test('sem conteúdos que dê para ler: o motivo, sem oferecer refazer', async () => {
    const files = fflate.unzipSync(new Uint8Array(await epub().arrayBuffer()));
    for (const name of Object.keys(files)) if (/sessao-/.test(name)) delete files[name];
    const { report, rows } = await check(file('a.epub', fflate.zipSync(files)));
    expect(report).toMatchObject({
      state: 'warning',
      title: T.soLer,
      action: CHECK_ACTIONS.ANOTHER,
    });
    expect(Object.values(RECOVERY_MESSAGES)).toContain(report.detail);
    expect(rows.version).toBe(String(notebook.versaoConteudo));
  });
});

describe('os outros arquivos', () => {
  test('conteúdo avulso em .shn e em JSON: onde abrir', async () => {
    const shn = await check(file('a.shn', await contentToShn(pack, fflate)));
    expect(shn.report).toMatchObject({ title: T.integro, action: CHECK_ACTIONS.ANOTHER });
    expect(shn.rows).toMatchObject({ type: 'Conteúdo avulso (.shn)', todo: T.conteudoAjuda });
    const json = await check(file('a.json', JSON.stringify(pack)));
    expect(json.report).toMatchObject({ title: T.valido, detail: T.validoJson });
  });

  test('conteúdo em PDF, e um JSON com vários', async () => {
    const doc = new jsPDF();
    const { encodePackage } = await import('../js/contracts/package.js');
    doc.text('Casa', 10, 10);
    doc.setProperties({ keywords: encodePackage(pack) });
    const one = await check(file('a.pdf', doc.output('arraybuffer')));
    expect(one.report).toMatchObject({ title: T.valido, detail: T.validoPacote });
    const many = await check(file('a.json', JSON.stringify({ materiais: [pack, pack] })));
    expect(many.rows).toMatchObject({ title: 'Casa · Casa', todo: T.conteudosAjuda });
  });

  test('Marcador: onde continuar; estragado, a recusa dele', async () => {
    const progress = createProgress({ data: pack, sessao: {} });
    const { rows } = await check(file('a.json', serializeProgress(progress)));
    expect(rows).toMatchObject({ type: 'Marcador (JSON)', title: 'Casa', todo: T.marcadorAjuda });
    const bad = await check(file('a.json', '{"formato":"progresso"}'));
    expect(bad.outcome.kind).toBe(FILE_KINDS_CHECKED.REFUSED);
  });

  test('arquivo de fora: um PDF comum e uma extensão que o app não confere', async () => {
    const doc = new jsPDF();
    doc.text('Contrato de aluguel', 10, 10);
    const { report } = await check(file('contrato.pdf', doc.output('arraybuffer')));
    expect(report).toMatchObject({ title: T.fora, action: CHECK_ACTIONS.ANOTHER, rows: [] });
    expect((await check(file('nota.txt', 'Oi, tudo bem com você?'))).report.title).toBe(T.fora);
  });

  test('.shn alterado e JSON inválido: não abrem, com o motivo', async () => {
    const files = fflate.unzipSync(await notebookToShn(notebook, fflate));
    files['caderno.json'][20] ^= 1;
    const { mimetype, ...others } = files;
    const changed = fflate.zipSync({ mimetype: [mimetype, { level: 0 }], ...others });
    const { report, rows } = await check(file('a.shn', changed));
    expect(report).toMatchObject({
      state: 'error',
      title: T.recusado,
      detail: SHN_MESSAGES.alterado,
      action: CHECK_ACTIONS.ANOTHER,
    });
    expect(rows.todo).toBe(T.recusadoAjuda);
    expect((await check(file('a.json', 'lixo'))).report.state).toBe('error');
  });

  test('a biblioteca que não carregou não vira "o arquivo não abre"', async () => {
    const chosen = epub();
    loadZip.mockRejectedValue(new Error('sem conexão'));
    await expect(checkFile(chosen)).rejects.toThrow('sem conexão');
    loadZip.mockResolvedValueOnce(fflate);
    await expect(checkFile(chosen)).rejects.toThrow('sem conexão');
  });
});

test('os textos estão nos oito idiomas, com os mesmos marcadores', async () => {
  const languages = Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR');
  await prepareLanguages(languages);
  for (const language of languages) {
    const keys = new Set(catalogKeys(language));
    for (const text of Object.values(T)) {
      expect(keys.has(text), `${language}: ${text}`).toBe(true);
      expect(translate(text, language).includes('{n}')).toBe(text.includes('{n}'));
    }
  }
  const { report, rows } = await check(epub(), 'en-US');
  expect(report.title).toBe('Read-only, but it can be rebuilt');
  expect(rows.rebuild).toBe('Entries: 5/5 · Items: 10 · Notes: 0 · Study days: 4');
});
