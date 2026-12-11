/**
 * Geração do EPUB 3 de um material: o mesmo conteúdo do PDF (cabeçalho, itens com
 * contexto e progresso, destaques de revisão, favoritos, fonte, checklist, dica e
 * tradução), em XHTML que se adapta à tela do leitor.
 *
 * Como no PDF, o pacote de dados completo vai embutido nos metadados (no OPF), o que
 * permite reabrir o EPUB no app com fidelidade total. Formato em docs/FORMATO-EPUB.md.
 */

import { APP, LANGUAGES, TYPES, typeName } from '../config.js';
import { downloadFile, html } from '../core/dom.js';
import { formatShortDate } from '../core/utils.js';
import { encodePackage } from '../pdf/format.js';
import { translate } from '../services/i18n.js';
import { countWords, splitForReading, looksLikeTitle } from '../text/extract.js';
import { getFflate } from './libs.js';

export const EPUB_MIME_TYPE = 'application/epub+zip';
export const EPUB_DOWNLOAD_ERROR = 'Não foi possível baixar o EPUB.';
/** Prefixo e propriedade do OPF que guardam o pacote de dados do app. */
export const EPUB_PREFIX = 'ap: https://joshpcbrrj.github.io/projeto-palavras/epub#';
export const PACKAGE_PROPERTY = 'ap:pacote';

