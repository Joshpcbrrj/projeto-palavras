/**
 * PDF do Caderno de Estudos (fase P4a), gerado a partir do JSON.
 *
 * Estrutura: capa, painel de estudo (P9b), calendário de estudo (P9c, página própria),
 * sumário com datas, marcas e links internos e uma sessão por página nova, com o
 * cabeçalho de revisão e o mesmo desenho de material dos PDFs avulsos. A numeração das
 * páginas é aplicada depois da geração completa. O marcador do Caderno vai nas
 * propriedades do documento (Keywords): no Caderno leve, só a identificação; no completo,
 * a cópia do JSON compactada e com soma de verificação (P10, `js/study/notebook-copy.js`).
 * A montagem dos dados fica em `js/study/notebook-content.js`, compartilhada com o EPUB.
 */

import { APP, BASE_LANGUAGES, TYPES, typeName } from '../config.js';
import { NOTEBOOK_MODES, lightCopy, prepareNotebookCopy } from '../study/notebook-copy.js';
import { getFflate } from '../epub/libs.js';
import { coverBytes, buildNotebookContent, notebookBaseName } from '../study/notebook-content.js';
import {
  A4,
  COLOR,
  Writer,
  CONTENT_WIDTH,
  MARGIN,
  pdfDate,
  drawMaterial,
  drawFooters,
  drawTranslationIfAny,
  toLatin1,
  label,
} from './exporter.js';
import { downloadFile } from '../core/dom.js';
import { getJsPdf } from './libs.js';
import { createRasterizer } from './raster.js';

const ALTURA_IMAGEM_CAPA = 110;
const LARGURA_NUMERO = 16;

/** Avisos devolvidos pela geração; nenhum deles impede o PDF. */
export const PDF_NOTEBOOK_NOTICES = Object.freeze({
  capa: 'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.',
});

const nomeModo = (modo, ref) =>
  label(typeName(modo, { plural: modo !== TYPES.TEXTO, maiuscula: true }), ref);
// O Caderno validado guarda só o idioma-base (Decisão 22).
const nomeIdioma = (base, ref) => label(BASE_LANGUAGES[base].nome, ref);

function desenharImagemCapa(esc, capa) {
  const { doc } = esc;
  if (!coverBytes(capa)) throw new Error('Imagem com conteúdo inválido.');
  const { width, height } = doc.getImageProperties(capa.dataUrl);
  if (!(width > 0 && height > 0)) throw new Error('Imagem sem dimensões.');
  const escala = Math.min(CONTENT_WIDTH / width, ALTURA_IMAGEM_CAPA / height);
  const largura = width * escala;
  const altura = height * escala;
  doc.addImage(
    capa.dataUrl,
    capa.formato,
    MARGIN + (CONTENT_WIDTH - largura) / 2,
    esc.y,
    largura,
    altura
  );
  esc.y += altura + 8;
}

/** Capa sem imagem: faixa colorida com o título. */
function desenharCapaPadrao(esc, conteudo) {
  const { doc } = esc;
  doc.setFillColor(...COLOR.primariaClara);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, ALTURA_IMAGEM_CAPA, 4, 4, 'F');
  const titulo = esc.bloco(conteudo.titulo, {
    tamanho: 26,
    negrito: true,
    cor: COLOR.primaria,
    largura: CONTENT_WIDTH - 24,
  });
  const alturaTitulo = Math.min(titulo.altura, ALTURA_IMAGEM_CAPA - 16);
  titulo.desenhar(MARGIN + 12, esc.y + (ALTURA_IMAGEM_CAPA - alturaTitulo) / 2);
  esc.y += ALTURA_IMAGEM_CAPA + 8;
}

