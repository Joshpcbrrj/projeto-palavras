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

import { APP, BASE_LANGUAGES } from '../config.js';
import { downloadFile, html } from '../core/dom.js';
import { formatShortDate } from '../core/utils.js';
import { prepareLanguages, translate } from '../services/i18n.js';
import { NOTEBOOK_MODES, lightCopy, prepareNotebookCopy } from '../study/notebook-copy.js';
import { coverBytes, buildNotebookContent, notebookBaseName } from '../study/notebook-content.js';
import {
  CONTAINER,
  CONTENT_NOTE_STYLESHEET,
  EPUB_DOWNLOAD_ERROR,
  STYLESHEET,
  EPUB_PREFIX,
  EPUB_MIME_TYPE,
  TASKS_STYLESHEET,
  contentNoteHtml,
  materialBody,
  noteBlocksHtml,
  translationBody,
  epubDate,
  xhtmlDocument,
  reviewCaption,
  cleanXml,
  favoritesSection,
  sourceSection,
  hasTranslation,
} from './exporter.js';
import { getFflate } from '../files/compression.js';

/** Propriedade do OPF que guarda o marcador do Caderno. */
export const NOTEBOOK_PROPERTY = 'ap:caderno';
/** Arquivo do pacote com a cópia do JSON no Caderno completo (P10). */
export const NOTEBOOK_COPY_FILE = 'OEBPS/caderno.json';

/** Avisos devolvidos pela geração; nenhum deles impede o EPUB. */
export const EPUB_NOTEBOOK_NOTICES = Object.freeze({
  capa: 'A imagem de capa não pôde ser usada. O EPUB foi gerado com a capa padrão.',
});

const NOTEBOOK_STYLESHEET = `.etiqueta-caderno { color: #6d28d9; font-size: 0.75em; font-weight: bold; letter-spacing: 0.05em; margin: 0 0 0.3em; }
.tipo-conteudo { color: #555; font-size: 1.05em; margin: -0.3em 0 0.8em; }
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
.marca-foraDoEstudo { background: #e5e7eb; color: #374151; }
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
li.repetida .item, p.repetida, p.repetida a { color: #0f766e; }
p.repetida { font-weight: bold; }
.campo-licao, .etiquetas-licao { color: #4b5563; font-size: 0.85em; margin: 0.1em 0; }
`;

/** Estilo da seção de notas (E02), só no EPUB que tem a seção. */
const NOTES_STYLESHEET = `.nota-meta { color: #6b7280; font-size: 0.85em; }
.nota-destino { font-size: 0.85em; }
${TASKS_STYLESHEET}`;

/** O estilo do livro: o das notas e o da Nota de cada conteúdo só entram quando há alguma. */
function bookStylesheet(content) {
  const contentNotes = content.sessoes.some((session) => session.nota);
  return [
    STYLESHEET,
    NOTEBOOK_STYLESHEET,
    contentNotes ? CONTENT_NOTE_STYLESHEET : '',
    content.notas || contentNotes ? NOTES_STYLESHEET : '',
  ].join('');
}

const EXTENSIONS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

const label = (text, ref) => translate(text, ref.idiomaInterface);
const date = (value, ref) => formatShortDate(value, ref.idiomaInterface);
const uppercase = (text, ref) => text.toLocaleUpperCase(ref.idiomaInterface);
// O Caderno validado guarda só o idioma-base (Decisão 22).
const languageName = (base, ref) => label(BASE_LANGUAGES[base].nome, ref);
const lessonFile = (session) => `sessao-${session.number}.xhtml`;

function infoTable(lines, ref) {
  return html`<table class="info">
<tr>${lines.map(([name]) => html`<th>${uppercase(name, ref)}</th>`)}</tr>
<tr>${lines.map(([, value]) => html`<td>${value}</td>`)}</tr>
</table>
`;
}

