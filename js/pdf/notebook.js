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

import { APP, BASE_LANGUAGES } from '../config.js';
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
  fitsLatin1,
} from './exporter.js';
import { downloadFile } from '../core/dom.js';
import { getJsPdf } from './libs.js';
import { createRasterizer } from './raster.js';
import { drawNotes } from './notes.js';

const COVER_IMAGE_HEIGHT = 110;
const NUMBER_WIDTH = 16;

/** Avisos devolvidos pela geração; nenhum deles impede o PDF. */
export const PDF_NOTEBOOK_NOTICES = Object.freeze({
  capa: 'A imagem de capa não pôde ser usada. O PDF foi gerado com a capa padrão.',
});

// O Caderno validado guarda só o idioma-base (Decisão 22).
const languageName = (base, ref) => label(BASE_LANGUAGES[base].nome, ref);

function drawCoverImage(esc, cover) {
  const { doc } = esc;
  if (!coverBytes(cover)) throw new Error('Imagem com conteúdo inválido.');
  const { width, height } = doc.getImageProperties(cover.dataUrl);
  if (!(width > 0 && height > 0)) throw new Error('Imagem sem dimensões.');
  const scale = Math.min(CONTENT_WIDTH / width, COVER_IMAGE_HEIGHT / height);
  const boxWidth = width * scale;
  const boxHeight = height * scale;
  doc.addImage(
    cover.dataUrl,
    cover.formato,
    MARGIN + (CONTENT_WIDTH - boxWidth) / 2,
    esc.y,
    boxWidth,
    boxHeight
  );
  esc.y += boxHeight + 8;
}

/** Capa sem imagem: faixa colorida com o título. */
function drawDefaultCover(esc, content) {
  const { doc } = esc;
  doc.setFillColor(...COLOR.primaryLight);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, COVER_IMAGE_HEIGHT, 4, 4, 'F');
  const title = esc.block(content.titulo, {
    size: 26,
    bold: true,
    color: COLOR.primary,
    width: CONTENT_WIDTH - 24,
  });
  const titleHeight = Math.min(title.height, COVER_IMAGE_HEIGHT - 16);
  title.draw(MARGIN + 12, esc.y + (COVER_IMAGE_HEIGHT - titleHeight) / 2);
  esc.y += COVER_IMAGE_HEIGHT + 8;
}

function drawCover(esc, content, ref, notices) {
  const { doc } = esc;
  doc.setFillColor(...COLOR.primary);
  doc.rect(0, 0, A4.width, 8, 'F');
  esc.y = MARGIN + 4;
  const tag = esc.block(label('Caderno de Estudos', ref).toLocaleUpperCase(), {
    size: 10,
    bold: true,
    color: COLOR.primary,
  });
  tag.draw(MARGIN, esc.y);
  esc.y += tag.height + 4;

  let usedImage = false;
  if (content.capa) {
    try {
      drawCoverImage(esc, content.capa);
      usedImage = true;
    } catch {
      notices.push(PDF_NOTEBOOK_NOTICES.capa);
    }
  }
  if (!usedImage) drawDefaultCover(esc, content);

  if (usedImage) {
    const title = esc.block(content.titulo, { size: 24, bold: true });
    title.draw(MARGIN, esc.y);
    esc.y += title.height + 6;
  }

  const lines = [
    content.criador ? [label('Criado por', ref), content.criador] : null,
    [label('Idioma', ref), languageName(content.idioma, ref)],
    [content.typeLabel, content.typeValue],
    [label('Criado em', ref), pdfDate(content.dataCriacao, ref)],
    [label('Atualizado em', ref), pdfDate(content.dataAtualizacao, ref)],
    [label('Versão do conteúdo', ref), String(content.versaoConteudo)],
    [label('Lições', ref), String(content.sessoes.length)],
  ].filter(Boolean);
  for (const [name, value] of lines) {
    const block = esc.block(`${name}: ${value}`, { size: 11, color: COLOR.texto });
    block.draw(MARGIN, esc.y);
    esc.y += block.height + 1.5;
  }

  esc.y += 4;
  const link = esc.block(content.site, { size: 10, color: COLOR.primary });
  link.draw(MARGIN, esc.y);
  doc.link(MARGIN, esc.y, CONTENT_WIDTH, link.height, { url: content.site });
  esc.y += link.height;
}