function desenharCapa(esc, conteudo, ref, avisos) {
  const { doc } = esc;
  doc.setFillColor(...COLOR.primaria);
  doc.rect(0, 0, A4.largura, 8, 'F');
  esc.y = MARGIN + 4;
  const etiqueta = esc.bloco(label('Caderno de Estudos', ref).toLocaleUpperCase(), {
    tamanho: 10,
    negrito: true,
    cor: COLOR.primaria,
  });
  etiqueta.desenhar(MARGIN, esc.y);
  esc.y += etiqueta.altura + 4;

  let usouImagem = false;
  if (conteudo.capa) {
    try {
      desenharImagemCapa(esc, conteudo.capa);
      usouImagem = true;
    } catch {
      avisos.push(PDF_NOTEBOOK_NOTICES.capa);
    }
  }
  if (!usouImagem) desenharCapaPadrao(esc, conteudo);

  if (usouImagem) {
    const titulo = esc.bloco(conteudo.titulo, { tamanho: 24, negrito: true });
    titulo.desenhar(MARGIN, esc.y);
    esc.y += titulo.altura + 6;
  }

  const linhas = [
    conteudo.criador ? [label('Criado por', ref), conteudo.criador] : null,
    [label('Idioma', ref), nomeIdioma(conteudo.idioma, ref)],
    [label('Criado em', ref), pdfDate(conteudo.dataCriacao, ref)],
    [label('Atualizado em', ref), pdfDate(conteudo.dataAtualizacao, ref)],
    [label('Versão do conteúdo', ref), String(conteudo.versaoConteudo)],
    [label('Lições', ref), String(conteudo.sessoes.length)],
  ].filter(Boolean);
  for (const [nome, valor] of linhas) {
    const bloco = esc.bloco(`${nome}: ${valor}`, { tamanho: 11, cor: COLOR.texto });
    bloco.desenhar(MARGIN, esc.y);
    esc.y += bloco.altura + 1.5;
  }

  esc.y += 4;
  const link = esc.bloco(conteudo.site, { tamanho: 10, cor: COLOR.primaria });
  link.desenhar(MARGIN, esc.y);
  doc.link(MARGIN, esc.y, CONTENT_WIDTH, link.altura, { url: conteudo.site });
  esc.y += link.altura;
}

/** Escreve um bloco de texto na posição atual, com quebra de página se preciso. */
function escrever(esc, texto, estilo, depois = 1.5) {
  const bloco = esc.bloco(texto, estilo);
  esc.garantirEspaco(bloco.altura);
  bloco.desenhar(MARGIN, esc.y);
  esc.y += bloco.altura + depois;
}

/** Medidas da grade do calendário de estudo (mm). */
const CALENDARIO = { rotulo: 28, largura: 14, altura: 9, cabecalho: 5.5 };

/** Cores das marcas do sumário: texto e fundo. A marca sempre leva texto além da cor. */
const CORES_MARCAS = {
  atrasada: { texto: [185, 28, 28], fundo: [254, 226, 226] },
  hoje: { texto: [146, 64, 14], fundo: [254, 243, 199] },
  pendente: { texto: COLOR.primaria, fundo: COLOR.primariaClara },
};

/**
 * Calendário de estudo (P9c): uma linha por semana, com o mês à esquerda, o número do dia
 * em cada quadrado e um "x" nos dias de estudo, para ser legível impresso sem cor. Hoje
 * tem borda grossa e número em negrito; os dias que ainda não chegaram, borda tracejada.
 * O calendário ocupa uma página própria, logo antes do sumário, então a grade nunca se
 * divide e as páginas do painel não mudam com o tamanho das outras seções.
 */
