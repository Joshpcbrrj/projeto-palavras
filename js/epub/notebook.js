/**
 * EPUB do Caderno de Estudos (fase P4b), gerado a partir do JSON.
 *
 * Mesmas informações e mesma ordem do PDF do Caderno: capa, painel de estudo (P9b) com o
 * calendário de estudo (P9c), sumário do livro (`nav`, com datas e marcas) e um
 * capítulo por sessão, com o cabeçalho de revisão e o mesmo conteúdo dos EPUBs avulsos.
 * A montagem dos dados é a de `js/study/notebook-content.js`. O marcador do Caderno vai
 * no OPF (propriedade `ap:caderno`): no Caderno leve, só a identificação; no completo, a
 * identificação e a soma de verificação, com a cópia do JSON no arquivo
 * `OEBPS/caderno.json`, que o ZIP do EPUB compacta (P10, `js/study/notebook-copy.js`).
 */

import { APP, BASE_LANGUAGES, TYPES, typeName } from '../config.js';
import { downloadFile, html } from '../core/dom.js';
import { formatShortDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { NOTEBOOK_MODES, lightCopy, prepareNotebookCopy } from '../study/notebook-copy.js';
import { coverBytes, buildNotebookContent, notebookBaseName } from '../study/notebook-content.js';
import {
  CONTAINER,
  EPUB_DOWNLOAD_ERROR,
  STYLESHEET,
  EPUB_PREFIX,
  EPUB_MIME_TYPE,
  materialBody,
  translationBody,
  epubDate,
  xhtmlDocument,
  reviewCaption,
  cleanXml,
  favoritesSection,
  sourceSection,
  hasTranslation,
} from './exporter.js';
import { getFflate } from './libs.js';

/** Propriedade do OPF que guarda o marcador do Caderno. */
export const NOTEBOOK_PROPERTY = 'ap:caderno';
/** Arquivo do pacote com a cópia do JSON no Caderno completo (P10). */
export const NOTEBOOK_COPY_FILE = 'OEBPS/caderno.json';

/** Avisos devolvidos pela geração; nenhum deles impede o EPUB. */
export const EPUB_NOTEBOOK_NOTICES = Object.freeze({
  capa: 'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.',
});

const ESTILO_CADERNO = `.etiqueta-caderno { color: #6d28d9; font-size: 0.75em; font-weight: bold; letter-spacing: 0.05em; margin: 0 0 0.3em; }
.capa-padrao { background: #ede9fe; color: #6d28d9; padding: 3em 1em; text-align: center; }
.capa-padrao h1 { margin: 0; }
.capa-imagem { text-align: center; margin: 0 0 1em; }
.capa-imagem img { max-width: 100%; max-height: 60vh; }
ol.sumario { list-style: none; padding-left: 0; }
ol.sumario li { margin-bottom: 0.6em; }
.sumario .titulo-sessao, .sumario .detalhe, .sumario .marcas { display: block; }
.sumario a { text-decoration: none; }
.marca { border: 1px solid; border-radius: 0.3em; font-size: 0.75em; font-weight: bold; margin-right: 0.4em; padding: 0 0.3em; }
.marca-atrasada { background: #fee2e2; color: #b91c1c; }
.marca-hoje { background: #fef3c7; color: #92400e; }
.marca-pendente { background: #ede9fe; color: #6d28d9; }
table.calendario { border-collapse: separate; border-spacing: 2px; font-size: 0.8em; margin: 0.4em 0; page-break-inside: avoid; break-inside: avoid; }
table.calendario th { color: #6b7280; font-weight: bold; padding: 0 0.2em; text-align: left; }
table.calendario td { border: 1px solid #cbd5e1; height: 1.8em; padding: 0.1em 0.25em; vertical-align: top; width: 2.2em; }
table.calendario td.mes { border: none; font-weight: bold; white-space: nowrap; width: auto; }
table.calendario td.estudou { background: #ede9fe; border-color: #6d28d9; }
table.calendario td.hoje { border: 2px solid #111827; }
table.calendario td.futuro { border-style: dashed; color: #9ca3af; }
.marca-estudo { color: #6d28d9; font-weight: bold; }
.painel-situacao { font-weight: bold; margin-bottom: 0.2em; }
.painel-nota { color: #6b7280; font-size: 0.85em; }
.painel-aviso { color: #6d28d9; font-weight: bold; }
.painel h2 { color: #6d28d9; font-size: 0.9em; letter-spacing: 0.05em; margin: 1.2em 0 0.4em; }
.painel ul { list-style: none; padding-left: 0; margin: 0; }
.painel-id { color: #6b7280; font-family: monospace; font-size: 0.75em; overflow-wrap: break-word; }
`;

const EXTENSOES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

const rotulo = (texto, ref) => translate(texto, ref.idiomaInterface);
const data = (valor, ref) => formatShortDate(valor, ref.idiomaInterface);
const maiusculas = (texto, ref) => texto.toLocaleUpperCase(ref.idiomaInterface);
const nomeModo = (modo, ref) =>
  rotulo(typeName(modo, { plural: modo !== TYPES.TEXTO, maiuscula: true }), ref);
// O Caderno validado guarda só o idioma-base (Decisão 22).
const nomeIdioma = (base, ref) => rotulo(BASE_LANGUAGES[base].nome, ref);
const arquivoSessao = (sessao) => `sessao-${sessao.numero}.xhtml`;

function tabelaInfo(linhas, ref) {
  return html`<table class="info">
<tr>${linhas.map(([nome]) => html`<th>${maiusculas(nome, ref)}</th>`)}</tr>
<tr>${linhas.map(([, valor]) => html`<td>${valor}</td>`)}</tr>
</table>
`;
}

function corpoCapa(conteudo, imagem, ref) {
  const linhas = [
    conteudo.criador ? [rotulo('Criado por', ref), conteudo.criador] : null,
    [rotulo('Idioma', ref), nomeIdioma(conteudo.idioma, ref)],
    [rotulo('Criado em', ref), data(conteudo.dataCriacao, ref)],
    [rotulo('Atualizado em', ref), data(conteudo.dataAtualizacao, ref)],
    [rotulo('Versão do conteúdo', ref), String(conteudo.versaoConteudo)],
    [rotulo('Lições', ref), String(conteudo.sessoes.length)],
  ].filter(Boolean);
  const topo = imagem
    ? html`<div class="capa-imagem"><img src="${imagem.arquivo}" alt="${conteudo.titulo}"/></div>
<h1>${conteudo.titulo}</h1>
`
    : html`<div class="capa-padrao"><h1>${conteudo.titulo}</h1></div>
`;
  return html`<section epub:type="cover titlepage">
<p class="etiqueta-caderno">${maiusculas(rotulo('Caderno de Estudos', ref), ref)}</p>
${topo}<ul>
${linhas.map(([nome, valor]) => html`<li>${nome}: ${valor}</li>\n`)}</ul>
<p><a href="${conteudo.site}">${conteudo.site}</a></p>
</section>`;
}

/**
 * Calendário de estudo (P9c): tabela com uma linha por semana. Os dias de estudo levam o
 * "x", hoje fica em negrito e cada dia tem o rótulo completo em `title`, então a grade é
 * legível sem cor e sem CSS. Mesmo período do PDF (`montarCalendario`).
 */
function tabelaCalendario(calendario) {
  const classes = (dia) =>
    ['dia', dia.estudou && 'estudou', dia.hoje && 'hoje', dia.futuro && 'futuro']
      .filter(Boolean)
      .join(' ');
  const numero = (dia) => (dia.hoje ? html`<strong>${dia.numero}</strong>` : dia.numero);
  const marca = (dia) => (dia.marca ? html` <span class="marca-estudo">${dia.marca}</span>` : '');
  return html`<p class="painel-nota">${calendario.periodo}</p>
<table class="calendario">
<tr><td class="mes"></td>${calendario.cabecalho.map((nome) => html`<th scope="col">${nome}</th>`)}</tr>
${calendario.semanas.map(
  (semana) =>
    html`<tr><td class="mes">${semana.mes}</td>${semana.dias.map(
      (dia) =>
        html`<td class="${classes(dia)}" title="${dia.rotulo}">${numero(dia)}${marca(dia)}</td>`
    )}</tr>\n`
)}</table>
<p class="painel-nota">${calendario.legenda}</p>
`;
}

function corpoSecaoPainel(secao) {
  if (secao.calendario) return tabelaCalendario(secao.calendario);
  return html`<ul>
${secao.linhas.map(([nome, valor]) => html`<li>${nome}: ${valor}</li>\n`)}</ul>
`;
}

function corpoPainel(painel, ref) {
  return html`<section class="painel" epub:type="preface">
<h1>${painel.titulo}</h1>
<p class="painel-situacao">${painel.situacaoEm}</p>
<p class="painel-nota">${painel.nota}</p>
${painel.secoes.map(
  (secao) => html`<h2>${maiusculas(secao.titulo, ref)}</h2>
${corpoSecaoPainel(secao)}${secao.avisos.map((aviso) => html`<p class="painel-aviso">${aviso}</p>\n`)}${secao.notas.map((nota) => html`<p class="painel-nota">${nota}</p>\n`)}${secao.identificacao ? html`<p class="painel-id">${secao.identificacao}</p>\n` : ''}`
)}</section>`;
}

const marcasSumario = (marcas) =>
  marcas.length
    ? html` <span class="marcas">${marcas.map(
        (marca) => html`<span class="marca marca-${marca.id}">${marca.texto}</span>`
      )}</span>`
    : '';

function corpoSessao(sessao, ref) {
  const info = [
    [rotulo('Criado em', ref), data(sessao.dataCriacao, ref)],
    [rotulo('Revisar em', ref), data(sessao.dataRevisao, ref)],
    [rotulo('Etapa', ref), `${sessao.etapaRevisao + 1}/${sessao.totalEtapas}`],
    [
      rotulo('Intervalo', ref),
      `${sessao.intervaloDias} ${rotulo(sessao.intervaloDias === 1 ? 'dia' : 'dias', ref)}`,
    ],
  ];
  const { pacote } = sessao;
  return html`<section epub:type="chapter">
<p class="etiqueta-caderno">${maiusculas(`${rotulo(`Lição ${sessao.numero}`, ref)} · ${nomeModo(sessao.modo, ref)}`, ref)}</p>
<h1>${sessao.titulo}</h1>
${tabelaInfo(info, ref)}<p class="idioma-licao">${sessao.linhaIdioma}</p>
${reviewCaption(pacote)}<div class="material">
${materialBody(pacote)}</div>
${favoritesSection(pacote)}${sourceSection(pacote)}${hasTranslation(pacote) ? translationBody(pacote) : ''}
</section>`;
}

function documentoNav(conteudo, ref) {
  const sumario = rotulo('Sumário', ref);
  return xhtmlDocument({
    titulo: sumario,
    idioma: ref.idiomaInterface,
    corpo: html`<nav epub:type="toc" id="toc">
<h1>${sumario}</h1>
<ol class="sumario">
<li><a href="capa.xhtml">${rotulo('Capa', ref)}</a></li>
<li><a href="painel.xhtml">${conteudo.painel.titulo}</a></li>
${conteudo.sessoes.map(
  (sessao) =>
    html`<li><a href="${arquivoSessao(sessao)}"><span class="titulo-sessao">${sessao.rotulo} · ${nomeModo(sessao.modo, ref)} · ${sessao.titulo}</span> <span class="detalhe">${sessao.revisarEm}</span>${marcasSumario(sessao.marcas)}</a></li>\n`
)}</ol>
</nav>`,
  });
}

function documentoOpf(conteudo, capitulos, imagem, ref, hoje, copia) {
  const agora = epubDate(hoje);
  return html`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id-livro" xml:lang="${conteudo.idioma}" prefix="${EPUB_PREFIX}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id-livro">urn:${APP.id}:caderno:${conteudo.caderno.id}</dc:identifier>
<dc:title>${conteudo.titulo}</dc:title>
<dc:language>${conteudo.idioma}</dc:language>
<dc:creator>${conteudo.criador || APP.nome}</dc:creator>
<dc:contributor>${APP.nome} ${APP.versao}</dc:contributor>
<dc:subject>${APP.nome} - ${rotulo('Caderno de Estudos', ref)}</dc:subject>
<dc:date>${agora}</dc:date>
<meta property="dcterms:modified">${agora}</meta>
<meta property="${NOTEBOOK_PROPERTY}">${copia.marcador}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="estilo" href="estilo.css" media-type="text/css"/>
${imagem ? html`<item id="capa-imagem" href="${imagem.arquivo}" media-type="${imagem.mime}" properties="cover-image"/>\n` : ''}${copia.json ? html`<item id="caderno-dados" href="caderno.json" media-type="application/json"/>\n` : ''}${capitulos.map(
    (capitulo) =>
      html`<item id="${capitulo.id}" href="${capitulo.arquivo}" media-type="application/xhtml+xml"/>\n`
  )}</manifest>
<spine>
<itemref idref="${capitulos[0].id}"/>
<itemref idref="${capitulos[1].id}"/>
<itemref idref="nav"/>
${capitulos.slice(2).map((capitulo) => html`<itemref idref="${capitulo.id}"/>\n`)}</spine>
</package>
`;
}

/**
 * Monta os arquivos do EPUB do Caderno. Função pura: não depende do DOM nem do ZIP.
 * @param {object} caderno
 * @param {object} [opcoes]
 * @param {Date} [opcoes.hoje]
 * @param {string} [opcoes.idiomaInterface]
 * @param {string} [opcoes.evento] lição nova ou editada, para o aviso de pendentes
 * @param {object} [opcoes.copia] cópia preparada por `prepararCopiaCaderno` (formato
 *   `epub`); sem ela, o EPUB sai leve, com a identificação gerada em `hoje`
 * @returns {{arquivos: Record<string, string|Uint8Array>, avisos: string[]}}
 *   caminho → conteúdo, com o `mimetype` primeiro
 */
export function buildNotebookEpubFiles(
  caderno,
  { hoje = new Date(), idiomaInterface, evento, copia = lightCopy(caderno, { hoje }) } = {}
) {
  const conteudo = buildNotebookContent(caderno, { idiomaInterface, hoje, evento, copia });
  const ref = { idiomaInterface: conteudo.idiomaInterface };
  const avisos = [];

  let imagem = null;
  if (conteudo.capa) {
    const bytes = coverBytes(conteudo.capa);
    if (bytes) {
      imagem = {
        arquivo: `capa.${EXTENSOES[conteudo.capa.mime]}`,
        mime: conteudo.capa.mime,
        bytes,
      };
    } else {
      avisos.push(EPUB_NOTEBOOK_NOTICES.capa);
    }
  }

  const capitulos = [
    {
      id: 'capa',
      arquivo: 'capa.xhtml',
      titulo: conteudo.titulo,
      idioma: ref.idiomaInterface,
      corpo: corpoCapa(conteudo, imagem, ref),
    },
    {
      id: 'painel',
      arquivo: 'painel.xhtml',
      titulo: conteudo.painel.titulo,
      idioma: ref.idiomaInterface,
      corpo: corpoPainel(conteudo.painel, ref),
    },
    ...conteudo.sessoes.map((sessao) => ({
      id: `sessao${sessao.numero}`,
      arquivo: arquivoSessao(sessao),
      titulo: sessao.titulo,
      idioma: sessao.pacote.idiomaOrigem,
      corpo: corpoSessao(sessao, ref),
    })),
  ];

  const textos = {
    mimetype: EPUB_MIME_TYPE,
    'META-INF/container.xml': CONTAINER,
    'OEBPS/content.opf': String(documentoOpf(conteudo, capitulos, imagem, ref, hoje, copia)),
    'OEBPS/nav.xhtml': String(documentoNav(conteudo, ref)),
    'OEBPS/estilo.css': STYLESHEET + ESTILO_CADERNO,
  };
  for (const capitulo of capitulos) {
    textos[`OEBPS/${capitulo.arquivo}`] = String(xhtmlDocument(capitulo));
  }
  const arquivos = {};
  for (const [caminho, texto] of Object.entries(textos)) arquivos[caminho] = cleanXml(texto);
  if (imagem) arquivos[`OEBPS/${imagem.arquivo}`] = imagem.bytes;
  // O JSON vai como está: a soma do marcador confere estes mesmos bytes.
  if (copia.json) arquivos[NOTEBOOK_COPY_FILE] = copia.json;
  return { arquivos, avisos };
}

/**
 * Compacta o EPUB do Caderno. O `mimetype` vai sem compressão, como exige o OCF.
 * @returns {{bytes: Uint8Array, avisos: string[]}}
 */
export function generateNotebookEpub(
  caderno,
  { zipSync, hoje = new Date(), idiomaInterface, evento, copia } = {}
) {
  const { arquivos, avisos } = buildNotebookEpubFiles(caderno, {
    hoje,
    idiomaInterface,
    evento,
    ...(copia ? { copia } : {}),
  });
  const codificador = new TextEncoder();
  const entradas = {};
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    const dados = typeof conteudo === 'string' ? codificador.encode(conteudo) : conteudo;
    entradas[caminho] = [dados, { level: caminho === 'mimetype' ? 0 : 6, mtime: hoje }];
  }
  return { bytes: zipSync(entradas), avisos };
}