/** Escreve um bloco de texto na posição atual, com quebra de página se preciso. */
function write(esc, text, style, after = 1.5) {
  const block = esc.block(text, style);
  esc.ensureSpace(block.height);
  block.draw(MARGIN, esc.y);
  esc.y += block.height + after;
}

/** Medidas da grade do calendário de estudo (mm). */
const CALENDAR = { label: 28, width: 14, height: 9, cabecalho: 5.5 };

/** Cores das marcas do sumário: texto e fundo. A marca sempre leva texto além da cor. */
const MARK_COLORS = {
  atrasada: { texto: [185, 28, 28], background: [254, 226, 226] },
  hoje: { texto: [146, 64, 14], background: [254, 243, 199] },
  pendente: { texto: COLOR.primary, background: COLOR.primaryLight },
  // Lição fora do estudo (E01): cinza neutro, sem cor de cobrança.
  foraDoEstudo: { texto: [55, 65, 81], background: [229, 231, 235] },
};

/**
 * Calendário de estudo (P9c): uma linha por semana, com o mês à esquerda, o número do dia
 * em cada quadrado e um "x" nos dias de estudo, para ser legível impresso sem cor. Hoje
 * tem borda grossa e número em negrito; os dias que ainda não chegaram, borda tracejada.
 * O calendário ocupa uma página própria, logo antes do sumário, então a grade nunca se
 * divide e as páginas do painel não mudam com o tamanho das outras seções.
 */
function drawCalendar(esc, calendar) {
  const { doc } = esc;
  const period = esc.block(calendar.period, { size: 9, color: COLOR.soft });
  const caption = esc.block(calendar.caption, { size: 9, color: COLOR.soft });
  period.draw(MARGIN, esc.y);
  esc.y += period.height + 1.5;

  const x0 = MARGIN + CALENDAR.label;
  calendar.cabecalho.forEach((name, i) => {
    esc
      .block(name, { size: 8, bold: true, color: COLOR.soft, width: CALENDAR.width - 1 })
      .draw(x0 + i * CALENDAR.width + 1, esc.y);
  });
  esc.y += CALENDAR.cabecalho;

  for (const week of calendar.weeks) {
    if (week.month) {
      esc
        .block(week.month, { size: 8.5, bold: true, width: CALENDAR.label - 3 })
        .draw(MARGIN, esc.y + 2.2);
    }
    week.dias.forEach((day, i) => {
      const x = x0 + i * CALENDAR.width;
      const boxWidth = CALENDAR.width - 1;
      const boxHeight = CALENDAR.height - 1;
      doc.setFillColor(...(day.estudou ? COLOR.primaryLight : COLOR.white));
      doc.setDrawColor(...(day.hoje ? COLOR.texto : day.estudou ? COLOR.primary : COLOR.linha));
      doc.setLineWidth(day.hoje ? 0.7 : 0.25);
      if (day.futuro) doc.setLineDashPattern([0.8, 0.8], 0);
      doc.rect(x, esc.y, boxWidth, boxHeight, 'FD');
      if (day.futuro) doc.setLineDashPattern([], 0);
      esc
        .block(day.number, {
          size: 8,
          bold: day.hoje,
          color: day.futuro ? COLOR.soft : COLOR.texto,
        })
        .draw(x + 1, esc.y + 0.8);
      if (day.mark) {
        esc
          .block(day.mark, { size: 12, bold: true, color: COLOR.primary })
          .draw(x + boxWidth - 4.2, esc.y + boxHeight - 5.6);
      }
    });
    esc.y += CALENDAR.height;
  }
  doc.setLineWidth(0.2);
  esc.y += 2;
  caption.draw(MARGIN, esc.y);
  esc.y += caption.height + 1.5;
}

/** Painel de estudo antes do sumário: as seções montadas em `buildDashboard`. */
function drawDashboard(esc, dashboard) {
  esc.newPage();
  write(esc, dashboard.titulo, { size: 16, bold: true, color: COLOR.primary }, 2);
  write(esc, dashboard.stateOn, { size: 12, bold: true }, 1);
  write(esc, dashboard.nota, { size: 9, color: COLOR.soft }, 5);
  for (const section of dashboard.sections) {
    if (section.calendario) esc.newPage();
    write(
      esc,
      section.titulo.toLocaleUpperCase(),
      { size: 10, bold: true, color: COLOR.primary },
      2
    );
    if (section.calendario) drawCalendar(esc, section.calendario);
    for (const [name, value] of section.lines) {
      write(esc, `${name}: ${value}`, { size: 11, color: COLOR.texto });
    }
    for (const notice of section.notices) {
      write(esc, notice, { size: 11, bold: true, color: COLOR.primary });
    }
    for (const note of section.notas) write(esc, note, { size: 9, color: COLOR.soft });
    // Identificação (P10): só caracteres latinos, então continua texto em qualquer idioma.
    if (section.identificacao) {
      write(esc, section.identificacao, { size: 8, color: COLOR.soft });
    }
    esc.y += 4;
  }
}