function desenharCalendario(esc, calendario) {
  const { doc } = esc;
  const periodo = esc.bloco(calendario.periodo, { tamanho: 9, cor: COLOR.suave });
  const legenda = esc.bloco(calendario.legenda, { tamanho: 9, cor: COLOR.suave });
  periodo.desenhar(MARGIN, esc.y);
  esc.y += periodo.altura + 1.5;

  const x0 = MARGIN + CALENDARIO.rotulo;
  calendario.cabecalho.forEach((nome, i) => {
    esc
      .bloco(nome, { tamanho: 8, negrito: true, cor: COLOR.suave, largura: CALENDARIO.largura - 1 })
      .desenhar(x0 + i * CALENDARIO.largura + 1, esc.y);
  });
  esc.y += CALENDARIO.cabecalho;

  for (const semana of calendario.semanas) {
    if (semana.mes) {
      esc
        .bloco(semana.mes, { tamanho: 8.5, negrito: true, largura: CALENDARIO.rotulo - 3 })
        .desenhar(MARGIN, esc.y + 2.2);
    }
    semana.dias.forEach((dia, i) => {
      const x = x0 + i * CALENDARIO.largura;
      const largura = CALENDARIO.largura - 1;
      const altura = CALENDARIO.altura - 1;
      doc.setFillColor(...(dia.estudou ? COLOR.primariaClara : COLOR.branco));
      doc.setDrawColor(...(dia.hoje ? COLOR.texto : dia.estudou ? COLOR.primaria : COLOR.linha));
      doc.setLineWidth(dia.hoje ? 0.7 : 0.25);
      if (dia.futuro) doc.setLineDashPattern([0.8, 0.8], 0);
      doc.rect(x, esc.y, largura, altura, 'FD');
      if (dia.futuro) doc.setLineDashPattern([], 0);
      esc
        .bloco(dia.numero, {
          tamanho: 8,
          negrito: dia.hoje,
          cor: dia.futuro ? COLOR.suave : COLOR.texto,
        })
        .desenhar(x + 1, esc.y + 0.8);
      if (dia.marca) {
        esc
          .bloco(dia.marca, { tamanho: 12, negrito: true, cor: COLOR.primaria })
          .desenhar(x + largura - 4.2, esc.y + altura - 5.6);
      }
    });
    esc.y += CALENDARIO.altura;
  }
  doc.setLineWidth(0.2);
  esc.y += 2;
  legenda.desenhar(MARGIN, esc.y);
  esc.y += legenda.altura + 1.5;
}

/** Painel de estudo antes do sumário: as seções montadas em `montarPainel`. */
function desenharPainel(esc, painel) {
  esc.novaPagina();
  escrever(esc, painel.titulo, { tamanho: 16, negrito: true, cor: COLOR.primaria }, 2);
  escrever(esc, painel.situacaoEm, { tamanho: 12, negrito: true }, 1);
  escrever(esc, painel.nota, { tamanho: 9, cor: COLOR.suave }, 5);
  for (const secao of painel.secoes) {
    if (secao.calendario) esc.novaPagina();
    escrever(
      esc,
      secao.titulo.toLocaleUpperCase(),
      { tamanho: 10, negrito: true, cor: COLOR.primaria },
      2
    );
    if (secao.calendario) desenharCalendario(esc, secao.calendario);
    for (const [nome, valor] of secao.linhas) {
      escrever(esc, `${nome}: ${valor}`, { tamanho: 11, cor: COLOR.texto });
    }
    for (const aviso of secao.avisos) {
      escrever(esc, aviso, { tamanho: 11, negrito: true, cor: COLOR.primaria });
    }
    for (const nota of secao.notas) escrever(esc, nota, { tamanho: 9, cor: COLOR.suave });
    // Identificação (P10): só caracteres latinos, então continua texto em qualquer idioma.
    if (secao.identificacao) {
      escrever(esc, secao.identificacao, { tamanho: 8, cor: COLOR.suave });
    }
    esc.y += 4;
  }
}

const ALTURA_MARCA = 4.6;

