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
import { APP, IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { traduzir } from '../js/services/i18n.js';
import {
  FORMATO_CADERNO,
  MENSAGENS_CADERNO,
  criarNovoCaderno,
  incrementarSessao,
  serializarCaderno,
} from '../js/study/notebook.js';
import { MODOS_CADERNO, decodificarCaderno } from '../js/study/notebook-copy.js';
import { copiaCompletaEpub, copiaCompletaPdf } from './helpers/notebook-copy.js';
import {
  SITE_APP,
  bytesDaCapa,
  lerImagemCapa,
  montarConteudoCaderno,
  nomeBaseCaderno,
} from '../js/study/notebook-content.js';
import {
  AVISOS_CADERNO_PDF,
  exportarCadernoPdf,
  gerarDocumentoCaderno,
} from '../js/pdf/notebook.js';
import { extrairTextoPdf, interpretarJSON, interpretarPdf } from '../js/pdf/importer.js';
import { ARQUIVO_COPIA_CADERNO, montarArquivosEpubCaderno } from '../js/epub/notebook.js';
import { CABECALHO_LICAO_1, PALAVRA_ANTIGA } from './helpers/lesson.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const HOJE = new Date(2026, 11, 5);
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
// Base64 válido, declarado como PNG, mas sem a assinatura de PNG.
const CAPA_CORROMPIDA = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

const meta = { titulo: 'Inglês básico — viagem', idioma: 'en-US', criador: 'Ana' };
const palavras = {
  conteudo: {
    tipo: TIPOS.PALAVRAS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station', 'café'],
    significados: ['bilhete', 'estação', 'café'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }, null],
  },
};
const frases = {
  titulo: 'No hotel',
  conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Good morning.', 'Where is my room?'] },
};
const textoLongo = (n) =>
  Array.from(
    { length: n },
    (_, i) => `Paragraph ${i + 1}. The train left early and everyone was surprised by the noise.`
  ).join('\n');
const texto = (n = 120) => ({
  conteudo: { tipo: TIPOS.TEXTO, idioma: 'en-US', titulo: 'Notícia', texto: textoLongo(n) },
});

function cadernoCom(...sessoes) {
  let caderno = criarNovoCaderno(meta, sessoes[0], { hoje: new Date(2026, 11, 3) });
  for (const sessao of sessoes.slice(1)) {
    caderno = incrementarSessao(caderno, sessao, { hoje: new Date(2026, 11, 4) });
  }
  return caderno;
}

function gerar(caderno, opcoes = {}) {
  const resultado = gerarDocumentoCaderno(caderno, {
    jsPDF,
    rasterizar: null,
    hoje: HOJE,
    ...opcoes,
  });
  const bytes = Uint8Array.from(new Uint8Array(resultado.doc.output('arraybuffer')));
  return { ...resultado, bytes };
}

const comFflate = { carregarZip: async () => fflate };

