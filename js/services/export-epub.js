/**
 * Exportação de materiais de estudo em EPUB 3, inteiramente no navegador.
 *
 * Usa a mesma origem de dados do PDF (`prepararPacoteExportacao`) e só depende do
 * fflate para compactar o ZIP. Todo o XHTML é montado com a template tag `html`, que
 * escapa o conteúdo do usuário. Formato documentado em docs/FORMATO-EPUB.md.
 */

import { APP, CDN, TIPOS, nomeTipo } from '../config.js';
import { baixarArquivo, html } from '../core/dom.js';
import { dataISO } from '../core/utils.js';
import { pareceTitulo } from '../text/extract.js';
import { nomeBaseKit, prepararPacoteExportacao } from './export.js';
import { traduzir } from './i18n.js';

export const TIPO_MIME_EPUB = 'application/epub+zip';
export const ERRO_BIBLIOTECA_EPUB =
  'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.';
export const ERRO_DOWNLOAD_EPUB = 'Não foi possível baixar o EPUB.';

const CONTAINER = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`;

const ESTILO = `body { font-family: serif; line-height: 1.5; margin: 0 5%; }
h1 { font-size: 1.6em; margin: 1em 0 0.3em; }
h2 { font-size: 1.25em; margin: 1.2em 0 0.4em; }
p { margin: 0 0 0.8em; }
.gerado { color: #555; font-size: 0.85em; margin-bottom: 1.5em; }
ol.itens { padding-left: 1.6em; }
ol.itens li { margin-bottom: 0.9em; }
.item { font-weight: bold; margin: 0; }
.meta { margin: 0.2em 0 0; font-size: 0.92em; }
.rotulo { font-style: italic; }
`;

// Caracteres que o XML não aceita (controles e substitutos soltos) quebrariam o leitor.
// eslint-disable-next-line no-control-regex
const FORA_DO_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;
const SUBSTITUTO_SOLTO = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/** Remove caracteres inválidos em XML 1.0, preservando todo o resto. */
export function limparXml(texto) {
  return String(texto).replace(FORA_DO_XML, '').replace(SUBSTITUTO_SOLTO, '');
}

/** Data no formato exigido por `dcterms:modified` (UTC, sem milissegundos). */
export function dataEpub(data) {
  return data.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

const idiomaOrigem = (pacote) => pacote.idiomaOrigem || pacote.idioma || 'und';
const idiomaTraducao = (pacote) => pacote.idiomaDestino || 'pt-BR';
const rotulo = (texto, pacote) => traduzir(texto, pacote.idiomaInterface || 'pt-BR');

function paragrafos(texto) {
  return String(texto ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .map((linha) => linha.trim())
    .filter(Boolean);
}

function documentoXhtml({ titulo, idioma, corpo }) {
  return html`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${idioma}" lang="${idioma}">
<head>
<meta charset="utf-8"/>
<title>${titulo}</title>
<link rel="stylesheet" type="text/css" href="estilo.css"/>
</head>
<body>
${corpo}
</body>
</html>
`;
}

function corpoTexto(pacote) {
  return paragrafos(pacote.texto).map((paragrafo, i) =>
    i > 0 && pareceTitulo(paragrafo)
      ? html`<h2>${paragrafo}</h2>
`
      : html`<p>${paragrafo}</p>
`
  );
}

function metaItem(rotuloCampo, valor, pacote) {
  if (!valor) return '';
  return html`<p class="meta"><span class="rotulo">${rotulo(rotuloCampo, pacote)}:</span> ${valor}</p>`;
}

function itemLista(pacote, item, i) {
  const metas = [
    metaItem('Significado', pacote.significados?.[i], pacote),
    metaItem('Contexto', pacote.contextos?.[i], pacote),
    metaItem('Nota', pacote.notas?.[i], pacote),
  ];
  return html`<li><p class="item">${item}</p>${metas}</li>
`;
}

function corpoItens(pacote) {
  const itens = (pacote.itens || []).map((item, i) => itemLista(pacote, item, i));
  return html`<ol class="itens">
${itens}</ol>
`;
}

function corpoTraducao(pacote) {
  if (pacote.tipo === TIPOS.TEXTO) {
    return paragrafos(pacote.traducao).map(
      (paragrafo) => html`<p>${paragrafo}</p>
`
    );
  }
  const origem = idiomaOrigem(pacote);
  const itens = pacote.itens.map((item, i) => {
    const traducao = pacote.traducao[i] || '—';
    return html`<li><p class="item" xml:lang="${origem}" lang="${origem}">${item}</p><p class="meta">${traducao}</p></li>
`;
  });
  return html`<ol class="itens">
${itens}</ol>
`;
}

function temTraducao(pacote) {
  if (pacote.tipo === TIPOS.TEXTO) return paragrafos(pacote.traducao).length > 0;
  return Array.isArray(pacote.traducao) && pacote.traducao.some(Boolean);
}

/** Capítulos do livro, na ordem de leitura. */
function capitulos(pacote, hoje) {
  const plural = pacote.tipo !== TIPOS.TEXTO;
  const titulo = rotulo(nomeTipo(pacote.tipo, { plural, maiuscula: true }), pacote);
  const corpo = pacote.tipo === TIPOS.TEXTO ? corpoTexto(pacote) : corpoItens(pacote);
  const lista = [
    {
      arquivo: 'conteudo.xhtml',
      titulo,
      idioma: idiomaOrigem(pacote),
      corpo: html`<section epub:type="chapter">
<h1>${pacote.titulo}</h1>
<p class="gerado">${titulo} · ${rotulo('Gerado em', pacote)} ${dataISO(hoje)}</p>
${corpo}</section>`,
    },
  ];
  if (temTraducao(pacote)) {
    const tituloTraducao = rotulo('Tradução', pacote);
    lista.push({
      arquivo: 'traducao.xhtml',
      titulo: tituloTraducao,
      idioma: idiomaTraducao(pacote),
      corpo: html`<section epub:type="chapter">
<h1>${tituloTraducao}</h1>
${corpoTraducao(pacote)}</section>`,
    });
  }
  return lista;
}

function documentoNav(pacote, lista) {
  const sumario = rotulo('Sumário', pacote);
  return documentoXhtml({
    titulo: sumario,
    idioma: pacote.idiomaInterface || 'pt-BR',
    corpo: html`<nav epub:type="toc" id="toc">
<h1>${sumario}</h1>
<ol>
${lista.map(
  (capitulo) => html`<li><a href="${capitulo.arquivo}">${capitulo.titulo}</a></li>
`
)}</ol>
</nav>`,
  });
}

function itemManifesto(capitulo, i) {
  return html`<item id="cap${i + 1}" href="${capitulo.arquivo}" media-type="application/xhtml+xml"/>
`;
}

function documentoOpf(pacote, lista, hoje) {
  const idioma = idiomaOrigem(pacote);
  const assunto = `${APP.nome} - ${rotulo(
    nomeTipo(pacote.tipo, { plural: pacote.tipo !== TIPOS.TEXTO }),
    pacote
  )}`;
  const data = dataEpub(hoje);
  return html`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id-livro" xml:lang="${idioma}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id-livro">urn:${APP.id}:${pacote.id}</dc:identifier>
<dc:title>${pacote.titulo}</dc:title>
<dc:language>${idioma}</dc:language>
<dc:creator>${APP.nome}</dc:creator>
<dc:contributor>${APP.nome} ${APP.versao}</dc:contributor>
<dc:subject>${assunto}</dc:subject>
<dc:date>${data}</dc:date>
<meta property="dcterms:modified">${data}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="estilo" href="estilo.css" media-type="text/css"/>
${lista.map(itemManifesto)}</manifest>
<spine>
${lista.map((_capitulo, i) => html`<itemref idref="cap${i + 1}"/>\n`)}</spine>
</package>
`;
}

/**
 * Monta os arquivos do EPUB, na ordem exigida (o `mimetype` sempre primeiro).
 * Função pura: não depende do DOM nem da biblioteca de ZIP.
 * @param {object} pacote pacote já normalizado (ver js/pdf/format.js)
 * @param {object} [opcoes]
 * @param {Date} [opcoes.hoje] data de geração
 * @returns {Record<string, string>} caminho → conteúdo
 */
export function montarArquivosEpub(pacote, { hoje = new Date() } = {}) {
  const lista = capitulos(pacote, hoje);
  const arquivos = {
    mimetype: TIPO_MIME_EPUB,
    'META-INF/container.xml': CONTAINER,
    'OEBPS/content.opf': String(documentoOpf(pacote, lista, hoje)),
    'OEBPS/nav.xhtml': String(documentoNav(pacote, lista)),
    'OEBPS/estilo.css': ESTILO,
  };
  for (const capitulo of lista) {
    arquivos[`OEBPS/${capitulo.arquivo}`] = String(documentoXhtml(capitulo));
  }
  for (const caminho of Object.keys(arquivos)) arquivos[caminho] = limparXml(arquivos[caminho]);
  return arquivos;
}

/**
 * Compacta os arquivos do EPUB. O `mimetype` vai sem compressão, como exige o OCF.
 * @param {object} pacote
 * @param {object} opcoes
 * @param {Function} opcoes.zipSync função `zipSync` do fflate
 * @param {Date} [opcoes.hoje]
 * @returns {Uint8Array}
 */
export function gerarEpub(pacote, { zipSync, hoje = new Date() }) {
  const codificador = new TextEncoder();
  const entradas = {};
  for (const [caminho, conteudo] of Object.entries(montarArquivosEpub(pacote, { hoje }))) {
    entradas[caminho] = [
      codificador.encode(conteudo),
      { level: caminho === 'mimetype' ? 0 : 6, mtime: hoje },
    ];
  }
  return zipSync(entradas);
}

let fflatePromessa;

/** Carrega o fflate sob demanda (só quando a pessoa exporta um EPUB). */
export async function carregarFflate(importar = (url) => import(/* @vite-ignore */ url)) {
  fflatePromessa ??= importar(CDN.fflate).then((modulo) => {
    if (typeof modulo?.zipSync !== 'function') throw new Error(ERRO_BIBLIOTECA_EPUB);
    return modulo;
  });
  try {
    return await fflatePromessa;
  } catch (erro) {
    fflatePromessa = undefined;
    throw new Error(ERRO_BIBLIOTECA_EPUB, { cause: erro });
  }
}

/**
 * Gera e baixa o EPUB de um material. Nada é enviado a serviços externos.
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes] as mesmas de exportarMaterialPdf, mais injeções para testes
 * @returns {Promise<{pacote: object, nome: string, aviso: string}>}
 */
export async function exportarMaterialEpub(
  dados,
  {
    nomeArquivo,
    aoEtapa,
    carregarZip = carregarFflate,
    baixar = baixarArquivo,
    hoje = new Date(),
    ...opcoes
  } = {}
) {
  const { pacote, aviso } = await prepararPacoteExportacao(dados, {
    ...opcoes,
    aoEtapa,
    formato: 'EPUB',
  });
  aoEtapa?.('Gerando EPUB…');
  const { zipSync } = await carregarZip();
  const bytes = gerarEpub(pacote, { zipSync, hoje });
  const nome = nomeArquivo || `${nomeBaseKit(pacote, hoje)}.epub`;
  try {
    baixar(new Blob([bytes], { type: TIPO_MIME_EPUB }), nome);
  } catch (erro) {
    throw new Error(ERRO_DOWNLOAD_EPUB, { cause: erro });
  }
  return { pacote, nome, aviso };
}