/** Etiquetas das marcas (atrasada, para hoje, pendente), lado a lado, com texto e cor. */
function prepararMarcas(esc, marcas) {
  const etiquetas = marcas.map((marca) => ({
    marca,
    bloco: esc.bloco(marca.texto.toLocaleUpperCase(), {
      tamanho: 7,
      negrito: true,
      cor: CORES_MARCAS[marca.id].texto,
      largura: 60,
    }),
  }));
  return {
    altura: etiquetas.length ? ALTURA_MARCA + 1 : 0,
    desenhar: (x, y) => {
      let posicao = x;
      for (const { marca, bloco } of etiquetas) {
        const largura = bloco.largura + 3;
        esc.doc.setFillColor(...CORES_MARCAS[marca.id].fundo);
        esc.doc.roundedRect(posicao, y, largura, ALTURA_MARCA, 1.2, 1.2, 'F');
        bloco.desenhar(posicao + 1.5, y + (ALTURA_MARCA - bloco.altura) / 2);
        posicao += largura + 2;
      }
    },
  };
}

/**
 * Prepara as entradas do sumário (medidas antes de desenhar): "Lição {n} · Modo · nome",
 * a data de revisão por extenso e as marcas (P9c).
 */
function prepararSumario(esc, sessoes, ref) {
  const largura = CONTENT_WIDTH - LARGURA_NUMERO - 4;
  return sessoes.map((sessao) => {
    const titulo = esc.bloco(
      `${sessao.rotulo} · ${nomeModo(sessao.modo, ref)} · ${sessao.titulo}`,
      { tamanho: 11, negrito: true, largura }
    );
    const detalhe = esc.bloco(sessao.revisarEm, { tamanho: 9, cor: COLOR.suave, largura });
    const marcas = prepararMarcas(esc, sessao.marcas);
    const altura = titulo.altura + detalhe.altura + marcas.altura + 4;
    return { sessao, titulo, detalhe, marcas, altura };
  });
}

/** Distribui as entradas do sumário em páginas. */
function paginarSumario(esc, entradas, alturaTitulo) {
  const disponivel = esc.limite - MARGIN - alturaTitulo;
  const paginas = [[]];
  let usado = 0;
  for (const entrada of entradas) {
    if (usado + entrada.altura > disponivel && paginas.at(-1).length) {
      paginas.push([]);
      usado = 0;
    }
    paginas.at(-1).push(entrada);
    usado += entrada.altura;
  }
  return paginas;
}

function desenharSumario(esc, paginasSumario, primeiraPagina, inicioDe, ref) {
  const { doc } = esc;
  paginasSumario.forEach((entradas, i) => {
    doc.setPage(primeiraPagina + i);
    esc.y = MARGIN;
    const titulo = esc.bloco(label('Sumário', ref), {
      tamanho: 16,
      negrito: true,
      cor: COLOR.primaria,
    });
    titulo.desenhar(MARGIN, esc.y);
    esc.y += titulo.altura + 4;
    for (const entrada of entradas) {
      const pagina = inicioDe.get(entrada.sessao.id);
      entrada.titulo.desenhar(MARGIN, esc.y);
      entrada.detalhe.desenhar(MARGIN, esc.y + entrada.titulo.altura + 0.5);
      entrada.marcas.desenhar(MARGIN, esc.y + entrada.titulo.altura + entrada.detalhe.altura + 1);
      esc
        .bloco(String(pagina), { tamanho: 11, negrito: true, largura: LARGURA_NUMERO })
        .desenhar(A4.largura - MARGIN - LARGURA_NUMERO + 8, esc.y);
      doc.link(MARGIN, esc.y, CONTENT_WIDTH, entrada.altura - 2, { pageNumber: pagina });
      doc.setDrawColor(...COLOR.linha);
      doc.line(
        MARGIN,
        esc.y + entrada.altura - 1.5,
        A4.largura - MARGIN,
        esc.y + entrada.altura - 1.5
      );
      esc.y += entrada.altura;
    }
  });
}