const MARK_HEIGHT = 4.6;

/** Etiquetas das marcas (atrasada, para hoje, pendente), lado a lado, com texto e cor. */
function prepareMarks(esc, marks) {
  const tags = marks.map((mark) => ({
    mark,
    block: esc.block(mark.texto.toLocaleUpperCase(), {
      size: 7,
      bold: true,
      color: MARK_COLORS[mark.id].texto,
      width: 60,
    }),
  }));
  return {
    height: tags.length ? MARK_HEIGHT + 1 : 0,
    draw: (x, y) => {
      let position = x;
      for (const { mark, block } of tags) {
        const boxWidth = block.width + 3;
        esc.doc.setFillColor(...MARK_COLORS[mark.id].background);
        esc.doc.roundedRect(position, y, boxWidth, MARK_HEIGHT, 1.2, 1.2, 'F');
        block.draw(position + 1.5, y + (MARK_HEIGHT - block.height) / 2);
        position += boxWidth + 2;
      }
    },
  };
}

/**
 * Prepara as entradas do sumário (medidas antes de desenhar): "Lição {n} · Tipo · nome" (o
 * tipo da lição, E03; nos tipos de hoje, o nome do modo), a data de revisão por extenso e as
 * marcas (P9c).
 */
function prepareToc(esc, lessons) {
  const boxWidth = CONTENT_WIDTH - NUMBER_WIDTH - 4;
  return lessons.map((session) => {
    const title = esc.block(`${session.label} · ${session.typeName} · ${session.titulo}`, {
      size: 11,
      bold: true,
      width: boxWidth,
    });
    const detail = esc.block(session.revisarEm, { size: 9, color: COLOR.soft, width: boxWidth });
    const marks = prepareMarks(esc, session.marks);
    const boxHeight = title.height + detail.height + marks.height + 4;
    return { sessao: session, titulo: title, detail, marks, height: boxHeight };
  });
}

/** Chave da página de uma nota no mapa de páginas iniciais do sumário e dos links. */
const noteKey = (id) => `nota:${id}`;

/**
 * Entradas do sumário da seção de notas (E02): "Notas", que leva à primeira nota, e uma
 * linha "Nota N · título" por nota.
 */
function prepareNotesToc(esc, notes) {
  const boxWidth = CONTENT_WIDTH - NUMBER_WIDTH - 4;
  const none = { height: 0, draw: () => {} };
  const entry = (key, block, after) => ({
    sessao: { id: key },
    titulo: block,
    detail: none,
    marks: none,
    height: block.height + after,
  });
  return [
    entry(
      noteKey(notes.itens[0].id),
      esc.block(notes.titulo, { size: 11, bold: true, width: boxWidth }),
      3
    ),
    ...notes.itens.map((note) =>
      entry(
        noteKey(note.id),
        esc.block(`${note.label} · ${note.titulo}`, { size: 10, width: boxWidth }),
        3
      )
    ),
  ];
}

/** Distribui as entradas do sumário em páginas. */
function paginateToc(esc, inputs, titleHeight) {
  const available = esc.limit - MARGIN - titleHeight;
  const pages = [[]];
  let used = 0;
  for (const input of inputs) {
    if (used + input.height > available && pages.at(-1).length) {
      pages.push([]);
      used = 0;
    }
    pages.at(-1).push(input);
    used += input.height;
  }
  return pages;
}