function coverBody(content, image, ref) {
  const lines = [
    content.criador ? [label('Criado por', ref), content.criador] : null,
    [label('Idioma', ref), languageName(content.idioma, ref)],
    [content.typeLabel, content.typeValue],
    [label('Criado em', ref), date(content.dataCriacao, ref)],
    [label('Atualizado em', ref), date(content.dataAtualizacao, ref)],
    [label('Versão do conteúdo', ref), String(content.versaoConteudo)],
    [label('Conteúdos', ref), String(content.sessoes.length)],
  ].filter(Boolean);
  const top = image
    ? html`<div class="capa-imagem"><img src="${image.arquivo}" alt="${content.titulo}"/></div>
<h1>${content.titulo}</h1>
`
    : html`<div class="capa-padrao"><h1>${content.titulo}</h1></div>
`;
  return html`<section epub:type="cover titlepage">
<p class="etiqueta-caderno">${uppercase(label('Caderno de Estudos', ref), ref)}</p>
${top}<ul>
${lines.map(([name, value]) => html`<li>${name}: ${value}</li>\n`)}</ul>
<p><a href="${content.site}">${content.site}</a></p>
</section>`;
}

/**
 * Calendário de estudo (P9c): tabela com uma linha por semana. Os dias de estudo levam o
 * "x", hoje fica em negrito e cada dia tem o rótulo completo em `title`, então a grade é
 * legível sem cor e sem CSS. Mesmo período do PDF (`buildCalendar`).
 */
function calendarTable(calendar) {
  const classes = (day) =>
    ['dia', day.estudou && 'estudou', day.hoje && 'hoje', day.futuro && 'futuro']
      .filter(Boolean)
      .join(' ');
  const number = (day) => (day.hoje ? html`<strong>${day.number}</strong>` : day.number);
  const mark = (day) => (day.mark ? html` <span class="marca-estudo">${day.mark}</span>` : '');
  return html`<p class="painel-nota">${calendar.period}</p>
<table class="calendario">
<tr><td class="mes"></td>${calendar.cabecalho.map((name) => html`<th scope="col">${name}</th>`)}</tr>
${calendar.weeks.map(
  (week) =>
    html`<tr><td class="mes">${week.month}</td>${week.dias.map(
      (day) =>
        html`<td class="${classes(day)}" title="${day.label}">${number(day)}${mark(day)}</td>`
    )}</tr>\n`
)}</table>
<p class="painel-nota">${calendar.caption}</p>
`;
}

function dashboardSectionBody(section) {
  if (section.calendario) return calendarTable(section.calendario);
  return html`<ul>
${section.lines.map(([name, value]) => html`<li>${name}: ${value}</li>\n`)}</ul>
`;
}

function dashboardBody(dashboard, ref) {
  return html`<section class="painel" epub:type="preface">
<h1>${dashboard.titulo}</h1>
<p class="painel-situacao">${dashboard.stateOn}</p>
<p class="painel-nota">${dashboard.nota}</p>
${dashboard.sections.map(
  (section) => html`<h2>${uppercase(section.titulo, ref)}</h2>
${dashboardSectionBody(section)}${section.notices.map((notice) => html`<p class="painel-aviso">${notice}</p>\n`)}${section.notas.map((note) => html`<p class="painel-nota">${note}</p>\n`)}${section.identificacao ? html`<p class="painel-id">${section.identificacao}</p>\n` : ''}`
)}</section>`;
}

const tocMarks = (marks) =>
  marks.length
    ? html` <span class="marcas">${marks.map(
        (mark) => html`<span class="marca marca-${mark.id}">${mark.texto}</span>`
      )}</span>`
    : '';

/**
 * Campos preenchidos do tipo da lição e etiquetas (E03), um parágrafo "Rótulo: valor" por
 * linha, logo depois da linha do idioma; a recuperação lê cada um de volta.
 */
function lessonExtras(session) {
  const fields = session.fieldLines.map(
    ([name, value]) => html`<p class="campo-licao">${name}: ${value}</p>\n`
  );
  const tags = session.tagsLine
    ? html`<p class="etiquetas-licao">${session.tagsLine.label}: ${session.tagsLine.etiquetas.join(session.tagsLine.separator)}</p>\n`
    : '';
  return html`${fields}${tags}`;
}