function desenharCabecalhoSessao(esc, sessao, ref) {
  const { doc } = esc;
  const etiqueta = esc.bloco(
    `${label(`Lição ${sessao.numero}`, ref)} · ${nomeModo(sessao.modo, ref)}`.toLocaleUpperCase(),
    { tamanho: 9, negrito: true, cor: COLOR.primaria }
  );
  etiqueta.desenhar(MARGIN, esc.y);
  esc.y += etiqueta.altura + 1;
  const titulo = esc.bloco(sessao.titulo, { tamanho: 18, negrito: true });
  titulo.desenhar(MARGIN, esc.y);
  esc.y += titulo.altura + 3;

  const colunas = [
    [label('Criado em', ref), pdfDate(sessao.dataCriacao, ref)],
    [label('Revisar em', ref), pdfDate(sessao.dataRevisao, ref)],
    [label('Etapa', ref), `${sessao.etapaRevisao + 1}/${sessao.totalEtapas}`],
    [
      label('Intervalo', ref),
      `${sessao.intervaloDias} ${label(sessao.intervaloDias === 1 ? 'dia' : 'dias', ref)}`,
    ],
  ];
  const largura = CONTENT_WIDTH / colunas.length;
  const altura = 15;
  doc.setFillColor(...COLOR.fundo);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, altura, 2, 2, 'F');
  colunas.forEach(([nome, valor], i) => {
    const x = MARGIN + 4 + i * largura;
    esc
      .bloco(nome.toLocaleUpperCase(), { tamanho: 7, cor: COLOR.suave, largura: largura - 6 })
      .desenhar(x, esc.y + 2.5);
    esc.bloco(valor, { tamanho: 10, negrito: true, largura: largura - 6 }).desenhar(x, esc.y + 7);
  });
  esc.y += altura + 3;
  // Variante da lição (Decisão 22): "Idioma: Inglês (Reino Unido)", lida pela recuperação.
  const idioma = esc.bloco(sessao.linhaIdioma, { tamanho: 9, cor: COLOR.suave });
  idioma.desenhar(MARGIN, esc.y);
  esc.y += idioma.altura + 4;
}

/**
 * Gera o documento PDF do Caderno.
 * @param {object} caderno Caderno (validado na montagem)
 * @param {object} [opcoes]
 * @param {Function} opcoes.jsPDF construtor do jsPDF (injetável para testes)
 * @param {Function|null} [opcoes.rasterizar] renderizador de texto não latino em imagem
 * @param {Date} [opcoes.hoje] data do rodapé e do painel de estudo ("Situação em")
 * @param {string} [opcoes.idiomaInterface] idioma dos rótulos
 * @param {string} [opcoes.evento] lição nova ou editada (`EVENTOS_ESTUDO`), para o aviso
 *   de revisões pendentes no painel
 * @param {object} [opcoes.copia] cópia preparada por `prepararCopiaCaderno` (formato
 *   `pdf`); sem ela, o PDF sai leve, com a identificação gerada em `hoje`
 * @returns {{doc: object, paginas: {id: string, numero: number, inicio: number, fim: number}[], avisos: string[]}}
 *   `paginas` é o mapa de páginas de cada sessão (usado pelo Gerenciar Caderno).
 */
