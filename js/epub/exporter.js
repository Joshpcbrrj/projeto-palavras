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
import { markdownHtml } from '../core/markdown.js';
import { formatShortDate } from '../core/utils.js';
import { encodePackage } from '../contracts/package.js';
import {
  contentFieldLines,
  contentTypeName,
  reopenTip,
  standaloneNote,
} from '../study/content-file.js';
import { prepareLanguages, translate } from '../services/i18n.js';
import { countWords, splitForReading, looksLikeTitle, passageParagraphs } from '../text/extract.js';
import { expandTabs, hasSectionTitles, isChordLine, textLayout } from '../text/verse.js';
import { getFflate } from '../files/compression.js';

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

/** Estilo das letras, poemas e outros textos em versos (Decisão 113), só no livro que tem algum. */
export const VERSE_STYLESHEET = `p.estrofe { margin-top: 1.8em; }
p.cifra { font-family: "Courier New", monospace; font-size: 0.9em; margin-bottom: 0; white-space: pre-wrap; }
p.acordes { break-after: avoid; page-break-after: avoid; }
`;

/** O material é um texto sem títulos de seção, que usa `VERSE_STYLESHEET`? */
export const isVerse = (pkg) => pkg.tipo === TYPES.TEXT && !hasSectionTitles(pkg.tipoConteudo);

// Caracteres que o XML não aceita (controles e substitutos soltos) quebrariam o leitor.
// eslint-disable-next-line no-control-regex
const NON_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
// Pares substitutos válidos (emoji etc.) ou substitutos isolados. Sem "lookbehind",
// que só existe a partir do Safari 16.4: este módulo é carregado com as telas.
const SUBSTITUTES = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g;

/** Remove caracteres inválidos em XML 1.0, preservando todo o resto. */
export function cleanXml(text) {
  return String(text)
    .replace(NON_XML, '')
    .replace(SUBSTITUTES, (passage) => (passage.length === 2 ? passage : ''));
}