function drawToc(esc, tocPages, firstPage, startOf, ref) {
  const { doc } = esc;
  tocPages.forEach((inputs, i) => {
    doc.setPage(firstPage + i);
    esc.y = MARGIN;
    const title = esc.block(label('Sumário', ref), {
      size: 16,
      bold: true,
      color: COLOR.primary,
    });
    title.draw(MARGIN, esc.y);
    esc.y += title.height + 4;
    for (const input of inputs) {
      const page = startOf.get(input.sessao.id);
      input.titulo.draw(MARGIN, esc.y);
      input.detail.draw(MARGIN, esc.y + input.titulo.height + 0.5);
      input.marks.draw(MARGIN, esc.y + input.titulo.height + input.detail.height + 1);
      esc
        .block(String(page), { size: 11, bold: true, width: NUMBER_WIDTH })
        .draw(A4.width - MARGIN - NUMBER_WIDTH + 8, esc.y);
      doc.link(MARGIN, esc.y, CONTENT_WIDTH, input.height - 2, { pageNumber: page });
      doc.setDrawColor(...COLOR.linha);
      doc.line(MARGIN, esc.y + input.height - 1.5, A4.width - MARGIN, esc.y + input.height - 1.5);
      esc.y += input.height;
    }
  });
}

function drawLessonHeader(esc, session, ref) {
  const { doc } = esc;
  const tag = esc.block(
    `${label(`Lição ${session.number}`, ref)} · ${session.typeName}`.toLocaleUpperCase(),
    { size: 9, bold: true, color: COLOR.primary }
  );
  tag.draw(MARGIN, esc.y);
  esc.y += tag.height + 1;
  const title = esc.block(session.titulo, { size: 18, bold: true });
  title.draw(MARGIN, esc.y);
  esc.y += title.height + 3;

  const columns = [
    [label('Criado em', ref), pdfDate(session.dataCriacao, ref)],
    [label('Revisar em', ref), pdfDate(session.dataRevisao, ref)],
    [label('Etapa', ref), `${session.etapaRevisao + 1}/${session.totalSteps}`],
    [
      label('Intervalo', ref),
      `${session.intervaloDias} ${label(session.intervaloDias === 1 ? 'dia' : 'dias', ref)}`,
    ],
  ];
  const boxWidth = CONTENT_WIDTH / columns.length;
  const boxHeight = 15;
  doc.setFillColor(...COLOR.background);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, boxHeight, 2, 2, 'F');
  columns.forEach(([name, value], i) => {
    const x = MARGIN + 4 + i * boxWidth;
    esc
      .block(name.toLocaleUpperCase(), { size: 7, color: COLOR.soft, width: boxWidth - 6 })
      .draw(x, esc.y + 2.5);
    esc.block(value, { size: 10, bold: true, width: boxWidth - 6 }).draw(x, esc.y + 7);
  });
  esc.y += boxHeight + 3;
  // Variante da lição (Decisão 22): "Idioma: Inglês (Reino Unido)", lida pela recuperação.
  const language = esc.block(session.languageLine, { size: 9, color: COLOR.soft });
  language.draw(MARGIN, esc.y);
  esc.y += language.height + 1;
  drawLessonExtras(esc, session);
  esc.y += 3;
}

/** Tamanho das linhas do idioma, dos campos e das etiquetas no início da lição. */
const EXTRA_SIZE = 9;

/**
 * Uma linha "Rótulo: valor" do início da lição (E03). O rótulo sai sempre em texto; um valor
 * fora do Latin-1 sai como imagem ao lado dele (o rasterizador de `js/pdf/raster.js`), então
 * a recuperação acha o rótulo sem valor e registra a perda.
 */
function drawExtraLine(esc, name, value) {
  const style = { size: EXTRA_SIZE, color: COLOR.soft };
  if (fitsLatin1(value) || !esc.rasterize) {
    const block = esc.block(`${name}: ${value}`, style);
    esc.ensureSpace(block.height);
    block.draw(MARGIN, esc.y);
    esc.y += block.height + 0.5;
    return;
  }
  const head = esc.block(`${name}:`, style);
  const body = esc.block(value, { ...style, width: CONTENT_WIDTH - head.width - 2 });
  const height = Math.max(head.height, body.height);
  esc.ensureSpace(height);
  head.draw(MARGIN, esc.y);
  body.draw(MARGIN + head.width + 2, esc.y);
  esc.y += height + 0.5;
}

/** Campos preenchidos do tipo da lição e etiquetas (E03), logo depois da linha do idioma. */
function drawLessonExtras(esc, session) {
  for (const [name, value] of session.fieldLines) drawExtraLine(esc, name, value);
  if (session.tagsLine) {
    const { label: name, etiquetas: tags, separator } = session.tagsLine;
    drawExtraLine(esc, name, tags.join(separator));
  }
}