export function generateNotebookDocument(
  caderno,
  {
    jsPDF,
    rasterizar = createRasterizer(),
    hoje = new Date(),
    idiomaInterface,
    evento,
    copia = lightCopy(caderno, { hoje }),
  } = {}
) {
  if (copia.json) throw new Error('A cópia do PDF vai no marcador, não em arquivo separado.');
  const conteudo = buildNotebookContent(caderno, { idiomaInterface, hoje, evento, copia });
  const ref = { idiomaInterface: conteudo.idiomaInterface };
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const esc = new Writer(doc, rasterizar);
  const avisos = [];

  desenharCapa(esc, conteudo, ref, avisos);
  desenharPainel(esc, conteudo.painel);

  // O sumário precisa das páginas iniciais: as páginas dele são reservadas agora e
  // preenchidas depois que todas as sessões forem desenhadas.
  const alturaTituloSumario = esc.bloco(label('Sumário', ref), { tamanho: 16 }).altura + 4;
  const paginasSumario = paginarSumario(
    esc,
    prepararSumario(esc, conteudo.sessoes, ref),
    alturaTituloSumario
  );
  const primeiraPaginaSumario = doc.getNumberOfPages() + 1;
  paginasSumario.forEach(() => esc.novaPagina());

  const paginas = [];
  for (const sessao of conteudo.sessoes) {
    esc.novaPagina();
    const inicio = doc.getNumberOfPages();
    desenharCabecalhoSessao(esc, sessao, ref);
    drawMaterial(esc, sessao.pacote);
    drawTranslationIfAny(esc, sessao.pacote);
    paginas.push({ id: sessao.id, numero: sessao.numero, inicio, fim: doc.getNumberOfPages() });
  }

  const inicioDe = new Map(paginas.map((p) => [p.id, p.inicio]));
  desenharSumario(esc, paginasSumario, primeiraPaginaSumario, inicioDe, ref);
  drawFooters(esc, hoje, ref);

  doc.setProperties({
    title: toLatin1(conteudo.titulo),
    subject: `${APP.nome} - ${label('Caderno de Estudos', ref)}`,
    author: toLatin1(conteudo.criador || APP.nome),
    creator: `${APP.nome} ${APP.versao}`,
    keywords: copia.marcador,
  });
  return { doc, paginas, avisos };
}

/**
 * Gera os bytes do PDF do Caderno no modo escolhido (leve ou completo). O Caderno completo
 * carrega o fflate para compactar a cópia do JSON.
 * @param {object} caderno
 * @param {object} [opcoes]
 * @param {string} [opcoes.modo] `MODOS_CADERNO.LEVE` (padrão) ou `MODOS_CADERNO.COMPLETO`
 * @returns {Promise<{bytes: Uint8Array, avisos: string[], paginas: object[], copia: object}>}
 */
export async function generateNotebookPdf(
  caderno,
  {
    modo = NOTEBOOK_MODES.LEVE,
    hoje = new Date(),
    idiomaInterface,
    evento,
    rasterizar,
    carregarJsPDF = getJsPdf,
    carregarZip = getFflate,
  } = {}
) {
  const [jsPDF, fflate] = await Promise.all([
    carregarJsPDF(),
    modo === NOTEBOOK_MODES.COMPLETO ? carregarZip() : null,
  ]);
  const copia = await prepareNotebookCopy(caderno, {
    modo,
    formato: 'pdf',
    hoje,
    deflateSync: fflate?.deflateSync,
  });
  const { doc, avisos, paginas } = generateNotebookDocument(caderno, {
    jsPDF,
    hoje,
    idiomaInterface,
    evento,
    copia,
    ...(rasterizar === undefined ? {} : { rasterizar }),
  });
  return { bytes: new Uint8Array(doc.output('arraybuffer')), avisos, paginas, copia };
}

/**
 * Gera e baixa o PDF do Caderno no modo escolhido.
 * @returns {Promise<{nome: string, avisos: string[], paginas: object[]}>}
 */
export async function exportNotebookPdf(
  caderno,
  {
    nomeArquivo,
    modo = NOTEBOOK_MODES.LEVE,
    hoje = new Date(),
    idiomaInterface,
    evento,
    carregarJsPDF = getJsPdf,
    carregarZip = getFflate,
    baixar = downloadFile,
  } = {}
) {
  const { bytes, avisos, paginas } = await generateNotebookPdf(caderno, {
    modo,
    hoje,
    idiomaInterface,
    evento,
    carregarJsPDF,
    carregarZip,
  });
  const nome = nomeArquivo || `${notebookBaseName(caderno, hoje)}.pdf`;
  baixar(new Blob([bytes], { type: 'application/pdf' }), nome);
  return { nome, avisos, paginas };
}
