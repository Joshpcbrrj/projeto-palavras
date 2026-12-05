// @vitest-environment node
/**
 * Painel de estudo do Caderno (P9b): a área de metadados antes do sumário, montada uma vez
 * em `montarPainel` e desenhada no PDF e no EPUB com as mesmas informações na mesma ordem.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { formatarDataExtenso } from '../js/core/utils.js';
import { gerarEpubCaderno, montarArquivosEpubCaderno } from '../js/epub/caderno.js';
import { interpretarEpub } from '../js/epub/importer.js';
import { gerarDocumentoCaderno } from '../js/pdf/caderno.js';
import { interpretarPdf } from '../js/pdf/importer.js';
import {
  criarNovoCaderno,
  incrementarSessao,
  registrarDiaEstudo,
  validarCaderno,
} from '../js/study/caderno.js';
import { montarConteudoCaderno, montarPainel } from '../js/study/caderno-conteudo.js';
import { EVENTOS_ESTUDO, STATUS_CADERNO } from '../js/study/caderno-estudo.js';
import { PALAVRA_ANTIGA } from './helpers/licao.js';
import { copiaCompletaEpub, copiaCompletaPdf } from './helpers/caderno-copia.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const dia = (d) => new Date(2026, 11, d, 12, 0);
const palavras = {
  conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', titulo: 'Viagem', itens: ['ticket'] },
};
const frases = {
  titulo: 'No hotel',
  conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Good morning.'] },
};

/** Estudo em 1, 2 e 3 de dezembro; lições com revisão em 2 e 3 de dezembro. */
function cadernoBase({ ultimaRevisao = null, criador = 'Ana' } = {}) {
  let caderno = criarNovoCaderno({ titulo: 'Inglês', idioma: 'en-US', criador }, palavras, {
    hoje: dia(1),
  });
  caderno = incrementarSessao(caderno, frases, { hoje: dia(2) });
  caderno = registrarDiaEstudo(caderno, { hoje: dia(3) });
  return validarCaderno({ ...caderno, ultimaRevisao });
}

const painel = (caderno, opcoes = {}) =>
  montarPainel(caderno, { hoje: dia(3), idiomaInterface: 'pt-BR', ...opcoes });
const linhas = (secao) => secao.linhas.map(([nome, valor]) => `${nome}: ${valor}`);

/**
 * Todos os textos do painel, na ordem em que aparecem nos arquivos, sem o calendário (que
 * no PDF fica numa página própria e tem testes em `caderno-calendario.test.js`).
 */
const textosDoPainel = (p) => [
  p.titulo,
  p.situacaoEm,
  p.nota,
  ...p.secoes
    .filter((s) => !s.calendario)
    .flatMap((s) => [
      s.titulo.toLocaleUpperCase(),
      ...linhas(s),
      ...s.avisos,
      ...s.notas,
      ...(s.identificacao ? [s.identificacao] : []),
    ]),
];

function esperarEmOrdem(texto, trechos) {
  let posicao = -1;
  for (const trecho of trechos) {
    const achado = texto.indexOf(trecho, posicao + 1);
    expect(achado, trecho).toBeGreaterThan(posicao);
    posicao = achado;
  }
}

async function textoDaPaginaPdf(bytes, numero) {
  const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false })
    .promise;
  const { items } = await (await pdf.getPage(numero)).getTextContent();
  return items.map((item) => item.str).join(' ');
}