/** Data no formato exigido por `dcterms:modified` (UTC, sem milissegundos). */
export function epubDate(date) {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

const localeOf = (pkg) => pkg.idiomaInterface || 'pt-BR';
const sourceLanguage = (pkg) => pkg.idiomaOrigem || pkg.idioma || 'und';
const translationLanguage = (pkg) => pkg.idiomaDestino || 'pt-BR';
const label = (text, pkg) => translate(text, localeOf(pkg));
const date = (value, pkg) => formatShortDate(value, localeOf(pkg));
const uppercase = (text, pkg) => text.toLocaleUpperCase(localeOf(pkg));
const epubTypeName = (pkg, plural = true) => label(typeName(pkg.tipo, { plural }), pkg);

/** Nome do tipo no cabeçalho: o do conteúdo avulso ("Diário"); sem ele, o do modo, como no PDF. */
const headerTypeName = (pkg) => contentTypeName(pkg) ?? epubTypeName(pkg, pkg.tipo !== TYPES.TEXT);

/** Os campos do conteúdo avulso, antes do corpo, como no PDF (sem campos, nada). */
function fieldsSection(pkg) {
  const lines = contentFieldLines(pkg);
  if (!lines.length) return '';
  return html`<div class="campos">
${lines.map(([name, value]) => html`<p class="detalhe">${name}: ${value}</p>\n`)}</div>
`;
}
const languageName = (code, pkg) => label(LANGUAGES[code]?.nome || code, pkg);
const reviewTag = (pkg) =>
  html`<span class="etiqueta">${uppercase(label('Revisar', pkg), pkg)}</span>`;

export function xhtmlDocument({ titulo: title, idioma: language, body }) {
  return html`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${language}" lang="${language}">
<head>
<meta charset="utf-8"/>
<title>${title}</title>
<link rel="stylesheet" type="text/css" href="estilo.css"/>
</head>
<body>
${body}
</body>
</html>
`;
}

/** Título, tipo e idioma, e a faixa "Gerado em · Conteúdo · Revisar em", como no PDF. */
function header(pkg, today) {
  const type = uppercase(headerTypeName(pkg), pkg);
  const amount =
    pkg.tipo === TYPES.TEXT
      ? `${countWords(pkg.texto)} ${label('palavras', pkg)}`
      : `${pkg.itens.length} ${epubTypeName(pkg, true)}`;
  const info = [
    [label('Gerado em', pkg), date(today, pkg)],
    [label('Conteúdo', pkg), amount],
    [label('Revisar em', pkg), pkg.revisao ? date(pkg.revisao.revisarEm, pkg) : '—'],
  ];
  return html`<h1>${pkg.titulo}</h1>
<p class="subtitulo">${type} · ${languageName(pkg.idioma, pkg)}</p>
<table class="info">
<tr>${info.map(([name]) => html`<th>${uppercase(name, pkg)}</th>`)}</tr>
<tr>${info.map(([, value]) => html`<td>${value}</td>`)}</tr>
</table>
`;
}

export function reviewCaption(pkg) {
  const hasReview =
    (pkg.progresso || []).some((item) => item?.nivel === 'fraca') ||
    (pkg.marcacoesTexto?.length || 0) > 0;
  if (!hasReview) return '';
  return html`<p class="legenda">${uppercase(label('Revisar', pkg), pkg)}: ${label('itens destacados precisam de atenção na próxima revisão.', pkg)}</p>
`;
}

/** Contexto, significado, nota e progresso de um item (mesmas linhas do PDF). */
function itemDetails(pkg, index) {
  const line = (name, value) =>
    value ? html`<p class="detalhe">${label(name, pkg)}: ${value}</p>` : '';
  const parts = [
    line('Contexto', pkg.contextos?.[index]),
    line('Significado', pkg.significados?.[index]),
    line('Nota', pkg.notas?.[index]),
  ];
  const review = pkg.progresso?.[index];
  if (review) {
    if (review.nivel === 'fraca') {
      parts.push(
        html`<p class="detalhe alerta">${uppercase(label('Revisar', pkg), pkg)}: ${label('este item precisa de mais prática.', pkg)}</p>`
      );
    }
    const summary = [
      review.revisadoEm ? `${label('Última revisão', pkg)}: ${date(review.revisadoEm, pkg)}` : '',
      review.revisarEm ? `${label('Revisar em', pkg)}: ${date(review.revisarEm, pkg)}` : '',
      review.nivel
        ? `${label('Nível de dificuldade', pkg)}: ${label(review.nivel === 'fraca' ? 'Fraca' : 'Forte', pkg)}`
        : '',
    ]
      .filter(Boolean)
      .join(' · ');
    if (summary) parts.push(html`<p class="detalhe">${summary}</p>`);
  }
  // Só no Caderno (P5f): o aviso do item repetido, com link para o capítulo da origem.
  const repeated = pkg.repetidos?.[index];
  if (repeated) {
    parts.push(
      html`<p class="detalhe repetida"><a href="${repeated.href}">${repeated.aviso}</a></p>`
    );
  }
  return parts;
}

/**
 * Marca de item para o visualizador do Gerenciar Caderno (EPUB), Prompt 26: `data-item` nas
 * palavras e frases e `data-paragrafo` no primeiro elemento de cada parágrafo do Texto (os
 * índices do mapa de páginas). Só sai com `marcarItens`; o EPUB baixado não tem as marcas.
 */
const itemMark = (name, index) =>
  index === null || index === undefined ? '' : html` data-${name}="${index}"`;

function itemList(pkg, items, { details = true, marks = false } = {}) {
  const lines = items.map((item, i) => {
    const classes = details
      ? [pkg.progresso?.[i]?.nivel === 'fraca' && 'revisar', pkg.repetidos?.[i] && 'repetida']
          .filter(Boolean)
          .join(' ')
      : '';
    return html`<li${classes ? html` class="${classes}"` : ''}${itemMark('item', marks ? i : null)}><p class="item">${item || '—'}</p>${details ? itemDetails(pkg, i) : ''}</li>
`;
  });
  return html`<ol class="itens ${pkg.tipo}">
${lines}</ol>
`;
}

/** Classes de uma linha do texto: a cifra, a linha de acordes e o começo de uma estrofe. */
function lineClass(line, { layout, stanza = false, review = false }) {
  const classes = [
    review && 'revisar',
    layout.cifra && 'cifra',
    layout.cifra && !review && isChordLine(line) && 'acordes',
    stanza && 'estrofe',
  ].filter(Boolean);
  return classes.length ? html` class="${classes.join(' ')}"` : '';
}

/** Linha como aparece: na cifra, com os espaços; nos outros textos, sem os das pontas. */
const visibleLine = (line, layout) => (layout.cifra ? expandTabs(line).trimEnd() : line.trim());

/** A linha abre uma estrofe? (depois de uma linha em branco, nos tipos sem títulos de seção) */
const opensStanza = (lines, i, layout) =>
  !layout.titulos && i > 0 && !lines[i - 1].trim() && lines.slice(0, i).some((l) => l.trim());

function paragraphOrTitle(lines, i, layout, index = null) {
  const mark = itemMark('paragrafo', index);
  const line = visibleLine(lines[i], layout);
  return layout.titulos && i > 0 && looksLikeTitle(line)
    ? html`<h2${mark}>${line}</h2>
`
    : html`<p${lineClass(line, { layout, stanza: opensStanza(lines, i, layout) })}${mark}>${line}</p>
`;
}

function plainText(text, type, { marks = false } = {}) {
  const layout = textLayout(text, type);
  let paragraphIndex = 0;
  return String(text ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .flatMap((paragraph, i, lines) =>
      paragraph.trim() ? [paragraphOrTitle(lines, i, layout, marks ? paragraphIndex++ : null)] : []
    );
}

/** Texto com trechos marcados para revisar (mesma divisão em trechos do PDF). */
function markedText(pkg, { marks = false } = {}) {
  const original = String(pkg.texto).replace(/\r\n?/g, '\n');
  const layout = textLayout(original, pkg.tipoConteudo);
  const passages = splitForReading(original, { idioma: sourceLanguage(pkg) });
  const reviewMarks = new Set(pkg.marcacoesTexto);
  const output = [];
  let passageIndex = 0;
  let paragraphStart = 0;
  let paragraphIndex = 0;
  const lines = original.split('\n');
  for (const [i, paragraph] of lines.entries()) {
    const paragraphEnd = paragraphStart + paragraph.length;
    if (paragraph.trim()) {
      // A marca do parágrafo vai só no primeiro elemento dele.
      let index = marks ? paragraphIndex : null;
      const mark = () => {
        const value = index;
        index = null;
        return itemMark('paragrafo', value);
      };
      paragraphIndex++;
      while (passageIndex < passages.length && passages[passageIndex].inicio < paragraphStart) {
        passageIndex++;
      }
      const parts = [];
      while (passageIndex < passages.length && passages[passageIndex].inicio < paragraphEnd) {
        parts.push({ ...passages[passageIndex], indice: passageIndex });
        passageIndex++;
      }
      if (!parts.some((part) => reviewMarks.has(part.indice))) {
        output.push(paragraphOrTitle(lines, i, layout, index));
      } else {
        // Trechos seguidos sem marcação ficam juntos num parágrafo; os marcados, destacados.
        let normal = [];
        // O espaço da estrofe também vai só no primeiro elemento do parágrafo.
        let stanza = opensStanza(lines, i, layout);
        const classes = (review) => {
          const value = lineClass(paragraph, { layout, stanza, review });
          stanza = false;
          return value;
        };
        const closeNormally = () => {
          if (normal.length)
            output.push(html`<p${classes(false)}${mark()}>${normal.join(' ')}</p>\n`);
          normal = [];
        };
        for (const part of parts) {
          // Na cifra, o trecho que é a linha toda sai com os espaços do começo dela.
          const passage =
            layout.cifra && parts.length === 1
              ? visibleLine(paragraph, layout)
              : original.slice(part.inicio, part.fim).trim();
          if (!reviewMarks.has(part.indice)) {
            normal.push(passage);
            continue;
          }
          closeNormally();
          output.push(html`<p${classes(true)}${mark()}>${reviewTag(pkg)}${passage}</p>\n`);
        }
        closeNormally();
      }
    }
    paragraphStart = paragraphEnd + 1;
  }
  return output;
}

/** Original e tradução lado a lado, trecho a trecho. */
function alignedText(pkg, { marks = false } = {}) {
  const origin = sourceLanguage(pkg);
  const target = translationLanguage(pkg);
  const reviewMarks = new Set(pkg.marcacoesTexto || []);
  const passages = splitForReading(pkg.texto, { idioma: origin });
  const paragraphs = marks ? passageParagraphs(pkg.texto, passages) : [];
  return passages.map((passage, index) => {
    const review = reviewMarks.has(index);
    const paragraph = paragraphs[index];
    const first = marks && paragraph >= 0 && paragraphs.indexOf(paragraph) === index;
    return html`<div class="par${review ? ' revisar' : ''}"${itemMark('paragrafo', first ? paragraph : null)}>${review ? reviewTag(pkg) : ''}<p class="rotulo-par">${label('Original', pkg)}</p><p xml:lang="${origin}" lang="${origin}">${pkg.texto.slice(passage.inicio, passage.fim).trim()}</p><p class="rotulo-par">${label('Tradução', pkg)}</p><p xml:lang="${target}" lang="${target}">${pkg.traducaoAlinhada[index]}</p></div>
`;
  });
}

/**
 * Corpo do material. Com `marcarItens` (visualizador do Gerenciar Caderno), cada item leva a
 * marca do índice dele (`itemMark`).
 */
export function materialBody(pkg, { marcarItens: marks = false } = {}) {
  if (pkg.tipo !== TYPES.TEXT) return itemList(pkg, pkg.itens, { marks });
  if (pkg.traducaoAlinhada?.length) return alignedText(pkg, { marks });
  if (pkg.marcacoesTexto?.length) return markedText(pkg, { marks });
  return plainText(pkg.texto, pkg.tipoConteudo, { marks });
}

export function favoritesSection(pkg) {
  if (pkg.tipo === TYPES.TEXT || !pkg.incluirFavoritos) return '';
  const favorites = pkg.itens.filter((_, index) => pkg.favoritos?.[index]);
  if (!favorites.length) return '';
  return html`<section class="favoritos">
<h2>${label('Minhas palavras importantes', pkg)}</h2>
<ol>${favorites.map((item) => html`<li><strong>${item}</strong></li>`)}</ol>
</section>
`;
}

export function sourceSection(pkg) {
  const { fonte: source } = pkg;
  if (!source) return '';
  const parts = [`${label('Fonte', pkg)}: ${source.nome || ''}`.trim()];
  if (source.titulo) parts.push(`"${source.titulo}"`);
  if (source.licenca) parts.push(`${label('Licença', pkg)} ${source.licenca}`);
  return html`<p class="fonte">${parts.join(' — ')}${source.url ? html`<br/><a href="${source.url}">${source.url}</a>` : ''}</p>
`;
}

/** Estilo do checkbox das notas (E02 e a Nota de cada conteúdo), só no EPUB que as tem. */
export const TASKS_STYLESHEET = `ul.tarefas { list-style: none; padding-left: 0.5em; }
.tarefa { font-family: monospace; }
`;

/** Estilo da Nota de cada conteúdo, só no EPUB que tem alguma. */
export const CONTENT_NOTE_STYLESHEET = `h1.nota-conteudo { font-size: 1.25em; margin: 1.4em 0 0.4em; }
`;

/** O corpo de uma nota: o Markdown a partir do `h3`, com o checkbox como texto. */
export const noteBlocksHtml = (blocks, link) =>
  markdownHtml(blocks, {
    tituloBase: 3,
    link,
    checkbox: (marked) => html`<span class="tarefa">${marked ? '[x]' : '[ ]'}</span> `,
  });

/**
 * A Nota de um conteúdo (Prompt 3, parte 2b), a última seção dele. O título é um `h1`, como o da
 * tradução: o texto da pessoa nunca usa esse nível, e por isso a recuperação a reconhece.
 * @param {{titulo: string, blocos: object[]}|null} note montagem de `contentNoteSection`
 * @param {Function} [link] desenho do link interno; no avulso, só o texto dele
 */
export function contentNoteHtml(note, link = (_span, inner) => inner) {
  if (!note) return '';
  return html`<section>
<h1 class="nota-conteudo">${note.titulo}</h1>
${noteBlocksHtml(note.blocos, link)}
</section>
`;
}

function checklistSection(pkg) {
  const items = [
    'Estudei',
    'Compreendi sem consultar',
    'Lembrei sem consultar',
    'Preciso revisar novamente',
  ];
  return html`<section class="checklist">
<h2>${label('Checklist da revisão — marque durante o estudo', pkg)}</h2>
<ul>${items.map((item) => html`<li>☐ ${label(item, pkg)}</li>`)}</ul>
<p class="nota">${label('As marcações manuais não atualizam os metadados do arquivo.', pkg)}</p>
</section>
`;
}

function tipSection(pkg) {
  const tip = reopenTip(pkg, 'EPUB');
  return html`<section class="dica">
<h2>${label(tip.titulo, pkg)}</h2>
<p>${label(tip.texto, pkg)}</p>
</section>
`;
}

export function hasTranslation(pkg) {
  return pkg.tipo === TYPES.TEXT
    ? Boolean(String(pkg.traducao ?? '').trim())
    : Array.isArray(pkg.traducao) && pkg.traducao.length > 0;
}

export function translationBody(pkg) {
  const target = translationLanguage(pkg);
  const description =
    pkg.tipo === TYPES.TEXT
      ? 'Os parágrafos e títulos estão na mesma ordem do texto original.'
      : 'Os números seguem a mesma ordem da lista original.';
  const content =
    pkg.tipo === TYPES.TEXT
      ? plainText(pkg.traducao, pkg.tipoConteudo)
      : itemList(pkg, pkg.traducao, { details: false });
  return html`<section epub:type="chapter">
<h1>${label('Tradução', pkg)} (${languageName(target, pkg)})</h1>
<p class="descricao">${label(description, pkg)}</p>
${content}</section>`;
}

/** Capítulos do livro, na ordem de leitura. */
function chapters(pkg, today) {
  // A Nota é a última parte do conteúdo: logo depois dele ou, com a tradução num capítulo
  // próprio, depois dela.
  const translated = hasTranslation(pkg);
  const note = contentNoteHtml(standaloneNote(pkg));
  const title = pkg.tipoConteudo
    ? uppercase(headerTypeName(pkg), pkg)
    : label(typeName(pkg.tipo, { plural: pkg.tipo !== TYPES.TEXT, uppercase: true }), pkg);
  const list = [
    {
      arquivo: 'conteudo.xhtml',
      titulo: title,
      idioma: sourceLanguage(pkg),
      body: html`<section epub:type="chapter">
${header(pkg, today)}${fieldsSection(pkg)}${reviewCaption(pkg)}<div class="material">
${materialBody(pkg)}</div>
${favoritesSection(pkg)}${sourceSection(pkg)}${translated ? '' : note}${pkg.tipoConteudo ? '' : checklistSection(pkg)}${tipSection(pkg)}<p class="rodape">${APP.nome} · ${date(today, pkg)}</p>
</section>`,
    },
  ];
  if (translated) {
    list.push({
      arquivo: 'traducao.xhtml',
      titulo: label('Tradução', pkg),
      idioma: translationLanguage(pkg),
      body: html`${translationBody(pkg)}${note}`,
    });
  }
  return list;
}

function navDocument(pkg, list) {
  const toc = label('Sumário', pkg);
  return xhtmlDocument({
    titulo: toc,
    idioma: localeOf(pkg),
    body: html`<nav epub:type="toc" id="toc">
<h1>${toc}</h1>
<ol>
${list.map((chapter) => html`<li><a href="${chapter.arquivo}">${chapter.titulo}</a></li>\n`)}</ol>
</nav>`,
  });
}

function manifestItem(chapter, i) {
  return html`<item id="cap${i + 1}" href="${chapter.arquivo}" media-type="application/xhtml+xml"/>
`;
}

function opfDocument(pkg, list, today) {
  const language = sourceLanguage(pkg);
  const subject = `${APP.nome} - ${headerTypeName(pkg)}`;
  const now = epubDate(today);
  return html`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id-livro" xml:lang="${language}" prefix="${EPUB_PREFIX}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id-livro">urn:${APP.id}:${pkg.id}</dc:identifier>
<dc:title>${pkg.titulo}</dc:title>
<dc:language>${language}</dc:language>
<dc:creator>${APP.nome}</dc:creator>
<dc:contributor>${APP.nome} ${APP.versao}</dc:contributor>
<dc:subject>${subject}</dc:subject>
<dc:date>${now}</dc:date>
<meta property="dcterms:modified">${now}</meta>
<meta property="${PACKAGE_PROPERTY}">${encodePackage(pkg)}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="estilo" href="estilo.css" media-type="text/css"/>
${list.map(manifestItem)}</manifest>
<spine>
${list.map((_chapter, i) => html`<itemref idref="cap${i + 1}"/>\n`)}</spine>
</package>
`;
}

/**
 * Monta os arquivos do EPUB, na ordem exigida (o `mimetype` sempre primeiro).
 * Função pura: não depende do DOM nem da biblioteca de ZIP.
 * @param {object} pkg pacote validado (ver js/contracts/package.js)
 * @param {object} [options]
 * @param {Date} [options.hoje] data de geração
 * @returns {Record<string, string>} caminho → conteúdo
 */
export function buildEpubFiles(pkg, { hoje: today = new Date() } = {}) {
  const list = chapters(pkg, today);
  const files = {
    mimetype: EPUB_MIME_TYPE,
    'META-INF/container.xml': CONTAINER,
    'OEBPS/content.opf': String(opfDocument(pkg, list, today)),
    'OEBPS/nav.xhtml': String(navDocument(pkg, list)),
    'OEBPS/estilo.css': [
      STYLESHEET,
      isVerse(pkg) ? VERSE_STYLESHEET : '',
      pkg.notaConteudo ? CONTENT_NOTE_STYLESHEET + TASKS_STYLESHEET : '',
    ].join(''),
  };
  for (const chapter of list) {
    files[`OEBPS/${chapter.arquivo}`] = String(xhtmlDocument(chapter));
  }
  for (const path of Object.keys(files)) files[path] = cleanXml(files[path]);
  return files;
}

/**
 * Compacta os arquivos do EPUB. O `mimetype` vai sem compressão, como exige o OCF.
 * @param {object} pkg
 * @param {object} options
 * @param {Function} options.zipSync função `zipSync` do fflate
 * @param {Date} [options.hoje]
 * @returns {Uint8Array}
 */
export function generateEpub(pkg, { zipSync, hoje: today = new Date() }) {
  const encoder = new TextEncoder();
  const inputs = {};
  for (const [path, content] of Object.entries(buildEpubFiles(pkg, { hoje: today }))) {
    inputs[path] = [encoder.encode(content), { level: path === 'mimetype' ? 0 : 6, mtime: today }];
  }
  return zipSync(inputs);
}

/**
 * Gera e baixa o EPUB. Retorna o nome do arquivo.
 * @param {object} pkg
 * @param {object} options
 * @param {string} options.nomeArquivo
 * @param {Date} [options.hoje]
 * @param {Function} [options.carregarZip] injetável para testes
 * @param {Function} [options.baixar] injetável para testes
 */
export async function exportEpub(
  pkg,
  { fileName, hoje: today = new Date(), loadZip = getFflate, baixar: download = downloadFile }
) {
  // Os rótulos seguem o idioma da interface do pacote, que pode não ser o da tela.
  const [{ zipSync }] = await Promise.all([loadZip(), prepareLanguages([pkg.idiomaInterface])]);
  const bytes = generateEpub(pkg, { zipSync, hoje: today });
  try {
    download(new Blob([bytes], { type: EPUB_MIME_TYPE }), fileName);
  } catch (error) {
    throw new Error(EPUB_DOWNLOAD_ERROR, { cause: error });
  }
  return fileName;
}