function lessonBody(session, ref) {
  const info = [
    [label('Criado em', ref), date(session.dataCriacao, ref)],
    [label('Revisar em', ref), date(session.dataRevisao, ref)],
    [label('Etapa', ref), `${session.etapaRevisao + 1}/${session.totalSteps}`],
    [
      label('Intervalo', ref),
      `${session.intervaloDias} ${label(session.intervaloDias === 1 ? 'dia' : 'dias', ref)}`,
    ],
  ];
  // O aviso das palavras repetidas (P5f) leva ao capítulo da lição de origem.
  const pkg = session.pacote.repetidos
    ? {
        ...session.pacote,
        repetidos: session.pacote.repetidos.map(
          (entry) => entry && { ...entry, href: lessonFile({ number: entry.origem.numero }) }
        ),
      }
    : session.pacote;
  return html`<section epub:type="chapter">
<p class="etiqueta-caderno">${uppercase(session.label, ref)}</p>
<h1>${session.titleLine}</h1>
<p class="tipo-conteudo">${session.typeLine}</p>
${infoTable(info, ref)}<p class="idioma-licao">${session.languageLine}</p>
${lessonExtras(session)}${reviewCaption(pkg)}<div class="material">
${materialBody(pkg, { marcarItens: ref.marcarItens })}</div>
${favoritesSection(pkg)}${sourceSection(pkg)}${hasTranslation(pkg) ? translationBody(pkg) : ''}${contentNoteHtml(session.nota, contentNoteLink(ref))}
</section>`;
}

/** Capítulo da seção de notas (E02) e a âncora de cada nota nele. */
const NOTES_FILE = 'notas.xhtml';
const noteAnchor = (number) => `nota-${number}`;

/**
 * Link interno de uma nota (E02): à lição pelo capítulo dela, à nota pela âncora no capítulo
 * das notas. O rótulo "(Lição 3 · Yesterday)" vai dentro do link, para a recuperação.
 */
function noteLink(span, inner) {
  const { link } = span;
  const href =
    link.destino === 'licao'
      ? lessonFile({ number: link.numero })
      : `${NOTES_FILE}#${noteAnchor(link.numero)}`;
  return html`<a href="${href}">${inner}<span class="nota-destino"> (${link.rotulo})</span></a>`;
}

/** Link quebrado fica como texto (o rótulo só existe no link resolvido). */
const notesLinkHtml = (span, inner) => (span.link.rotulo ? noteLink(span, inner) : inner);

/**
 * Link da Nota de um conteúdo: com a seção "Notas" desligada, a nota geral não está no livro, e o
 * link para ela fica só como texto, com o rótulo.
 */
const contentNoteLink = (ref) => (span, inner) =>
  span.link.rotulo && span.link.destino === 'nota' && !ref.comNotas
    ? html`${inner} (${span.link.rotulo})`
    : notesLinkHtml(span, inner);

/** Capítulo "Notas": cada nota com a etiqueta, o título, as datas e o corpo (Markdown). */
function notesBody(notes, ref) {
  return html`<section epub:type="chapter" class="notas">
<h1>${notes.titulo}</h1>
${notes.itens.map(
  (note) => html`<section id="${noteAnchor(note.number)}">
<p class="etiqueta-caderno">${uppercase(note.label, ref)}</p>
<h2>${note.titulo}</h2>
<p class="nota-meta">${note.meta}</p>
${noteBlocksHtml(note.blocos, notesLinkHtml)}
</section>
`
)}</section>`;
}

/** Entrada do sumário da seção de notas, com uma linha por nota. */
function notesNav(notes) {
  if (!notes) return '';
  return html`<li><a href="${NOTES_FILE}">${notes.titulo}</a><ol>
${notes.itens.map(
  (note) =>
    html`<li><a href="${NOTES_FILE}#${noteAnchor(note.number)}">${note.label} · ${note.titulo}</a></li>\n`
)}</ol></li>
`;
}

function navDocument(content, ref) {
  const toc = label('Sumário', ref);
  return xhtmlDocument({
    titulo: toc,
    idioma: ref.idiomaInterface,
    body: html`<nav epub:type="toc" id="toc">
<h1>${toc}</h1>
<ol class="sumario">
<li><a href="capa.xhtml">${label('Capa', ref)}</a></li>
<li><a href="painel.xhtml">${content.painel.titulo}</a></li>
${content.sessoes.map(
  (session) =>
    html`<li><a href="${lessonFile(session)}"><span class="titulo-sessao">${session.label} · ${session.typeName} · ${session.titulo}</span> <span class="detalhe">${session.revisarEm}</span>${tocMarks(session.marks)}</a></li>\n`
)}${notesNav(content.notas)}</ol>
</nav>`,
  });
}