async function abrirPdf(bytes) {
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

async function textoDaPagina(pdf, numero) {
  const pagina = await pdf.getPage(numero);
  const { items } = await pagina.getTextContent();
  return items.map((item) => item.str).join(' ');
}

describe('montagem do conteúdo', () => {
  test('capa, sessões numeradas e cabeçalho de revisão', () => {
    const conteudo = montarConteudoCaderno(cadernoCom(palavras, frases), {
      idiomaInterface: 'en-US',
    });
    expect(conteudo).toMatchObject({
      titulo: meta.titulo,
      criador: 'Ana',
      site: SITE_APP,
      versaoConteudo: 2,
      capa: null,
    });
    expect(conteudo.sessoes.map((s) => [s.numero, s.modo, s.intervaloDias, s.totalEtapas])).toEqual(
      [
        [1, TIPOS.PALAVRAS, 1, 6],
        [2, TIPOS.FRASES, 1, 6],
      ]
    );
    expect(conteudo.sessoes[0].pacote.idiomaInterface).toBe('en-US');
  });

  test('o link do app é o homepage do package.json', () => {
    const pacote = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    expect(SITE_APP).toBe(pacote.homepage);
  });

  test('nome-base dos arquivos', () => {
    expect(nomeBaseCaderno({ titulo: 'Inglês básico!' }, new Date(2026, 11, 3, 18, 56))).toBe(
      'caderno_ingles-basico_2026-12-03_18h56'
    );
  });

  test('imagem de capa: tipo e assinatura conferidos', () => {
    expect(bytesDaCapa(lerImagemCapa(PIXEL))).toBeInstanceOf(Uint8Array);
    expect(bytesDaCapa(lerImagemCapa(CAPA_CORROMPIDA))).toBeNull();
    expect(bytesDaCapa({ mime: 'image/png', base64: '%%%' })).toBeNull();
    expect(bytesDaCapa(null)).toBeNull();
    expect(lerImagemCapa('https://exemplo.com/a.png')).toBeNull();
    expect(lerImagemCapa('data:image/jpeg;base64,AAAA').formato).toBe('JPEG');
    const jpeg = btoa(String.fromCharCode(0xff, 0xd8, 0xff, ...Array(10).fill(0)));
    expect(bytesDaCapa(lerImagemCapa(`data:image/jpeg;base64,${jpeg}`))).not.toBeNull();
    const webp = btoa('RIFF\0\0\0\0WEBPVP8 ');
    expect(bytesDaCapa(lerImagemCapa(`data:image/webp;base64,${webp}`))).not.toBeNull();
  });
});

describe('limite do arquivo', () => {
  test('Caderno acima de 20 MB não é copiado nem serializado', async () => {
    const caderno = cadernoCom(texto(1));
    const sessao = caderno.sessoes[0];
    sessao.conteudo.texto = 'x'.repeat(80000);
    caderno.sessoes = Array.from({ length: 300 }, (_, k) => ({ ...sessao, id: `s${k}` }));
    await expect(copiaCompletaPdf(caderno)).rejects.toThrow(MENSAGENS_CADERNO.grande);
    expect(() => serializarCaderno(caderno)).toThrow(MENSAGENS_CADERNO.grande);
  });
});

describe('rótulos do Caderno nos oito idiomas', () => {
  test('nenhum rótulo fica em português', () => {
    const chaves = ['Caderno de Estudos', 'Criado por', 'Versão do conteúdo', 'Lições', 'Capa'];
    for (const idioma of Object.keys(IDIOMAS_INTERFACE).filter((i) => i !== 'pt-BR')) {
      for (const chave of chaves)
        expect(traduzir(chave, idioma), `${idioma}: ${chave}`).not.toBe(chave);
    }
    expect(traduzir(MENSAGENS_CADERNO.versao, 'en-US')).toBe(
      'This notebook was saved by another version of the app and cannot be opened.'
    );
  });
});

describe('"Lição" no lugar de "Sessão" nos arquivos do Caderno', () => {
  // Gera o PDF guardando todo texto desenhado: o que cabe em Latin-1 passa por doc.text e o
  // resto pelo rasterizador. A primeira lição tem item fraco, para a legenda de revisão aparecer.
  function textoDesenhado(caderno, idiomaInterface) {
    const textos = [];
    function JsPDFComRegistro(opcoes) {
      const doc = new jsPDF(opcoes);
      const original = doc.text.bind(doc);
      doc.text = (texto, ...resto) => {
        textos.push([texto].flat().join(' '));
        return original(texto, ...resto);
      };
      return doc;
    }
    const rasterizar = (texto) => {
      textos.push(texto);
      return { imagem: PIXEL, larguraMm: 20, alturaMm: 5 };
    };
    gerarDocumentoCaderno(caderno, {
      jsPDF: JsPDFComRegistro,
      rasterizar,
      hoje: HOJE,
      idiomaInterface,
    });
    // As linhas quebradas pelo PDF terminam em espaço; juntar com espaço refaz as frases.
    return textos.join(' ');
  }

  const caderno = cadernoCom(palavras, frases);

  test.each(Object.keys(IDIOMAS_INTERFACE))('%s: PDF e EPUB sem a palavra antiga', (idioma) => {
    const pdf = textoDesenhado(caderno, idioma);
    expect(pdf).toContain(CABECALHO_LICAO_1[idioma]);
    expect(pdf).toContain(`${traduzir('Lições', idioma)}: 2`);
    expect(pdf).toContain(
      traduzir('itens destacados precisam de atenção na próxima revisão.', idioma)
    );
    expect(pdf).not.toMatch(PALAVRA_ANTIGA[idioma]);

    const { arquivos } = montarArquivosEpubCaderno(caderno, {
      hoje: HOJE,
      idiomaInterface: idioma,
    });
    const visivel = Object.entries(arquivos)
      .filter(([nome]) => nome.endsWith('.xhtml'))
      // Só o texto: nomes de arquivo (sessao-N.xhtml) e classes CSS são internos.
      .map(([, conteudo]) => conteudo.replace(/<[^>]*>/g, ' '))
      .join('\n');
    expect(visivel).toContain(CABECALHO_LICAO_1[idioma]);
    expect(visivel).toContain(`${traduzir('Lições', idioma)}: 2`);
    expect(visivel).toContain(
      traduzir('itens destacados precisam de atenção na próxima revisão.', idioma)
    );
    expect(visivel).not.toMatch(PALAVRA_ANTIGA[idioma]);
  });

  test('mensagens de validação do Caderno usam "lição" nos oito idiomas', () => {
    for (const idioma of Object.keys(IDIOMAS_INTERFACE)) {
      for (const mensagem of Object.values(MENSAGENS_CADERNO)) {
        expect(traduzir(mensagem, idioma), `${idioma}: ${mensagem}`).not.toMatch(
          PALAVRA_ANTIGA[idioma]
        );
      }
    }
    expect(MENSAGENS_CADERNO.semSessoes).toBe('O Caderno precisa ter pelo menos uma lição.');
  });
});

describe('PDF do Caderno', () => {
  test('uma sessão: capa, painel, calendário, sumário e sessão, com o mapa de páginas', async () => {
    const { bytes, paginas, avisos } = gerar(cadernoCom(palavras));
    expect(avisos).toEqual([]);
    expect(paginas).toEqual([expect.objectContaining({ numero: 1, inicio: 5, fim: 5 })]);
    const pdf = await abrirPdf(bytes);
    expect(pdf.numPages).toBe(5);
    const capa = await textoDaPagina(pdf, 1);
    for (const trecho of [
      'CADERNO DE ESTUDOS',
      'Inglês básico - viagem',
      'Ana',
      'Versão do conteúdo: 1',
      SITE_APP,
    ]) {
      expect(capa).toContain(trecho);
    }
    expect(await textoDaPagina(pdf, 2)).toContain('Painel de estudo');
    expect(await textoDaPagina(pdf, 3)).toContain('CALENDÁRIO DE ESTUDO');
    expect(await textoDaPagina(pdf, 4)).toContain('Sumário');
    const sessao = await textoDaPagina(pdf, 5);
    for (const trecho of [
      'LIÇÃO 1',
      'Viagem',
      'CRIADO EM',
      'REVISAR EM',
      'ETAPA',
      '1/6',
      'station',
      'café',
    ]) {
      expect(sessao).toContain(trecho);
    }
  });

  test('várias sessões com conteúdo longo: cada uma começa em página nova e a numeração fecha', async () => {
    const { bytes, paginas } = gerar(cadernoCom(palavras, texto(150), frases));
    expect(paginas.map((p) => p.numero)).toEqual([1, 2, 3]);
    expect(paginas[1].fim).toBeGreaterThan(paginas[1].inicio);
    expect(paginas[2].inicio).toBe(paginas[1].fim + 1);
    const pdf = await abrirPdf(bytes);
    const total = pdf.numPages;
    expect(total).toBe(paginas[2].fim);
    for (const numero of [1, paginas[1].inicio, total]) {
      expect(await textoDaPagina(pdf, numero)).toContain(`Página ${numero} de ${total}`);
    }
    expect(await textoDaPagina(pdf, paginas[2].inicio)).toContain('No hotel');
  });

  test('os links do sumário levam à página inicial de cada sessão', async () => {
    const { bytes, paginas } = gerar(cadernoCom(palavras, texto(150), frases));
    const pdf = await abrirPdf(bytes);
    const anotacoes = await (await pdf.getPage(4)).getAnnotations();
    const destinos = [];
    for (const anotacao of anotacoes.filter((a) => a.subtype === 'Link' && a.dest)) {
      const destino =
        typeof anotacao.dest === 'string' ? await pdf.getDestination(anotacao.dest) : anotacao.dest;
      destinos.push((await pdf.getPageIndex(destino[0])) + 1);
    }
    expect(destinos).toEqual(paginas.map((p) => p.inicio));
    const capa = await (await pdf.getPage(1)).getAnnotations();
    expect(capa.some((a) => a.url === SITE_APP)).toBe(true);
  });

  test('sumário com muitas sessões ocupa mais de uma página', () => {
    const sessoes = Array.from({ length: 40 }, (_, i) => ({
      ...frases,
      titulo: `Sessão ${i + 1}`,
    }));
    const { paginas, doc } = gerar(cadernoCom(...sessoes));
    expect(paginas[0].inicio).toBeGreaterThan(5);
    expect(doc.getNumberOfPages()).toBe(paginas.at(-1).fim);
  });

  test('caracteres não latinos usam o rasterizador; sem ele, o texto não quebra o PDF', async () => {
    const russo = {
      titulo: 'Урок',
      conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'ru-RU', itens: ['привет', 'спасибо'] },
    };
    const caderno = criarNovoCaderno({ titulo: 'Русский', idioma: 'ru-RU' }, russo);
    const rasterizar = vi.fn(() => ({ imagem: PIXEL, larguraMm: 20, alturaMm: 5 }));
    gerar(caderno, { rasterizar });
    const textos = rasterizar.mock.calls.map(([t]) => t);
    expect(textos).toEqual(expect.arrayContaining(['Русский', 'привет']));
    const { bytes } = gerar(caderno, { copia: await copiaCompletaPdf(caderno, HOJE) });
    const { info } = await (await abrirPdf(bytes)).getMetadata();
    const aberto = await decodificarCaderno(info.Keywords, { inflateSync: fflate.inflateSync });
    expect(aberto.caderno).toEqual(caderno);
  });

  test('rótulos no idioma escolhido', async () => {
    const { bytes } = gerar(cadernoCom(palavras), { idiomaInterface: 'en-US' });
    const pdf = await abrirPdf(bytes);
    expect(await textoDaPagina(pdf, 2)).toContain('Study panel');
    expect(await textoDaPagina(pdf, 3)).toContain('STUDY CALENDAR');
    expect(await textoDaPagina(pdf, 4)).toContain('Contents');
  });

  test('imagem de capa válida é usada; corrompida gera aviso e capa padrão', async () => {
    const valida = gerar(criarNovoCaderno({ ...meta, imagemCapa: PIXEL }, palavras));
    expect(valida.avisos).toEqual([]);
    const corrompida = gerar(criarNovoCaderno({ ...meta, imagemCapa: CAPA_CORROMPIDA }, palavras));
    expect(corrompida.avisos).toEqual([AVISOS_CADERNO_PDF.capa]);
    const pdf = await abrirPdf(corrompida.bytes);
    expect(await textoDaPagina(pdf, 1)).toContain('Inglês básico - viagem');
  });

  test('imagem sem dimensões gera aviso; intervalo de mais de um dia no plural', async () => {
    // O jsPDF copia os métodos para cada documento: a troca é feita na instância.
    function SemDimensoes(...args) {
      const doc = new jsPDF(...args);
      doc.getImageProperties = () => ({ width: 0, height: 0 });
      return doc;
    }
    const caderno = criarNovoCaderno({ ...meta, imagemCapa: PIXEL }, palavras);
    caderno.sessoes[0].etapaRevisao = 1;
    const { avisos, bytes, paginas } = gerar(caderno, { jsPDF: SemDimensoes });
    expect(avisos).toEqual([AVISOS_CADERNO_PDF.capa]);
    const pdf = await abrirPdf(bytes);
    expect(await textoDaPagina(pdf, paginas[0].inicio)).toMatch(/3\s*dias/);
  });

  test('ida e volta: JSON → PDF completo → reabrir com o Caderno idêntico', async () => {
    const caderno = cadernoCom(palavras, texto(30), frases);
    const { bytes } = gerar(caderno, { copia: await copiaCompletaPdf(caderno, HOJE) });
    const aberto = await interpretarPdf(bytes, 'caderno.pdf', pdfjsLib, comFflate);
    expect(aberto).toEqual({
      formato: FORMATO_CADERNO,
      id: caderno.id,
      caderno,
      nomeArquivo: 'caderno.pdf',
      arquivo: MODOS_CADERNO.COMPLETO,
      identificacao: { id: caderno.id, versaoConteudo: 3, data: '2026-12-05' },
    });
  });

  test('equivalência: o mesmo Caderno em PDF e em EPUB reabre com o mesmo JSON', async () => {
    const caderno = cadernoCom(palavras, texto(30), frases);
    const copia = await copiaCompletaPdf(caderno, HOJE);
    const doPdf = await interpretarPdf(
      gerar(caderno, { copia }).bytes,
      'c.pdf',
      pdfjsLib,
      comFflate
    );
    const copiaEpub = await copiaCompletaEpub(caderno, HOJE);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, copia: copiaEpub });
    const doEpub = await decodificarCaderno(arquivos['OEBPS/content.opf'], {
      json: arquivos[ARQUIVO_COPIA_CADERNO],
    });
    expect(doPdf.caderno).toEqual(doEpub.caderno);
    expect(doPdf.caderno).toEqual(caderno);
  });

  test('PDF com Caderno de outra versão é recusado', async () => {
    const { doc } = gerar(cadernoCom(palavras));
    doc.setProperties({ keywords: `${APP.id}:caderno:v2:e30=` });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    await expect(interpretarPdf(bytes, 'velho.pdf', pdfjsLib)).rejects.toThrow(
      MENSAGENS_CADERNO.versao
    );
  });

  test('o texto do PDF continua selecionável', async () => {
    const pdf = await abrirPdf(gerar(cadernoCom(frases)).bytes);
    expect(await extrairTextoPdf(pdf)).toContain('Where is my room?');
  });

  test('exportar baixa o PDF com o nome-base do Caderno', async () => {
    const baixar = vi.fn();
    const resultado = await exportarCadernoPdf(cadernoCom(palavras), {
      hoje: new Date(2026, 11, 3, 18, 56),
      carregarJsPDF: async () => jsPDF,
      baixar,
    });
    expect(resultado.nome).toBe('caderno_ingles-basico-viagem_2026-12-03_18h56.pdf');
    expect(baixar).toHaveBeenCalledWith(expect.any(Blob), resultado.nome);
    expect(baixar.mock.calls[0][0].type).toBe('application/pdf');
  });
});

describe('JSON do Caderno na tela Revisar', () => {
  test('é reconhecido e separado dos materiais', () => {
    const caderno = cadernoCom(palavras);
    expect(interpretarJSON(JSON.stringify(caderno), 'c.json')).toEqual([
      {
        formato: FORMATO_CADERNO,
        id: caderno.id,
        caderno,
        nomeArquivo: 'c.json',
        arquivo: 'json',
        identificacao: null,
      },
    ]);
  });

  test('JSON de Caderno inválido ou de outra versão é recusado', () => {
    const caderno = cadernoCom(palavras);
    expect(() => interpretarJSON(JSON.stringify({ ...caderno, versao: 2 }), 'c.json')).toThrow(
      MENSAGENS_CADERNO.versao
    );
    expect(() => interpretarJSON(JSON.stringify({ ...caderno, sessoes: [] }), 'c.json')).toThrow(
      MENSAGENS_CADERNO.semSessoes
    );
  });
});