/**
 * Páginas de uma lição no mapa (Prompt 24), contadas a partir do início da lição: o painel,
 * o calendário e o sumário mudam de tamanho (Caderno leve e completo) e não mudam o mapa.
 * Cada página traz os índices dos itens (ou parágrafos, no Texto) que aparecem nela, em
 * ordem; as páginas da tradução e dos favoritos ficam sem itens, com a seção.
 */
function lessonPages({ itemPages, sections }, start, end) {
  const result = [];
  for (let page = start; page <= end; page++) {
    const section = sections.filter((s) => s.page <= page).at(-1)?.secao ?? 'itens';
    const items = [...(itemPages.get(page) ?? [])].sort((a, b) => a - b);
    result.push({ pagina: page - start + 1, secao: section, itens: items });
  }
  return result;
}

/**
 * Mapa de páginas do PDF do Caderno (Prompt 24): para cada lição, que itens aparecem em cada
 * página, contadas a partir do início da lição. Depende do Caderno, do idioma da interface e
 * do desenho do texto (o rasterizador de escrita não latina); não depende do modo (leve ou
 * completo) nem da data. O PDF e o EPUB usam o mesmo mapa, calculado com os mesmos
 * parâmetros. "Apagar página" (`removePage`, em `js/study/notebook-manage.js`) usa este mapa.
 * @param {object} notebook
 * @param {{jsPDF: Function, rasterize?: Function|null, idiomaInterface?: string}} options
 * @returns {{id: string, numero: number, paginas: {pagina: number, secao: string, itens: number[]}[]}[]}
 */
export function notebookPageMap(notebook, { jsPDF, rasterize, idiomaInterface: uiLanguage } = {}) {
  const { pages } = generateNotebookDocument(notebook, {
    jsPDF,
    idiomaInterface: uiLanguage,
    ...(rasterize === undefined ? {} : { rasterize }),
  });
  return pages.map(({ id, number, paginas }) => ({ id, numero: number, paginas }));
}

/**
 * Gera o documento PDF do Caderno.
 * @param {object} notebook Caderno (validado na montagem)
 * @param {object} [options]
 * @param {Function} options.jsPDF construtor do jsPDF (injetável para testes)
 * @param {Function|null} [options.rasterizar] renderizador de texto não latino em imagem
 * @param {Date} [options.hoje] data do rodapé e do painel de estudo ("Situação em")
 * @param {string} [options.idiomaInterface] idioma dos rótulos
 * @param {string} [options.evento] lição nova ou editada (`STUDY_EVENTS`), para o aviso
 *   de revisões pendentes no painel
 * @param {object} [options.copia] cópia preparada por `prepareNotebookCopy` (formato
 *   `pdf`); sem ela, o PDF sai leve, com a identificação gerada em `hoje`
 * @returns {{doc: object, pages: {id: string, number: number, inicio: number, fim: number, paginas: object[]}[], notices: string[]}}
 *   `pages` traz, para cada lição, a página de início e de fim (posição absoluta) e o mapa
 *   de páginas da lição (`paginas`, ver `notebookPageMap`).
 */