function opfDocument(content, chapters, image, ref, today, copy) {
  const now = epubDate(today);
  return html`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id-livro" xml:lang="${content.idioma}" prefix="${EPUB_PREFIX}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id-livro">urn:${APP.id}:caderno:${content.caderno.id}</dc:identifier>
<dc:title>${content.titulo}</dc:title>
<dc:language>${content.idioma}</dc:language>
<dc:creator>${content.criador || APP.nome}</dc:creator>
<dc:contributor>${APP.nome} ${APP.versao}</dc:contributor>
<dc:subject>${APP.nome} - ${label('Caderno de Estudos', ref)}</dc:subject>
<dc:date>${now}</dc:date>
<meta property="dcterms:modified">${now}</meta>
<meta property="${NOTEBOOK_PROPERTY}">${copy.marcador}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="estilo" href="estilo.css" media-type="text/css"/>
${image ? html`<item id="capa-imagem" href="${image.arquivo}" media-type="${image.mime}" properties="cover-image"/>\n` : ''}${copy.json ? html`<item id="caderno-dados" href="caderno.json" media-type="application/json"/>\n` : ''}${chapters.map(
    (chapter) =>
      html`<item id="${chapter.id}" href="${chapter.arquivo}" media-type="application/xhtml+xml"/>\n`
  )}</manifest>
<spine>
<itemref idref="${chapters[0].id}"/>
<itemref idref="${chapters[1].id}"/>
<itemref idref="nav"/>
${chapters.slice(2).map((chapter) => html`<itemref idref="${chapter.id}"/>\n`)}</spine>
</package>
`;
}

/**
 * Monta os arquivos do EPUB do Caderno. Função pura: não depende do DOM nem do ZIP.
 * @param {object} notebook
 * @param {object} [options]
 * @param {Date} [options.hoje]
 * @param {string} [options.idiomaInterface]
 * @param {string} [options.evento] lição nova ou editada, para o aviso de pendentes
 * @param {object} [options.copia] cópia preparada por `prepareNotebookCopy` (formato
 *   `epub`); sem ela, o EPUB sai leve, com a identificação gerada em `hoje`
 * @param {boolean} [options.marcarItens] marca cada item com o índice dele (`data-item` e
 *   `data-paragrafo`), para as seções do visualizador do Gerenciar Caderno (Prompt 26); o EPUB
 *   baixado sai sem as marcas
 * @returns {{arquivos: Record<string, string|Uint8Array>, avisos: string[]}}
 *   caminho → conteúdo, com o `mimetype` primeiro
 */