function gerarPdf(caderno, opcoes = {}) {
  const { doc } = gerarDocumentoCaderno(caderno, {
    jsPDF,
    rasterizar: null,
    hoje: dia(3),
    ...opcoes,
  });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

const xhtmlParaTexto = (xhtml) => xhtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('montarPainel', () => {
  test('cinco seções na ordem: Caderno, estudo, revisões, arquivos e calendário', () => {
    const p = painel(cadernoBase({ ultimaRevisao: '2026-12-03' }));
    expect(p.titulo).toBe('Painel de estudo');
    expect(p.situacaoEm).toBe('Situação em quinta-feira, 3 de dezembro de 2026');
    expect(p.nota).toBe('O arquivo não se atualiza sozinho: as informações valem para essa data.');
    expect(p.secoes.map((s) => s.id)).toEqual([
      'caderno',
      'estudo',
      'revisoes',
      'arquivos',
      'calendario',
    ]);
    expect(p.secoes[3].titulo).toBe('Arquivos do Caderno');
    expect(p.secoes[4].titulo).toBe('Calendário de estudo');
    const [caderno, estudo, revisoes] = p.secoes;
    expect(linhas(caderno)).toEqual([
      'Criado em: terça-feira, 1 de dezembro de 2026',
      'Atualizado em: quarta-feira, 2 de dezembro de 2026',
      'Versão do conteúdo: 2',
      'Criado por: Ana',
      'Idioma: Inglês (EUA)',
      'Lições: 2',
    ]);
    expect(linhas(estudo)).toEqual([
      'Última revisão no app: quinta-feira, 3 de dezembro de 2026',
      'Sequência atual: 3 dias',
      'Recorde: 3 dias',
      'Total de dias de estudo: 3',
    ]);
    expect(estudo.notas).toEqual(['Aberturas do arquivo fora do app não são registradas.']);
    expect(linhas(revisoes)).toEqual([
      `Status do caderno: ${STATUS_CADERNO.estudouComAtrasadas}`,
      'Atrasadas: 1 lição',
      'Para hoje: 1 lição',
      'Próxima revisão: Nenhuma revisão futura',
    ]);
    expect(revisoes.avisos).toEqual([]);
  });

  test('estudo interrompido, sem revisão no app e sem criador', () => {
    const p = painel(cadernoBase({ criador: null }), { hoje: dia(8) });
    const [caderno, estudo, revisoes] = p.secoes;
    expect(linhas(caderno).some((l) => l.startsWith('Criado por'))).toBe(false);
    expect(linhas(estudo)).toEqual([
      'Última revisão no app: Nenhuma revisão concluída no app',
      'Sequência atual: 0 dias',
      'Recorde: 3 dias',
      'Total de dias de estudo: 3',
      'Estudo interrompido em: quinta-feira, 3 de dezembro de 2026',
    ]);
    expect(linhas(revisoes)[0]).toBe(`Status do caderno: ${STATUS_CADERNO.semEstudoComAtrasadas}`);
    expect(linhas(revisoes)[1]).toBe('Atrasadas: 2 lições');
  });

  test('próxima revisão futura e sequência de 1 dia', () => {
    const caderno = criarNovoCaderno({ titulo: 'X', idioma: 'en-US' }, palavras, { hoje: dia(1) });
    const p = painel(caderno, { hoje: dia(1) });
    expect(linhas(p.secoes[1])[1]).toBe('Sequência atual: 1 dia');
    expect(linhas(p.secoes[2])).toEqual([
      `Status do caderno: ${STATUS_CADERNO.estudouSemPendentes}`,
      'Atrasadas: 0 lições',
      'Para hoje: 0 lições',
      'Próxima revisão: quarta-feira, 2 de dezembro de 2026',
    ]);
  });

  test('o aviso de pendentes aparece só com o evento de lição nova ou editada', () => {
    const caderno = cadernoBase();
    expect(painel(caderno, { evento: EVENTOS_ESTUDO.licaoNova }).secoes[2].avisos).toEqual([
      'Lição nova adicionada, mas falta revisar 2 lições',
    ]);
    expect(painel(caderno, { evento: EVENTOS_ESTUDO.licaoEditada }).secoes[2].avisos).toEqual([
      'Lição editada, mas falta revisar 2 lições',
    ]);
    const semPendentes = criarNovoCaderno({ titulo: 'X', idioma: 'en-US' }, palavras, {
      hoje: dia(3),
    });
    expect(painel(semPendentes, { evento: EVENTOS_ESTUDO.licaoNova }).secoes[2].avisos).toEqual([]);
  });

  test.each(Object.keys(IDIOMAS_INTERFACE))('textos e datas em %s', (idioma) => {
    const p = painel(cadernoBase({ ultimaRevisao: '2026-12-03' }), {
      idiomaInterface: idioma,
      evento: EVENTOS_ESTUDO.licaoEditada,
    });
    expect(p.situacaoEm).toContain(formatarDataExtenso(dia(3), idioma));
    expect(p.situacaoEm).not.toContain('{data}');
    const textos = textosDoPainel(p).join('\n');
    expect(textos).not.toMatch(PALAVRA_ANTIGA[idioma]);
    if (idioma !== 'pt-BR') {
      for (const pt of [
        'Painel de estudo',
        'Situação em',
        'Sobre o Caderno',
        'Sequência atual',
        'Total de dias de estudo',
        'Aberturas do arquivo',
        'Status do caderno',
        'Dia de estudo adicionado',
        'Lição editada',
        'lições',
      ]) {
        expect(textos, `${idioma}: ${pt}`).not.toContain(pt);
      }
    }
  });

  test('montarConteudoCaderno leva o painel com a data de geração', () => {
    const conteudo = montarConteudoCaderno(cadernoBase(), { hoje: dia(8) });
    expect(conteudo.painel.situacaoEm).toContain('8 de dezembro de 2026');
  });
});

describe('painel no PDF e no EPUB', () => {
  const caderno = cadernoBase({ ultimaRevisao: '2026-12-03' });
  const opcoes = { evento: EVENTOS_ESTUDO.licaoNova };
  const esperado = textosDoPainel(painel(caderno, opcoes));

  test('PDF: página do painel logo depois da capa e antes do sumário, na ordem montada', async () => {
    const bytes = gerarPdf(caderno, opcoes);
    const pagina = await textoDaPaginaPdf(bytes, 2);
    esperarEmOrdem(pagina, esperado);
    expect(pagina).not.toContain('Sumário');
    expect(await textoDaPaginaPdf(bytes, 3)).toContain('CALENDÁRIO DE ESTUDO');
    expect(await textoDaPaginaPdf(bytes, 4)).toContain('Sumário');
  });

  test('EPUB: capítulo do painel com as mesmas informações na mesma ordem', () => {
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: dia(3), ...opcoes });
    esperarEmOrdem(xhtmlParaTexto(arquivos['OEBPS/painel.xhtml']), esperado);
    const nav = arquivos['OEBPS/nav.xhtml'];
    esperarEmOrdem(nav, ['href="capa.xhtml"', 'href="painel.xhtml"', 'href="sessao-1.xhtml"']);
    expect(nav).toContain('<a href="painel.xhtml">Painel de estudo</a>');
    const opf = arquivos['OEBPS/content.opf'];
    esperarEmOrdem(opf, ['idref="capa"', 'idref="painel"', 'idref="nav"', 'idref="sessao1"']);
  });

  test('PDF e EPUB em inglês mostram as mesmas linhas', async () => {
    const ingles = { idiomaInterface: 'en-US', ...opcoes };
    const linhasIngles = textosDoPainel(painel(caderno, ingles));
    expect(linhasIngles[0]).toBe('Study panel');
    esperarEmOrdem(await textoDaPaginaPdf(gerarPdf(caderno, ingles), 2), linhasIngles);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: dia(3), ...ingles });
    esperarEmOrdem(
      xhtmlParaTexto(arquivos['OEBPS/painel.xhtml']).replaceAll('&#39;', "'"),
      linhasIngles
    );
  });

  test('PDF em japonês desenha o painel pelo rasterizador', () => {
    const rasterizar = vi.fn(() => ({
      imagem:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      larguraMm: 20,
      alturaMm: 5,
    }));
    gerarDocumentoCaderno(caderno, { jsPDF, rasterizar, hoje: dia(3), idiomaInterface: 'ja-JP' });
    expect(rasterizar.mock.calls.map(([texto]) => texto)).toContain('学習パネル');
  });

  test('ida e volta: JSON → PDF e EPUB → reabrir com o Caderno idêntico', async () => {
    const copiaPdf = await copiaCompletaPdf(caderno, dia(3));
    const pdf = await interpretarPdf(
      gerarPdf(caderno, { ...opcoes, copia: copiaPdf }),
      'c.pdf',
      pdfjsLib,
      { carregarZip: async () => fflate }
    );
    expect(pdf.caderno).toEqual(caderno);
    const { bytes } = gerarEpubCaderno(caderno, {
      zipSync: fflate.zipSync,
      hoje: dia(3),
      copia: await copiaCompletaEpub(caderno, dia(3)),
      ...opcoes,
    });
    // O importador de EPUB lê o OPF com o DOMParser, que o ambiente node não tem.
    globalThis.DOMParser ??= new JSDOM().window.DOMParser;
    const epub = await interpretarEpub(bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(epub.caderno).toEqual(caderno);
    expect(epub.caderno.diasEstudo).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(epub.caderno.ultimaRevisao).toBe('2026-12-03');
  });
});
