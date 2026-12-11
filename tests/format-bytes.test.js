// @vitest-environment node
/**
 * Bytes congelados dos arquivos gerados (Prompt 16).
 *
 * Os instantâneos foram gravados antes da troca dos identificadores para o inglês: o JSON do
 * Caderno, a cópia embutida, o pacote dos materiais, o progresso, os arquivos de texto dos
 * EPUBs, o conteúdo dos PDFs e o TSV têm de sair idênticos. Mudar um instantâneo é mudar um
 * formato, o que exige uma versão nova do marcador (ver os docs/FORMATO-*.md).
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { describe, expect, test } from 'vitest';
import { codificarPacote, decodificarPacote, validarPacote } from '../js/pdf/format.js';
import { gerarDocumentoPdf } from '../js/pdf/exporter.js';
import { gerarDocumentoCaderno } from '../js/pdf/notebook.js';
import { montarArquivosEpub } from '../js/epub/exporter.js';
import { montarArquivosEpubCaderno } from '../js/epub/notebook.js';
import { jsonCompactoCaderno, serializarCaderno, validarCaderno } from '../js/study/notebook.js';
import { MODOS_CADERNO, prepararCopiaCaderno } from '../js/study/notebook-copy.js';
import { criarProgresso, lerProgresso, serializarProgresso } from '../js/study/progress.js';
import { gerarTsvAnki } from '../js/services/tsv.js';

const HOJE = new Date(Date.UTC(2026, 11, 5, 12));
const CADERNO = JSON.parse(
  readFileSync(new URL('./fixtures/recovery/notebook.json', import.meta.url), 'utf8')
);
const PACOTES = CADERNO.sessoes.map((sessao) => sessao.conteudo);

/** Texto dos arquivos de um EPUB, sem os binários (capa). */
function textosEpub(arquivos) {
  return Object.fromEntries(
    Object.entries(arquivos)
      .filter(([, conteudo]) => typeof conteudo === 'string')
      .sort(([a], [b]) => a.localeCompare(b))
  );
}

/** PDF sem o que muda a cada geração (data de criação e identificador do arquivo). */
function textoPdf(doc) {
  return doc
    .output()
    .replace(/\/CreationDate \([^)]*\)/g, '/CreationDate ()')
    .replace(/\/ModDate \([^)]*\)/g, '/ModDate ()')
    .replace(/\/ID \[[^\]]*\]/g, '/ID []');
}

describe('formatos: bytes idênticos aos de antes da troca dos identificadores', () => {
  test('JSON do Caderno, formatado e compacto', () => {
    expect(serializarCaderno(CADERNO)).toMatchSnapshot();
    expect(jsonCompactoCaderno(CADERNO)).toMatchSnapshot();
    expect(JSON.parse(jsonCompactoCaderno(CADERNO))).toEqual(validarCaderno(CADERNO));
  });

  test('cópia do Caderno: leve, completa no PDF e completa no EPUB', async () => {
    const leve = await prepararCopiaCaderno(CADERNO, { modo: MODOS_CADERNO.LEVE, hoje: HOJE });
    const pdf = await prepararCopiaCaderno(CADERNO, {
      modo: MODOS_CADERNO.COMPLETO,
      formato: 'pdf',
      hoje: HOJE,
      deflateSync: fflate.deflateSync,
    });
    const epub = await prepararCopiaCaderno(CADERNO, {
      modo: MODOS_CADERNO.COMPLETO,
      formato: 'epub',
      hoje: HOJE,
    });
    expect({ leve, pdf, epub }).toMatchSnapshot();
  });

  test('pacote de cada material, codificado e de volta', () => {
    for (const pacote of PACOTES) {
      const codificado = codificarPacote(validarPacote(pacote));
      expect(codificado).toMatchSnapshot();
      expect(decodificarPacote(codificado)).toEqual(validarPacote(pacote));
    }
  });

  test('progresso de cada material, gerado e lido de volta', () => {
    for (const pacote of PACOTES) {
      const progresso = criarProgresso({ dados: pacote, agora: HOJE });
      const json = serializarProgresso(progresso);
      expect(json).toMatchSnapshot();
      expect(serializarProgresso(lerProgresso(json))).toBe(json);
    }
  });

  test('arquivos de texto do EPUB de cada material e do Caderno', () => {
    for (const pacote of PACOTES) {
      expect(
        textosEpub(montarArquivosEpub(validarPacote(pacote), { hoje: HOJE }))
      ).toMatchSnapshot();
    }
    const { arquivos } = montarArquivosEpubCaderno(CADERNO, {
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
    });
    expect(textosEpub(arquivos)).toMatchSnapshot();
  });

  test('conteúdo do PDF de cada material e do Caderno', () => {
    for (const pacote of PACOTES) {
      const doc = gerarDocumentoPdf(validarPacote(pacote), { jsPDF, rasterizar: null, hoje: HOJE });
      expect(textoPdf(doc)).toMatchSnapshot();
    }
    const { doc } = gerarDocumentoCaderno(CADERNO, {
      jsPDF,
      rasterizar: null,
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
    });
    expect(textoPdf(doc)).toMatchSnapshot();
  });

  test('TSV do Anki', () => {
    const pacote = PACOTES.find((p) => p.itens?.length);
    expect(gerarTsvAnki(pacote)).toMatchSnapshot();
  });
});