export function buildNotebookEpubFiles(
  notebook,
  {
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    copia: copy = lightCopy(notebook, { hoje: today }),
    marcarItens: marks = false,
  } = {}
) {
  const content = buildNotebookContent(notebook, {
    idiomaInterface: uiLanguage,
    hoje: today,
    evento: event,
    copia: copy,
  });
  const ref = {
    idiomaInterface: content.idiomaInterface,
    marcarItens: marks,
    comNotas: Boolean(content.notas),
  };
  const notices = [];

  let image = null;
  if (content.capa) {
    const bytes = coverBytes(content.capa);
    if (bytes) {
      image = {
        arquivo: `capa.${EXTENSIONS[content.capa.mime]}`,
        mime: content.capa.mime,
        bytes,
      };
    } else {
      notices.push(EPUB_NOTEBOOK_NOTICES.capa);
    }
  }

  const chapters = [
    {
      id: 'capa',
      arquivo: 'capa.xhtml',
      titulo: content.titulo,
      idioma: ref.idiomaInterface,
      body: coverBody(content, image, ref),
    },
    {
      id: 'painel',
      arquivo: 'painel.xhtml',
      titulo: content.painel.titulo,
      idioma: ref.idiomaInterface,
      body: dashboardBody(content.painel, ref),
    },
    ...content.sessoes.map((session) => ({
      id: `sessao${session.number}`,
      arquivo: lessonFile(session),
      titulo: session.titulo,
      idioma: session.pacote.idiomaOrigem,
      body: lessonBody(session, ref),
    })),
    // Notas pessoais (E02): um capítulo depois de todas as lições.
    ...(content.notas
      ? [
          {
            id: 'notas',
            arquivo: NOTES_FILE,
            titulo: content.notas.titulo,
            idioma: ref.idiomaInterface,
            body: notesBody(content.notas, ref),
          },
        ]
      : []),
  ];

  const texts = {
    mimetype: EPUB_MIME_TYPE,
    'META-INF/container.xml': CONTAINER,
    'OEBPS/content.opf': String(opfDocument(content, chapters, image, ref, today, copy)),
    'OEBPS/nav.xhtml': String(navDocument(content, ref)),
    'OEBPS/estilo.css': bookStylesheet(content),
  };
  for (const chapter of chapters) {
    texts[`OEBPS/${chapter.arquivo}`] = String(xhtmlDocument(chapter));
  }
  const files = {};
  for (const [path, text] of Object.entries(texts)) files[path] = cleanXml(text);
  if (image) files[`OEBPS/${image.arquivo}`] = image.bytes;
  // O JSON vai como está: a soma do marcador confere estes mesmos bytes.
  if (copy.json) files[NOTEBOOK_COPY_FILE] = copy.json;
  return { arquivos: files, notices };
}

/**
 * Compacta o EPUB do Caderno. O `mimetype` vai sem compressão, como exige o OCF.
 * @returns {{bytes: Uint8Array, avisos: string[]}}
 */
export function generateNotebookEpub(
  notebook,
  {
    zipSync,
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    copia: copy,
  } = {}
) {
  const { arquivos: files, notices } = buildNotebookEpubFiles(notebook, {
    hoje: today,
    idiomaInterface: uiLanguage,
    evento: event,
    ...(copy ? { copia: copy } : {}),
  });
  const encoder = new TextEncoder();
  const inputs = {};
  for (const [path, content] of Object.entries(files)) {
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    inputs[path] = [data, { level: path === 'mimetype' ? 0 : 6, mtime: today }];
  }
  return { bytes: zipSync(inputs), notices };
}

/**
 * Gera os bytes do EPUB do Caderno no modo escolhido (leve ou completo).
 * @param {object} notebook
 * @param {object} [options]
 * @param {string} [options.modo] `NOTEBOOK_MODES.LEVE` (padrão) ou `NOTEBOOK_MODES.COMPLETO`
 * @returns {Promise<{bytes: Uint8Array, avisos: string[], copia: object}>}
 */
export async function generateNotebookEpubFile(
  notebook,
  {
    modo: mode = NOTEBOOK_MODES.LIGHT,
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    loadZip = getFflate,
  } = {}
) {
  const [{ zipSync }, copy] = await Promise.all([
    loadZip(),
    prepareNotebookCopy(notebook, { modo: mode, formato: 'epub', hoje: today }),
    prepareLanguages([uiLanguage]),
  ]);
  const { bytes, notices } = generateNotebookEpub(notebook, {
    zipSync,
    hoje: today,
    idiomaInterface: uiLanguage,
    evento: event,
    copia: copy,
  });
  return { bytes, notices, copia: copy };
}

/**
 * Gera e baixa o EPUB do Caderno no modo escolhido.
 * @returns {Promise<{nome: string, avisos: string[]}>}
 */
export async function exportNotebookEpub(
  notebook,
  {
    fileName,
    modo: mode = NOTEBOOK_MODES.LIGHT,
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    loadZip = getFflate,
    baixar: download = downloadFile,
  } = {}
) {
  const { bytes, notices } = await generateNotebookEpubFile(notebook, {
    modo: mode,
    hoje: today,
    idiomaInterface: uiLanguage,
    evento: event,
    loadZip,
  });
  const name = fileName || `${notebookBaseName(notebook)}.epub`;
  try {
    download(new Blob([bytes], { type: EPUB_MIME_TYPE }), name);
  } catch (error) {
    throw new Error(EPUB_DOWNLOAD_ERROR, { cause: error });
  }
  return { nome: name, notices };
}