/**
 * Gera os bytes do EPUB do Caderno no modo escolhido (leve ou completo).
 * @param {object} caderno
 * @param {object} [opcoes]
 * @param {string} [opcoes.modo] `MODOS_CADERNO.LEVE` (padrão) ou `MODOS_CADERNO.COMPLETO`
 * @returns {Promise<{bytes: Uint8Array, avisos: string[], copia: object}>}
 */
export async function generateNotebookEpubFile(
  caderno,
  {
    modo = NOTEBOOK_MODES.LEVE,
    hoje = new Date(),
    idiomaInterface,
    evento,
    carregarZip = getFflate,
  } = {}
) {
  const [{ zipSync }, copia] = await Promise.all([
    carregarZip(),
    prepareNotebookCopy(caderno, { modo, formato: 'epub', hoje }),
  ]);
  const { bytes, avisos } = generateNotebookEpub(caderno, {
    zipSync,
    hoje,
    idiomaInterface,
    evento,
    copia,
  });
  return { bytes, avisos, copia };
}

/**
 * Gera e baixa o EPUB do Caderno no modo escolhido.
 * @returns {Promise<{nome: string, avisos: string[]}>}
 */
export async function exportNotebookEpub(
  caderno,
  {
    nomeArquivo,
    modo = NOTEBOOK_MODES.LEVE,
    hoje = new Date(),
    idiomaInterface,
    evento,
    carregarZip = getFflate,
    baixar = downloadFile,
  } = {}
) {
  const { bytes, avisos } = await generateNotebookEpubFile(caderno, {
    modo,
    hoje,
    idiomaInterface,
    evento,
    carregarZip,
  });
  const nome = nomeArquivo || `${notebookBaseName(caderno, hoje)}.epub`;
  try {
    baixar(new Blob([bytes], { type: EPUB_MIME_TYPE }), nome);
  } catch (erro) {
    throw new Error(EPUB_DOWNLOAD_ERROR, { cause: erro });
  }
  return { nome, avisos };
}