export const CONTAINER = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`;

export const STYLESHEET = `body { font-family: serif; line-height: 1.5; margin: 0 5%; }
h1 { font-size: 1.6em; margin: 1em 0 0.2em; }
h2 { font-size: 1.25em; margin: 1.2em 0 0.4em; }
p { margin: 0 0 0.8em; }
.subtitulo { color: #555; font-size: 0.85em; letter-spacing: 0.05em; margin-bottom: 1em; }
table.info { border-collapse: collapse; margin: 0 0 1.5em; width: 100%; }
table.info th { color: #555; font-size: 0.7em; font-weight: normal; text-align: left; padding: 0.3em 0.5em 0; }
table.info td { font-weight: bold; padding: 0 0.5em 0.4em; }
ol.itens { padding-left: 1.8em; }
ol.itens li { margin-bottom: 0.9em; }
.item { margin: 0; }
.palavras .item { font-weight: bold; }
.detalhe { color: #555; font-size: 0.9em; margin: 0.2em 0 0; }
.revisar { background: #fff1f0; border-left: 0.25em solid #c0392b; padding: 0.3em 0.6em; }
.etiqueta, .alerta { color: #c0392b; font-weight: bold; }
.etiqueta { display: block; font-size: 0.75em; }
.legenda { color: #c0392b; font-size: 0.85em; font-weight: bold; }
.par { margin: 0 0 1em; }
.rotulo-par { color: #555; font-size: 0.75em; font-weight: bold; margin: 0; }
.descricao, .nota, .fonte, .rodape { color: #555; font-size: 0.85em; }
.checklist ul { list-style: none; padding-left: 0; }
.dica { background: #f3f0ff; padding: 0.5em 0.8em; }
`;

// Caracteres que o XML não aceita (controles e substitutos soltos) quebrariam o leitor.
// eslint-disable-next-line no-control-regex
const FORA_DO_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
// Pares substitutos válidos (emoji etc.) ou substitutos isolados. Sem "lookbehind",
// que só existe a partir do Safari 16.4: este módulo é carregado com as telas.
const SUBSTITUTOS = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g;

/** Remove caracteres inválidos em XML 1.0, preservando todo o resto. */
export function cleanXml(texto) {
  return String(texto)
    .replace(FORA_DO_XML, '')
    .replace(SUBSTITUTOS, (trecho) => (trecho.length === 2 ? trecho : ''));
}

/** Data no formato exigido por `dcterms:modified` (UTC, sem milissegundos). */
export function epubDate(data) {
  return data.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

const localeDe = (pacote) => pacote.idiomaInterface || 'pt-BR';
const idiomaOrigem = (pacote) => pacote.idiomaOrigem || pacote.idioma || 'und';
const idiomaTraducao = (pacote) => pacote.idiomaDestino || 'pt-BR';
const rotulo = (texto, pacote) => translate(texto, localeDe(pacote));
const data = (valor, pacote) => formatShortDate(valor, localeDe(pacote));
const maiusculas = (texto, pacote) => texto.toLocaleUpperCase(localeDe(pacote));
const nomeTipoEpub = (pacote, plural = true) => rotulo(typeName(pacote.tipo, { plural }), pacote);
const nomeIdioma = (codigo, pacote) => rotulo(LANGUAGES[codigo]?.nome || codigo, pacote);
const etiquetaRevisar = (pacote) =>
  html`<span class="etiqueta">${maiusculas(rotulo('Revisar', pacote), pacote)}</span>`;

export function xhtmlDocument({ titulo, idioma, corpo }) {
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

/** Título, tipo e idioma, e a faixa "Gerado em · Conteúdo · Revisar em", como no PDF. */
function cabecalho(pacote, hoje) {
  const tipo = maiusculas(nomeTipoEpub(pacote, pacote.tipo !== TYPES.TEXTO), pacote);
  const quantidade =
    pacote.tipo === TYPES.TEXTO
      ? `${countWords(pacote.texto)} ${rotulo('palavras', pacote)}`
      : `${pacote.itens.length} ${nomeTipoEpub(pacote, true)}`;
  const info = [
    [rotulo('Gerado em', pacote), data(hoje, pacote)],
    [rotulo('Conteúdo', pacote), quantidade],
    [rotulo('Revisar em', pacote), pacote.revisao ? data(pacote.revisao.revisarEm, pacote) : '—'],
  ];
  return html`<h1>${pacote.titulo}</h1>
<p class="subtitulo">${tipo} · ${nomeIdioma(pacote.idioma, pacote)}</p>
<table class="info">
<tr>${info.map(([nome]) => html`<th>${maiusculas(nome, pacote)}</th>`)}</tr>
<tr>${info.map(([, valor]) => html`<td>${valor}</td>`)}</tr>
</table>
`;
}

export function reviewCaption(pacote) {
  const temRevisao =
    (pacote.progresso || []).some((item) => item?.nivel === 'fraca') ||
    (pacote.marcacoesTexto?.length || 0) > 0;
  if (!temRevisao) return '';
  return html`<p class="legenda">${maiusculas(rotulo('Revisar', pacote), pacote)}: ${rotulo('itens destacados precisam de atenção na próxima revisão.', pacote)}</p>
`;
}

/** Contexto, significado, nota e progresso de um item (mesmas linhas do PDF). */
function detalhesDoItem(pacote, indice) {
  const linha = (nome, valor) =>
    valor ? html`<p class="detalhe">${rotulo(nome, pacote)}: ${valor}</p>` : '';
  const partes = [
    linha('Contexto', pacote.contextos?.[indice]),
    linha('Significado', pacote.significados?.[indice]),
    linha('Nota', pacote.notas?.[indice]),
  ];
  const revisao = pacote.progresso?.[indice];
  if (revisao) {
    if (revisao.nivel === 'fraca') {
      partes.push(
        html`<p class="detalhe alerta">${maiusculas(rotulo('Revisar', pacote), pacote)}: ${rotulo('este item precisa de mais prática.', pacote)}</p>`
      );
    }
    const resumo = [
      revisao.revisadoEm
        ? `${rotulo('Última revisão', pacote)}: ${data(revisao.revisadoEm, pacote)}`
        : '',
      revisao.revisarEm
        ? `${rotulo('Revisar em', pacote)}: ${data(revisao.revisarEm, pacote)}`
        : '',
      revisao.nivel
        ? `${rotulo('Nível de dificuldade', pacote)}: ${rotulo(revisao.nivel === 'fraca' ? 'Fraca' : 'Forte', pacote)}`
        : '',
    ]
      .filter(Boolean)
      .join(' · ');
    if (resumo) partes.push(html`<p class="detalhe">${resumo}</p>`);
  }
  return partes;
}

function listaItens(pacote, itens, { detalhes = true } = {}) {
  const linhas = itens.map((item, i) => {
    const fraca = detalhes && pacote.progresso?.[i]?.nivel === 'fraca';
    return html`<li${fraca ? html` class="revisar"` : ''}><p class="item">${item || '—'}</p>${detalhes ? detalhesDoItem(pacote, i) : ''}</li>
`;
  });
  return html`<ol class="itens ${pacote.tipo}">
${linhas}</ol>
`;
}

function paragrafoOuTitulo(paragrafo, i) {
  return i > 0 && looksLikeTitle(paragrafo)
    ? html`<h2>${paragrafo}</h2>
`
    : html`<p>${paragrafo}</p>
`;
}

function textoSimples(texto) {
  return String(texto ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .flatMap((paragrafo, i) => (paragrafo.trim() ? [paragrafoOuTitulo(paragrafo.trim(), i)] : []));
}

/** Texto com trechos marcados para revisar (mesma divisão em trechos do PDF). */
function textoMarcado(pacote) {
  const original = String(pacote.texto).replace(/\r\n?/g, '\n');
  const trechos = splitForReading(original, { idioma: idiomaOrigem(pacote) });
  const marcacoes = new Set(pacote.marcacoesTexto);
  const saida = [];
  let indiceTrecho = 0;
  let inicioParagrafo = 0;
  for (const [i, paragrafo] of original.split('\n').entries()) {
    const fimParagrafo = inicioParagrafo + paragrafo.length;
    if (paragrafo.trim()) {
      while (indiceTrecho < trechos.length && trechos[indiceTrecho].inicio < inicioParagrafo) {
        indiceTrecho++;
      }
      const partes = [];
      while (indiceTrecho < trechos.length && trechos[indiceTrecho].inicio < fimParagrafo) {
        partes.push({ ...trechos[indiceTrecho], indice: indiceTrecho });
        indiceTrecho++;
      }
      if (!partes.some((parte) => marcacoes.has(parte.indice))) {
        saida.push(paragrafoOuTitulo(paragrafo.trim(), i));
      } else {
        // Trechos seguidos sem marcação ficam juntos num parágrafo; os marcados, destacados.
        let normal = [];
        const fecharNormal = () => {
          if (normal.length) saida.push(html`<p>${normal.join(' ')}</p>\n`);
          normal = [];
        };
        for (const parte of partes) {
          const trecho = original.slice(parte.inicio, parte.fim).trim();
          if (!marcacoes.has(parte.indice)) {
            normal.push(trecho);
            continue;
          }
          fecharNormal();
          saida.push(html`<p class="revisar">${etiquetaRevisar(pacote)}${trecho}</p>\n`);
        }
        fecharNormal();
      }
    }
    inicioParagrafo = fimParagrafo + 1;
  }
  return saida;
}

/** Original e tradução lado a lado, trecho a trecho. */
function textoAlinhado(pacote) {
  const origem = idiomaOrigem(pacote);
  const destino = idiomaTraducao(pacote);
  const marcacoes = new Set(pacote.marcacoesTexto || []);
  const trechos = splitForReading(pacote.texto, { idioma: origem });
  return trechos.map((trecho, indice) => {
    const revisar = marcacoes.has(indice);
    return html`<div class="par${revisar ? ' revisar' : ''}">${revisar ? etiquetaRevisar(pacote) : ''}<p class="rotulo-par">${rotulo('Original', pacote)}</p><p xml:lang="${origem}" lang="${origem}">${pacote.texto.slice(trecho.inicio, trecho.fim).trim()}</p><p class="rotulo-par">${rotulo('Tradução', pacote)}</p><p xml:lang="${destino}" lang="${destino}">${pacote.traducaoAlinhada[indice]}</p></div>
`;
  });
}

export function materialBody(pacote) {
  if (pacote.tipo !== TYPES.TEXTO) return listaItens(pacote, pacote.itens);
  if (pacote.traducaoAlinhada?.length) return textoAlinhado(pacote);
  if (pacote.marcacoesTexto?.length) return textoMarcado(pacote);
  return textoSimples(pacote.texto);
}

export function favoritesSection(pacote) {
  if (pacote.tipo === TYPES.TEXTO || !pacote.incluirFavoritos) return '';
  const favoritos = pacote.itens.filter((_, indice) => pacote.favoritos?.[indice]);
  if (!favoritos.length) return '';
  return html`<section class="favoritos">
<h2>${rotulo('Minhas palavras importantes', pacote)}</h2>
<ol>${favoritos.map((item) => html`<li><strong>${item}</strong></li>`)}</ol>
</section>
`;
}

export function sourceSection(pacote) {
  const { fonte } = pacote;
  if (!fonte) return '';
  const partes = [`${rotulo('Fonte', pacote)}: ${fonte.nome || ''}`.trim()];
  if (fonte.titulo) partes.push(`"${fonte.titulo}"`);
  if (fonte.licenca) partes.push(`${rotulo('Licença', pacote)} ${fonte.licenca}`);
  return html`<p class="fonte">${partes.join(' — ')}${fonte.url ? html`<br/><a href="${fonte.url}">${fonte.url}</a>` : ''}</p>
`;
}

function secaoChecklist(pacote) {
  const itens = [
    'Estudei',
    'Compreendi sem consultar',
    'Lembrei sem consultar',
    'Preciso revisar novamente',
  ];
  return html`<section class="checklist">
<h2>${rotulo('Checklist da revisão — marque durante o estudo', pacote)}</h2>
<ul>${itens.map((item) => html`<li>☐ ${rotulo(item, pacote)}</li>`)}</ul>
<p class="nota">${rotulo('As marcações manuais não atualizam os metadados do arquivo.', pacote)}</p>
</section>
`;
}

function secaoDica(pacote) {
  return html`<section class="dica">
<h2>${rotulo('Como revisar este arquivo', pacote)}</h2>
<p>${rotulo('Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.', pacote)}</p>
</section>
`;
}

export function hasTranslation(pacote) {
  return pacote.tipo === TYPES.TEXTO
    ? Boolean(String(pacote.traducao ?? '').trim())
    : Array.isArray(pacote.traducao) && pacote.traducao.length > 0;
}

export function translationBody(pacote) {
  const destino = idiomaTraducao(pacote);
  const descricao =
    pacote.tipo === TYPES.TEXTO
      ? 'Os parágrafos e títulos estão na mesma ordem do texto original.'
      : 'Os números seguem a mesma ordem da lista original.';
  const conteudo =
    pacote.tipo === TYPES.TEXTO
      ? textoSimples(pacote.traducao)
      : listaItens(pacote, pacote.traducao, { detalhes: false });
  return html`<section epub:type="chapter">
<h1>${rotulo('Tradução', pacote)} (${nomeIdioma(destino, pacote)})</h1>
<p class="descricao">${rotulo(descricao, pacote)}</p>
${conteudo}</section>`;
}

/** Capítulos do livro, na ordem de leitura. */
function capitulos(pacote, hoje) {
  const titulo = rotulo(
    typeName(pacote.tipo, { plural: pacote.tipo !== TYPES.TEXTO, maiuscula: true }),
    pacote
  );
  const lista = [
    {
      arquivo: 'conteudo.xhtml',
      titulo,
      idioma: idiomaOrigem(pacote),
      corpo: html`<section epub:type="chapter">
${cabecalho(pacote, hoje)}${reviewCaption(pacote)}<div class="material">
${materialBody(pacote)}</div>
${favoritesSection(pacote)}${sourceSection(pacote)}${secaoChecklist(pacote)}${secaoDica(pacote)}<p class="rodape">${APP.nome} · ${data(hoje, pacote)}</p>
</section>`,
    },
  ];
  if (hasTranslation(pacote)) {
    lista.push({
      arquivo: 'traducao.xhtml',
      titulo: rotulo('Tradução', pacote),
      idioma: idiomaTraducao(pacote),
      corpo: translationBody(pacote),
    });
  }
  return lista;
}

function documentoNav(pacote, lista) {
  const sumario = rotulo('Sumário', pacote);
  return xhtmlDocument({
    titulo: sumario,
    idioma: localeDe(pacote),
    corpo: html`<nav epub:type="toc" id="toc">
<h1>${sumario}</h1>
<ol>
${lista.map((capitulo) => html`<li><a href="${capitulo.arquivo}">${capitulo.titulo}</a></li>\n`)}</ol>
</nav>`,
  });
}

function itemManifesto(capitulo, i) {
  return html`<item id="cap${i + 1}" href="${capitulo.arquivo}" media-type="application/xhtml+xml"/>
`;
}

function documentoOpf(pacote, lista, hoje) {
  const idioma = idiomaOrigem(pacote);
  const assunto = `${APP.nome} - ${nomeTipoEpub(pacote, pacote.tipo !== TYPES.TEXTO)}`;
  const agora = epubDate(hoje);
  return html`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id-livro" xml:lang="${idioma}" prefix="${EPUB_PREFIX}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id-livro">urn:${APP.id}:${pacote.id}</dc:identifier>
<dc:title>${pacote.titulo}</dc:title>
<dc:language>${idioma}</dc:language>
<dc:creator>${APP.nome}</dc:creator>
<dc:contributor>${APP.nome} ${APP.versao}</dc:contributor>
<dc:subject>${assunto}</dc:subject>
<dc:date>${agora}</dc:date>
<meta property="dcterms:modified">${agora}</meta>
<meta property="${PACKAGE_PROPERTY}">${encodePackage(pacote)}</meta>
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
 * @param {object} pacote pacote validado (ver js/pdf/format.js)
 * @param {object} [opcoes]
 * @param {Date} [opcoes.hoje] data de geração
 * @returns {Record<string, string>} caminho → conteúdo
 */
export function buildEpubFiles(pacote, { hoje = new Date() } = {}) {
  const lista = capitulos(pacote, hoje);
  const arquivos = {
    mimetype: EPUB_MIME_TYPE,
    'META-INF/container.xml': CONTAINER,
    'OEBPS/content.opf': String(documentoOpf(pacote, lista, hoje)),
    'OEBPS/nav.xhtml': String(documentoNav(pacote, lista)),
    'OEBPS/estilo.css': STYLESHEET,
  };
  for (const capitulo of lista) {
    arquivos[`OEBPS/${capitulo.arquivo}`] = String(xhtmlDocument(capitulo));
  }
  for (const caminho of Object.keys(arquivos)) arquivos[caminho] = cleanXml(arquivos[caminho]);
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
export function generateEpub(pacote, { zipSync, hoje = new Date() }) {
  const codificador = new TextEncoder();
  const entradas = {};
  for (const [caminho, conteudo] of Object.entries(buildEpubFiles(pacote, { hoje }))) {
    entradas[caminho] = [
      codificador.encode(conteudo),
      { level: caminho === 'mimetype' ? 0 : 6, mtime: hoje },
    ];
  }
  return zipSync(entradas);
}

/**
 * Gera e baixa o EPUB. Retorna o nome do arquivo.
 * @param {object} pacote
 * @param {object} opcoes
 * @param {string} opcoes.nomeArquivo
 * @param {Date} [opcoes.hoje]
 * @param {Function} [opcoes.carregarZip] injetável para testes
 * @param {Function} [opcoes.baixar] injetável para testes
 */
export async function exportEpub(
  pacote,
  { nomeArquivo, hoje = new Date(), carregarZip = getFflate, baixar = downloadFile }
) {
  const { zipSync } = await carregarZip();
  const bytes = generateEpub(pacote, { zipSync, hoje });
  try {
    baixar(new Blob([bytes], { type: EPUB_MIME_TYPE }), nomeArquivo);
  } catch (erro) {
    throw new Error(EPUB_DOWNLOAD_ERROR, { cause: erro });
  }
  return nomeArquivo;
}