export function generateNotebookDocument(
  notebook,
  {
    jsPDF,
    rasterize = createRasterizer(),
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    copia: copy = lightCopy(notebook, { hoje: today }),
  } = {}
) {
  if (copy.json) throw new Error('A cópia do PDF vai no marcador, não em arquivo separado.');
  const content = buildNotebookContent(notebook, {
    idiomaInterface: uiLanguage,
    hoje: today,
    evento: event,
    copia: copy,
  });
  const ref = { idiomaInterface: content.idiomaInterface };
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const esc = new Writer(doc, rasterize);
  const notices = [];

  drawCover(esc, content, ref, notices);
  drawDashboard(esc, content.painel);

  // O sumário precisa das páginas iniciais: as páginas dele são reservadas agora e
  // preenchidas depois que todas as sessões forem desenhadas.
  const tocTitleHeight = esc.block(label('Sumário', ref), { size: 16 }).height + 4;
  const tocPages = paginateToc(
    esc,
    [
      ...prepareToc(esc, content.sessoes),
      ...(content.notas ? prepareNotesToc(esc, content.notas) : []),
    ],
    tocTitleHeight
  );
  const firstTocPage = doc.getNumberOfPages() + 1;
  tocPages.forEach(() => esc.newPage());

  const pages = [];
  for (const session of content.sessoes) {
    esc.newPage();
    const start = doc.getNumberOfPages();
    drawLessonHeader(esc, session, ref);
    esc.trackItems();
    drawMaterial(esc, session.pacote);
    drawTranslationIfAny(esc, session.pacote);
    const end = doc.getNumberOfPages();
    pages.push({
      id: session.id,
      number: session.number,
      inicio: start,
      fim: end,
      paginas: lessonPages(esc.stopTracking(), start, end),
    });
  }

  // Notas pessoais (E02): depois de todas as lições.
  const notes = content.notas ? drawNotes(esc, content.notas) : { pages: [], links: [] };

  const startOf = new Map([
    ...pages.map((p) => [p.id, p.inicio]),
    ...notes.pages.map((p) => [noteKey(p.id), p.inicio]),
  ]);
  // Avisos das palavras repetidas (P5f): a lição de origem pode vir depois, então o link
  // é criado agora, quando todas as lições já têm página, como no sumário.
  for (const link of esc.links) {
    doc.setPage(link.page);
    doc.link(link.x, link.y, link.width, link.height, { pageNumber: startOf.get(link.destino) });
  }
  // Links internos das notas: à lição ou à nota de destino.
  for (const link of notes.links) {
    doc.setPage(link.page);
    const target = startOf.get(link.destino === 'nota' ? noteKey(link.id) : link.id);
    doc.link(link.x, link.y, link.width, link.height, { pageNumber: target });
  }
  drawToc(esc, tocPages, firstTocPage, startOf, ref);
  drawFooters(esc, today, ref);

  doc.setProperties({
    title: toLatin1(content.titulo),
    subject: `${APP.nome} - ${label('Caderno de Estudos', ref)}`,
    author: toLatin1(content.criador || APP.nome),
    creator: `${APP.nome} ${APP.versao}`,
    keywords: copy.marcador,
  });
  return { doc, pages, notices, notesPages: notes.pages, notesLinks: notes.links };
}

/**
 * Gera os bytes do PDF do Caderno no modo escolhido (leve ou completo). O Caderno completo
 * carrega o fflate para compactar a cópia do JSON.
 * @param {object} notebook
 * @param {object} [options]
 * @param {string} [options.modo] `NOTEBOOK_MODES.LEVE` (padrão) ou `NOTEBOOK_MODES.COMPLETO`
 * @returns {Promise<{bytes: Uint8Array, avisos: string[], paginas: object[], copia: object}>}
 */
export async function generateNotebookPdf(
  notebook,
  {
    modo: mode = NOTEBOOK_MODES.LIGHT,
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    rasterize,
    loadJsPdf = getJsPdf,
    loadZip = getFflate,
  } = {}
) {
  const [jsPDF, fflate] = await Promise.all([
    loadJsPdf(),
    mode === NOTEBOOK_MODES.FULL ? loadZip() : null,
  ]);
  const copy = await prepareNotebookCopy(notebook, {
    modo: mode,
    formato: 'pdf',
    hoje: today,
    deflateSync: fflate?.deflateSync,
  });
  const { doc, notices, pages } = generateNotebookDocument(notebook, {
    jsPDF,
    hoje: today,
    idiomaInterface: uiLanguage,
    evento: event,
    copia: copy,
    ...(rasterize === undefined ? {} : { rasterize }),
  });
  return { bytes: new Uint8Array(doc.output('arraybuffer')), notices, pages, copia: copy };
}

/**
 * Gera e baixa o PDF do Caderno no modo escolhido.
 * @returns {Promise<{nome: string, avisos: string[], paginas: object[]}>}
 */
export async function exportNotebookPdf(
  notebook,
  {
    fileName,
    modo: mode = NOTEBOOK_MODES.LIGHT,
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    loadJsPdf = getJsPdf,
    loadZip = getFflate,
    baixar: download = downloadFile,
  } = {}
) {
  const { bytes, notices, pages } = await generateNotebookPdf(notebook, {
    modo: mode,
    hoje: today,
    idiomaInterface: uiLanguage,
    evento: event,
    loadJsPdf,
    loadZip,
  });
  const name = fileName || `${notebookBaseName(notebook, today)}.pdf`;
  download(new Blob([bytes], { type: 'application/pdf' }), name);
  return { nome: name, notices, pages };
}
